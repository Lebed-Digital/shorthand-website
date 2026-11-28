# ShortHand website linking and conversion review

Date: September 14, 2026
Status: Complete. Saved progressively at four checkpoints. Recommendations only; website unchanged.

## Scope

Review existing articles, internal links, tools, resources, and product explanations. Identify exact placements that help readers finish their task and discover ShortHand. Save implementation-ready recommendations, without changing the website or publishing anything.

The prior audits are evidence and historical context, not instructions to implement their backlogs. Current source and live pages take precedence when old documents describe features or links that have since changed. Existing untracked files, including WEBSITE_AUDIT.md and BLOG_FUNNEL_INVESTIGATION.md, are left untouched.

## Evidence and limits

- Read the September 13 ASTRA_GROWTH_AUDIT.md in the adjacent app repository in the preceding turn.
- Read the September 12 website and blog funnel investigations and September 9 resource audit for prior-work context.
- Historical traffic figures are dated observations. The separate fresh-evidence section below uses analytics queried during this review.
- This review will distinguish source verification, live verification, and conversion hypotheses.
- No merging, redirects, new routes, app changes, or private student data are needed.

## Questions investigated

1. Which article-to-resource gaps are still real, versus already fixed.
2. Which product feature pages help explain a relevant outcome better than the generic demo.
3. Whether tool and resource pages give users a useful next step after completing a task.
4. Whether related-post selection and navigation help people move through a coherent workflow.
5. Which links would be misleading because the destination does not actually finish the promised task.

## Fresh evidence saved

Companion files: `website-link-evidence-2026-09-14.json` contains raw GSC and GA4 tool responses. `website-link-inventory-2026-09-14.json` contains a source link inventory for all 87 posts, excluding images. Source depth is a character-position proxy, not measured reader scroll depth.

Freshly queried window: August 15 through September 11, 2026, 28 calendar days, all countries. An end date three days before this review reduces exposure to incomplete recent GSC data. GA4 counts below use hostName = getshorthandapp.com. GSC clicks and GA4 pageviews are different measures and must not be divided to claim a funnel conversion rate.

| Existing audience / destination | GSC clicks | GA4 pageviews |
|---|---:|---:|
| Short welcome messages article | 361 | 430 |
| Welcome letter article | 325 | 509 |
| Teacher introduction article | 220 | 354 |
| Welcome Letter Generator | 1 | 60 |
| Sample behavior emails article | 272 | 364 |
| Positive behavior emails article | 182 | 225 |
| Parent communication apps for documentation | 50 | 61 |
| Behavior report article | 48 | 75 |
| Missing homework emails article | 42 | 58 |
| Documentation guide | 27 | 37 |
| MTSS Tier 2 article | 22 | 49 |
| IEP meeting notes article | 14 | 24 |
| Tools index | 0 | 8 |
| Resources index | 2 | 16 |
| Printable parent communication log tool | 2 | 5 |
| Parent communication log feature | 0 | 7 |
| Meeting Prep feature | Not returned | 2 |
| Comment library | Not returned | 4 |

All 87 posts have manual relatedPosts arrays. The keyword-based fallback in lib/posts.ts is not the normal cause of current related-card choices. No Markdown article links directly to a /features/ page. Seven articles already link the printable contact-log tool; the MTSS article already links its tracking PDF. Six ResourceOffer placements, two gated PDF placements, two workflow bridges, and nine library CTA configurations exist in the shared template.

The resource_download report returned one event on the student behavior log article. This does not prove one actual download across the site: plain PDF links use a different mechanism, instrumentation is incomplete, and placements may have been introduced within the reporting window.

## Corrections to prior recommendations

