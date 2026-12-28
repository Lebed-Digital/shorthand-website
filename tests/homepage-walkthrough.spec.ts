import { test, expect, type Page } from '@playwright/test';

/**
 * The full walkthrough video at /#walkthrough: hidden on an ordinary homepage
 * visit, shown to visitors who follow a link to it, loads nothing from YouTube
 * until clicked. The vertical FeatureVideo embeds are unchanged.
 */

type GtagCall = [string, string, Record<string, unknown>];

/** Captures gtag calls the same way tests/generator-analytics.spec.ts does. */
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

function eventsNamed(captured: GtagCall[], name: string): Record<string, unknown>[] {
  return captured.filter((c) => c[0] === 'event' && c[1] === name).map((c) => c[2]);
}

/** Records every request to a YouTube player domain and answers it locally. */
async function recordYouTube(page: Page): Promise<string[]> {
  const hits: string[] = [];
  await page.route(/youtube(-nocookie)?\.com/, async (route) => {
    hits.push(route.request().url());
    await route.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' });
  });
  return hits;
}

async function ratio(page: Page, selector: string): Promise<number> {
  const box = await page.locator(selector).first().boundingBox();
  return box!.width / box!.height;
}

const FRAME = '#walkthrough .video-frame-wrap';

test('an ordinary homepage visit has no walkthrough and loads no thumbnail', async ({ page }) => {
  const thumbs: string[] = [];
  page.on('request', (r) => { if (r.url().includes('ytimg.com')) thumbs.push(r.url()); });
  await page.goto('/');
  await page.getByRole('heading', { name: 'Questions from the classroom.' }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(page.locator(FRAME)).toHaveCount(0);
  expect((await page.locator('#walkthrough').boundingBox())!.height).toBe(0);
  expect(thumbs).toEqual([]);
});

test('walkthrough player does not load until clicked, then plays and fires video_play', async ({ page }) => {
  const events = await captureEvents(page);
  const youtube = await recordYouTube(page);

  await page.goto('/#walkthrough');
  const section = page.locator('#walkthrough');
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole('button', { name: 'Play ShortHand full walkthrough' })).toBeVisible();

  expect(await ratio(page, FRAME)).toBeCloseTo(16 / 9, 1);
  await expect(section.locator('iframe')).toHaveCount(0);
  expect(youtube).toEqual([]);
  expect(eventsNamed(events, 'video_play')).toEqual([]);

  await section.getByRole('button', { name: 'Play ShortHand full walkthrough' }).click();

  await expect(section.locator('iframe')).toHaveAttribute(
    'src',
    /youtube-nocookie\.com\/embed\/FGeXjIG_c8c\?autoplay=1/
  );
  expect(eventsNamed(events, 'video_play')).toEqual([
    { video_id: 'FGeXjIG_c8c', video_placement: 'homepage_walkthrough' },
  ]);
});

// --- The two links on the homepage itself ---------------------------------------

const LINKS = {
  hero: (page: Page) => page.locator('main').getByRole('link', { name: 'Watch the full walkthrough (6 min)', exact: true }),
  footer: (page: Page) => page.locator('footer').getByRole('link', { name: 'Walkthrough', exact: true }),
};
/** Waits for the page's smooth scrolling to end. Without it, goBack() mid-scroll does not
 *  return to the old position, on any link here: Chrome drops that restore. */
const settle = (page: Page) => page.evaluate(() => new Promise<void>((done) => {
  let y = window.scrollY, still = 0;
  const tick = () => { still = window.scrollY === y ? still + 1 : 0; y = window.scrollY; if (still > 20) done(); else requestAnimationFrame(tick); };
  tick();
}));
/** The section is at the top of the window, less the page's 20px scroll padding. The 60px allows for the page
 *  settling by a few lines while it scrolls; opening or closing the video moves it about 470px. */
async function expectAt(page: Page, id: string) {
  await expect.poll(() => page.locator(`#${id}`).evaluate((el) => Math.abs(el.getBoundingClientRect().top - 20))).toBeLessThan(60);
  await settle(page);
}

