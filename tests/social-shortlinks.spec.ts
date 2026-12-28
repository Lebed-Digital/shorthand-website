import { test, expect, type Page, type APIRequestContext } from '@playwright/test';

// Social shortlinks in next.config.ts. The five bio links land on the homepage with their UTMs;
// /sub, /x and /li still go straight into the app's guided demo. Either way the app freezes
// utm_source into first_touch_attribution at signup.
const BIO_LINKS: Record<string, string> = {
  '/ig': 'instagram',
  '/tt': 'tiktok',
  '/yt': 'youtube',
  '/fb': 'facebook',
  '/th': 'threads',
};
const DEMO_LINKS: Record<string, string> = {
  '/sub': 'substack',
  '/x': 'twitter',
  '/li': 'linkedin',
};

async function redirectTarget(request: APIRequestContext, path: string) {
  const res = await request.get(path, { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  return new URL(res.headers().location, 'http://localhost:3000');
}

for (const [path, source] of Object.entries(BIO_LINKS)) {
  test(`${path} lands on the homepage with utm_source=${source}`, async ({ request }) => {
    const url = await redirectTarget(request, path);
    expect(url.origin + url.pathname).toBe('http://localhost:3000/');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      utm_source: source,
      utm_medium: 'organic_social',
      utm_campaign: 'bio_link',
    });
  });
}

for (const [path, source] of Object.entries(DEMO_LINKS)) {
  test(`${path} still goes to the guided demo with utm_source=${source}`, async ({ request }) => {
    const url = await redirectTarget(request, path);
    expect(url.origin + url.pathname).toBe('https://app.getshorthandapp.com/');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      demo: 'true',
      utm_source: source,
      utm_medium: 'organic_social',
      utm_campaign: 'guided_demo',
    });
  });
}

test('a bio link with its own query keeps one utm_source and passes the rest through', async ({ request }) => {
  const url = await redirectTarget(request, '/ig?utm_source=foo&fbclid=abc');
  expect(url.searchParams.getAll('utm_source')).toEqual(['instagram']);
  expect(url.searchParams.get('fbclid')).toBe('abc');
});

// --- The attribution journey: bio link -> homepage -> another page -> app ---

const APP = /^https:\/\/app\.getshorthandapp\.com\//;

function expectInstagram(href: string | null, lp: string) {
  const q = new URL(href!).searchParams;
  expect(q.get('utm_source')).toBe('instagram');
  expect(q.get('utm_medium')).toBe('organic_social');
  expect(q.get('utm_campaign')).toBe('bio_link');
  expect(q.get('lp')).toBe(lp);
}

// The homepage's top bar link to the app.
const appLink = (page: Page) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Sign in' });

// Never reach production: answer every app request with a blank page.
async function stubApp(page: Page) {
  await page.context().route(APP, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<p>app</p>' }));
}

test('the homepage app links carry the bio-link UTMs before they are clicked', async ({ page }) => {
  await page.goto('/ig');
  const signIn = appLink(page);
  await expect(signIn).toHaveAttribute('href', /utm_source=instagram/);
  expectInstagram(await signIn.getAttribute('href'), '/');

  await page.getByRole('button', { name: 'Log a note for Comet', exact: true }).click();
  const demo = page.getByRole('link', { name: /More options are in the full app/ });
  await expect(demo).toHaveAttribute('href', /demo=true/);
  expectInstagram(await demo.getAttribute('href'), '/');
});

test('the UTMs survive client-side navigation to a feature page and a normal click', async ({ page }) => {
  await stubApp(page);
  await page.goto('/ig');
  await page.getByRole('link', { name: /^Parent Communication Log/ }).click();
  await expect(page).toHaveURL(/\/features\/parent-communication-log$/);
  const cta = page.locator('a[href^="https://app.getshorthandapp.com"]').first();
  await expect(cta).toHaveAttribute('href', /utm_source=instagram/);
  const [request] = await Promise.all([page.waitForRequest(APP), cta.click()]);
  expectInstagram(request.url(), '/features/parent-communication-log');
});

test('a modified click opens the attributed link in a new tab and leaves this one alone', async ({ page }) => {
  await stubApp(page);
  await page.goto('/ig');
  const signIn = appLink(page);
  await expect(signIn).toHaveAttribute('href', /utm_source=instagram/);
  const [request] = await Promise.all([page.context().waitForEvent('request', (r) => APP.test(r.url())), signIn.click({ modifiers: ['ControlOrMeta'] })]);
  expectInstagram(request.url(), '/');
  expect(new URL(page.url()).pathname).toBe('/');
});

test('a plain app link (blog nav) carries the stored UTMs after a full page load', async ({ page }) => {
  await page.goto('/ig');
  await expect(appLink(page)).toHaveAttribute('href', /utm_source=instagram/);
  await page.goto('/blog');
  const nav = page.locator('a.btn-primary', { hasText: 'Get ShortHand' }).first();
  await expect(nav).toHaveAttribute('href', /utm_source=instagram/);
  expectInstagram(await nav.getAttribute('href'), '/blog');
});

test('the first touch wins over a later tagged arrival in the same tab', async ({ page }) => {
  await page.goto('/ig');
  await expect(appLink(page)).toHaveAttribute('href', /utm_source=instagram/);
  await page.goto('/behavior');
  await expect(page).toHaveURL(/utm_source=social/);
  const nav = page.locator('a[href^="https://app.getshorthandapp.com"]').first();
  await expect(nav).toHaveAttribute('href', /utm_source=instagram/);
});

test('a visitor with no UTMs gets lp only', async ({ page }) => {
  await page.goto('/');
  const signIn = appLink(page);
  await expect(signIn).toHaveAttribute('href', /lp=%2F/);
  expect(new URL((await signIn.getAttribute('href'))!).searchParams.get('utm_source')).toBeNull();
});
