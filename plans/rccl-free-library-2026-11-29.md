# Plan: make the Report Card Comment Library free and use it as a ShortHand on-ramp

Repo: `shorthand-website` (Next.js, getshorthandapp.com). Status: SHIPPED. Steps 1-5 merged in PR #205 (`7e09d39`), production verified 2026-12-01 (create-session 410, full library live). Step 6 window 2026-12-01 to 2026-12-28; launch checks closed 2026-12-02 (GA4 events verified in production, no open Stripe sessions possible; see CURRENT_STATE.md Experiments). Remaining: the 2026-12-29 readout and the 2027-01-04 activation read.
Approved by Greg 2026-11-29: library becomes completely free and ungated. Priority is acquiring and
activating ShortHand users, because ShortHand will move from freemium to "30 days of full access,
then $4.99/month". Out of scope: email gating, required registration, new auth, redesign.

## Evidence this rests on (verified 2026-11-29)

- Library lifetime (2026-07-29 to 11-28): 126 GA4 users, 12 `begin_checkout` (about 3-4 are the owner),
  0 customer purchases. `report_card_purchases`: 1 test row, 1 refunded live row, 1 owner-test live row.
- 7 report-card posts: 3,391 users lifetime, 1,419 in the last 30 days, about 27% of site users.
- Report-card posts sent 63 library CTA clicks lifetime and 2 app clicks. 1 of 91 attributed real signups
  since 2026-09-04 landed from a report-card post.
- None of the 374 library comment texts appears verbatim in any post (script check), so publishing the
  full library on its page does not duplicate blog text.

## Step 0. Stripe dashboard check (Greg, before any code; about 10 minutes)

I have no Stripe access, so Greg does this and reports back. Live mode, 2026-10-01 to today:

1. Payments: any succeeded, failed, or incomplete payments besides the 2026-10-09 owner test.
2. Checkout sessions (Developers > Logs, `POST /v1/checkout/sessions`, or the Checkout sessions list):
   how many were created 10/25 to 11/21 (GA4 shows about 8 non-owner starts) and their status
   (complete / expired / open). Did any reach a card attempt?
3. Developers > Logs around 2026-10-27: was there a failed `POST /v1/checkout/sessions` (GA4 logged one
   `checkout_start_failed` that day)? Note the error type only.
4. Developers > Webhooks: any failed deliveries to the `report-card-checkout-webhook` endpoint.

How the result changes the plan:
- Sessions created then expired, no card attempts: matches "people chose not to pay". Proceed.
- Card declines or API errors: record the cause in the handoff doc. Proceed anyway (purchases are being
  closed), but this matters if the paid path is ever reopened.
- A real stranger paid: Greg decides whether to refund before the free version ships (recommend refund
  plus a short thank-you, since the product becomes free days later). Proceed after that.

**Cutover task (Greg, right after the production deploy returns 410):** in Stripe, list Checkout sessions
with status Open and expire any for the library, so nobody can pay $4.99 for a page that is already free.
Expected count: zero or one. Webhook and fulfillment keep running for anything already paid.

Apart from that cutover task, nothing depends on Stripe dashboard changes. Leave the Stripe Product and Price active
(dormant). Do not archive them: the code below already refuses new sessions, and an archived Price would
just be one more thing to undo if the paid path is ever reopened.

## Step 1. Unlock all 374 comments for everyone

`app/report-card-comment-library/page.tsx`:
- Always render `<LibraryClient comments={getFullLibrary()} />`. Remove the `evaluateAccess()` call, the
  `PaywallClient`, `AccessRefresher` and `RestoreSuccessAnalytics` branches, and `searchParams`.
- Remove `export const dynamic = 'force-dynamic'` (it existed only so a cached paid render could not leak
  to non-payers). The page becomes static.
- Metadata description: drop the free-sample and "$4.99" sentences. Proposed:
  "Free report card comments for Pre-K through grade 5. Type a student's name once, search or filter
  374 comments, and copy. No sign-up."