- Do not route behavior-email readers to the Welcome Letter Generator. It does not draft incident emails.
- Do not promise a short-message or introduction-letter generator: the existing tool generates full welcome letters. On those pages it is an explicitly labeled alternative.
- Do not add a work-refusal PDF as the answer to missing-homework searches. The asset does not match that job.
- Do not re-add the already-shipped positive email PDF, three behavior-log PDFs, or two conference PDF offers.
- Do not recommend rebuilding the related-post algorithm before inspecting the manual arrays actually in use.
- Search-retrieved HTML can omit injected blocks or be cached. A missing offer in extracted text is not proof it is absent from production. Direct HTTP retrieval subsequently confirmed the offers.

## Live verification checkpoint

A direct HTTP crawl retrieved 106 public pages on September 14: all 87 articles, the homepage, tools/resources indexes, three standalone tools, the paid library, the ClassDojo landing page, and 11 feature routes. All final responses were HTTP 200. Saved rendered anchors and final URLs in `website-live-links-2026-09-14.json`. No visible unresolved injection markers were found. Cross-checking internal anchor paths against current pages, public assets, and redirects found no unresolved paths or links to known redirect sources. This is not a complete external-link, hash-fragment, PDF-content, or browser-interaction audit.

The live crawl confirms zero article-to-feature anchors, the six ungated resource offers, seven articles linking the printable contact-log tool, and the existing MTSS PDF link. Search extraction missed the positive-email PDF even though direct HTML confirms it is present. Browser automation reported no available browser, so no mobile screenshot or runtime generator/printing behavior is certified.

## Main conclusions

1. Replace unnecessary guide detours with direct links to the printable contact-log tool where articles already instruct readers to log parent contact. Strong candidates: missing-homework emails, short welcome messages, and teacher introductions. The underlying guide can remain linked elsewhere.
2. Move the positive-email PDF offer earlier, after the first complete email example. It currently follows all five templates, around 78% of Markdown body characters. This is a placement proxy, not scroll telemetry.
3. Start product-proof links on the parent-communication comparison article and the behavior report article, which currently have more traffic than the conference article proposed in the earlier Astra audit. Keep MTSS and accommodations links as cheap secondary additions.
4. Correct the contact-log tool's automatic-logging promise before sending it more visitors. The app requires explicit teacher logging. The tool also stores entries in React state, so a link out must not unexpectedly discard work before printing.
5. Restore discovery of tools and resources in blog navigation, mobile navigation, and footers, then add reciprocal links between the two existing indexes. The indexes are useful browsing surfaces, but article links should usually go straight to the matching tool or file.

## Update to the preceding profit discussion

GA4 reported just four comment-library pageviews from three users in this window, with known measurement limitations. That is far too little measured offer exposure to conclude its web format is the reason people are not buying. Improve and measure discovery of existing offers before investing in the downloadable edition proposed in the preceding answer.

## Exact article placements

All source paths below are relative to the website repository. Line numbers were checked on September 14 and may drift. Suggested copy is proposed wording, not already published. Traffic is GSC clicks in the fresh 28-day window, not predicted conversions. These are a menu of opportunities, not a recommendation to ship all placements together.

### A. Give readers the thing the sentence promises

**A1. Missing-homework emails: replace an intermediate article link with the actual log.**

- Source: `posts/sample-emails-to-parents-about-missing-homework.md:56`, immediately after the four required elements of an email. Also has a later log-guide link at line 129.
- Current behavior: both links say a free communication log is available but open another blog article; that article then links the printable tool.
- Destination: `/tools/parent-communication-log`.
- Proposed sentence: "Keep a record of what you sent in the [free printable parent communication log](/tools/parent-communication-log). Fill it in online and print, or print a blank copy."
- First change: replace only the line 56 destination and clarify its printable nature. Keep the later guide link for readers who want more explanation.
- Reach: 42 clicks / 58 pageviews. This is a more honest and smaller fix than creating a missing-work offer from an unrelated behavior-email PDF.
- Prior-work status: **new specific solution to a previously known gap**. The earlier funnel backlog proposed a ResourceOffer, but the resource audit correctly says the owned PDF does not match missing homework.

