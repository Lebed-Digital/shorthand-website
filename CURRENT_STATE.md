# Current State: ShortHand Website

## Domain

Public site: getshorthandapp.com
App: app.getshorthandapp.com
Never use: getshorthand.app (abandoned, blocked by school filters)

## Funnel

Three app entry links, each opening a different first screen:

- `?demo=true`: live demo with sample students, no account (blog, homepage hero, most content pages)
- `?signup=1`: Create Account tab (body "Get Started Free" / "Create a free account" buttons)
- bare URL: Sign In tab (nav "Get ShortHand" on feature pages and `/classdojo-alternative`)

The demo is free play with seeded data (the guided tour was removed in 2026-10).

Social bio links `/ig /tt /yt /fb /th` land on the homepage with `utm_campaign=bio_link` (since 2026-11-28, PR #204); app links carry the tab's first UTM set on to the app. `/sub /x /li` still go straight to the demo.

Full list of which page uses which link, and why: docs/funnel-decisions.md.

## Plans (what the site may say)

Moved to `docs/product-facts.md` on 2026-11-27: plans, prices, the "Free plan with no time limit" wording rule, what Pro adds, cancelling, the comment library, platforms. Read it before writing any price, plan or feature claim.

## Experiments

**Free comment library + ShortHand CTAs (before/after, not a split test).** Launched 2026-12-01, PR #205 (`7e09d39`), production verified (create-session 410, full library renders). Window 2026-12-01 to 2026-12-28; baseline is the 28 days before. Activation read on 2027-01-04. Primary metric: real registrations whose `first_touch_attribution.landing_page` is `/report-card-comment-library` or one of the 11 report-card `/blog/<slug>` paths. Decision rule (Greg picks): keep the bridges if there are at least 3 such registrations, or if the library ShortHand card is clicked by at least 3% of library users. If library usage rises but app clicks and registrations stay near zero, leave the library free and stop investing in it. Judge rates, not counts, since December report-card season raises traffic on its own. Metric definitions: `plans/rccl-free-library-2026-11-29.md` Step 6. Readout goes to `docs/experiments-review-2026-12-29.md`. Launch checks closed 2026-12-02: production free with no RCCL price text, all 11 posts carry the bridge, both demo links carry `lp`; GA4 hits captured in production with correct params (`library_page_view`, `free_comment_copied`, `cta_click` with `library-shorthand-cta` / `report-card-shorthand-bridge`). The library click is batched by GA4 and sent at page unload, so a headless test that blocks the navigation will not see it; that is expected. 0 `begin_checkout` since 2026-11-29 and sessions use Stripe's 24h default expiry, so no library Checkout session can be open after about 22:15 ET 2026-12-02. **Readout exclusion:** Playwright test sessions on 2026-12-02, about 17:30 to 17:45 ET (Chrome, Windows, screen 1280x900), may have leaked a few `library_page_view`, `free_comment_copied` and `library-shorthand-cta` events; exclude 2026-12-02 events with `screenResolution = 1280x900`. **Mid-window change:** on 2026-12-27 (PR #223) the kindergarten post, one of the 11, gained a comment planner PDF. The window and dates stay as they are.

**Parent follow-up links (before/after, combined, not a split test).** Two editorial changes shipped together, so only the combined effect can be read: the behavior email post links the printable contact log under Template 4 (duplicate later link removed), and the phone script plus difficult-call recap now link to each other and the log. Released 2026-12-12 (PR #213, merge `089cef7` at 10:19 ET). Window: 21 full days after the production release versus the 21 full days before, excluding release day: before 2026-11-21 to 2026-12-11, after 2026-12-13 to 2027-01-02. Traffic read on or after 2027-01-05 (GSC lags about 2 days); activation read on or after 2027-01-10, once the last registrations in the window have had their 7 days. Pre-window baseline (2026-11-21 to 2026-12-11; GSC daily data ended 2026-12-10 when pulled on 2026-12-12, so re-pull before comparing): GSC web byPage clicks / impressions: behavior email post 119 / 12,679, phone script 3 / 37, printable 3 / 252, recap post no rows. GA4 landing sessions / users: behavior email post 153 / 144, phone script 8 / 8, printable 3 / 3, recap 1 / 1. Primary: activated first-touch registrations (at least one student and one non-demo note within 7 days of attribution) and their share of mature registrations, by `landing_page` for the three posts and `/tools/parent-communication-log`, approved aggregates only. Supporting: GA4 sessions landing on the recap post and the printable, and `cta_click` users per landing user (events can repeat). Baseline, GSC web, byPage, 2026-11-11 to 2026-12-08: behavior email post 185 clicks / 17,728 impressions (prior 28 days 2026-10-14 to 2026-11-10: 299 / 20,009); GA4 sessions landing there in the same window: 175 US, 17 Canada, 9 UK. Do not use GSC country splits for this page: they attribute only 10 of 185 clicks to any country (US 7). Limits: winter break falls inside the window, cross-device signups are never attributed, a signup after printing may credit the blog, and small counts mean a lean is all you can read. Mark missing outcomes unknown. Does not touch the library experiment or its 2026-12-29 and 2027-01-04 dates. **Mid-window change:** on 2026-12-26 (PR #221) the phone script post also gained a link to the Positive Parent Phone Call Planner card, so days after that mix in one more editorial change on that post. The other three pages in this read were not touched. On 2026-12-27 (PR #223, see "After a free download" below) `/tools/parent-communication-log`, one of the pages in this read, gained a "Download blank PDF" button.

No A/B tests running. Both 2026 tests ended 2026-11-25 (results: `docs/experiments-review-2026-11-25.md`): the modern homepage won and is now `app/page.tsx` for everyone, and the blog CTA kept the original boxed card. Shipped in PR #196 (`c732d92`), production verified 2026-11-25. Feature flags are off. New experiments are time-boxed (AGENTS.md, "Experiments").

**Homepage redesign experiment: COMPLETE, closed by Greg 2026-12-02. Do not reopen it.** The modern homepage was kept on directional conversion data (web-app opens per visitor in the test: old 17.5%, modern 25.0%). The earlier plan for a ~2026-12-25 "30-day re-read" is cancelled; it is not an active task.

## Pages

/how-it-works redirects to /#walkthrough (a social shortlink in next.config.ts).
Feature pages `/features/parent-communication-log`, `/features/parent-emails` and `/features/behavior-tracking` are complete for audit item B5 (first pass PR #191, upgrade PR #206, `2f5fe01`, merged 2026-12-02): an orange "Try the demo" button under the H1 with "No account needed" beneath it (GA4 labels `demo_top_<slug>`, unchanged since #191), one filled-in example with made-up first names, and exactly three FAQs (Free/Pro, what parents see, privacy). Shared pieces live in `components/FeatureExtras.tsx`. The privacy FAQs keep storage (encrypted, never sold) separate from AI processing (OpenAI, Groq backup, not used for training), matching `/privacy`; reread them whenever `/privacy` changes. The pages name Pro at $4.99/month and never mention a trial. Do not reopen B5 for these pages.
/features/class-insights is live but noindexed and left out of the sitemap on purpose (feature hidden 2026-08-05).
/for-schools is the page for principals and district IT (DPA, security, contact).
After-copy line (PR #217, `59c9427`, merged 2026-12-17): on `/blog/preschool-report-card-comments` and `/blog/report-card-comments-for-behavior` only, copying an example comment shows one line under it with a "Try the demo" link (`?demo=true`). Once per page load. Reads only where the selection is, never the copied text or clipboard; no new PostHog event (clicks land in `app_link_clicked` as `blog_body`); only GA4 `cta_destination` `report-card-copy-nudge` tells it apart. Post list: `COPY_APP_NUDGE_POSTS` in `app/blog/[slug]/page.tsx`; component `components/CopyAppNudge.tsx`.
Homepage nav button reads "Get ShortHand" again (PR #218, `21168d0`, merged 2026-12-17); it was "Try the demo" from the modern homepage (#196/#197) until then. Same `?demo=true` link and GA4 label `nav_get_shorthand`, so before/after clicks compare directly.
Honorly Privacy Gold (PR #219, 2026-12-24): 9/12, reviewed 2026-12-15, shown as text on the homepage (hero line `#recognition`, privacy card `#honorly-privacy-gold`), `/for-schools` and `/press`. It covers public privacy documentation and written confirmations only: never call it a certification or endorsement, and never imply later app changes were retested. The separate Write Reports verdict ("Recommended with caveats") is stated only on `/press`. Name and link live in `components/HonorlyPrivacyGold.tsx`. No badge artwork until Honorly allows self-hosting it; never load it from their site.

Homepage family note demo (2026-12-26): the "Try drafting a family note" button on the second feature card opens a practice story in a dialog (`components/FamilyNoteDemo.tsx`). Fictional student, prewritten draft, no AI, nothing saved or sent, no analytics event. The visitor can type in it, so the dialog carries `ph-no-capture` and `ph-mask`; keep both. The homepage is deliberately not in `SENSITIVE_PATH_PREFIXES`, because the rest of it should stay readable in replays. Checks: `tests/family-note-demo.spec.ts` and section 2c of `tests/manual/posthog-privacy-check.mjs`.

Positive Parent Phone Call Planner (PR #221, `0ffa2df`, merged 2026-12-26): blank and filled-in example PDFs on the `/resources#positive-parent-phone-call-planner` card, linked from six blog posts, so keep that id stable. Click counts are separate for the two files: PostHog `resource_downloaded` by `resource` (`positive-call-planner`, `positive-call-planner-example`), and GA4's automatic `file_download` by File name, which needs no site code and already covers every PDF. Both count clicks, not finished saves. Checks: `tests/positive-call-planner.spec.ts`.

After a free download (PR #223, `170c4c2`, merged 2026-12-27): seven new one-page printables on their posts and `/resources`, and one line with a "Try logging a note" button (`?demo=true`) under any ungated PDF once it is clicked, in place of the optional email box. One version for everyone, no split test, and no page is frozen: edit freely and add a row to the change log. Page list, metric, baseline and how to undo it: `docs/post-download-next-step.md`. `/resources` is a card grid: 3 across from 1100px, 2 from 680px, 1 below. Since PR #226 (`83bad70`, merged 2026-12-27) it has the same top bar as `/tools` (`BlogNav`). That bar scrolls away on every page that uses it, because `html` and `body` both set `overflow-x: hidden`; if it is ever made to stay on screen, raise the planner card's `scrollMarginTop` in `app/resources/page.tsx` from 24 to about 88 in the same change. Sheets are built by `scripts/build-printables.mjs`. Checks: `tests/resource-offer.spec.ts`.

Observation Coach (PR #225, `1e32dcb`, merged 2026-12-27): `/tools/observation-coach`, two fictional scenes for practicing a factual note, by guided practice or a worked example. Listed on `/tools` and linked from the anecdotal records examples post. Lesson state is React state only. No text field, no storage, no analytics event. The root carries `ph-no-capture` and `ph-mask`; keep both, because the page tells teachers their choices are not saved or sent. Checks: `tests/observation-coach.spec.ts`. The same PR published the 2027 behavior tracking app comparison at its existing `-2026` slug.

Design: the whole public site is light (PR #196, #197, #198, #199). The website design consistency project is complete (2026-11-25), done as 3 approved PRs, each production verified the same day: A homepage restore + organized shared footer (#197), B light theme for shared-stylesheet pages and `/tools` via `app/globals.css` tokens (#198), C the self-contained free tool pages (#199, `31e4ddc`: comment generator, comment library and its paywall/restore/success pages, welcome letter, Week at a Glance, ChatGPT freebies, seating chart prompt, resources, parent communication log screen colors; print layout unchanged). Tool pages use `var(--bg)` for the page, `var(--hero-bg)` for the top band, and keep their white and pastel cards; the selected length/tone option buttons stay navy `#0f172a` on purpose. Plan decisions: inner pages adopt the homepage typography, italic serif accents only on prominent headings; inner-page navs keep their structure, colors only; use shared tokens wherever practical, tool pages included.
Colors come from the `:root` tokens in `app/globals.css` (contrast for each noted there): `--accent` is a text color (filled controls pair it with white), buttons use `--cta-bg`/`--cta-text`, `--teal*` is the comment library and tool color, `--error` for form errors, `--input-border` for fields. The shared footer (`components/Footer.tsx`) reads only tokens. Privacy, terms, dpa and delete-account keep their own simple `<footer>`.
Fonts: every page renders the device's system UI font, the homepage included (`:root` `--font-body`/`--font-display` in globals.css). The only web font is Fredoka, the ShortHand wordmark, served from `app/fonts/fredoka-latin.woff2` by `next/font/local` (license `app/fonts/Fredoka-OFL.txt`). Since 2026-11-25 builds download nothing from Google Fonts: a failed Google Fonts download had failed a production build, so the unused Inter import was removed and Fredoka self-hosted (same file Google served, logo renders identically).

## SEO

Blog posts: 93 (as of 2026-11-22)
llms.txt exists at /llms.txt
FAQPage JSON-LD is emitted on blog posts with `faq` frontmatter, on purpose (AGENTS.md)
BlogPosting JSON-LD on every post page
SoftwareApplication + Organization schema in app/layout.tsx
Sitemap: blog posts carry real dates; static pages carry no lastmod (no fake "modified today")

## Notes

Reference docs/funnel-decisions.md for funnel implementation details.
Weekly numbers: PostHog "ShortHand Growth Dashboard" (project 643752, dashboard 2524552, bots removed), emailed to Greg Mondays 8:00 AM Eastern (subscription 298814, since 2026-12-21).
Open audit items: Brain `Website Audit - 2026-11-15.md`, "Implementation Status".
Known issues (Brain Known Bugs.md): the PostHog privacy check flags the comment generator's "Frequently asked questions" heading, likely a false positive in the check script (same heading is on public `/chatgpt-teacher-freebies`); `TrackedLink` cancels Ctrl/Cmd-click on tracked CTAs (includes the homepage nav demo button since #197); the Playwright test `tests/report-card-generator.spec.ts` fails on main because a strict `getByRole('status')` matches two status regions on the page (test issue, seen 2026-11-25, not caused by the design PRs).

## Last reviewed

2026-11-25
