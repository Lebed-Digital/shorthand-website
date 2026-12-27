import { test, expect, type Page } from '@playwright/test';

/**
 * The family note practice dialog on the homepage (components/FamilyNoteDemo.tsx).
 *
 * Nothing in it is saved or sent, so these tests drive it like a visitor and
 * check what is on screen, what is focused, and what left the page.
 */

const opener = (page: Page) => page.getByRole('button', { name: 'Try drafting a family note' });
const dialog = (page: Page) => page.getByRole('dialog', { name: /.+/ });
const button = (page: Page, name: string | RegExp) => dialog(page).getByRole('button', { name });
const entries = (page: Page) => dialog(page).getByRole('list').last().getByRole('listitem');
const draft = (page: Page) => dialog(page).getByRole('textbox');

// Retried: a click that lands before React hydrates the page does nothing.
async function clickOpener(page: Page) {
  await expect(async () => {
    await opener(page).click({ timeout: 1000 });
    await expect(dialog(page)).toBeVisible({ timeout: 1000 });
  }).toPass();
}

async function openDemo(page: Page) {
  // The card's scroll-in animation makes Playwright re-scroll as it clicks, and
  // that scroll can still be running once the dialog is open.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await clickOpener(page);
  await expect(dialog(page).getByRole('heading', { level: 2 })).toBeFocused();
}

async function toDraft(page: Page) {
  await button(page, 'Save').click();
  await button(page, /^Teamwork/).click();
  await button(page, 'Write a Quick Note Home').click();
  await button(page, 'Generate Quick Note').click();
}

test('the second card pairs the button with Explore reports', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#features article').nth(1);
  await expect(card.getByRole('button', { name: 'Try drafting a family note' })).toBeVisible();
  await expect(card.getByRole('link', { name: /Explore reports/ })).toHaveAttribute('href', '/features/ai-reports');
  const heights = await page.locator('#features article').evaluateAll(cards => cards.map(c => c.getBoundingClientRect().height));
  expect(heights[0]).toBe(heights[1]);
});

test('counts four notes, three of them Teamwork', async ({ page }) => {
  await openDemo(page);
  await button(page, 'Save').click();
  await expect(dialog(page).getByText('4 notes this week, 3 tagged Teamwork', { exact: true })).toBeVisible();
  await expect(entries(page)).toHaveCount(4);
  await expect(button(page, 'Write a Quick Note Home')).toHaveCount(0);
  await button(page, /^Teamwork/).click();
  await expect(dialog(page).getByText('3 of 4 notes show Teamwork', { exact: true })).toBeVisible();
  await expect(entries(page)).toHaveCount(3);
});

test('unticking Teamwork is reflected in the counts and the story', async ({ page }) => {
  await openDemo(page);
  await button(page, 'Teamwork').click();
  await expect(button(page, 'Teamwork')).toHaveAttribute('aria-pressed', 'false');
  await button(page, 'Save').click();
  await button(page, 'Teamwork (2)').click();
  await expect(entries(page)).toHaveCount(2);
  await expect(dialog(page).getByText(/Two earlier Teamwork notes/).first()).toBeVisible();
});