**A2. Short welcome messages: link the existing contact-tracking advice to the tool.**

- Source: `posts/short-welcome-message-to-parents-from-teacher.md:104`, the "Know who you've contacted" paragraph.
- Destination: `/tools/parent-communication-log`.
- Proposed sentence: "When individual replies and follow-ups start coming in, use the [free printable parent communication log](/tools/parent-communication-log) to record who you contacted and what you agreed."
- Replace the guide detour in this paragraph. The parent-communication guide already remains in the manual related-post cards.
- Reach: 361 clicks / 430 pageviews. This remains late in the article, so a destination-only change may have limited exposure. If few readers click, test moving this same sentence after the complete "First email to parents" examples, before the next heading. Do not move it and change the generator placement in the same experiment.
- Prior-work status: **new exact tool handoff**. Query samples include WhatsApp and short-message intent; a full-letter generator should remain an optional alternative, not this page's universal next step.

**A3. Teacher introduction letters: replace the second contact-tracking detour.**

- Source: `posts/teacher-introduction-letter-to-parents.md:182`, "Keep track of who you have contacted."
- Destination: `/tools/parent-communication-log`.
- Proposed sentence: "Keep the replies and follow-ups organized with a [free printable parent communication log](/tools/parent-communication-log). Record the date, family, and a brief summary."
- Reach: 220 clicks / 354 pageviews. The guide still appears in the related-post cards. As with A2, this late placement is a low-effort destination correction, not a claim of large uplift.
- Prior-work status: **new exact tool handoff**. Avoid marketing the welcome generator as an introduction-letter generator; the article deliberately distinguishes the formats.

**A4. Positive behavior emails: move the existing download to the first moment of demonstrated value.**

- Source: `posts/positive-behavior-email-to-parents-template.md:131`, `RESOURCEOFFERMARKER`.
- Current behavior: the offer is live but appears after all five full email examples, about 78% of source-body characters. Earlier audit percentages used a different/currently stale basis and should not be reused as measured scroll depth.
- Destination: existing `/Ready_to_Send_Behavior_Emails_x7k2.pdf`; preserve source key `positive-email-post`.
- Placement: after the complete "Caught Being Kind" template, before the "Academic Turnaround" heading. Keep the full first example uninterrupted.
- Copy: retain the existing explanation that template 8 is the positive note and the other nine address harder situations. Do not imply this PDF contains all five positive templates from the article.
- Reach: 182 clicks / 225 pageviews.
- Prior-work status: **known opportunity, reverified and made precise**. Do not add a second download block.

**A5. Parent-contact documentation guide: deliver a log immediately after the field checklist.**

- Source: `posts/how-to-document-parent-contact-as-a-teacher.md`, after the "Any agreed follow-up" paragraph, before "Why Logging Failed Attempts Matters Just as Much."
- Destination: `/tools/parent-communication-log`.
- Proposed sentence: "Use the [free printable parent communication log](/tools/parent-communication-log) to record these details without designing your own form."
- Reach: 2 clicks / 5 pageviews. Low standalone priority, but useful when other articles send readers here.
- Prior-work status: **previously identified gap, still open**. This is a support fix, not a growth headline.

### B. Explain the relevant ShortHand outcome before asking for an account

**B1. Parent-communication app comparison: link the actual contact-history explanation.**

- Source: `posts/best-parent-communication-apps-for-documentation-2026.md`, under "ShortHand: Built Around the Contact Record," after the paragraph explaining a dated, searchable contact history.
- Destination: `/features/parent-communication-log`.
- Proposed sentence: "[See how ShortHand's parent communication log works](/features/parent-communication-log), including dated entries, contact types, and a student-by-student history."
- Keep the existing early printable-tool link and final direct demo CTA. The feature explanation is for readers comparing software, while the printable is for readers choosing a paper workflow.
- Reach: 50 clicks / 61 pageviews. More near-term exposure than the conference article selected in the previous Astra pilot, which had zero GSC clicks in this window.
- Prior-work status: **new higher-reach application of the known feature-link gap**. Mixed query intent means these visitors are not all proven qualified app buyers.

