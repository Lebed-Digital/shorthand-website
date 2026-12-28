# After a free download: one next step

Approved by Greg from the 2026-12-27 Morning Brief. Live since 2026-12-27, 11:56 ET (PR #223, `170c4c2`).

## What changed

- Seven new one-page printables, each offered near the top of the post it belongs to and on `/resources`. Four pages use a sheet that already existed.
- After any ungated PDF is clicked in a post's offer box or on `/resources`, one line and a button appear under it: "Want to try the next step? Save one note for a sample student. No sign-up needed." / **Try logging a note**. It opens `?demo=true`, the same sample class every other demo link opens. A smaller line under the button says "Already signed in? Open in a private window to try the sample class.", because a signed-in teacher sees their own account instead.
- It replaces the optional email box in those offers, which brought in 2 addresses between 2026-09-27 and 2026-12-27. Email-gated PDFs (`PdfGate`) and the box on the free generator are untouched.

| Page | Sheet | `source` id |
| --- | --- | --- |
| `/blog/iep-meeting-notes-template` | new: `iep-meeting-notes-sheet.pdf` | `iep-notes-post` |
| `/blog/how-to-write-a-student-behavior-report` | new: `student-behavior-report-form.pdf` | `behavior-report-post` |
| `/blog/best-behavior-tracking-apps-for-teachers-2026` | new: `behavior-tracking-app-checklist.pdf` | `tracking-apps-post` |
| `/blog/parent-teacher-conference-form` | existing: `parent-teacher-conference-notes.pdf`, already at the top | `conference-form-post` |
| `/blog/sample-emails-to-parents-about-missing-homework` | new: `missing-work-message-planner.pdf` | `missing-homework-post` |
| `/blog/positive-behavior-email-to-parents-template` | new: `positive-email-starters.pdf`. The ten behavior emails it used to offer (one of them positive) stay linked in the text, as does the call planner | `positive-email-post` |
| `/blog/how-to-document-tier-2-interventions-for-mtss` | existing: `mtss-tier-2-intervention-tracking-sheet.pdf`, moved from a text link to an offer near the top | `tier-2-post` |
| `/blog/behavior-intervention-plan-template` | new: `behavior-plan-at-a-glance.pdf` | `behavior-plan-post` |
| `/blog/student-behavior-log-for-teachers` | existing: `classroom-behavior-documentation-log.pdf`, offer moved up from mid-post | `behavior-log-post` |
| `/blog/kindergarten-report-card-comments` | new: `kindergarten-comment-planner.pdf` | `kindergarten-comments-post` |
| `/tools/parent-communication-log` | existing: `parent-contact-documentation-log.pdf`, now a "Download blank PDF" button beside Print. No next-step line: the page has its own | none |

To change a sheet, edit `scripts/build-printables.mjs` and run it. It refuses to write a PDF that spills over or clips.

## No page is frozen

Greg's decision, 2026-12-27. The brief suggested holding these posts unchanged and reading the result on fixed dates (January 11 and March 7). Both are dropped. Edit any of these pages whenever there is a reason to. Add a row to the change log below instead, so a later reader knows what else moved.

It is one version for everyone, not a split test. Feature flags are off and the split-test code is gone, and at this traffic a split would not settle anything sooner. To undo it, put the old box back in `components/ResourceOffer.tsx` from git history and remove `AfterDownload` from `/resources`.

## What to measure

**Later app-link clicks per download session**, per page:

- Bottom: distinct PostHog sessions with at least one `resource_downloaded`. The session belongs to the page and file of its first one.
- Top: those sessions that also have an `app_link_clicked` with `destination = web_app` strictly after that first PDF click.
- Leave out sessions PostHog marks as bots (`$virt_is_bot`).

What it does not say: `resource_downloaded` is a click on the PDF link, not a finished or printed download. `app_link_clicked` is a click on a link, not an app that opened, and not a saved note. Never divide GA4 counts by PostHog sessions.

Narrower: `app_link_clicked` with `cta_location = post_download` is a click on this button alone. In GA4 the same click is `cta_click` with `cta_destination = post-download-note` and `cta_source` = the id in the table (`resources-page` for every card on `/resources`; use the PostHog session to see which file).

```sql
WITH s AS (
  SELECT properties.$session_id AS sid,
    minIf(timestamp, event = 'resource_downloaded') AS dl,
    argMinIf(properties.$pathname, timestamp, event = 'resource_downloaded') AS page,
    argMinIf(properties.resource, timestamp, event = 'resource_downloaded') AS res,
    countIf(event = 'resource_downloaded') AS n,
    groupArrayIf(timestamp, event = 'app_link_clicked' AND properties.destination = 'web_app') AS apps
  FROM events
  WHERE event IN ('resource_downloaded', 'app_link_clicked')
    AND timestamp >= toDateTime('2026-10-04 00:00:00', 'America/New_York')
    AND timestamp < toDateTime('2026-12-27 00:00:00', 'America/New_York')
    AND NOT coalesce(toBool($virt_is_bot), false)
  GROUP BY sid HAVING n > 0)
SELECT page, res, count() AS download_sessions,
  countIf(arrayExists(t -> t > dl, apps)) AS app_click_after
FROM s GROUP BY page, res ORDER BY download_sessions DESC LIMIT 100
```

## Baseline (2026-10-04 to 2026-12-26, Eastern)

This replaces the brief's "5 of 236". That figure counted sessions holding both clicks in either order, and did not leave out bots.

| | Download sessions | Later app click |
| --- | --- | --- |
| Every page | 240 | 6 (2.5%) |
| The nine posts that already had an offer box | 187 | 4 (2.1%) |
| conference form | 121 | 0 |
| Tier 2 (text link then) | 26 | 1 |
| documentation log | 21 | 1 |
| student behavior log | 17 | 2 |
| `/resources` | 11 | 0 |
| anecdotal records | 10 | 0 |
| free behavior log template | 8 | 0 |
| ABC data | 5 | 0 |
| conference comments | 3 | 0 |
| conference prep | 1 | 0 |
| positive email | 1 | 1 |

Six more sessions had an app click only before the PDF click, or at the same instant. They are not counted.

Read it as a description, in time order, page by page. Conference season drives the biggest page, so a before-and-after difference in the total can come from the calendar alone. With counts this small, a handful of clicks moves any rate by a lot.

## Counting notes

- New keys in `resource_downloaded`: `iep-meeting-notes`, `behavior-report-form`, `behavior-app-checklist`, `missing-work-planner`, `positive-email-starters`, `behavior-plan-at-a-glance`, `kindergarten-comment-planner`. The ABC and anecdotal sheets were counted as `other` until this release and are now `abc-data-sheet` and `anecdotal-records`.
- GA4 counts every PDF click itself as `file_download`, by file name. The offer boxes also send `resource_download` with the placement. These are two views of one click, so never add them together.
- App links inside posts that have an offer box now carry `lp` and the visit's campaign tags. Before, only posts without a box did. Expect a few more signups credited to those posts for that reason alone.

## Change log

| Date | Change | Affects |
| --- | --- | --- |
| 2026-12-26 | PR #221: call planner card on `/resources`, linked from six posts | `/resources`, positive email post |
| 2026-12-27, 11:56 ET | PR #223: everything above, and `/resources` went from one narrow list to a card grid (3, 2 or 1 across) | All pages in the table, and `/resources` |
| 2026-12-27, 19:10 ET | PR #225: the behavior tracking app comparison rewritten for 2027 (new title, table, FAQ). Same PDF, same `tracking-apps-post` id, offer still under the comparison, with new text and a new button label | `/blog/best-behavior-tracking-apps-for-teachers-2026` |
| 2026-12-27, 22:22 ET | PR #229 (`6b77b61`): homework post gets a quick "Missing assignments email to parents" message under the offer. Conference form post gets a fictional spring example under the form image. Same PDFs, offer boxes and `source` ids | `/blog/sample-emails-to-parents-about-missing-homework`, `/blog/parent-teacher-conference-form` |
