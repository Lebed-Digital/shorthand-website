import { test, expect, type Page } from '@playwright/test';

/**
 * CopyAppNudge (components/CopyAppNudge.tsx).
 *
 * The contract:
 *   1. Nothing shows until a reader copies an example comment.
 *   2. Copying one shows a single line under that example's list, linking to
 *      the app demo. Later copies add nothing.
 *   3. The copy tracker is unchanged: the same events, with the same position
 *      numbers, before and after the line appears.
 *   4. Copying prose, or copying on any other post, shows nothing.
 */

type Tracked = [string, Record<string, unknown>];

const PRESCHOOL_POST = '/blog/preschool-report-card-comments';
const BEHAVIOR_POST = '/blog/report-card-comments-for-behavior';
const OTHER_COMMENT_POST = '/blog/kindergarten-report-card-comments';
const STRONG_LIST = '.blog-content h2:text-is("When behavior is strong") + ul li';
const NUDGE = '.blog-content aside.blog-copy-nudge';

async function captureTracked(page: Page): Promise<Tracked[]> {
  const tracked: Tracked[] = [];
  await page.exposeFunction('__recordTracked', (name: string, props: Record<string, unknown>) => {
    tracked.push([name, props]);
  });
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__shTrack = (name: string, props: unknown) => (window as any).__recordTracked(name, props);
  });
  return tracked;
}

async function selectAndCopy(page: Page, selector: string, nth = 0) {
  await page.locator(selector).nth(nth).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
  });
  await page.keyboard.press('Control+C');
}

const settle = (page: Page) => page.waitForTimeout(400);

for (const [name, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }]] as const) {
  test(`${name}: copying a comment shows one line under its list, and tracking is unchanged`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const tracked = await captureTracked(page);
    await page.goto(BEHAVIOR_POST);
    await expect(page.locator(NUDGE)).toHaveCount(0);

    await selectAndCopy(page, STRONG_LIST, 2);
    await expect.poll(() => tracked.length).toBe(1);
    expect(tracked[0][1]).toEqual({ example_type: 'report_card_comment', example_number: '3', copy_method: 'text_selection' });

    const nudge = page.locator(NUDGE);
    await expect(nudge).toHaveCount(1);
    await expect(nudge).toBeVisible();
    // Directly after the list that holds the copied comment.
    await expect(page.locator('.blog-content h2:text-is("When behavior is strong") + ul + aside.blog-copy-nudge')).toHaveCount(1);
    const href = await nudge.locator('a').getAttribute('href');
    expect(href).toContain('https://app.getshorthandapp.com');
    expect(href).toContain('demo=true');

    // A second copy keeps the same numbering and adds no second line.
    await selectAndCopy(page, STRONG_LIST, 0);
    await expect.poll(() => tracked.length).toBe(2);
    expect(tracked[1][1]).toEqual({ example_type: 'report_card_comment', example_number: '1', copy_method: 'text_selection' });
    await expect(nudge).toHaveCount(1);

    // Copying the line itself fires nothing.
    await selectAndCopy(page, `${NUDGE} p`);
    await settle(page);
    expect(tracked.length).toBe(2);
  });
}

test('the preschool post shows the line after a copied comment', async ({ page }) => {
  await page.goto(PRESCHOOL_POST);
  await selectAndCopy(page, '.blog-content ol li:has-text("[Name] greets")');
  await expect(page.locator(NUDGE)).toHaveCount(1);
});

test('copying prose shows nothing, and other posts never show it', async ({ page }) => {
  await page.goto(BEHAVIOR_POST);
  await selectAndCopy(page, '.blog-content p', 0);
  await selectAndCopy(page, '.blog-content h2', 0);
  await settle(page);
  await expect(page.locator(NUDGE)).toHaveCount(0);

  await page.goto(OTHER_COMMENT_POST);
  await selectAndCopy(page, '.blog-content ol li, .blog-content ul li', 5);
  await settle(page);
  await expect(page.locator(NUDGE)).toHaveCount(0);
});