**B2. Behavior-report article: show the drafting workflow beside the completed example.**

- Source: `posts/how-to-write-a-student-behavior-report.md:79`, immediately after the completed fictional report example and its explanation, before "The wording traps."
- Destination: `/features/ai-reports`.
- Proposed sentence: "[See how ShortHand drafts a report from your saved notes](/features/ai-reports). You review and edit the wording before using it."
- Reach: 48 clicks / 75 pageviews. Keep the existing mid-article workflow bridge. Do not label the plain Student Documentation Report export as a generator of the narrative example.
- **Destination correction first:** `app/features/ai-reports/page.tsx` says logging a report provides proof it was shared. Replace that with "After sharing it, you can log the contact alongside your notes and call history." Logging is a teacher record, not delivery verification.
- Prior-work status: **refinement of the earlier report-feature suggestion**, with the destination matched to narrative drafting.

**B3. MTSS article: link the capability already named.**

- Source: `posts/how-to-document-tier-2-interventions-for-mtss.md:157`, the paragraph beginning "Once a few weeks of these notes are logged."
- Destination: `/features/ask-shorthand`.
- Change the first "Ask ShortHand" mention into a link and identify it as a Pro feature. Example: "[Ask ShortHand, included with Pro](/features/ask-shorthand), helps you review what you have documented."
- Preserve the explicit limitation that it only knows the notes entered. Do not claim statistical intervention-effectiveness analysis.
- Reach: 22 clicks / 49 pageviews. The tracking PDF already exists at line 142 and should remain.
- Prior-work status: **known Astra pilot, still valid**.

**B4. IEP meeting notes: connect implementation advice to accommodations.**

- Source: `posts/iep-meeting-notes-template.md`, the existing paragraph near the end explaining how to document agreed accommodations.
- Destination: `/features/accommodations`.
- Proposed sentence: "Keep agreed supports easy to find with [ShortHand's accommodations view](/features/accommodations), then use your meeting notes to guide follow-up."
- Reach: 14 clicks / 24 pageviews. Preserve the copyable IEP template as the main answer. Do not substitute the general parent-conference PDF for an IEP-specific form.
- Prior-work status: **known Astra pilot, still valid**.

**B5. Documentation guide: replace the generic homepage destination with the capture explanation.**

- Source: `posts/teacher-behavior-documentation-guide.md:84`, the ShortHand paragraph under digital records.
- Destination: `/features/quick-note`.
- Proposed sentence: "[See how quick notes work in ShortHand](/features/quick-note): capture a brief observation while it is fresh and keep it with the student's record."
- Reach: 27 clicks / 37 pageviews. The existing sentence is about capturing observations, so Quick Note is a closer match than the homepage or coverage rings.
- Prior-work status: **new destination refinement**. Keep links to the detailed guides elsewhere in this hub.

**B6. Conference behavior article: retain as a low-traffic follow-on.**

- Source: `posts/what-to-bring-to-parent-teacher-conference-about-behavior.md`, after the advice on gathering dated notes and prior communication.
- Destination: `/features/meeting-prep-report`.
- Proposed sentence: "Already keeping your records in ShortHand? [Meeting Prep Report, included with Pro](/features/meeting-prep-report), brings saved notes, parent contacts, goals, and accommodations into a meeting-ready PDF."
- Reach: zero GSC clicks in this window. It is a good semantic match, but should not displace higher-traffic opportunities based on an assumed seasonal surge.
- Prior-work status: **known Astra pilot, reprioritized using fresh traffic**.

### C. Expose the remaining owned printable without mislabeling it

**C1. Weekly behavior tracker: offer it where a weekly overview is discussed.**