for (const device of ['mouse', 'keyboard', 'touch'] as const) {
  test.describe(`homepage walkthrough links by ${device}`, () => {
    test.use(device === 'touch' ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : {});

    for (const place of ['hero', 'footer'] as const) {
      test(`${place} link shows the video, works again, and goes back`, async ({ page }) => {
        const events = await captureEvents(page);
        const youtube = await recordYouTube(page);
        const clicks = () => eventsNamed(events, 'cta_click');
        const sent = { cta_source: 'homepage', cta_destination: `${place}_walkthrough`, link_url: '#walkthrough', cta_page: '/' };
        const link = LINKS[place](page);
        const activate = async () => {
          if (device === 'keyboard') await link.focus();
          else await link.scrollIntoViewIfNeeded();
          await settle(page);
          await (device === 'touch' ? link.tap() : device === 'keyboard' ? page.keyboard.press('Enter') : link.click());
        };

        await page.goto('/?utm_source=test');
        await expect(page.locator(FRAME)).toHaveCount(0);
        await activate();

        // The address keeps its query, the video is in view and next in line for Tab.
        await expect(page).toHaveURL(/\/\?utm_source=test#walkthrough$/);
        await expect(page.locator(FRAME)).toBeInViewport();
        await expectAt(page, 'walkthrough');
        await expect(page.locator('#walkthrough')).toBeFocused();
        const play = page.locator('#walkthrough').getByRole('button', { name: 'Play ShortHand full walkthrough' });
        await page.keyboard.press('Tab');
        await expect(play).toBeFocused();
        expect(clicks()).toEqual([sent]);

        // The address already ends in #walkthrough.
        await activate();
        await expectAt(page, 'walkthrough');
        await expect(page.locator('#walkthrough')).toBeFocused();
        expect(clicks()).toEqual([sent, sent]);

        // Nothing has been played or asked of YouTube's player.
        expect(youtube).toEqual([]);
        expect(eventsNamed(events, 'video_play')).toEqual([]);

        await page.goBack();
        await expect(page).toHaveURL(/\/\?utm_source=test$/);
        await expect(page.locator(FRAME)).toHaveCount(0);
        await expect(link).toBeInViewport();
        await page.goForward();
        await expect(page.locator(FRAME)).toBeInViewport();
        expect(clicks()).toHaveLength(2);
      });
    }
  });
}

test('the hero link sits between the store badges and the recognition lines', async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const [badge, link, recognition] = await Promise.all([page.getByRole('link', { name: 'Get it on Google Play' }), LINKS.hero(page), page.locator('#recognition')].map((l) => l.boundingBox()));
    expect(link!.y).toBeGreaterThanOrEqual(badge!.y + badge!.height);
    expect(link!.y + link!.height).toBeLessThanOrEqual(recognition!.y);
    expect(link!.height).toBe(44); // one line, and big enough to tap
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

for (const width of [390, 1440]) {
  test(`with the walkthrough open, the top bar links land on their sections at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await LINKS.hero(page).click();
    await expect(page.locator(FRAME)).toBeInViewport();
    for (const [name, id] of [['How it works', 'story'], ['Features', 'features'], ['Pricing', 'pricing']]) {
      if (width === 390) await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
      await expectAt(page, id);
    }
    await page.getByRole('link', { name: 'Try the free demo' }).first().click();
    await expect(page.getByRole('button', { name: 'Log a note for Biscuit' })).toBeFocused();
    await LINKS.footer(page).click();
    await expectAt(page, 'walkthrough');
  });
}

for (const width of [390, 1440]) {
  test(`Back from another page returns to the walkthrough at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await LINKS.hero(page).click();
    await page.locator('footer').getByRole('link', { name: 'Press & Mentions' }).click();
    await expect(page).toHaveURL(/\/press$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/#walkthrough$/);
    await expect(page.locator(FRAME)).toBeVisible();
    await page.goBack();
    await expect(page.locator(FRAME)).toHaveCount(0);
    await expect(LINKS.hero(page)).toBeVisible();
  });
}

test('opened after a top bar link, the walkthrough hides again on Back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Pricing' }).click();
  await expectAt(page, 'pricing');
  await LINKS.footer(page).click();
  await expectAt(page, 'walkthrough');
  await page.goBack();
  await expect(page).toHaveURL(/#pricing$/);
  await expect(page.locator(FRAME)).toHaveCount(0);
  await expectAt(page, 'pricing');
  // The same address again, but asked for while the video is open: it stays.
  await page.goForward();
  await expectAt(page, 'walkthrough');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Pricing' }).click();
  await expectAt(page, 'pricing');
  await expect(page.locator(FRAME)).toHaveCount(1);
});

