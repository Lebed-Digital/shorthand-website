import { test, expect, type Page } from '@playwright/test';

/**
 * /tools/observation-coach: both paths through the two scenes, what counts as a
 * first try, and the promise that no choice is saved or sent.
 */

const URL = '/tools/observation-coach';
const FITS = /After a sentence starter, the viewer said/;
const button = (page: Page, name: string | RegExp) => page.getByRole('main').getByRole('button', { name });
const heading = (page: Page, name: string) => page.getByRole('heading', { level: 1, name });

async function onScreen(page: Page, name: string) {
  await expect(heading(page, name)).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
}

// Retried: a click that lands before React hydrates the page does nothing.
async function open(page: Page, path: 'Guided practice' | 'Worked example') {
  await page.goto(URL);
  await expect(async () => {
    await button(page, new RegExp(path)).click({ timeout: 1000 });
    await expect(heading(page, 'Sharing a sketch')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await onScreen(page, 'Sharing a sketch');
}

async function toModel(page: Page, how: 'I have my note. Show the model' | 'Show me without trying') {
  await button(page, 'Go to a new situation').click();
  await onScreen(page, 'Same reader, two days');
  await button(page, how).click();
  await onScreen(page, 'The reminder moved');
}

test('guided: right on the first choice, then a first try that later practice cannot change', async ({ page }) => {
  await open(page, 'Guided practice');
  await expect(button(page, 'Go to a new situation')).toHaveCount(0);
  await button(page, FITS).click();
  await expect(page.getByRole('status')).toContainText('This was your first choice.');
  await expect(button(page, /Fits the scene/)).toBeVisible();

  // The other notes still open, without coaching to try again.
  await button(page, /independently described/).click();
  await expect(page.getByRole('status')).toContainText('Not quite');
  await expect(page.getByRole('status')).not.toContainText('try another note');

  await button(page, 'Go to a new situation').click();
  await expect(page.getByText('Step 2 of 2, a new situation')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your turn, before any answers' })).toBeVisible();
  await button(page, 'I have my note. Show the model').click();
  await expect(page.getByText('First try on your own, after guided practice and before the model')).toBeVisible();
  await page.getByRole('checkbox', { name: /It says what the reader did/ }).check();
  await page.getByRole('checkbox', { name: /It leaves out why/ }).check();

  await button(page, 'Try again as practice').click();
  await expect(page.getByText('Step 2 of 2, practice try (you’ve seen the model)')).toBeVisible();
  await button(page, 'I have my note. Show the model').click();
  await expect(page.getByText('Practice try, made after seeing the model')).toBeVisible();
  const record = page.getByText('Your first try, after guided practice: you ticked the action, no guessed reason. This practice doesn’t change it.');
  await expect(record).toBeVisible();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
  await page.getByRole('checkbox', { name: /where the reminder fits/ }).check();
  await expect(record).toBeVisible();

  await button(page, 'Try again as practice').click();
  await button(page, 'Show me without trying').click();
  await expect(page.getByText('Model reopened, no new try')).toBeVisible();
  await expect(record).toBeVisible();
});

test('guided: a wrong note is coached, and finding it after that is practice', async ({ page }) => {
  await open(page, 'Guided practice');
  await button(page, /only describe art with adult help/).click();
  await expect(page.getByRole('status')).toContainText('Look at the scene again and try another note.');
  await expect(button(page, /Goes beyond the scene/)).toHaveCount(1);
  await expect(button(page, 'Go to a new situation')).toHaveCount(0);
  await button(page, FITS).click();
  await expect(page.getByRole('status')).toContainText('You found it after coaching.');
});

test('worked example: no first try after a skip, and the guided scene is then practice', async ({ page }) => {
  await open(page, 'Worked example');
  await expect(page.getByRole('heading', { name: 'The note that fits' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Two notes that don’t' })).toBeVisible();
  await toModel(page, 'Show me without trying');
  await expect(page.getByText('No first try. You opened the model without one')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What to look for' })).toBeVisible();
  await expect(page.getByRole('checkbox')).toHaveCount(0);

  await button(page, 'Try again as practice').click();
  await button(page, 'I have my note. Show the model').click();
  await expect(page.getByText('Practice try, made after seeing the model')).toBeVisible();
  await expect(page.getByText(/Your first try, after/)).toHaveCount(0);

  await button(page, 'See the guided practice path').click();
  await onScreen(page, 'Sharing a sketch');
  await button(page, FITS).click();
  await expect(page.getByRole('status')).toContainText('Practice: you had already worked with this scene.');
});

test('a first try after both paths says so', async ({ page }) => {
  await open(page, 'Worked example');
  await button(page, /^Switch/).click();
  await onScreen(page, 'Sharing a sketch');
  await button(page, FITS).click();
  await toModel(page, 'I have my note. Show the model');
  await expect(page.getByText('First try on your own, after opening both paths and before the model')).toBeVisible();
});

test('Start over keeps the practice labels, Clear and a reload forget them', async ({ page }) => {
  await open(page, 'Guided practice');
  await button(page, FITS).click();
  await button(page, 'Start over').click();
  await onScreen(page, 'Write what happened. Leave out why.');
  await expect(button(page, 'Start over')).toHaveCount(0);
  await button(page, /Guided practice/).click();
  await button(page, FITS).click();
  await expect(page.getByRole('status')).toContainText('Practice: you had already worked with this scene.');

  await button(page, 'Start over').click();
  await button(page, 'Clear for a new teacher').click();
  await onScreen(page, 'Write what happened. Leave out why.');
  await expect(button(page, 'Clear for a new teacher')).toHaveCount(0);
  await button(page, /Guided practice/).click();
  await button(page, FITS).click();
  await expect(page.getByRole('status')).toContainText('This was your first choice.');

  await page.reload();
  await expect(heading(page, 'Write what happened. Leave out why.')).toBeVisible();
  await expect(button(page, 'Clear for a new teacher')).toHaveCount(0);
});

test('works by keyboard alone on a phone, with nothing cut off, saved or sent', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    w.sent = [];
    w.gtag = (...args: unknown[]) => w.sent.push(args);
    w.__shTrack = (...args: unknown[]) => w.sent.push(args);
  });
  await open(page, 'Guided practice');
  const stored = () => page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));
  const before = await stored();
  const requests: string[] = [];
  // Anything but Next's own files and link prefetches, GETs included.
  page.on('request', (r) => { if (!/\/_next\/|[?&]_rsc=/.test(r.url())) requests.push(`${r.method()} ${r.url()}`); });
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  // Tabs to a button from wherever focus is, as a visitor would.
  const press = async (name: string | RegExp, key = 'Enter') => {
    const target = button(page, name);
    for (let i = 0; i < 12 && !(await target.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await page.keyboard.press(key);
  };

  await fits();
  await press(FITS, 'Space');
  await expect(page.getByRole('status')).toContainText('This was your first choice.');
  await fits();
  await press('Go to a new situation');
  await onScreen(page, 'Same reader, two days');
  await fits();
  await press('I have my note. Show the model');
  await onScreen(page, 'The reminder moved');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('checkbox').first()).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByRole('checkbox').first()).toBeChecked();
  await fits();

  await expect(page.locator('main form, main input:not([type="checkbox"]), main textarea')).toHaveCount(0);
  expect(await stored()).toBe(before);
  expect(requests).toEqual([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  expect(await page.evaluate(() => (window as any).sent)).toEqual([]);
});

test('found from /tools, the sitemap and the anecdotal records post', async ({ page, request }) => {
  for (const from of ['/tools', '/blog/anecdotal-records-examples']) {
    await page.goto(from);
    const link = page.locator(`main a[href="${URL}"]`);
    await expect(link).toHaveCount(1);
    await link.click();
    await expect(heading(page, 'Write what happened. Leave out why.')).toBeVisible();
  }
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://getshorthandapp.com${URL}`);
  expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>https://getshorthandapp.com${URL}</loc>`);
  await page.goto('/tools');
  const headings = await page.getByRole('main').getByRole('heading', { level: 2 }).allTextContents();
  expect(headings.indexOf('Prompts to use with ChatGPT')).toBe(headings.indexOf('Observation Coach') + 1);
});
