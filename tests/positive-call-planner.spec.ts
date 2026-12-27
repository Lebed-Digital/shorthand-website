import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

/**
 * The planner card on /resources: both PDFs download with no form in the way,
 * and every blog post that points at the card lands with it on screen.
 */
const ANCHOR = 'positive-parent-phone-call-planner';
const POSTS = [
  'parent-phone-call-script',
  'what-to-say-when-you-call-a-parent-about-behavior',
  'summer-school-documentation-first-week',
  'teacher-parent-communication-guide',
  'positive-behavior-email-to-parents-template',
  'how-to-talk-to-parents-about-student-behavior',
];
const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844 },
];

test('both planner PDFs download directly, with no form on the page', async ({ page }) => {
  await page.goto('/resources');
  const card = page.locator(`#${ANCHOR}`);
  for (const [label, file] of [
    ['Download Blank PDF', `${ANCHOR}.pdf`],
    ['Download Filled-In Example', `${ANCHOR}-example.pdf`],
  ]) {
    const [download] = await Promise.all([page.waitForEvent('download'), card.getByRole('link', { name: label }).click()]);
    expect(download.suggestedFilename()).toBe(file);
    expect(readFileSync(await download.path()).equals(readFileSync(`public/${file}`))).toBe(true);
  }
  await expect(page.locator('input, form')).toHaveCount(0);
});

for (const { name, width, height } of VIEWPORTS) {
  test.describe(name, () => {
    test.use({ viewport: { width, height } });
    for (const slug of POSTS) {
      test(`${slug} links to the planner card`, async ({ page }) => {
        await page.goto(`/blog/${slug}`);
        const link = page.locator(`.blog-content a[href="/resources#${ANCHOR}"]`);
        await expect(link).toHaveCount(1);
        await link.click();
        await expect(page).toHaveURL(new RegExp(`/resources#${ANCHOR}$`));
        const card = page.locator(`#${ANCHOR}`);
        await expect(card.getByRole('heading', { name: 'Positive Parent Phone Call Planner' })).toBeInViewport({ ratio: 1 });
        // Clear of the top edge, not flush against it.
        await expect.poll(async () => Math.round((await card.boundingBox())!.y)).toBe(24);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      });
    }
  });
}
