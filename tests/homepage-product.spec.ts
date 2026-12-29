import { test, expect, type Page } from '@playwright/test';
import { features } from '../components/FeatureNav';

/** The homepage (app/page.tsx), except its editable letter: tests/quick-note-home.spec.ts. */

const APP = /^https:\/\/(app\.getshorthandapp|apps\.apple|play\.google|www\.techlearning|honorlyai)\.com\//;

/** Answers every outside link with a blank page and records GA4 calls. */
async function sandbox(page: Page) {
  const cta: Record<string, unknown>[] = [];
  await page.context().route(APP, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<p>outside</p>' }));
  await page.exposeFunction('__recordEvent', (args: [string, string, Record<string, unknown>]) => { if (args[1] === 'cta_click') cta.push(args[2]); });
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).gtag = (...args: unknown[]) => (window as any).__recordEvent(JSON.parse(JSON.stringify(args)));
  });
  return cta;
}

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`homepage grid and layout work at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Little notes\.\s*Big picture\./);
    await page.screenshot({ path: testInfo.outputPath('homepage.png'), fullPage: true });
    await page.getByRole('button', { name: 'Log a note for Comet', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'On Task', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Log a note for Comet, note logged', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    // The main button is as wide as the two store badges, its 3px shadow included.
    const hero = page.locator('main section').first();
    const [button, apple, play] = await Promise.all([
      hero.getByRole('link', { name: 'Try the free demo' }).boundingBox(),
      hero.getByRole('link', { name: 'Download on the App Store' }).boundingBox(),
      hero.getByRole('link', { name: 'Get it on Google Play' }).boundingBox(),
    ]);
    expect(Math.abs(button!.x - apple!.x)).toBeLessThan(1);
    expect(Math.abs(button!.x + button!.width + 3 - (play!.x + play!.width))).toBeLessThan(1);
  });
}

test('every feature is one link that fills its entry', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('#features li > a');
  await expect(links).toHaveCount(features.length);
  for (const [i, f] of features.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', `/features/${f.slug}`);
    await expect(links.nth(i).locator('b')).toHaveText(f.label);
    await expect(links.nth(i).locator('span')).not.toBeEmpty();
  }
  const entry = page.locator('#features li').first();
  const box = (await entry.boundingBox())!;
  await entry.click({ position: { x: box.width - 6, y: box.height - 6 } });
  await expect(page).toHaveURL(/\/features\/quick-note$/);
});

test('every link inside the page has a target', async ({ page }) => {
  await page.goto('/');
  const missing = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].map((a) => a.hash).filter((h) => !document.querySelector(h)));
  expect(missing).toEqual([]);
  // Linked from other pages, the blog and next.config.ts redirects.
  for (const id of ['features', 'note-home', 'walkthrough', 'pricing', 'faq', 'recognition']) await expect(page.locator(`#${id}`)).toHaveCount(1);
});

test('"Try the free demo" goes to the first student in the grid', async ({ page }) => {
  const cta = await sandbox(page);
  await page.goto('/');
  for (const [name, label] of [['Try free demo', 'nav_quick_grid'], ['Try the free demo', 'hero_quick_grid']]) {
    await page.getByRole('link', { name }).first().click();
    await expect(page.getByRole('button', { name: 'Log a note for Biscuit' })).toBeFocused();
    expect(cta.at(-1)).toMatchObject({ cta_source: 'homepage', cta_destination: label, link_url: '#demo' });
  }
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.getByRole('link', { name: 'Try the free demo' }).last().click();
  await expect(page.getByRole('button', { name: 'Log a note for Biscuit' })).toBeInViewport();
  expect(cta.at(-1)).toMatchObject({ cta_destination: 'closing_quick_grid' });
});

test('with a student open, "Try the free demo" goes to the open sheet', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 320 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Log a note for Comet', exact: true }).click();
  await page.getByRole('link', { name: 'Try the free demo' }).last().click();
  const sheet = page.getByRole('dialog');
  await expect(sheet).toBeFocused();
  await expect(sheet.getByRole('heading', { name: 'Comet' })).toBeInViewport();
});