- URL, canonical, OG image, sitemap entry and the `/comments` shortlink are unchanged. Robots stays
  index, follow (inherited), so the page becomes crawlable with real content.

`app/report-card-comment-library/PaywallClient.tsx`: delete (it is the price and checkout UI and is no
longer rendered; git history keeps it). `lib/report-card-teaser.ts` stays: `getFreeSliceData()` still feeds
`LIBRARY_FACTS` counts in `app/blog/[slug]/page.tsx`. Its `server-only` guard stays.

`LibraryClient.tsx`:
- `fireLibraryPageView('paid')` becomes `fireLibraryPageView('free')`. (Pre/post is separated by date.)
- Wire the existing GA4 helpers so usage is measurable, matching what the paywall used to send:
  `fireNameEntered()` once per page on the first keystroke, `fireFilterUsed(which)` on filter change,
  `fireFreeCommentCopied(section)` on copy. No new event names, no typed text sent.
  `fireFreeCommentCopied` also sends the existing allowlisted PostHog `tool_output_copied` event with
  `tool: 'comment-library'` only, exactly as the paywall did. Kept as is.
- `ph-mask` on the root stays (typed student names are substituted into comments). Run the library steps
  of `tests/manual/posthog-privacy-check.mjs` against the preview, since this view is now public.
- Accessibility, now that this view is public: associate the "Student name" label with its input
  (`htmlFor`/`id`) and give the search input an `aria-label`. No visual change.
- Search keeps its current behavior (the placeholder says "Search all comments..." and searches across
  sections). Not changed.

## Step 2. Close new purchases, keep Stripe infrastructure dormant

- `app/api/report-card-checkout/create-session/route.ts`: return `410` with
  `{ error: { message: 'The library is free now. Refresh the page.' } }` as the first line of `POST`,
  BEFORE `checkRateLimit`. Create-session and verify-session share the `report-card-checkout` limiter
  (10/hour per IP), so calls to the closed route must not use up the budget a real buyer needs on the
  success page. The existing body stays in the file below a single
  `PURCHASES_OPEN = false` constant check, with a comment pointing to the handoff doc. No Stripe session can
  be created from the site.
- Left unchanged and deployed: `verify-session` route, `/report-card-comment-library/success`, restore
  request / confirm / failed pages, `lib/report-card-gate.ts`, `lib/report-card-access.ts`,
  `lib/report-card-functions.ts`, all four Supabase Edge Functions (webhook, fulfill, restore, revalidate),
  `fulfillment.ts` (`EXPECTED_AMOUNT_TOTAL = 499`), `STRIPE_PRICE_ID` and other secrets, `RCCL_PRICE_USD`.
  Reason: a Checkout session opened just before deploy can still complete (sessions live up to 24h) and
  must still fulfill; and reopening the paid path later should be a revert, not a rebuild.
- Existing access cookies become irrelevant (page no longer reads them). Nothing to migrate.
- No Supabase migration, no edge-function deploy, no env var changes.

## Step 3. Remove outdated pricing references (library only)

Wording rule for every replacement: say "free", never "free forever", and make no claim about how long it
stays free. No em dashes.

