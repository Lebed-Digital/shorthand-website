# Funnel Decisions

## CTA destination: demo-first vs. signup-first

### Where each link type is used today (checked against the code 2026-11-22)

The app reads three entry styles. Each opens a different first screen:

| Link | First screen | Used on |
|---|---|---|
| `https://app.getshorthandapp.com?demo=true` | Live demo with sample students, no account | Blog posts and the blog index, the two links inside the homepage's practice Quick Grid (since 2026-12-28 the homepage demo buttons go to that grid, not to the app), blog nav "Get ShortHand", `/about`, `/press`, `/tools`, `/resources` (top bar since PR #226, 2026-12-27), `/back-to-school-toolkit`, legal pages |
| `https://app.getshorthandapp.com/?signup=1` | **Create Account** tab | Every body button that promises a new account: "Get Started Free" on 8 `/features/*` pages and `/classdojo-alternative`, "Get Started" on the 3 Pro feature pages (Ask ShortHand, Meeting Prep Report, Student Documentation Report), "Try ShortHand free" on `/report-card-comment-generator`, "Try ShortHand Free" on `/resources` (PR #179, 2026-11-16), and "Start my free classroom" in the homepage hero (2026-12-28) |
| `https://app.getshorthandapp.com` (bare) | **Sign In** tab | Nav "Get ShortHand" on all 11 `/features/*` pages and `/classdojo-alternative`, homepage "Sign in", `/install` "Open App" and "Open ShortHand" (PR #235, 2026-12-28) |

PR #179 kept the nav "Get ShortHand" buttons bare on purpose (the 2026-07-15 reasoning below: nav buttons get clicked by returning teachers). Whether that still fits the feature pages, which are mostly first visits from search, is an open question for Greg (Website Audit 2026-11-15, item A1).

The rest of this section is the 2026-07-15 reasoning. Its "Used on" lists predate PR #179; the table above is current.

### Current standard (as of 2026-07-15)

Two funnel paths, split by visitor intent — not by CTA position (nav vs. body) alone.

**Demo-first** — for cold/educational traffic that hasn't decided yet:
```
https://app.getshorthandapp.com?demo=true
```
`?demo=true` bypasses signup and drops the visitor directly into the live demo with pre-loaded student data. Used on: blog posts (`posts/*.md`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`), the homepage hero (`app/page.tsx`), `/about`, `/install` (both its nav and body CTA), `/press`, `/terms`, `/privacy`, `/dpa`, `/back-to-school-toolkit`.

Philosophy: **experience first**. A reader who just finished a blog post, or a first-time visitor on the homepage hero, has enough context to see the product in action without being forced into account creation first. They can create an account after they've seen it work.

**Signup-first** — bare app URL, no query param:
```
https://app.getshorthandapp.com
```
No `?demo=true` means `isDemo` evaluates false in `App.tsx` (pulse 2.0 repo), so the visitor lands directly on the Sign In / Create Account screen — no demo detour. Used on: every page's nav "Get ShortHand" / "Open ShortHand →" button (including the homepage nav, which is distinct from the homepage *hero*), the six feature landing pages (`ai-reports`, `class-insights`, `behavior-tracking`, `parent-communication-log`, `parent-emails`, `quick-note`), `classdojo-alternative`, `/tools`, `/resources`, `/report-card-comment-generator` (formerly `/free-tool`).

Philosophy: these are the buttons a visitor reaches when they've already decided. Nav CTAs get clicked by people re-visiting to open the app, not people browsing cold — they don't need a demo detour they didn't ask for. The feature pages and `classdojo-alternative` are SEO landing pages for high-intent searches ("classdojo alternative", "behavior tracking software") — the visitor is already comparing solutions, not looking for a soft on-ramp, so sending them straight to account creation is the shorter path to the thing they came to do.

**Confirmed 2026-07-15**: this split is deliberately kept, not a gap to fix. Traced two real signups back to this exact bypass path (nav / high-intent landing pages) with zero prior demo engagement under the resulting account — the direct-to-signup path is converting, so it stays as-is.

### Historical note

Prior to 2026-06-26, all body CTAs used `?signup=1`:
```
https://app.getshorthandapp.com?signup=1
```
This was a signup-first approach that required account creation before seeing the product. It was replaced across all 54 blog posts and 3 TSX pages with `?demo=true` to reduce friction and align with the demo-first funnel.

`?signup=1` came back on 2026-11-16 (PR #179) for body buttons that say "Get Started Free" or "Create a free account", so they open the Create Account tab instead of Sign In. See the table at the top.

Prior to 2026-07-15, this doc described the split as strictly "body CTAs → demo, nav/discovery CTAs → `/install`," and listed the homepage hero as one of the CTAs left on `/install`. That was already stale relative to the code: the homepage hero has used `?demo=true` directly since the 2026-06-26 migration (never routed through `/install`), and nav CTAs across the site link straight to the bare app URL, not to `/install`. The six feature pages and `classdojo-alternative` were also missing from the doc entirely. The "Current standard" section above reflects what the code actually does and why, verified against `app/page.tsx`, the six `app/features/*/page.tsx` files, and `app/classdojo-alternative/page.tsx`.

### First-touch attribution on app-bound CTAs (added 2026-09-03, SHIPPED and verified in production 2026-09-04)

**Status: live.** PR [#70](https://github.com/Lebed-Digital/shorthand-website/pull/70) merged and deployed; `getshorthandapp.com` confirmed serving the merged commit. A real production signup through this path (`app.getshorthandapp.com/?lp=/blog/attribution-test&utm_source=test&utm_medium=manual&utm_campaign=first-touch-test`) confirmed all four values land correctly in `pulse 2.0`'s `first_touch_attribution` table. Full record: Brain `Feature Idea - First-Touch User Attribution.md`.

App-bound links fired through the tracked click paths (`TrackedLink`, `LibraryCtaBlock`, the homepage's `trackCta`, and the free-tool's "Try ShortHand free" CTA) now pass through `lib/attribution.ts`'s `withAttribution()` before navigating. It appends two things to the outbound `app.getshorthandapp.com` URL, only if not already present on the destination:
- `lp` — the current page's pathname, so organic CTAs that carry no UTM (most blog/body CTAs) still tell the app which page sent the click.
- `utm_source` / `utm_medium` / `utm_campaign` — forwarded through if the visitor arrived on the current page via a UTM'd link (e.g. a social shortlink from `next.config.ts`'s `redirects()`), so a click further into the same visit doesn't lose it.

This does not change CTA destinations or the demo-first/signup-first split above, only appends query params to the existing URLs. See `pulse 2.0`'s `.claude/docs/demo-conversion-flow.md` and `docs/activation-plan.md` for how the app reads and freezes this on the other side.

**Known limitation:** only the click-tracked paths above carry attribution. The many static `<a href="https://app.getshorthandapp.com...">` / `<Link href="...">` links across feature pages, `/install`, `/about`, etc. (server-rendered, no click handler) do not get `lp`/UTM appended — converting those to client-tracked links was judged out of scope for this pass. If you want full coverage later, either add click handlers to those pages or accept `first_touch_landing_page` staying null for that share of signups.

> **Measured 2026-09-12 — the limitation above is now the single biggest gap in attribution, and the blog is where it bites.**
>
> Scope, counted directly from the repo: **85 in-body `https://app.getshorthandapp.com?demo=true` links across 74 of 87 posts.** All of them render through `dangerouslySetInnerHTML` in `app/blog/[slug]/page.tsx`, so they are plain `<a>` tags with no click handler — they cannot carry `lp` or UTM by construction. Only the single footer `TrackedLink` per post is instrumented.
>
> Why it matters more now than when this limitation was written: the blog is **~97% of organic traffic** (28-day GSC: homepage 62 clicks of ~2,000; the top four pages are all posts). Consequence in live data — of the 7 real signups since first-touch attribution went live 2026-09-04, **7 of 7 were captured, and every one records `landing_page = "/"`. Zero record a `/blog/...` page.** Attribution capture is working correctly; a blog-attributed signup is simply impossible to record today. So the homepage receives credit for acquisition the blog is actually doing, and any decision to invest less in the blog based on attribution data would be reading an artifact.
>
> Previously flagged qualitatively in `docs/gsc-ga4-cross-source-analysis-2026-09.md` §0.2 (blog = 6% of `cta_click` despite driving most traffic). **The decision this doc already framed — add click handlers, or accept null attribution for that share — is still unmade.** Note the sample is small (7 signups, 8 days); the finding rests on the verifiable mechanism in source, not on the counts.
>
> **Update 2026-11-03 (source check only, not tested live): "by construction" is no longer literally true, but the gap above is still almost entirely open.** Since PR [#93](https://github.com/Lebed-Digital/shorthand-website/pull/93) (2026-09-16), `components/TrackedBlogContent.tsx` renders post bodies with a delegated click handler that runs `withAttribution()` on any in-body link carrying `data-cta-source`. Those attributes are injected only by `addInlineCtaTracking()` in `lib/posts.ts`, from a hardcoded per-slug list. Today that list covers exactly **2 app-bound links** (the "Try ShortHand free" link in `short-welcome-message-to-parents-from-teacher` and in `teacher-introduction-letter-to-parents`); its other entries point at `/back-to-school-toolkit`, which `withAttribution()` leaves unchanged. Every other in-body `app.getshorthandapp.com?demo=true` link is still a plain `<a>` with no `lp`/UTM. The coverage decision above remains unmade.

### Homepage: the practice grid first, then the app (2026-12-28)

Every "Try the free demo" button on the homepage goes to the practice Quick Grid on the same page (`#demo`) and puts focus on the first student. The link to the app's own demo (`?demo=true`) is inside the grid, after a note is saved ("Try the full demo") and in the note sheet. Greg approved this with the "Little notes. Big picture." design. GA4 `cta_destination` for the buttons is `nav_quick_grid`, `hero_quick_grid` and `closing_quick_grid`, new names on purpose: the old ones (`hero_try_free_demo`, `nav_get_shorthand`, `cta_get_shorthand`) counted clicks into the app. For teachers who are ready to sign up, a small text link beside the main hero button, "Start my free classroom", opens the Create Account tab (`?signup=1`, GA4 `cta_destination` `hero_start_free_classroom`, 2026-12-28). Comparison cautions: CURRENT_STATE.md, "Experiments".

### Social bio links land on the homepage (2026-11-28, PR #204)

`/ig`, `/tt`, `/yt`, `/fb` and `/th` now redirect to `/?utm_source=<instagram|tiktok|youtube|facebook|threads>&utm_medium=organic_social&utm_campaign=bio_link` instead of straight into the demo (`utm_campaign=guided_demo` before). Reason: most of these visitors come from teacher humor videos and may know nothing about ShortHand, so they meet the product before the demo. `/sub`, `/x`, `/li` and every other redirect are unchanged and still go to the demo with `guided_demo`. Read `bio_link` vs `guided_demo` signups as before and after the switch.

How the tags survive from the homepage to signup:
- `components/UtmMemory.tsx` (in `app/layout.tsx`) saves the first UTM set the tab arrives with in sessionStorage (`sh_first_touch_utm`, cleared with the tab, never overwritten). Campaign tags only, nothing personal.
- `withAttribution()` precedence, as one set, never mixed: UTMs already on the href, then that stored first-touch set, then the current page's. So a visitor who lands from `/ig` and later opens a `/behavior` link in the same tab still signs up as `instagram`. `lp` is still the page the visitor clicks from.
- The attributed URL is rendered on the link itself after hydration (`lib/useAttributedHref.ts`), so long-press, "Copy link" and Ctrl/Cmd-click carry it too. Ctrl/Cmd/Shift-clicks now open natively in a new tab (before, the tracked click paths cancelled them and navigated the same tab) and still send one GA4 `cta_click`. Middle clicks open natively too and, as before, send no `cta_click` (they never reach `onClick`). No new analytics events; PostHog code is unchanged (the website already tags each visit with its entry UTMs).
- Covered: `TrackedLink` (homepage, feature pages, pricing, Quick Grid, workflow bridge), every app link inside post bodies rendered by `TrackedBlogContent` (posts with no inline block marker and, since the 2026-12-27 printables change, posts with a resource offer), the free tool's "Try ShortHand free", and `AppLink` for the plain links in `BlogNav`, `/about`, `/blog`, `/for-schools` and `/install`. Not covered: in-body links in posts that split around a workflow bridge, PDF gate, library or ClassDojo block (`app/blog/[slug]/page.tsx` renders those chunks as plain HTML), the remaining plain links (`/not-found`, legal pages), `SignInLink` (sign-in, not acquisition), and `/auth/confirmed` (deliberately untouched).
- The app side is unchanged: it reads the URL at mount and freezes the row at signup (see the section above).
- Known gaps, accepted: a different device or a later tab, and App Store / Google Play installs.

### After a free download: the demo, not an email box (2026-12-27)

Once an ungated PDF is clicked, the page offers the sample class (`?demo=true`, label `post-download-note`) with "Try logging a note". It used to ask for an optional email. Demo-first, like the rest of the blog. The demo opens on the Students list, so the visitor taps a student and "Add note" to do what the line says. Details and measurement: `docs/post-download-next-step.md`.

### Applied as of 2026-06-17 (original)
- Shared blog bottom CTA (`app/blog/[slug]/page.tsx`) — updated to app signup URL
- All inline blog post links (`posts/*.md`, 56 files) — updated to app signup URL
- About page body CTA (`app/about/page.tsx:150`) — updated to app signup URL

### Updated 2026-06-26 (demo-first migration)
- All body CTAs migrated from `?signup=1` → `?demo=true`
- Files changed: 54 blog posts, `app/about/page.tsx`, `app/blog/[slug]/page.tsx`, `app/install/page.tsx`
