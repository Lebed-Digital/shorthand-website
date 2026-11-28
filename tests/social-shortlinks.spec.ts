import { test, expect } from '@playwright/test';

// Social profile shortlinks in next.config.ts. Each one sends a visitor straight into the app's guided
// demo with its own utm_source, which the app's App.tsx freezes into first_touch_attribution at signup.
const APP = 'https://app.getshorthandapp.com/';
const SHORTLINKS: Record<string, string> = {
  '/ig': 'instagram',
  '/tt': 'tiktok',
  '/yt': 'youtube',
  '/fb': 'facebook',
  '/th': 'threads',
  '/sub': 'substack',
  '/x': 'twitter',
  '/li': 'linkedin',
};

for (const [path, source] of Object.entries(SHORTLINKS)) {
  test(`${path} redirects to the guided demo with utm_source=${source}`, async ({ request }) => {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    const url = new URL(res.headers().location);
    expect(url.origin + url.pathname).toBe(APP);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      demo: 'true',
      utm_source: source,
      utm_medium: 'organic_social',
      utm_campaign: 'guided_demo',
    });
  });
}
