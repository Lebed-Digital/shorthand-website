import { test, expect } from '@playwright/test';

/**
 * The contract these placements have to keep:
 *   1. The PDF downloads with NO email required.
 *   2. The next-step line and its button only appear AFTER the download starts,
 *      never ask for anything, and lead to the no-signup sample class.
 *   3. The download link stays, so a failed download can be tried again.
 *   4. Each placement reports its own source id, so article/resource pairings
 *      can be compared in GA4 instead of collapsing into one total.
 *
 * If a future change reintroduces a gate or an email box, (1) and (2) fail here.
 */
const PLACEMENTS = [
  {
    slug: 'positive-behavior-email-to-parents-template',
    source: 'positive-email-post',
    file: 'positive-email-starters.pdf',
  },
  {
    slug: 'teacher-documentation-log-template',
    source: 'documentation-log-post',
    file: 'classroom-behavior-documentation-log.pdf',
  },
  {
    slug: 'student-behavior-log-for-teachers',
    source: 'behavior-log-post',
    file: 'classroom-behavior-documentation-log.pdf',
  },
  {
    slug: 'free-behavior-log-template-for-teachers',
    source: 'free-behavior-log-post',
    file: 'classroom-behavior-documentation-log.pdf',
  },
  {
    slug: 'how-to-prepare-for-parent-teacher-conference',
    source: 'conference-prep-post',
    file: 'parent-teacher-conference-notes.pdf',
  },
  {
    slug: 'parent-teacher-conference-comments-for-teachers',
    source: 'conference-comments-post',
    file: 'parent-teacher-conference-notes.pdf',
  },
  {
    slug: 'parent-teacher-conference-form',
    source: 'conference-form-post',
    file: 'parent-teacher-conference-notes.pdf',
  },
  {
    slug: 'abc-data-examples',
    source: 'abc-data-examples-post',
    file: 'abc-behavior-data-sheet.pdf',
  },
  {
    slug: 'anecdotal-records-examples',
    source: 'anecdotal-records-post',
    file: 'anecdotal-records-template.pdf',
  },
  { slug: 'iep-meeting-notes-template', source: 'iep-notes-post', file: 'iep-meeting-notes-sheet.pdf' },
  { slug: 'how-to-write-a-student-behavior-report', source: 'behavior-report-post', file: 'student-behavior-report-form.pdf' },
  { slug: 'best-behavior-tracking-apps-for-teachers-2026', source: 'tracking-apps-post', file: 'behavior-tracking-app-checklist.pdf' },
  { slug: 'sample-emails-to-parents-about-missing-homework', source: 'missing-homework-post', file: 'missing-work-message-planner.pdf' },
  { slug: 'behavior-intervention-plan-template', source: 'behavior-plan-post', file: 'behavior-plan-at-a-glance.pdf' },
  { slug: 'kindergarten-report-card-comments', source: 'kindergarten-comments-post', file: 'kindergarten-comment-planner.pdf' },
  { slug: 'how-to-document-tier-2-interventions-for-mtss', source: 'tier-2-post', file: 'mtss-tier-2-intervention-tracking-sheet.pdf' },
];

const NEXT_STEP = 'Want to try the next step? Save one note for a sample student. No sign-up needed.';
const SIGNED_IN = 'Already signed in? Open in a private window to try the sample class.';

