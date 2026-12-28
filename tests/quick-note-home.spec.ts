import { test, expect, type Page } from '@playwright/test';

/**
 * Quick Note Home on the homepage (app/QuickNoteHome.tsx): three sets of dates,
 * one editable prewritten letter for each. Nothing is saved or sent.
 */

const sheet = (page: Page) => page.locator('#note-home');
const draft = (page: Page) => sheet(page).getByRole('textbox', { name: 'Draft for Mira’s family' });
const pick = (page: Page, name: string) => sheet(page).getByRole('radio', { name, exact: true }).check({ force: true });
const reset = (page: Page) => sheet(page).getByRole('button', { name: 'Reset Quick Note Home' });

test('changing dates changes the count and the letter at once, and never moves the page', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(draft(page)).toHaveValue(/I am very proud of her/);
    await expect(sheet(page).getByText('3 notes in these dates')).toBeVisible();
    const height = () => page.evaluate(() => document.documentElement.scrollHeight);
    const before = await height();
    await pick(page, 'Today');
    await expect(sheet(page).getByText('1 note in these dates')).toBeVisible();
    await expect(draft(page)).toHaveValue(/before the weekend/);
    expect(await height()).toBe(before);
    await pick(page, '14 Days');
    await expect(sheet(page).getByText('4 notes in these dates')).toBeVisible();
    await expect(draft(page)).toHaveValue(/putting materials back/);
    expect(await height()).toBe(before);
    expect(await draft(page).evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);
  }
});

test('each set of dates keeps its own edits, and Reset asks before discarding them', async ({ page }) => {
  await page.goto('/');
  const sample = await draft(page).inputValue();
  await sheet(page).getByRole('button', { name: 'Edit draft' }).click();
  await expect(draft(page)).toBeFocused();
  await page.keyboard.type(' Mine for five.');
  await pick(page, 'Today');
  await expect(draft(page)).not.toHaveValue(/Mine for five/);
  await draft(page).pressSequentially(' Mine for today.');
  await pick(page, '5 Days');
  await expect(draft(page)).toHaveValue(`${sample} Mine for five.`);

  await pick(page, '14 Days'); // edits elsewhere still count
  await reset(page).click();
  await expect(sheet(page).getByText('Reset will discard your edits to Today and 5 Days.')).toBeVisible();
  await expect(sheet(page).getByRole('button', { name: 'Keep my edits' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(reset(page)).toBeFocused();
  await pick(page, 'Today');
  await expect(draft(page)).toHaveValue(/Mine for today/);

  await reset(page).click();
  await sheet(page).getByRole('button', { name: 'Discard and reset' }).click();
  await expect(sheet(page).getByRole('radio', { name: '5 Days' })).toBeChecked();
  await expect(draft(page)).toHaveValue(sample);
  await pick(page, 'Today');
  await expect(draft(page)).not.toHaveValue(/Mine/);
  await reset(page).click(); // nothing edited: no question
  await expect(sheet(page).getByRole('radio', { name: '5 Days' })).toBeChecked();
});

test('typing in the middle keeps the cursor there', async ({ page }) => {
  await page.goto('/');
  await draft(page).evaluate((el: HTMLTextAreaElement) => { el.focus(); el.setSelectionRange(4, 4); });
  await page.keyboard.type(' Synthetic');
  await expect(draft(page)).toHaveValue(/^Dear Synthetic Family,/);
});

test('sends and stores nothing, clears on reload, and is hidden from session replay', async ({ page }) => {
  await page.goto('/');
  await draft(page).scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  const requests: string[] = [];
  // __nextjs: the dev server's own overlay.
  page.on('request', (r) => { if (!r.url().includes('/__nextjs')) requests.push(r.url()); });
  const stored = () => page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href]));
  const before = await stored();
  await draft(page).fill('CANARYDRAFT <img src=x onerror=alert(1)>');
  await pick(page, 'Today');
  await pick(page, '5 Days');
  await expect(draft(page)).toHaveValue('CANARYDRAFT <img src=x onerror=alert(1)>');
  await reset(page).click();
  await sheet(page).getByRole('button', { name: 'Keep my edits' }).click();
  await page.waitForTimeout(500);
  expect(requests).toEqual([]);
  expect(await stored()).toBe(before);
  // Both classes matter: see the note at the top of the component.
  await expect(sheet(page)).toHaveClass(/(^| )ph-no-capture( |$)/);
  await expect(sheet(page)).toHaveClass(/(^| )ph-mask( |$)/);
  // The typed text is nowhere outside the masked sheet.
  expect(await page.evaluate(() => [...document.querySelectorAll('textarea')].every((el) => el.closest('#note-home')))).toBe(true);
  await page.reload();
  await expect(draft(page)).toHaveValue(/^Dear Family,/);
});