- Source: `posts/student-behavior-log-for-teachers.md`, around the discussion of using records at meetings, after the existing incident-log offer.
- Destination: `/student-behavior-pattern-tracker.pdf`.
- Proposed sentence: "Need a weekly overview alongside your incident notes? Download the [free weekly behavior pattern tracker](/student-behavior-pattern-tracker.pdf)."
- Live evidence: this file is linked from `/resources`, but no rendered blog anchor points to it. The article already has the chronological incident-log PDF, so use a small explanatory text link rather than another large offer block.
- Reach: 1 click / 12 pageviews. Low priority. A second alternative is the tracking section of `teacher-behavior-documentation-guide`; choose one placement first.
- Prior-work status: **known unused-asset opportunity, confirmed precisely**. The previous claim that the MTSS file was also unused is false.

## Improve the destinations as well as the incoming links

### 1. Make the printable-to-app transition accurate

`app/tools/parent-communication-log/ParentLogClient.tsx:189` asks whether the visitor wants this to happen automatically. Its next sentence implies every parent contact is captured. Current app source shows explicit teacher action calling `addParentCommunication`; opening an email draft is not proof of sending or automatic contact logging.

Suggested replacement:

> Want a searchable record you can keep using tomorrow?
>
> Log calls, emails, and meetings in ShortHand and keep them organized by student, with dates and your own summaries.

The existing direct app CTA can stay. A small "See how the digital log works" link to `/features/parent-communication-log` would offer product proof, but the tool currently holds entries only in React state. Add plain guidance near printing, such as "Print or save as PDF before leaving this page. Your entries are not saved here." Do not create a new automatic redirect after print or interrupt unfinished entries. This audit did not run a print dialog.

Also correct the same automatic-contact claims in the short-welcome article, introduction article, `/tools`, and `/resources`. Keep truthful automatic timestamps distinct from automatic collection of contacts. This is a bounded correction of claims on the recommended traffic path, not a wholesale marketing rewrite.

### 2. Give the welcome-letter result a relevant next task

The source already shows an optional email request and app CTA after generation. The missing opportunity is specificity: the offer jumps from a welcome letter to polished reports at term end.

Suggested replacement for that existing result card:

> Your welcome letter is ready. Keep the follow-up organized.
>
> Use ShortHand to log individual parent conversations and keep a dated history for each student.

Keep the existing direct app CTA. If adding a free alternative, use one quiet contact-log link after the copy controls, not a second large signup card. The generated text is not automatically transferred to the app; do not imply that it is. This conditional result block was checked in source, not by submitting a live generation request.

### 3. Connect the existing tools and resources indexes

Live HTML confirms `/tools` has no link to `/resources`, and `/resources` has no link to `/tools`.

- On `/tools`, after the free tool cards: "Prefer paper? Browse the free classroom printables." Link to `/resources`.
- On `/resources`, on the parent-contact PDF card: "Want to fill this in before printing? Open the online parent communication log." Link to `/tools/parent-communication-log`.
- On `/resources`, near the bottom: "Need help with the wording? Try the free writing tools." Link to `/tools`.

These improve browsing; with 8 and 16 measured pageviews, they are not the main acquisition project. Keep direct article-to-asset links primary.

## Navigation and related reading

**Blog navigation is the larger discovery gap.** The shared blog nav has Features and Blog but no Tools or Resources. Below 768px, `.nav-link` is hidden, and the blog template supplies no mobile menu. The homepage has Tools and Resources on desktop, but its separate mobile menu omits both. The shared footer and blog-specific footer also omit both.

Add visible access to Tools and Resources in the blog navigation, homepage mobile menu, and both footer variants. Keep free resources easy to distinguish from the paid library. This is previously documented work, still open in current source. Confirm actual phone layout when implementing; no browser was available for visual verification in this review.