test('edits survive Back, Finish and closing; Restart clears them', async ({ page }) => {
  await openDemo(page);
  await toDraft(page);
  const sample = await draft(page).inputValue();
  expect(sample).toContain('Dear Family,');
  const mine = `${sample} <img src=x onerror=alert(1)> Ms. Sample`;
  await draft(page).fill(mine);

  await button(page, 'See the finished note').click();
  await expect(dialog(page).getByText('With your edits')).toBeVisible();
  // Shown as the characters typed, never as markup.
  await expect(dialog(page).getByText('<img src=x onerror=alert(1)> Ms. Sample')).toBeVisible();
  await button(page, 'Back').click();
  await expect(draft(page)).toHaveValue(mine);

  await draft(page).press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(opener(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(draft(page)).toHaveValue(mine);

  await button(page, 'Restart').click();
  await toDraft(page);
  await expect(draft(page)).toHaveValue(sample);
  await button(page, 'See the finished note').click();
  await expect(dialog(page).getByText('With your edits')).toHaveCount(0);
  await button(page, 'Play again').click();
  await expect(button(page, 'Save')).toBeVisible();
});

test('a blank draft says so', async ({ page }) => {
  await openDemo(page);
  await toDraft(page);
  await draft(page).fill('   ');
  await button(page, 'See the finished note').click();
  await expect(dialog(page).getByText(/This note is blank/)).toBeVisible();
});

test('is modal: focus stays in, the page behind does not scroll, and closing restores it', async ({ page }) => {
  await openDemo(page);
  const y = await page.evaluate(() => window.scrollY);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest('dialog'))).toBe(true);
  }
  await page.mouse.move(5, 5);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(y);
  await button(page, 'Close demo').click();
  await expect(opener(page)).toBeFocused();
  // Polled: the browser restores focus just before it fires the close event.
  await expect.poll(() => page.evaluate(() => [document.documentElement.style.overflow, document.body.style.paddingRight, document.querySelector('nav')!.style.right])).toEqual(['', '', '']);
  expect(await page.evaluate(() => window.scrollY)).toBe(y);
});

test('leaving by browser Back with the dialog open unlocks the page', async ({ page }) => {
  await page.goto('/tools');
  await page.locator('a[href="/"]').first().click();
  await expect(page).toHaveURL('/');
  await clickOpener(page);
  await page.goBack();
  await expect(page).toHaveURL('/tools');
  await expect(page.locator('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('sends and stores nothing, and is hidden from session replay', async ({ page }) => {
  // Opening counts too, so watch from before it. The page's own lazy images and
  // prefetches near the card have to finish first.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await opener(page).scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  const requests: string[] = [];
  // __nextjs: the dev server's own overlay.
  page.on('request', r => { if (!r.url().includes('/__nextjs')) requests.push(r.url()); });
  const stored = () => page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));
  const before = await stored();
  await clickOpener(page);
  await expect(dialog(page).locator('img')).toBeVisible();
  await toDraft(page);
  await draft(page).fill('CANARYDRAFT');
  await button(page, 'See the finished note').click();
  await expect(dialog(page).getByText('CANARYDRAFT')).toBeVisible();
  await button(page, 'Close demo').click();
  expect(requests).toEqual([]);
  expect(await stored()).toBe(before);
  // Both classes matter: see the note at the top of the component.
  await expect(page.locator('dialog')).toHaveClass(/(^| )ph-no-capture( |$)/);
  await expect(page.locator('dialog')).toHaveClass(/(^| )ph-mask( |$)/);
});

test('a long draft on desktop keeps the focused heading on screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDemo(page);
  await toDraft(page);
  await draft(page).fill('One more sentence about the week. '.repeat(400));
  const heading = dialog(page).getByRole('heading', { level: 2 });
  await button(page, 'See the finished note').click();
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await opener(page).click();
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport({ ratio: 1 });
});

for (const [width, height] of [[320, 640], [390, 844], [820, 1100], [1100, 680], [1440, 900]]) {
  test(`no sideways scroll at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openDemo(page);
    const overflow = () => page.evaluate(() => {
      const els = [document.documentElement, ...document.querySelectorAll('dialog, dialog *')].filter(el => getComputedStyle(el).overflowY === 'auto' || el === document.documentElement);
      return els.some(el => el.scrollWidth > el.clientWidth);
    });
    expect(await overflow()).toBe(false);
    await button(page, 'Save').click();
    expect(await overflow()).toBe(false);
    await button(page, /^Teamwork/).click();
    await button(page, 'Write a Quick Note Home').click();
    expect(await overflow()).toBe(false);
    await button(page, 'Generate Quick Note').click();
    expect(await overflow()).toBe(false);
    // The whole draft shows without its own scrollbar.
    expect(await draft(page).evaluate(el => el.scrollHeight <= el.clientHeight + 4)).toBe(true);
    await button(page, 'See the finished note').click();
    expect(await overflow()).toBe(false);
  });
}