| File | Now | Change to |
|---|---|---|
| `components/BlogNav.tsx` (desktop + mobile) | "Comment library: $4.99" | "Free comment library" |
| `components/LibraryCtaBlock.tsx` `LibraryCtaLine` | "...Try 20 free with no sign-up. The full set is $4.99 once." | "...search 374 comments. Free, no sign-up." |
| `LibraryCtaBlock` compare columns | "The library $4.99 once" tag | tag "Also free"; columns otherwise unchanged |
| `LibraryCtaBlock` button | "Try 20 comments free" | "Open the free library" |
| `LibraryCtaBlock` footnote | "No sign-up to try it. All 374 comments are a one-time $4.99, no subscription." | "Free, no sign-up." |
| `app/report-card-comment-generator/FreeToolClient.tsx:451` | "Library is $4.99 once: search, filter, name fill, 374 comments." | "the Report Card Comment Library is free: search, filter, name fill, 374 comments." |
| `app/tools/page.tsx:145-165` | "$4.99 one-time" badge; signals "Try a free sample first / No sign-up to buy / One-time, no subscription"; comment saying it is paid | badge "Free"; signals "374 comments", "No sign-up"; comment updated |
| `public/llms.txt:46` | "with a free sample; the full library is a one-time $4.99" | "free, no sign-up" |
| `posts/social-emotional-report-card-comments.md:126` | "One-time $4.99." | sentence removed (rest of paragraph kept) |
| `posts/social-emotional-report-card-comments.md:136` | "One-time $4.99, and you can try a sample of it before you buy." | "It is free, with no sign-up." |
| `posts/parent-teacher-conference-comments-for-teachers.md:83` | "..., $4.99 once." | "..., free." |
| `docs/product-facts.md:15` | "$4.99 one-time ..." | "Free, no sign-up. 374 comments, Pre-K through grade 5. Paid checkout closed 2026-12-xx; Stripe code dormant." |

`freeCount` stops appearing in any copy (it described the old sample). The CTA `cta_destination` values
(`report-card-library-top`, `-inline`, `-inline-button`, `-end`, `-end-button`, `-nav`) are unchanged so
history reads across.

Blog content otherwise untouched: no comment lists, headings, titles, slugs, frontmatter or FAQ change.
The only markdown edits are the three price sentences above.

Not touched: the ShortHand Pro "$4.99/month" lines on `/`, `/pricing`, `/features/*` and in
`shorthand-vs-bloomz.md`. They describe the app's current plans and belong to the separate
monetization-switch copy pass.

## Step 4. Contextual ShortHand CTAs, tracked separately

Wording must be true both now (Free plan with no time limit, optional Pro) and after the switch (30 days of
full access, then $4.99/month). So the copy makes no plan, price, trial-length, "no credit card", or
"free plan" claim. It sends people to the demo, which needs no account today. It also avoids claiming ShortHand writes report
card comments (AI reports are Pro today).

**A. Inside the library** (`LibraryClient.tsx`): one compact card placed between the filter controls and
the comment list. The default Behavior tab shows 145 cards, so a card after the list would sit thousands of
pixels down on a phone and the click rate would mostly measure scrolling. It renders whatever the search
returns, including no results. Uses `TrackedLink` (GA4 `cta_click` + first-touch `lp`).

> **Next term, start from what you actually saw.**
> These comments get you through tonight. ShortHand is the app I built so the next round starts from
> real notes: log a quick note when something happens, and each student's moments are in one place
> when report cards come around.
> [Try the ShortHand demo] (no account needed)

- `href="https://app.getshorthandapp.com?demo=true"`, `label="library-shorthand-cta"`,
  `ctaSource="report-card-comment-library"`. Signups carry `lp=/report-card-comment-library`.

**B. Inside each report-card post**: the existing `components/BlogWorkflowBridge.tsx` (already used on
two behavior posts, the best-clicking blog-to-app CTA we have), rendered by `app/blog/[slug]/page.tsx` for
every slug in `LIBRARY_CTA_INTROS` (11 posts), placed after the post body and the end-of-post library
block, before the FAQ. No markdown marker, so no post file changes.

> eyebrow: A practical ShortHand workflow (component default)
> title: Make next term's report cards easier
> description: The comments above work best when you remember what each student actually did. That is the
> part ShortHand is for.
> steps: "Log a quick note when something happens" / "Keep each student's moments in one place" /
> "Look back at real examples when report cards come around"
> button: Try the ShortHand demo

- `trackingLabel="report-card-shorthand-bridge"`, `sourceSlug={slug}`. Signups carry `lp=/blog/<slug>`.
- The existing generic end-of-post "Try ShortHand Free" box (`guided_demo`) stays as is.

