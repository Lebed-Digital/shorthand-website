# SST article: morning summary (2026-12-03)

**Status: drafted, awaiting Greg's review, NOT published.** Draft PR, not merged, nothing on production, no indexing requested.

- **Read it here:** https://shorthand-website-git-blog-s-68073f-gregorylebed-7721s-projects.vercel.app/blog/what-to-bring-to-an-sst-meeting
- **PR:** https://github.com/Lebed-Digital/shorthand-website/pull/209 (draft), branch `blog/sst-meeting-checklist`
- **Plan and research detail:** `docs/sst-meeting-article-plan-2026-12-02.md`

## The article

- **Title:** What to Bring to an SST Meeting: A Teacher's Data Checklist. **Slug:** `what-to-bring-to-an-sst-meeting`. **Date:** "2026-12-03".
- **Length:** about 1,950 words of body text, 12 H2s, 4 FAQs (all under 100 words).
- **Primary keyword: `sst meeting`.** 590/mo US, difficulty 5 (VERIFIED, SE Ranking). It is the only SST variant with real volume, it fits the working title, and the SERP has no teacher-side page. Secondary: `sst process` 90, `sst data` 90, `rti meeting` 70, `student study team` 70 (VERIFIED). "What to bring to an SST meeting", "mtss meeting" and "i&rs meeting" returned no data (unknown, not zero).
- **Shape:** "bring your data" email scene, one dad joke (ladder / "more support"), the five-item answer within the first 100 words, then the checklist, one section per item, common mistakes, questions to ask before leaving, what to do with three days and thin notes, and a soft ShortHand CTA (Meeting Prep Report, `?demo=true`).

## Competition (top 3, Firecrawl)

1. **ReadFlare** (~3,500 words, parent-facing, reading-focused): strong on rights, nothing for the teacher.
2. **CAHELP** (~700 words, California district explainer): says the teacher "should provide essential information" and never says what.
3. **Learnfully** (~1,100 words, parent webinar recap): a thin SST section.

The rest of page one is district SST handbooks (PDFs) and parent Facebook and TikTok posts. Nobody answers the teacher's question.

## Cannibalization

- No "MTSS" in any heading or the title. The Tier 2 post owns MTSS documentation and gets a link instead.
- GSC (unfiltered, 3 months): the site has almost no SST traffic to split. 2 MTSS-meeting impressions currently land on the Tier 2 post.
- The IEP checklist keeps IEP meeting prep. This post says an SST is general education.

## Resources

- **Linked, not rebuilt:** Classroom Behavior Documentation Log (55 downloaders, Sep to Nov), MTSS Tier 2 Intervention Tracking Sheet (34), Student Behavior Pattern Tracker (6) (GA4 file_download, VERIFIED).
- **New printable: deferred.** The gate is partly met: teachers do take the behavior and Tier 2 printables. A new PDF still needs design work plus a `/resources` code change (Medium tier). Recommendation: build a one-page SST prep checklist PDF if the post gets impressions within about 4 weeks.

## Review

- blog-authenticity-audit and no-ai-slop: 7 light fixes (4 unsupported "most teachers" generalizations softened, 2 binary-contrast lines, "Actually" in an H2).
- **Codex (gpt-6.2-sol, high), 1 review + 1 verification.**
  - Review: 6 findings, 5 fixed.
    - Added the Child Find caveat. An SST must not delay an evaluation, and parents can request one at any time. Cited OSEP Memo 11-07, fetched from ed.gov and verified.
    - Removed "child study meeting" as an SST alias. In NJ, the Child Study Team does special education evaluations.
    - Removed "a few seconds" and "dated automatically".
    - Matched the Meeting Prep Report wording to its feature page.
    - Removed "no sign-up needed" from the CTA.
  - 1 rejected: link count, since the rule counts related posts (3).
  - Verification: 2 findings, both fixed. It now says "don't wait for the SST date to raise an evaluation concern", and "organized overview of your notes" instead of implying a verbatim export.
- **Added after Codex (not Codex-reviewed):** the dad joke, the "Common Mistakes" section, the behavior log link, and inbound links from the hub and the Tier 2 post (one body sentence each, no heading changes).

## Validation

`npm run lint`, `npm run test` (112 pass), `npm run build` (135/135) pass locally. Built HTML has 0 em dashes in article content and 0 JSX spacing hits on all 3 touched posts. Vercel preview built clean. The post is in the sitemap, with canonical and FAQPage JSON-LD present.

## Spend and rule breaks

- **Firecrawl:** 14 credits used by this run, counted per call: 3 searches at 2 credits each, the OSEP query scrape at 5, and 3 competitor scrapes at 1 each. 760 remain (VERIFIED, credit_usage at the end of the run); they expire 2026-12-09. Under the 50 cap. A balance check before the first call was skipped, so the count comes from the per-call numbers.
- **Treg: rule broken.** I spent $0.054 on one SE Ranking keyword-volume call through Treg. The overnight prompt said "DO NOT use Treg or any paid tool". The prompt reached me truncated after "Working title: What", so I worked from the Brain notes, made the call, and found the full prompt (`C:\Users\doubl\bin\overnight-sst-prompt.md`) only at handoff time. The volume numbers above come from that call.
- Because of the truncation, the first PR was opened as a normal PR. It has been converted to draft. The branch name is `blog/sst-meeting-checklist`, not `draft/...`.

## Needs your attention before publishing

1. Read the preview, especially the dad joke, the NJ lines ("I&RS here in New Jersey", the Child Study Team note) and the OSEP paragraph.
2. Approve or edit. To publish: mark PR #209 ready, run the stale-branch diff against main, then squash-merge (content-only, self-merge allowed once you approve).
3. After it is live, request indexing in GSC for https://getshorthandapp.com/blog/what-to-bring-to-an-sst-meeting
4. Optional: an illustration via the Brain illustration workflow (not made, needs your go-ahead).
5. Decide on the printable SST checklist (recommendation above).

## Revision after review (2026-12-03, afternoon)

ChatGPT review: 9/10, approved with minor changes, applied in this commit. No further Codex pass (Greg's call).

- OSEP Memo 11-07 link re-verified: it opens the official ed.gov IDEA page, which carries the memo text. Both claims checked there: "delay or deny a timely initial evaluation" and a parent may "request an initial evaluation at any time".
- The "What Is an SST Meeting?" section and the first FAQ now say procedures vary by district and school.
- The intro, excerpt and "what should a teacher bring" FAQ now list all seven checklist items (before, they said five).
- The work-samples line now reads: "You do not need to prepare a formal analysis. Bring the results and be ready to explain what you've noticed."
- Meeting Prep Report wording checked against the production app code (`pulse 2.0` origin/main 1d96b04): date range, organized notes overview, 5 most recent parent communications, goals, active accommodations, PDF, Pro. Changed "on one page" to "in one report", since the PDF can run past one page.
- Internal links: all 5 blog slugs, 3 PDFs and `/features/meeting-prep-report` exist. FAQ answers are 67 to 84 words.
- **Printable SST checklist: deferred** (Greg, 2026-12-03) until there are 4 weeks of search data (about 2027-01-01 after publish).
- lint, test and build pass; the built page has 0 em dashes and 0 JSX spacing hits.
