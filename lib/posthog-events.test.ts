import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BLOG_EXAMPLE_POSTS,
  CUSTOM_EVENTS,
  blogExampleType,
  captureEvent,
  classifyLinkClick,
  filterCustomEvent,
  pdfResource,
} from './posthog-events.ts';
import { fireFreebiePromptCopied, fireFreeCommentCopied, fireGenerationSuccess } from './gtag.ts';

const marketingLink = {
  hostname: 'getshorthandapp.com',
  pathname: '/blog',
  search: '',
  sameSite: true,
  inNav: false,
  inFooter: false,
  inBlogBody: false,
  inPostDownload: false,
};
const appLink = { ...marketingLink, hostname: 'app.getshorthandapp.com', pathname: '/', search: '?demo=true', sameSite: false };

const globalWithWindow = globalThis as unknown as { window?: unknown };
afterEach(() => {
  delete globalWithWindow.window;
});

// Stands up a window whose tracker records what the helpers hand it.
function recordTracked(): [string, unknown][] {
  const tracked: [string, unknown][] = [];
  globalWithWindow.window = { __shTrack: (name: string, props: unknown) => tracked.push([name, props]) };
  return tracked;
}

test('a link to the app is an app_link_clicked, located by where it sits on the page', () => {
  assert.deepEqual(classifyLinkClick(appLink), {
    name: 'app_link_clicked',
    props: { destination: 'web_app', cta_location: 'page' },
  });
  const located = (where: Partial<typeof appLink>) => classifyLinkClick({ ...appLink, ...where })?.props;
  assert.deepEqual(located({ inNav: true }), { destination: 'web_app', cta_location: 'nav' });
  assert.deepEqual(located({ inFooter: true }), { destination: 'web_app', cta_location: 'footer' });
  assert.deepEqual(located({ inBlogBody: true }), { destination: 'web_app', cta_location: 'blog_body' });
  // Shown after a download it is its own place, even inside a post.
  const afterDownload = located({ inBlogBody: true, inPostDownload: true })!;
  assert.deepEqual(afterDownload, { destination: 'web_app', cta_location: 'post_download' });
  assert.deepEqual(filterCustomEvent({ event: 'app_link_clicked', properties: { ...afterDownload } })?.properties, afterDownload);
});

test("only ShortHand's own Play Store listing counts as an app link", () => {
  const store = { ...appLink, hostname: 'play.google.com', pathname: '/store/apps/details' };
  assert.deepEqual(classifyLinkClick({ ...store, search: '?id=com.lebeddigital.shorthand' })?.props, {
    destination: 'play_store',
    cta_location: 'page',
  });
  assert.equal(classifyLinkClick({ ...store, search: '?id=com.classdojo.android' }), null);
});

test("only ShortHand's own App Store listing counts as an app link", () => {
  const store = { ...appLink, hostname: 'apps.apple.com', search: '' };
  assert.deepEqual(classifyLinkClick({ ...store, pathname: '/us/app/shorthand-for-teachers/id6811725040' })?.props, {
    destination: 'app_store',
    cta_location: 'page',
  });
  assert.equal(classifyLinkClick({ ...store, pathname: '/us/app/classdojo/id552602056' }), null);
});

test('a PDF on this site is a resource_downloaded with a stable key', () => {
  assert.deepEqual(classifyLinkClick({ ...marketingLink, pathname: '/parent-teacher-conference-notes.pdf' }), {
    name: 'resource_downloaded',
    props: { resource: 'conference-notes', resource_type: 'pdf' },
  });
  assert.equal(pdfResource('/Ready_to_Send_Behavior_Emails_x7k2.pdf'), 'behavior-emails');
});

test('the blank planner and its filled-in example are counted separately, and both survive the filter', () => {
  for (const [pathname, resource] of [
    ['/positive-parent-phone-call-planner.pdf', 'positive-call-planner'],
    ['/positive-parent-phone-call-planner-example.pdf', 'positive-call-planner-example'],
  ]) {
    const hit = classifyLinkClick({ ...marketingLink, pathname });
    assert.deepEqual(hit, { name: 'resource_downloaded', props: { resource, resource_type: 'pdf' } });
    assert.deepEqual(filterCustomEvent({ event: hit!.name, properties: { ...hit!.props } })?.properties, hit!.props);
  }
});

test('every PDF in /public has its own key, and each key survives the filter', () => {
  const files = fs.readdirSync('public').filter((f) => f.endsWith('.pdf'));
  const keys = files.map((f) => pdfResource(`/${f}`));
  assert.deepEqual(files.filter((_, i) => keys[i] === 'other'), []);
  assert.equal(new Set(keys).size, files.length);
  for (const resource of keys) assert.ok((CUSTOM_EVENTS.resource_downloaded.resource as readonly string[]).includes(resource));
});

