import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withAttribution } from './attribution.ts';

test('appends the current pathname as lp to an app link with no query string', () => {
  const result = withAttribution('https://app.getshorthandapp.com?demo=true', '/blog/best-classdojo-alternatives-2026', '');
  const url = new URL(result);
  assert.equal(url.searchParams.get('lp'), '/blog/best-classdojo-alternatives-2026');
  assert.equal(url.searchParams.get('demo'), 'true');
});

test('forwards utm_source/medium/campaign from the current page', () => {
  const result = withAttribution(
    'https://app.getshorthandapp.com',
    '/blog/best-classdojo-alternatives-2026',
    '?utm_source=instagram&utm_medium=organic_social&utm_campaign=guided_demo'
  );
  const url = new URL(result);
  assert.equal(url.searchParams.get('utm_source'), 'instagram');
  assert.equal(url.searchParams.get('utm_medium'), 'organic_social');
  assert.equal(url.searchParams.get('utm_campaign'), 'guided_demo');
  assert.equal(url.searchParams.get('lp'), '/blog/best-classdojo-alternatives-2026');
});

test('does not overwrite a UTM already present on the destination href', () => {
  const result = withAttribution(
    'https://app.getshorthandapp.com?demo=true&utm_source=tiktok&utm_medium=organic_social&utm_campaign=guided_demo',
    '/blog/some-other-post',
    '?utm_source=google&utm_medium=organic'
  );
  const url = new URL(result);
  assert.equal(url.searchParams.get('utm_source'), 'tiktok');
});

test('leaves non-app links untouched', () => {
  const href = 'https://example.com/whatever';
  assert.equal(withAttribution(href, '/blog/some-post', '?utm_source=google'), href);
});

test('does not crash on a malformed href', () => {
  assert.equal(withAttribution('not a url', '/blog/some-post', ''), 'not a url');
});

const SOCIAL = 'utm_source=instagram&utm_medium=organic_social&utm_campaign=bio_link';

test('the stored first-touch set beats the current page UTMs', () => {
  const url = new URL(withAttribution('https://app.getshorthandapp.com?demo=true', '/blog/x', '?utm_source=social&utm_medium=organic_social&utm_campaign=report_card_behavior', SOCIAL));
  assert.equal(url.searchParams.get('utm_source'), 'instagram');
  assert.equal(url.searchParams.get('utm_campaign'), 'bio_link');
});

test('the stored set is used on a page with no UTMs', () => {
  const url = new URL(withAttribution('https://app.getshorthandapp.com?demo=true', '/features/quick-note', '', SOCIAL));
  assert.equal(url.searchParams.get('utm_source'), 'instagram');
  assert.equal(url.searchParams.get('utm_medium'), 'organic_social');
  assert.equal(url.searchParams.get('lp'), '/features/quick-note');
});

test('UTMs on the href win as a whole set, never mixed with stored ones', () => {
  const url = new URL(withAttribution('https://app.getshorthandapp.com?utm_source=newsletter', '/', '', SOCIAL));
  assert.equal(url.searchParams.get('utm_source'), 'newsletter');
  assert.equal(url.searchParams.get('utm_medium'), null);
  assert.equal(url.searchParams.get('utm_campaign'), null);
});

test('a partial current-page set is not filled in from anywhere else', () => {
  const url = new URL(withAttribution('https://app.getshorthandapp.com', '/', '?utm_source=facebook', null));
  assert.equal(url.searchParams.get('utm_source'), 'facebook');
  assert.equal(url.searchParams.get('utm_medium'), null);
});

test('running it twice changes nothing', () => {
  const once = withAttribution('https://app.getshorthandapp.com?demo=true', '/', '', SOCIAL);
  assert.equal(withAttribution(once, '/about', '?utm_source=other', null), once);
});