for (const { slug, source, file } of PLACEMENTS) {
  test(`${slug}: downloads ungated and reports source "${source}"`, async ({ page }) => {
    const captured: Array<[string, string, Record<string, string>]> = [];
    await page.exposeFunction('__recordEvent', (args: [string, string, Record<string, string>]) => {
      captured.push(args);
    });
    await page.addInitScript(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).gtag = (...args: unknown[]) => (window as any).__recordEvent(JSON.parse(JSON.stringify(args)));
    });

    await page.goto(`http://localhost:3000/blog/${slug}`);

    const download = page.locator('a[download]').first();
    await expect(download).toBeVisible();

    // Nothing stands between the visitor and the file, and the marker that
    // places the offer is not left behind as text.
    await expect(page.locator('input[type="email"]')).toHaveCount(0);
    await expect(page.getByText(NEXT_STEP)).toHaveCount(0);
    await expect(page.getByText(/OFFERMARKER/)).toHaveCount(0);

    const [dl] = await Promise.all([page.waitForEvent('download'), download.click()]);
    expect(dl.suggestedFilename()).toBe(file);

    // The next step appears, still with no email box, and the link stays.
    await expect(page.getByText(NEXT_STEP, { exact: true })).toBeVisible();
    await expect(page.getByText(SIGNED_IN, { exact: true })).toBeVisible();
    await expect(page.locator('input[type="email"]')).toHaveCount(0);
    await expect(download).toBeVisible();
    const cta = page.getByRole('link', { name: 'Try logging a note' });
    await expect(cta).toHaveCount(1);
    const href = new URL((await cta.getAttribute('href'))!);
    expect(href.origin).toBe('https://app.getshorthandapp.com');
    expect(href.searchParams.get('demo')).toBe('true');
    expect(href.searchParams.get('lp')).toBe(`/blog/${slug}`);

    // The button is its own event, and does not repeat the download's.
    await page.route('https://app.getshorthandapp.com/**', (route) => route.fulfill({ body: 'app stand-in' }));
    await cta.click();
    await page.waitForURL(/app\.getshorthandapp\.com/);
    const clicks = captured.filter((e) => e[1] === 'cta_click');
    expect(clicks.map((e) => [e[2].cta_source, e[2].cta_destination])).toEqual([[source, 'post-download-note']]);
    expect(captured.filter((e) => e[1] === 'resource_download')).toHaveLength(1);

    const event = captured.find((e) => e[1] === 'resource_download');
    expect(event, 'resource_download should fire').toBeTruthy();
    expect(event![2].resource_source).toBe(source);
    expect(event![2].resource_asset).toBe(`/${file}`);
    expect(event![2].resource_page).toBe(`/blog/${slug}`);
  });
}

test('/resources: every PDF card downloads, then offers the same next step under that card only', async ({ page, request }) => {
  await page.goto('/resources');
  const links = page.locator('a[download]');
  const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')!));
  expect(new Set(hrefs).size).toBe(hrefs.length);
  for (const { slug, file } of PLACEMENTS) {
    // These two cards lead to the post, which has the download.
    if (['abc-data-examples', 'anecdotal-records-examples'].includes(slug)) continue;
    expect(hrefs).toContain(`/${file}`);
  }
  for (const href of hrefs) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
    expect(res.headers()['content-type'], href).toContain('application/pdf');
  }

  const link = page.locator('a[href="/iep-meeting-notes-sheet.pdf"]');
  const [dl] = await Promise.all([page.waitForEvent('download'), link.click()]);
  expect(dl.suggestedFilename()).toBe('iep-meeting-notes-sheet.pdf');
  await expect(page.getByText(NEXT_STEP, { exact: true })).toHaveCount(1);
  await expect(page.getByText(SIGNED_IN, { exact: true })).toHaveCount(1);
  await expect(page.locator('form, input')).toHaveCount(0);
});

test('/resources: 3 columns on desktop, 2 on tablets, 1 on phones, with the buttons in a row lined up', async ({ page }) => {
  for (const [width, columns] of [[1900, 3], [1280, 3], [820, 2], [390, 1], [320, 1]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/resources');
    const layout = () =>
      page.evaluate(() => {
        const cards = [...document.querySelectorAll('h2')].map((h) => h.parentElement!).filter((c) => c.querySelector('[role="status"]'));
        return {
          lefts: cards.map((c) => Math.round(c.getBoundingClientRect().left)),
          buttonTops: cards.map((c) => Math.round(c.querySelector('a')!.getBoundingClientRect().top + scrollY)),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          clipped: cards.filter((c) => c.scrollWidth > c.clientWidth || c.scrollHeight > c.clientHeight).length,
        };
      });
    // Once as loaded, once with one card grown by a download.
    for (const grow of [false, true]) {
      if (grow) {
        await Promise.all([page.waitForEvent('download'), page.locator('a[href="/positive-parent-phone-call-planner.pdf"]').click()]);
        await expect(page.getByText(SIGNED_IN)).toBeVisible();
      }
      const { lefts, buttonTops, overflow, clipped } = await layout();
      expect(lefts).toHaveLength(15);
      expect(new Set(lefts).size, `columns at ${width}`).toBe(columns);
      for (let i = 0; i < 15; i += columns) expect(new Set(buttonTops.slice(i, i + columns)).size, `row at ${i}, ${width}`).toBe(1);
      expect([overflow, clipped], `overflow at ${width}`).toEqual([0, 0]);
    }
  }
});