test('a playing walkthrough keeps playing when the visitor follows another link on the page', async ({ page }) => {
  const events = await captureEvents(page);
  await recordYouTube(page);
  await page.goto('/');
  await LINKS.hero(page).click();
  await page.locator(FRAME).getByRole('button').click();
  const player = await page.locator(`${FRAME} iframe`).elementHandle();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Pricing' }).click();
  await expect(page).toHaveURL(/#pricing$/);
  await LINKS.footer(page).click();
  await expectAt(page, 'walkthrough');
  expect(await player!.evaluate((el) => el.isConnected)).toBe(true);
  expect(eventsNamed(events, 'video_play')).toHaveLength(1);
});

test('/how-it-works redirects to the walkthrough', async ({ request }) => {
  const res = await request.get('/how-it-works', { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(res.headers().location).toBe('/#walkthrough');
});

test('ClassDojo alternative page links to the walkthrough', async ({ page }) => {
  await page.goto('/classdojo-alternative');
  await page.getByRole('link', { name: 'Want to see it first? Watch the 6-minute walkthrough.' }).click();

  await expect(page).toHaveURL(/\/#walkthrough$/);
  await expect(page.locator('#walkthrough h2')).toBeInViewport();
});

test('existing vertical feature videos keep the 9:16 layout and click-to-play behavior', async ({ page }) => {
  const youtube = await recordYouTube(page);
  await page.goto('/features/quick-note');

  const frame = page.locator('.video-frame-wrap').first();
  await expect(frame).toBeVisible();
  expect(await ratio(page, '.video-frame-wrap')).toBeCloseTo(9 / 16, 1);
  expect((await frame.boundingBox())!.width).toBeLessThanOrEqual(360);
  await expect(frame).not.toHaveClass(/video-frame-wrap--wide/);
  // Thumbnail loading is untouched on vertical embeds (no lazy attribute added).
  await expect(frame.locator('img')).not.toHaveAttribute('loading', /.*/);
  await expect(frame.locator('iframe')).toHaveCount(0);
  expect(youtube).toEqual([]);

  await frame.getByRole('button').click();
  await expect(frame.locator('iframe')).toHaveAttribute('src', /7fQrX5eHAsc\?autoplay=1.*controls=0/);
});

// --- Safari / mobile: player API path -----------------------------------------

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

/** Stand-in for youtube.com/iframe_api: records what FeatureVideo asks for, then "plays". */
const FAKE_API = `window.YT = { ready: (cb) => cb(), Player: function (el, opts) {
  window.__yt = { videoId: opts.videoId, host: opts.host, playerVars: opts.playerVars };
  const f = document.createElement('iframe');
  f.src = opts.host + '/embed/' + opts.videoId;
  el.replaceWith(f);
  opts.events.onReady({ target: { playVideo: () => { window.__yt.played = true; } } });
} };`;

async function fakePlayerApi(page: Page): Promise<string[]> {
  const hits: string[] = [];
  await page.route(/youtube(-nocookie)?\.com/, (route) => {
    const url = route.request().url();
    hits.push(url);
    const api = url.includes('/iframe_api');
    return route.fulfill({ status: 200, contentType: api ? 'text/javascript' : 'text/html', body: api ? FAKE_API : '<html></html>' });
  });
  return hits;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ytState = (page: Page) => page.evaluate(() => (window as any).__yt);

test.describe('Safari and mobile (one tap to play)', () => {
  test.use({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844 } });

  test('one tap loads the player API only then, and starts playback', async ({ page }) => {
    const events = await captureEvents(page);
    const youtube = await fakePlayerApi(page);

    await page.goto('/#walkthrough');
    const play = page.locator('#walkthrough').getByRole('button', { name: 'Play ShortHand full walkthrough' });
    await expect(play).toBeVisible();
    expect(youtube).toEqual([]);

    await play.click();

    await expect.poll(async () => (await ytState(page))?.played).toBe(true);
    expect(await ytState(page)).toMatchObject({
      videoId: 'FGeXjIG_c8c',
      host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 1, playsinline: 1 },
    });
    const iframe = (await page.locator(`${FRAME} iframe`).boundingBox())!;
    expect(iframe.width).toBeGreaterThan((await page.locator(FRAME).boundingBox())!.width - 4);
    expect(eventsNamed(events, 'video_play')).toHaveLength(1);
  });

  test('vertical feature videos keep controls hidden on this path', async ({ page }) => {
    await fakePlayerApi(page);
    await page.goto('/features/quick-note');
    await page.locator('.video-frame-wrap').first().getByRole('button').click();

    await expect.poll(async () => (await ytState(page))?.played).toBe(true);
    expect((await ytState(page)).playerVars).toMatchObject({ controls: 0 });
  });

  test('falls back to the plain embed if the player API script is blocked', async ({ page }) => {
    await page.route(/youtube\.com\/iframe_api/, (route) => route.abort());
    await page.route(/youtube-nocookie\.com/, (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' })
    );

    await page.goto('/#walkthrough');
    await page.locator('#walkthrough').getByRole('button', { name: 'Play ShortHand full walkthrough' }).click();

    await expect(page.locator(`${FRAME} iframe`)).toHaveAttribute('src', /FGeXjIG_c8c\?autoplay=1/);
  });
});

test.describe('phone width', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('walkthrough fits the screen at 16:9', async ({ page }) => {
    await page.goto('/#walkthrough');
    const frame = page.locator(FRAME);
    await expect(frame).toBeInViewport();

    const box = (await frame.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
  });

  test('the blog menu link "Walkthrough" lands on the walkthrough', async ({ page }) => {
    await page.goto('/blog/welcome-letter-to-parents-from-teacher');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('.nav-mobile-menu').getByRole('link', { name: 'Walkthrough' }).click();
    await expect(page).toHaveURL(/\/#walkthrough$/);
    await expect(page.locator(FRAME)).toBeInViewport();
  });

  test('the ClassDojo link lands on the walkthrough', async ({ page }) => {
    await page.goto('/classdojo-alternative');
    await page.getByRole('link', { name: 'Want to see it first? Watch the 6-minute walkthrough.' }).click();
    await expect(page.locator(FRAME)).toBeInViewport();
  });
});
