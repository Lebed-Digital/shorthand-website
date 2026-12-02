import { test, expect, type Page } from '@playwright/test';
import { CATEGORY_LABELS, REPORT_CARD_COMMENTS, SECTION_LABELS, type Section } from '../lib/report-card-comments';

/**
 * The Report Card Comment Library offer on blog posts.
 *
 * What these hold in place:
 *   1. A comment-list post carries three library links (a note under the
 *      subtitle, the mid-post comparison, a block at the end), and each one
 *      reports its own cta_destination, so the placements can be compared in
 *      GA4 instead of collapsing into one total.
 *   2. The free page and the library are told apart in plain words, and
 *      nothing quotes a price (the library is free since 2026-12).
 *   3. A post that is not a comment list, or that already closes on the
 *      library in its own words, does not get the extra blocks.
 */

const LIBRARY = '/report-card-comment-library';

type GtagCall = [string, string, Record<string, unknown>];

async function captureEvents(page: Page): Promise<GtagCall[]> {
  const captured: GtagCall[] = [];
  await page.exposeFunction('__recordEvent', (args: GtagCall) => {
    captured.push(args);
  });
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).gtag = (...args: unknown[]) => (window as any).__recordEvent(args);
  });
  return captured;
}

function ctaClicks(captured: GtagCall[]): Record<string, unknown>[] {
  return captured.filter((c) => c[0] === 'event' && c[1] === 'cta_click').map((c) => c[2]);
}

const libraryLinks = (page: Page) => page.locator(`article a[href="${LIBRARY}"]`);

test('a comment-list post says the library is free too', async ({ page }) => {
  await page.goto('/blog/report-card-comments-for-behavior');
  const article = page.locator('article');

  await expect(article.getByText('Writing these for a whole class?')).toBeVisible();
  await expect(article.getByText('This page Quick reference')).toBeVisible();
  await expect(article.getByText('The library Interactive tool')).toBeVisible();
  await expect(article.getByText('Still have most of your class to write?')).toBeVisible();
  // Note, comparison (link + button), end block (link + button).
  await expect(libraryLinks(page)).toHaveCount(5);
  await expect(article.getByRole('link', { name: /^Open the free library$/ })).toHaveCount(2);
  await expect(article.getByText(/\$4\.99/)).toHaveCount(0);
  await expect(article.getByText('LIBRARYCTAMARKER')).toHaveCount(0);
});

for (const [index, destination] of [
  'report-card-library-top',
  'report-card-library-inline',
  'report-card-library-inline-button',
  'report-card-library-end',
  'report-card-library-end-button',
].entries()) {
  test(`library link ${index + 1} reports "${destination}" and opens the library`, async ({ page }) => {
    const captured = await captureEvents(page);
    await page.goto('/blog/report-card-comments-for-behavior');

    await libraryLinks(page).nth(index).click();
    await page.waitForURL(`**${LIBRARY}`);

    expect(ctaClicks(captured)).toEqual([
      expect.objectContaining({
        cta_source: 'report-card-comments-for-behavior',
        cta_destination: destination,
      }),
    ]);
  });
}

test('the nav button on a comment post reports its own destination', async ({ page }) => {
  const captured = await captureEvents(page);
  await page.goto('/blog/preschool-report-card-comments');

  await page.locator(`nav a[href="${LIBRARY}"]`).first().click();
  await page.waitForURL(`**${LIBRARY}`);

  expect(ctaClicks(captured)).toEqual([
    expect.objectContaining({
      cta_source: 'preschool-report-card-comments',
      cta_destination: 'report-card-library-nav',
    }),
  ]);
});

test('a post that already closes on the library gets no end block', async ({ page }) => {
  await page.goto('/blog/social-emotional-report-card-comments');
  const article = page.locator('article');

  await expect(article.getByText('Writing these for a whole class?')).toBeVisible();
  await expect(article.getByText('The library Interactive tool')).toBeVisible();
  await expect(article.getByText('Still have most of your class to write?')).toHaveCount(0);
});

for (const slug of ['free-report-card-comment-generator', 'report-card-comments-guide']) {
  test(`${slug}: one short block, no comparison`, async ({ page }) => {
    await page.goto(`/blog/${slug}`);
    const article = page.locator('article');

    await expect(article.getByRole('link', { name: /^Open the free library$/ })).toHaveCount(1);
    await expect(article.getByText('This page Quick reference')).toHaveCount(0);
    await expect(article.getByText('Writing these for a whole class?')).toHaveCount(0);
    await expect(article.getByText('LIBRARYCTAMARKER')).toHaveCount(0);
  });
}