test('a PDF that is not listed is counted as "other", never by its file name', () => {
  assert.equal(pdfResource('/some-new-printable.pdf'), 'other');
  assert.equal(pdfResource('constructor'), 'other');
});

test('ordinary links, and PDFs on other sites, are not events', () => {
  assert.equal(classifyLinkClick(marketingLink), null);
  assert.equal(classifyLinkClick({ ...marketingLink, hostname: 'example.com', pathname: '/x.pdf', sameSite: false }), null);
});

test("PostHog's own events pass through the filter untouched", () => {
  const pageview = { event: '$pageview', properties: { $current_url: 'https://getshorthandapp.com/', title: 'ShortHand' } };
  assert.deepEqual(filterCustomEvent(structuredClone(pageview)), pageview);
});

test('an event name that is not on the list is dropped', () => {
  for (const event of ['cta_click', 'note_copied', 'constructor', 'toString', '']) {
    assert.equal(filterCustomEvent({ event, properties: { tool: 'welcome-letter' } }), null, event);
  }
});

// The privacy guarantee. Whatever a call site passes, only listed property
// names holding listed values survive, alongside PostHog's own properties.
test('a listed event keeps only listed properties holding listed values', () => {
  const filtered = filterCustomEvent({
    event: 'tool_output_copied',
    properties: {
      tool: 'report-card-comment',
      text: 'Maya is a kind and curious student.',
      email: 'teacher@school.edu',
      link_url: 'https://app.getshorthandapp.com/?lp=/blog',
      constructor: 'x',
      // Listed on another event, but not on this one.
      action: 'generate',
      fbclid: 'abc',
      token: 'phc_test',
      distinct_id: 'anon-1',
      utm_source: 'social',
      $current_url: 'https://getshorthandapp.com/report-card-comment-generator',
    },
  });

  assert.deepEqual(filtered?.properties, {
    tool: 'report-card-comment',
    token: 'phc_test',
    distinct_id: 'anon-1',
    utm_source: 'social',
    $current_url: 'https://getshorthandapp.com/report-card-comment-generator',
  });
});

test('a listed property holding an unlisted value is removed', () => {
  const filtered = filterCustomEvent({
    event: 'free_tool_completed',
    properties: { tool: 'Zorblaxina', action: 'generate' },
  });
  assert.deepEqual(filtered?.properties, { action: 'generate' });
});

// The practice demo uses made-up students, and still none of them, nor a chip,
// a count or a time, may ride along. The fixed demo name is all that survives.
test('the Quick Grid demo events carry only demo: quick_grid', () => {
  for (const event of ['quick_grid_demo_started', 'quick_grid_demo_completed', 'quick_grid_demo_cta_clicked']) {
    const filtered = filterCustomEvent({
      event,
      properties: {
        demo: 'quick_grid',
        student: 'Zigzag',
        tags: 'Off Task',
        elapsed_ms: '2300',
        text: 'Comet was on task',
        distinct_id: 'anon-1',
        $pathname: '/features/quick-note',
      },
    });
    assert.deepEqual(filtered?.properties, { demo: 'quick_grid', distinct_id: 'anon-1', $pathname: '/features/quick-note' }, event);
    assert.deepEqual(filterCustomEvent({ event, properties: { demo: 'pulse_grid' } })?.properties, {}, event);
  }
  assert.equal(filterCustomEvent({ event: 'quick_grid_demo_saved', properties: { demo: 'quick_grid' } }), null);
});

// The copied example is the one thing this event must never carry, and the
// post's title is a sentence, so neither can ride along.
test('a copied blog example keeps its kind and position, and nothing else', () => {
  const filtered = filterCustomEvent({
    event: 'blog_example_copied',
    properties: {
      example_type: 'email',
      example_number: '3',
      copy_method: 'text_selection',
      text: 'Hi [Parent/Guardian Name], I just wanted to share a quick highlight from today.',
      article_title: '5 Sample Emails to Parents About Student Behavior',
      $pathname: '/blog/sample-emails-to-parents-about-student-behavior',
    },
  });
  assert.deepEqual(filtered?.properties, {
    example_type: 'email',
    example_number: '3',
    copy_method: 'text_selection',
    $pathname: '/blog/sample-emails-to-parents-about-student-behavior',
  });

  const offTheList = filterCustomEvent({
    event: 'blog_example_copied',
    properties: { example_type: 'email', example_number: 'Dear families, welcome', copy_method: 'text_selection' },
  });
  assert.deepEqual(offTheList?.properties, { example_type: 'email', copy_method: 'text_selection' });
});