**Separating the two locations:**
- GA4 clicks: `cta_destination` = `library-shorthand-cta` vs `report-card-shorthand-bridge` (with
  `cta_source` = page). Fully separate.
- Registrations (Supabase `first_touch_attribution.landing_page`, which is the `lp` of the clicked page):
  library = `/report-card-comment-library`; blog = `/blog/<report-card slug>`. Limitation: within a post,
  the new bridge and the old bottom box both send `lp=/blog/<slug>`, so blog registrations cannot be split
  between those two buttons. Accepted: the bottom box got 2 clicks on these posts in four months. Adding a
  UTM to split them is rejected because a UTM on the href overrides the visitor's real first-touch UTMs.
- Cross-device email confirmation loses attribution (known, accepted limitation).

## Step 5. Tests and checks

- Unit (`npm run test`): no change expected; run it.
- E2E specs that assert the old paywall/price, updated in the same PR:
  - `tests/report-card-free-slice.spec.ts`: delete (tests the removed paywall). Replace with a short spec in
    `tests/library-cta.spec.ts`: an anonymous visitor (no cookie) can reach a comment from every section,
    search finds a comment that was locked before, and the page shows no "$4.99" or checkout button.
  - `tests/report-card-payment-path.spec.ts`: reduce to one test: `POST /api/report-card-checkout/create-session`
    returns 410 and no Stripe call is made. The success-page and restore tests that do not depend on the
    paywall stay if they still pass.
  - `tests/library-cta.spec.ts`: update the "$4.99 once" assertions and the two `^Try \d+ comments free$`
    button-label assertions (now "Open the free library", same placement counts); add assertions that the bridge renders
    on a report-card post with the right tracking label and that the library card links to the demo with
    `lp`.
  - `tests/manual/posthog-privacy-check.mjs`: re-run the library steps by hand only if time allows (masking
    did not change; `ph-mask` stays on `LibraryClient`).
- Ready for Greg: `npm run lint`, `npm run test`, `npm run build` pass; touched e2e specs run locally
  against `next dev`; grep the built HTML for `$4.99` on the library, tools, generator and report-card post
  pages (expect none) and for `</(a|strong)>[A-Za-z]` (JSX spacing bug).
- Review tier: Critical, because `app/api/**` changes. Codex review at high effort on the implementation
  diff (two passes max). The PR description gets one `Review:` line.
- Branch + PR + Vercel preview; Greg checks the preview, then merge per the repo rules (code PR,
  branch-and-wait; Claude merges only after Greg confirms the preview).
- **Launch-day production check** (GA4 only loads on the production host, so previews cannot prove it):
  after merge, click both new CTAs and copy one comment on production, then confirm in GA4 (allow several
  hours of lag) that `cta_click` arrives with `cta_destination` = `library-shorthand-cta` and
  `report-card-shorthand-bridge` plus the right `cta_source`, and that `library_page_view` (`variant=free`)
  and `free_comment_copied` arrive. Optional: one owner signup through the library demo link to confirm
  `first_touch_attribution.landing_page = /report-card-comment-library`; record its user ID so the
  readout excludes it.

## Step 6. Four-week measurement window

Window: production merge day D through D+27 (28 days). Baseline: the 28 days before D (GA4 + Supabase,
same queries). Approximate baseline as of 2026-11-28 (last 30 days): report-card post users 1,419; library
CTA clicks 30 (2.1%); library users 62; app clicks from report-card posts 0; registrations landing from
report-card posts or the library 0 (1 in the last 12 weeks).