for (const width of [821, 940, 941, 1024, 1220, 1221, 1280]) {
  test(`top bar controls never overlap or leave the page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible({ visible: width > 1220 });
    await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible({ visible: width <= 1220 });
    // scrollWidth: a squeezed name spills out of its own box.
    const boxes = await page.locator('header > div > *').evaluateAll((els) => els.map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.width).map(({ el, r }) => [r.left, Math.max(r.right, r.left + el.scrollWidth)]));
    for (let i = 1; i < boxes.length; i++) expect(boxes[i][0]).toBeGreaterThanOrEqual(boxes[i - 1][1]);
    expect(boxes.at(-1)![1]).toBeLessThanOrEqual(width);
  });
}

test('the behavior apps post still leads to the editable family message', async ({ page }) => {
  await page.goto('/blog/best-behavior-tracking-apps-for-teachers-2026');
  await page.getByRole('link', { name: 'Try the guided example on the homepage' }).click();
  await expect(page).toHaveURL(/\/#note-home$/);
  await expect(page.locator('#note-home')).toBeInViewport();
});

test('store, sign-in and press links open the real addresses', async ({ page }) => {
  const cta = await sandbox(page);
  for (const [name, url, label] of [
    ['Sign in', 'https://app.getshorthandapp.com/?lp=%2F', 'nav_sign_in'],
    ['Start my free classroom', 'https://app.getshorthandapp.com/?signup=1&lp=%2F', 'hero_start_free_classroom'],
    ['Download on the App Store', 'https://apps.apple.com/us/app/shorthand-for-teachers/id6811725040', 'app_store_badge'],
    ['Get it on Google Play', 'https://play.google.com/store/apps/details?id=com.lebeddigital.shorthand', 'google_play_badge'],
  ]) {
    await page.goto('/');
    await page.getByRole('link', { name }).click();
    await expect(page).toHaveURL(url);
    expect(cta.at(-1)).toMatchObject({ cta_source: 'homepage', cta_destination: label });
  }
  await page.goto('/');
  for (const [name, url] of [
    ['Tech & Learning’s Edtech Show & Tell', 'https://www.techlearning.com/learning/edtech/edtech-show-and-tell-november-2026'],
    ['Honorly K-12 AI Index', 'https://honorlyai.com/ai-index/family-communication/shorthand'],
  ]) {
    const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('link', { name }).click()]);
    await expect(popup).toHaveURL(url);
    await popup.close();
  }
});

for (const width of [390, 1440]) {
  test(`Tools, Resources and Press are linked from the homepage at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    const menu = page.getByRole('button', { name: 'Menu' });
    if (width === 390) await menu.click();
    await expect(nav.getByRole('link')).toHaveText(['How it works', 'Features', 'Pricing', 'Blog', 'Tools', 'Resources', 'FAQ', 'Sign in']);
    await expect(page.locator('footer').getByRole('link')).toHaveText(['ShortHand', 'Walkthrough', 'Free tools', 'Resources', 'Blog', 'For schools', 'Press & Mentions', 'Support', 'Privacy', 'Terms']);
    for (const [area, name, path] of [['nav', 'Tools', '/tools'], ['nav', 'Resources', '/resources'], ['footer', 'Free tools', '/tools'], ['footer', 'Resources', '/resources'], ['footer', 'Press & Mentions', '/press']]) {
      await page.goto('/');
      if (area === 'nav' && width === 390) await menu.click();
      await (area === 'nav' ? nav : page.locator('footer')).getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
  });
}

test('phone menu: Blog is in it, Escape closes it, a link closes it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav).toBeHidden();
  await menu.click();
  await expect(nav.getByRole('link', { name: 'How it works' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await nav.getByRole('link', { name: 'Pricing' }).click();
  await expect(nav).toBeHidden();
  await expect(page.locator('#pricing')).toBeInViewport();
  await menu.click();
  await nav.getByRole('link', { name: 'Blog' }).click();
  await expect(page).toHaveURL(/\/blog$/);
});

test('phone menu closes when Tab leaves the top bar', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await page.getByRole('button', { name: 'Menu' }).press('Enter');
  await expect(nav.getByRole('link', { name: 'How it works' })).toBeFocused();
  for (let i = 0; i < 9; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
  await expect(nav).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(nav).toBeHidden();
});

test('the pencil plays once, settles, and replays on click', async ({ page }) => {
  await page.goto('/');
  const pencil = page.getByRole('button', { name: 'Play the pencil’s walk again' });
  await expect(pencil).toHaveCount(1); // the other size is hidden
  const pose = () => pencil.locator('[data-part="body"]').getAttribute('transform');
  const rest = 'translate(90 125) rotate(10) scale(0.89) translate(-101 -145)';
  await expect.poll(pose, { timeout: 8000 }).not.toBe(rest);
  await expect.poll(pose, { timeout: 8000 }).toBe(rest);
  await pencil.click();
  await expect.poll(pose, { intervals: [50] }).not.toBe(rest);
  await expect.poll(pose, { timeout: 8000 }).toBe(rest);
});

test('reduced motion: the pencil stands still with nothing to replay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const pencil = page.getByRole('button', { name: 'Play the pencil’s walk again' });
  await expect(pencil).toBeDisabled();
  await page.waitForTimeout(600);
  expect(await pencil.locator('[data-part="body"]').getAttribute('transform')).toBe('translate(90 125) rotate(10) scale(0.89) translate(-101 -145)');
});

test('title, description, canonical and share image are unchanged', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('ShortHand | The Teacher\'s Assistant for Parent Communication & Behavior Notes');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https:\/\/getshorthandapp\.com\/?$/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image-v2\.png$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/);
  const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((el) => JSON.parse(el.textContent!)['@type']));
  expect(types.sort()).toEqual(['Organization', 'SoftwareApplication']);
  expect(await page.locator('body').innerText()).not.toContain('—');
});

test('tools groups prompts separately and offers the demo', async ({ page }) => {
  await page.goto('/tools');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Prompts to use with ChatGPT' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Try the Free Demo' })).toHaveAttribute('href', /demo=true/);
});