// A renamed or deleted post would otherwise stop being counted without any
// error to say so.
test('every blog post listed for example tracking exists', () => {
  for (const slug of Object.keys(BLOG_EXAMPLE_POSTS)) {
    assert.ok(fs.existsSync(`posts/${slug}.md`), `posts/${slug}.md is listed in BLOG_EXAMPLE_POSTS but does not exist`);
  }
});

test('a post that is not listed has no example type', () => {
  assert.equal(blogExampleType('sample-emails-to-parents-about-student-behavior'), 'email');
  assert.equal(blogExampleType('why-im-building-shorthand'), null);
  assert.equal(blogExampleType('constructor'), null);
});

test('every listed value is a short fixed word, never a sentence or a URL', () => {
  for (const table of Object.values(CUSTOM_EVENTS)) {
    for (const values of Object.values(table)) {
      for (const value of values) assert.match(value, /^[a-z0-9_-]{1,40}$/);
    }
  }
});

test('captureEvent hands the tracker the event and nothing more', () => {
  const tracked = recordTracked();
  captureEvent('tool_output_copied', { tool: 'welcome-letter' });
  assert.deepEqual(tracked, [['tool_output_copied', { tool: 'welcome-letter' }]]);
});

test('captureEvent is a no-op when PostHog is not running, and never throws', () => {
  assert.doesNotThrow(() => captureEvent('tool_output_copied', { tool: 'welcome-letter' }));
  globalWithWindow.window = {};
  assert.doesNotThrow(() => captureEvent('tool_output_copied', { tool: 'welcome-letter' }));
  globalWithWindow.window = {
    __shTrack: () => {
      throw new Error('PostHog blew up');
    },
  };
  assert.doesNotThrow(() => captureEvent('tool_output_copied', { tool: 'welcome-letter' }));
});

// lib/gtag.ts mirrors two of its GA4 events to PostHog so the two tools count
// the same moments. Neither needs GA4 to be present: an ad blocker that
// removes gtag must not also silence PostHog.
test('a successful generation is mirrored to PostHog as free_tool_completed', () => {
  const tracked = recordTracked();
  fireGenerationSuccess('report-card-comment', 'refine');
  assert.deepEqual(tracked, [['free_tool_completed', { tool: 'report-card-comment', action: 'refine' }]]);
});

test('a copied library comment is mirrored as tool_output_copied, without its section', () => {
  const tracked = recordTracked();
  fireFreeCommentCopied('behavior');
  assert.deepEqual(tracked, [['tool_output_copied', { tool: 'comment-library' }]]);
});

test('the freebie page tells its two prompts apart, and both pass the allowlist', () => {
  const tracked = recordTracked();
  Object.assign(globalWithWindow.window as object, { location: { pathname: '/chatgpt-teacher-freebies' } });
  fireFreebiePromptCopied('main');
  fireFreebiePromptCopied('gmail');
  assert.deepEqual(tracked, [
    ['tool_output_copied', { tool: 'freebie-hunter-prompt' }],
    ['tool_output_copied', { tool: 'freebie-hunter-gmail-addon' }],
  ]);
  for (const [event, props] of tracked) {
    assert.deepEqual(filterCustomEvent({ event, properties: { ...(props as object) } })?.properties, props);
  }
});

// ---------------------------------------------------------------------------
// Feature flags: the site reads none, so none may ride on any event
// ---------------------------------------------------------------------------

test('every feature flag is removed from every event', () => {
  const flagged = () => ({
    '$feature/blog-cta-presentation': 'test',
    '$feature/homepage-modern': 'test',
    '$feature/constructor': 'x',
    $active_feature_flags: ['blog-cta-presentation', 'homepage-modern'],
  });
  assert.deepEqual(filterCustomEvent({ event: '$pageview', properties: flagged() })?.properties, {});
  assert.deepEqual(
    filterCustomEvent({ event: 'app_link_clicked', properties: { ...flagged(), destination: 'web_app', cta_location: 'page' } })?.properties,
    { destination: 'web_app', cta_location: 'page' },
  );
});

test('taking part in an experiment is never recorded', () => {
  for (const flag of ['blog-cta-presentation', 'homepage-modern', 'some-dashboard-flag', undefined]) {
    const called = filterCustomEvent({ event: '$feature_flag_called', properties: { $feature_flag: flag, $feature_flag_response: 'test' } });
    assert.equal(called, null, String(flag));
  }
  assert.equal(filterCustomEvent({ event: '$feature_flag_called' }), null);
});

test('the retired blog_cta_paused event is dropped', () => {
  assert.equal(filterCustomEvent({ event: 'blog_cta_paused', properties: { cta_type: 'workflow_bridge', variant: 'test' } }), null);
});