| Metric | Source | Definition |
|---|---|---|
| Library usage | GA4 | `library_page_view` users; `free_comment_copied`, `name_entered`, `filter_used` users |
| Blog to library rate | GA4 | distinct users with any `report-card-library-*` `cta_click` / users on the 11 posts (total clicks reported separately) |
| App clicks, library | GA4 | distinct users with `cta_click` `cta_destination = library-shorthand-cta` / library users |
| App clicks, blog | GA4 | distinct users with `cta_click` `cta_destination = report-card-shorthand-bridge` / post users (`guided_demo` from those slugs reported separately) |
| Registrations | Supabase | real accounts (`is_anonymous = false` now, owner/test IDs excluded) whose `first_touch_attribution.created_at` falls in D to D+27 and whose `landing_page` is `/report-card-comment-library` or one of the 11 `/blog/<slug>` paths, split by those two groups. Uses the attribution row's timestamp, not `auth.users.created_at`, because a demo visitor's anonymous user converts in place and keeps its earlier creation time |
| Activation | Supabase | of those registrations, count with at least 1 student and 1 note where `is_demo = false`, created within 7 days of `first_touch_attribution.created_at` (counts only, never content). Read on D+34 so the last signup has 7 full days |

Primary metric: registrations from report-card pages plus the library.

Decision rule (Greg picks; this is the recommendation):
- Keep the bridges and consider a stronger next step if, in 28 days, there are at least 3 registrations from
  these pages, or the library app-CTA click rate is at least 3% of library users.
- If library usage rises but app clicks and registrations stay near zero: leave the library free and stop
  investing development time in it.
- Judge rates, not raw counts: December report-card season raises traffic on its own.
- If the ShortHand monetization switch lands inside the window, mark the date. Compare the registration
  share from these pages with sitewide registrations before and after, since the switch may move sitewide
  signups.

Record the readout in `docs/experiments-review-YYYY-MM-DD.md` and the stop date, primary metric and rule in
`CURRENT_STATE.md` at launch (per AGENTS.md "Experiments are time-boxed").

## Risks and open questions

1. **SEO**: the page is already indexable; today crawlers see the 20-comment sample. After the change the
   initial render shows the Behavior section (145 comments) and the rest ships in the RSC payload behind
   tabs, so "374 comments indexed" is not assumed. It could start ranking for broad "report card comments"
   queries next to the posts. Text overlap is zero, so this is topic overlap only.
   Watch GSC for queries where the library and a post both get impressions; the response would be internal
   links, not noindex.
2. **Page weight**: the full dataset (374 comments) now ships in the static page's RSC payload for every
   visitor. Same payload paying users already got; check the page size in the build output.
3. **In-flight checkouts**: a session created before deploy can be paid after; the webhook and fulfill
   still run, so the buyer gets a working (now free) library. Refund on request.
4. **Restore and success pages** stay reachable by direct URL. They are unlinked from the new library and
   already `noindex, nofollow`; their copy ("restore your access") becomes moot but harmless. Left alone to
   keep scope small.
5. **Wording**: "Try the ShortHand demo" assumes the demo stays available after the monetization switch.
   Greg to confirm; if the demo goes away, the two CTAs change in the switch PR.
6. **Existing app-pricing claims are out of scope.** "Free plan with no time limit" appears on about 15
   posts plus `/`, `/pricing` and `/features/*`, and two report-card posts say "ShortHand is a free
   classroom app" (`report-card-comments-for-behavior.md:243`, `free-report-card-comment-generator.md:99`).
   All of them become false at the switch. They belong in one sitewide copy pass in the switch PR, not
   here. The two new CTAs in this plan make no such claim.

## Codex plan review (2026-11-29, gpt-6.2-sol, read-only, high effort, 1 pass)

14 findings. Accepted and folded in: 1 (expire open sessions at cutover), 2 (410 before rate limit),
3 (cohort by attribution timestamp), 4 (activation read at D+34, `is_demo = false`), 6 (card above the
list), 9 (production GA4 check), 10 (PostHog copy event documented), 11 (labels), 12 (SEO wording),
13 (button-label test assertions), 14 (distinct users). Rejected: 5 (search across sections is the
library's labeled behavior, unchanged), 8 (the conference-comments post is not a report-card comment
post; Greg scoped the bridge to report-card posts). Needs Greg: 7 (existing "free app" claims, see risk 6).