test('the social shortlinks land on the library and the guide with their UTMs', async ({ page }) => {
  await page.goto('/comments');
  await expect(page).toHaveURL(/\/report-card-comment-library\?utm_source=social&utm_medium=organic_social&utm_campaign=report_card_library$/);
  await expect(page.getByRole('heading', { name: 'Report Card Comment Library' })).toBeVisible();

  await page.goto('/reportcards');
  await expect(page).toHaveURL(/\/blog\/report-card-comments-guide\?utm_source=social&utm_medium=organic_social&utm_campaign=report_card_comments$/);
});

test('the kindergarten post carries the same three library placements', async ({ page }) => {
  await page.goto('/blog/kindergarten-report-card-comments');
  const article = page.locator('article');

  await expect(article.getByText('Writing these for a whole class?')).toBeVisible();
  await expect(article.getByText('These 75+ examples cover kindergarten skill by skill.')).toBeVisible();
  await expect(article.getByText('The library Interactive tool')).toBeVisible();
  await expect(article.getByText('Still have most of your class to write?')).toBeVisible();
  await expect(libraryLinks(page)).toHaveCount(5);
  await expect(article.getByText('LIBRARYCTAMARKER')).toHaveCount(0);
});

// ---------------------------------------------------------------------------
// The free library and its ShortHand CTAs (plans/rccl-free-library-2026-11-29.md)
// ---------------------------------------------------------------------------

const commentCards = (page: Page) => page.getByRole('button', { name: /^(Copy|Copied!)$/ });

test('an anonymous visitor gets the whole library: every section, search, no price', async ({ page }) => {
  await page.goto(LIBRARY);

  // Every section shows its full count, not a sample.
  for (const [id, label] of Object.entries(SECTION_LABELS) as [Section, string][]) {
    await page.getByRole('button', { name: label, exact: true }).click();
    const expected = REPORT_CARD_COMMENTS.filter((c) => c.section === id).length;
    await expect(commentCards(page), `${label} should list all its comments`).toHaveCount(expected);
  }

  // Search spans every section, with the same match rule as LibraryClient.
  await page.getByRole('button', { name: 'Behavior', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search all comments' }).fill('the');
  const expectedMatches = REPORT_CARD_COMMENTS.filter((c) =>
    `${c.text} ${CATEGORY_LABELS[c.category]}`.toLowerCase().includes('the'),
  ).length;
  await expect(commentCards(page)).toHaveCount(expectedMatches);

  // A Social-Emotional comment the old sample kept locked, found from the Behavior tab.
  await page.getByRole('textbox', { name: 'Search all comments' }).fill('hold onto a negative conclusion');
  await expect(commentCards(page)).toHaveCount(1);
  await expect(page.getByText(/tends to hold onto a negative conclusion about their capability/)).toBeVisible();

  const body = (await page.textContent('body')) ?? '';
  expect(body).not.toContain('$4.99');
  await expect(page.getByRole('button', { name: /get the full library|unlock/i })).toHaveCount(0);
});

test('the library ShortHand card links to the demo with lp and its own label', async ({ page }) => {
  const captured = await captureEvents(page);
  await page.route('https://app.getshorthandapp.com/**', (route) => route.fulfill({ status: 200, body: 'app' }));
  await page.goto(LIBRARY);

  const cta = page.getByRole('link', { name: 'Try the ShortHand demo' });
  await expect(cta).toHaveAttribute('href', /^https:\/\/app\.getshorthandapp\.com\/?\?demo=true.*lp=(%2F|\/)report-card-comment-library/);
  await cta.click();
  await page.waitForURL(/app\.getshorthandapp\.com/);

  expect(ctaClicks(captured)).toEqual([
    expect.objectContaining({
      cta_source: 'report-card-comment-library',
      cta_destination: 'library-shorthand-cta',
    }),
  ]);
});

test('a report-card post carries the ShortHand bridge with its own label', async ({ page }) => {
  const captured = await captureEvents(page);
  await page.route('https://app.getshorthandapp.com/**', (route) => route.fulfill({ status: 200, body: 'app' }));
  await page.goto('/blog/report-card-comments-for-behavior');

  const bridge = page.locator('article aside.blog-workflow-bridge');
  await expect(bridge).toHaveCount(1);
  await expect(bridge.getByText("Make next term's report cards easier")).toBeVisible();
  const cta = bridge.getByRole('link', { name: 'Try the ShortHand demo' });
  // The attributed href is applied after hydration; wait for it so the click
  // handler is attached.
  await expect(cta).toHaveAttribute('href', /lp=(%2F|\/)blog(%2F|\/)report-card-comments-for-behavior/);
  await cta.click();
  await page.waitForURL(/app\.getshorthandapp\.com/);

  expect(ctaClicks(captured)).toEqual([
    expect.objectContaining({
      cta_source: 'report-card-comments-for-behavior',
      cta_destination: 'report-card-shorthand-bridge',
    }),
  ]);
});