**Do not rebuild related-post scoring.** Every current post has a manual relatedPosts array, and all referenced slugs resolve. The fallback algorithm is therefore not selecting these cards today. The welcome cluster's cards are reasonable format alternatives. The comparison article's cards currently recommend three more comparisons; later, consider replacing one with the existing practical contact-documentation guide. That is a small editorial choice, lower priority than the contextual feature link.

**No broad broken-link cleanup is justified by this scan.** The retrieved pages loaded, and internal paths resolved against current routes/assets/redirects. This check did not validate external sites or every fragment target. Do not merge posts or rename routes to make the internal graph look tidier.

## Measurement needed for these specific changes

1. Use the existing `cta_click` event with `cta_source` set to the article slug and a stable `cta_destination` for the target/placement. Markdown body links currently lack this tracking. Do not claim a link works from destination pageviews alone.
2. Feature-page TrackedLink instances generally omit `ctaSource`, causing the default `homepage` source label. Their destination labels identify the feature, but the source dimension is misleading. Set an explicit feature source when piloting article-to-feature links.
3. `withAttribution()` adds the current page as `lp` only when leaving for the app. It does not preserve the original article through an internal feature-page hop. Measure the two click stages separately until deliberate origin preservation is implemented. Do not add campaign UTMs to internal links as a shortcut that obscures original acquisition.
4. For the positive-email PDF, preserve the existing `resource_download` source key and compare its events to the same article's pageviews. Treat this as observed click activity, not proof the file was saved or used.
5. The printable tool has no print event today. If evaluating task completion, measure print-button invocation separately and label it as a print request, not a confirmed successful print. Do not log form contents.
6. Use durable real-signup and payment records for app conversion and revenue. Known GA4 app undercount prevents treating GA4 signup zeros as no customers.

At this volume, avoid dividing visitors into many simultaneous A/B variants. Start with one small cohort of placements, keep a deployment date, and review after two to four weeks. If the links receive only a handful of visits, report insufficient evidence rather than declaring a winner. Compare recent page traffic as well, because demand and rankings can shift.

## Recommended implementation sequence

**First bounded task: improve the parent-contact path.** Correct the tool's automatic-logging promise and its unsaved-entry guidance. Then change the three existing contact-log links in A1, A2, and A3, with source-specific tracking. This uses a working tool and existing text, and creates a clear offer without a new product.

**Second task: positive-email placement.** Move the single existing block as in A4. Preserve its source key and offer copy. This is the strongest currently trafficked, exact-resource placement test.

**Third task: three product-proof links.** Start with B1, B3, and B5. They need minimal copy and point at explanations matched to text already in the article. B2 is worthwhile after correcting its destination's delivery-proof claim. B4 and B6 can follow as low-effort secondary work, without expecting large immediate volume.

**Separate navigation task:** fix blog/mobile/footer discovery and reciprocal index links. Ship separately from placement tests if a clean before/after read matters; it affects discovery across many pages.

**Defer:** a new paid bundle, a downloadable edition of the library, new generators, a resource-hub rebuild, a related-post recommendation engine, and a blanket CTA on every article. The paid library already has nine article CTA configurations, a paid nav button on those articles, a Tools card, and a post-result generator offer. Improve measurement and exposure before changing its format or multiplying offers.

## Files saved and how to resume

- This file: decisions, copy, locations, priority, and limitations.
- `website-link-evidence-2026-09-14.json`: original GSC page and GA4 reports.
- `website-query-evidence-2026-09-14.md`: eight returned query rows for each of three selected articles. They do not sum to page totals; no query-level conversion conclusion is made.
- `website-link-inventory-2026-09-14.json`: all 87 Markdown article link inventories and marker positions.
- `website-live-links-2026-09-14.json`: all 106 public-page status results and rendered anchor inventories.

Next session can begin with the first bounded task above. Recheck current git changes and relevant source lines before editing. No website edits, deployment, signup, purchases, outreach, or generator submissions were performed during this review.
