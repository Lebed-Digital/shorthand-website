import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlogNav from '../../../components/BlogNav';
import TrackedLink from '../../../components/TrackedLink';
import PdfGate from '../../../components/PdfGate';
import ResourceOffer from '../../../components/ResourceOffer';
import LibraryCtaBlock, { LibraryCtaLine, type LibraryFacts } from '../../../components/LibraryCtaBlock';
import ClassDojoProductProof from '../../../components/ClassDojoProductProof';
import BlogWorkflowBridge from '../../../components/BlogWorkflowBridge';
import TrackedBlogContent from '../../../components/TrackedBlogContent';
import BlogExampleCopyTracker from '../../../components/BlogExampleCopyTracker';
import CopyAppNudge from '../../../components/CopyAppNudge';
import { getAllPosts, getPost, getRelatedPosts } from '../../../lib/posts';
import { getFreeSliceData } from '../../../lib/report-card-teaser';
import { blogExampleType } from '../../../lib/posthog-events';
import Footer from '../../../components/Footer';

const PDF_GATE_MARKER = 'PDFGATEMARKER';
// Includes the <p> wrapper remark emits around a standalone marker paragraph,
// so splitting on it leaves no empty <p></p> behind, matching
// CLASSDOJO_PRODUCT_PROOF_MARKER and WORKFLOW_BRIDGE_MARKER.
const RESOURCE_OFFER_MARKER = '<p>RESOURCEOFFERMARKER</p>';
const LIBRARY_CTA_MARKER = 'LIBRARYCTAMARKER';
const CLASSDOJO_PRODUCT_PROOF_MARKER = '<p>CLASSDOJOPRODUCTPROOFMARKER</p>';
const WORKFLOW_BRIDGE_MARKER = '<p>WORKFLOWBRIDGEMARKER</p>';

// The two most-read report card posts, where readers copy comments but almost
// never open the app (PostHog, Oct-Dec 2026). See components/CopyAppNudge.tsx.
const COPY_APP_NUDGE_POSTS = new Set(['preschool-report-card-comments', 'report-card-comments-for-behavior']);

const WORKFLOW_BRIDGES: Record<string, {
  title: string;
  description: string;
  steps: [string, string, string];
  ctaCopy: string;
  trackingLabel: string;
}> = {
  'how-to-write-a-student-behavior-report': {
    title: 'Build the record before you need the report',
    description: 'The five sections above are much easier to fill when each claim starts as a dated classroom note.',
    steps: [
      'Log what happened while it is fresh',
      'Keep each student\'s history in one timeline',
      'Use those records to draft the report when a meeting comes up',
    ],
    ctaCopy: 'Start a behavior record',
    trackingLabel: 'behavior-report-workflow-bridge',
  },
  'sample-emails-to-parents-about-student-behavior': {
    title: 'Start with the record, then write the email',
    description: 'A template gives you the structure. ShortHand keeps the specific details ready so the message can stay factual.',
    steps: [
      'Log the behavior and context',
      'Keep the dated notes with the student',
      'Turn those notes into a parent email draft',
    ],
    ctaCopy: 'Draft from your notes',
    trackingLabel: 'behavior-email-workflow-bridge',
  },
};

// Intro sentence is post-specific so the CTA speaks to what that page just
// covered; the counts always come from LIBRARY_FACTS below, so they can never
// silently go stale if the library grows.
// Three intros were reworded 2026-08-20 so they hand off to a speed/findability
// offer instead of a "more comments" one. See components/LibraryCtaBlock.tsx.
const LIBRARY_CTA_INTROS: Record<string, string> = {
  'report-card-comments-for-behavior':
    'These 120+ examples cover behavior specifically.',
  'preschool-report-card-comments':
    'This page covers development and academics for Pre-K. If you also need the behavior side, or want everything in one searchable place:',
  'report-card-comments-behavior-preschool':
    'These examples cover the hardest preschool behavior moments.',
  'report-card-comments-for-students-with-adhd':
    'Looking for more ADHD-specific language, plus every other section?',
  'report-card-comments-for-struggling-students':
    'Need to find the right one faster, across every category?',
  'social-emotional-report-card-comments':
    'These 50 comments cover social-emotional growth.',
  'student-progress-report-comments-for-teachers':
    'Want comments organized and searchable by category?',
  'kindergarten-report-card-comments':
    'These 75+ examples cover kindergarten skill by skill.',
  'second-grade-behavior-report-card-comments':
    'Writing comments beyond second grade behavior too?',
  'free-report-card-comment-generator':
    'This generator creates one comment from what you select. If you would rather search ready-made comments and copy the one that fits:',
  'report-card-comments-guide':
    'If you would rather pick a ready-made comment than edit a generated draft:',
};

// Posts in LIBRARY_CTA_INTROS that are not themselves a list of comments. They
// keep the one short mid-post block. Every other post in the map is a comment
// list and also gets the note under the subtitle, the "this page / the
// library" comparison, and a block at the end of the post.
const LIBRARY_CTA_SHORT_ONLY = new Set(['free-report-card-comment-generator', 'report-card-comments-guide']);

// What the library CTAs quote, read from the library's server-only module.
// Counts and section names only cross to the client components.
const LIBRARY_FACTS: LibraryFacts = (() => {
  const { totalCount, sections } = getFreeSliceData();
  return { totalCount, sections: sections.map((s) => s.label) };
})();

// A post body that already links the library in its own words (the
// social-emotional post closes on it) does not get the end block as well.
const LIBRARY_BODY_LINK = 'href="/report-card-comment-library"';

// Ungated resource placements. Unlike PDF_GATES below, these hand over the file
// immediately, then offer the sample class (components/AfterDownload.tsx),
// matching the "No sign-up required" promise already made on /resources.
//
// `source` is the tracking key for the article/resource pairing. It is sent as
// `resource_source` on the GA4 `resource_download` event and as `cta_source` on
// the click that follows it, so the two can be compared per placement. Keep
// these ids stable once live; changing one splits its history.
const RESOURCE_OFFERS: Record<
  string,
  { source: string; href: string; linkText: string; blurb: string; buttonLabel?: string }
> = {
  // Until 2026-12 this offered the ten behavior emails, of which one is
  // positive. That PDF is still linked, ungated, in the post itself.
  'positive-behavior-email-to-parents-template': {
    source: 'positive-email-post',
    href: '/positive-email-starters.pdf',
    linkText: 'One page, for an email or a paper note home',
    blurb:
      'Want this on paper? This free sheet has five short good-news starters with blanks to fill in, plus a list for tracking which families you have written to.',
    buttonLabel: 'Download the positive email sheet',
  },
  'iep-meeting-notes-template': {
    source: 'iep-notes-post',
    href: '/iep-meeting-notes-sheet.pdf',
    linkText: 'One page, print and handwrite during the meeting',
    blurb:
      'Here is a print-ready notes sheet to bring with you: who was there, what the family said, who agreed to do what, and what changes in your classroom. It is for your own notes, not the official record.',
    buttonLabel: 'Download the IEP notes sheet',
  },
  'how-to-write-a-student-behavior-report': {
    source: 'behavior-report-post',
    href: '/student-behavior-report-form.pdf',
    linkText: 'One page, the same five sections',
    blurb:
      'Prefer to start on paper? This free form has all five sections with room to write, plus a quick check before you share it. If your school has its own report form, use that one for the final copy.',
    buttonLabel: 'Download the behavior report form',
  },
  'best-behavior-tracking-apps-for-teachers-2026': {
    source: 'tracking-apps-post',
    href: '/behavior-tracking-app-checklist.pdf',
    linkText: 'One page, compare up to three choices',
    blurb:
      'Trying a few of these? This free checklist scores up to three side by side on privacy, cost, and how each one holds up in a ten-minute test. Paper counts as a choice too.',
    buttonLabel: 'Download the app checklist',
  },
  'sample-emails-to-parents-about-missing-homework': {
    source: 'missing-homework-post',
    href: '/missing-work-message-planner.pdf',
    linkText: 'One page, print and fill in before you type',
    blurb:
      'Want to gather the facts first? This free planner has a table for the missing assignments, a fill-in-the-blank message, and a spot to note what happened after you sent it.',
    buttonLabel: 'Download the message planner',
  },
  'behavior-intervention-plan-template': {
    source: 'behavior-plan-post',
    href: '/behavior-plan-at-a-glance.pdf',
    linkText: 'One page, copied from the plan the team wrote',
    blurb:
      'If you were just handed a plan, this free one-page summary keeps the parts you need during class in one place: early signs, what to do in order, what to avoid, and what to write down. It does not replace the official plan or the IEP.',
    buttonLabel: 'Download the one-page summary',
  },
  'kindergarten-report-card-comments': {
    source: 'kindergarten-comments-post',
    href: '/kindergarten-comment-planner.pdf',
    linkText: 'One page, print one for every six students',
    blurb:
      'This free planner puts that formula on paper: starters for six skill areas, then a row per student for a strength, one thing you saw, and a next step.',
    buttonLabel: 'Download the comment planner',
  },
  'how-to-document-tier-2-interventions-for-mtss': {
    source: 'tier-2-post',
    href: '/mtss-tier-2-intervention-tracking-sheet.pdf',
    linkText: 'Print-ready, made for a 6-8 week cycle',
    blurb:
      'Here is a free tracking sheet for your clipboard, with a row for each session: the date, the target behavior, what you tried, and how the student responded.',
    buttonLabel: 'Download the Tier 2 tracking sheet',
  },

  // Step 3 — log/template pages whose titles promise a printable and deliver prose.
  'teacher-documentation-log-template': {
    source: 'documentation-log-post',
    href: '/classroom-behavior-documentation-log.pdf',
    linkText: 'One page, six columns, print as many as you need',
    blurb:
      'Here is the log itself as a print-ready PDF: date and time, student, what happened, what you did, whether you contacted home, and the follow-up.',
    buttonLabel: 'Download the documentation log',
  },
  'student-behavior-log-for-teachers': {
    source: 'behavior-log-post',
    href: '/classroom-behavior-documentation-log.pdf',
    linkText: 'Print-ready, no account needed',
    blurb:
      'If you want to start logging today, here is a one-page log to print: date and time, student, what happened, what you did, whether you contacted home, and the follow-up. Keep it on a clipboard or in the binder you already carry.',
    buttonLabel: 'Download the behavior log',
  },
  'free-behavior-log-template-for-teachers': {
    source: 'free-behavior-log-post',
    href: '/classroom-behavior-documentation-log.pdf',
    linkText: 'Free, print-ready, no sign-up',
    blurb:
      'Here is the free template. Print a stack at the start of the week and fill them in as things happen, while the details are still exact.',
    buttonLabel: 'Download the free log template',
  },

  // Step 4 — placed ahead of the inferred late-October conference season. Both
  // pages are near-zero traffic today; the point is that the asset is already in
  // place if and when that traffic arrives. Doubles as the first real test of
  // whether the calendar model holds on this domain.
  'how-to-prepare-for-parent-teacher-conference': {
    source: 'conference-prep-post',
    href: '/parent-teacher-conference-notes.pdf',
    linkText: 'Five sections, one page per student',
    blurb:
      'This is the prep sheet version: strengths first, then academic and behavior concerns, room for what the family tells you, and an action plan you both agree to before anyone leaves.',
    buttonLabel: 'Download the conference notes sheet',
  },
  'parent-teacher-conference-comments-for-teachers': {
    source: 'conference-comments-post',
    href: '/parent-teacher-conference-notes.pdf',
    linkText: 'Fill it in before the conference, write on it during',
    blurb:
      'If you would rather walk in with the conversation already mapped out, this free one-page sheet gives each student a place for strengths, concerns, parent input, and agreed next steps.',
    buttonLabel: 'Download the conference notes sheet',
  },
  // The form's own page, targeting "parent teacher conference form" queries.
  // Same PDF as the two posts above, separate source id so all three
  // placements stay comparable.
  'parent-teacher-conference-form': {
    source: 'conference-form-post',
    href: '/parent-teacher-conference-notes.pdf',
    linkText: 'One page per student, print and handwrite',
    blurb:
      'Five sections in the order you use them: strengths, academic concerns, and behavior concerns before the meeting, then parent input and an action plan during it, with four follow-up checkboxes at the bottom.',
    buttonLabel: 'Download the free conference form',
  },
  // New post targeting "abc data examples" / "abc data sheet". Replaces the
  // copy-the-table template with the same ungated download as the logs above.
  'abc-data-examples': {
    source: 'abc-data-examples-post',
    href: '/abc-behavior-data-sheet.pdf',
    linkText: 'One page, five rows, print and handwrite',
    blurb:
      'Columns for date and time, setting, antecedent, behavior, consequence, and observed or reported, with a reminder at the top to write what you saw, not what you assume.',
    buttonLabel: 'Download the ABC data sheet',
  },
  // New post targeting "anecdotal records examples" / "anecdotal notes template".
  'anecdotal-records-examples': {
    source: 'anecdotal-records-post',
    href: '/anecdotal-records-template.pdf',
    linkText: 'One page, five rows, print and handwrite',
    blurb:
      'Columns for date and time, setting, area, the observation itself, and a separate column for interpretation or next steps, with a reminder at the top to write what you saw and heard.',
    buttonLabel: 'Download the anecdotal records template',
  },
};

const PDF_GATES: Record<string, { source: string; href: string; linkText: string }> = {
  'sample-emails-to-parents-about-student-behavior': {
    source: 'sample-emails-behavior-post',
    href: '/Ready_to_Send_Behavior_Emails_x7k2.pdf',
    linkText: '10 Ready-to-Send Behavior Emails for Teachers',
  },
  'how-to-write-behavior-emails-to-parents': {
    source: 'how-to-write-behavior-emails-post',
    href: '/Ready_to_Send_Behavior_Emails_x7k2.pdf',
    linkText: '10 Ready-to-Send Behavior Emails for Teachers',
  },
};

// A stretch of post body, with the post's printable placed where its marker sits.
function PostBody({ slug, html }: { slug: string; html: string }) {
  const offer = RESOURCE_OFFERS[slug];
  if (!offer || !html.includes(RESOURCE_OFFER_MARKER)) return <TrackedBlogContent html={html} />;
  const [before, after] = html.split(RESOURCE_OFFER_MARKER);
  return (
    <>
      <TrackedBlogContent html={before} />
      <ResourceOffer {...offer} />
      <TrackedBlogContent html={after} />
    </>
  );
}

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const posts = getAllPosts();
  const meta = posts.find((p) => p.slug === slug);
  if (!meta) return {};
  const title = `${meta.title} | ShortHand Blog`;
  // openGraph and twitter replace the layout's whole objects, so both have to
  // carry their own image and the post's own title.
  const image = { url: meta.image ?? 'https://getshorthandapp.com/og-image-v2.png', width: 1200, height: 630, alt: meta.title };
  return {
    title,
    description: meta.excerpt,
    openGraph: {
      title,
      description: meta.excerpt,
      url: `https://getshorthandapp.com/blog/${slug}`,
      type: 'article',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: meta.excerpt,
      images: [image.url],
    },
    alternates: { canonical: `https://getshorthandapp.com/blog/${slug}` },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let post;
  try {
    post = await getPost(slug);
  } catch {
    notFound();
  }

  const allPosts = getAllPosts();
  const relatedPosts = getRelatedPosts(slug, allPosts);
  const exampleType = blogExampleType(slug);
  const libraryIntro = LIBRARY_CTA_INTROS[slug];
  const isCommentList = Boolean(libraryIntro) && !LIBRARY_CTA_SHORT_ONLY.has(slug);

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.excerpt,
    "datePublished": `${post.date}T00:00:00+00:00`,
    // Falls back to the publication date so untouched posts are never reported
    // as freshly updated. Never default this to the current date.
    "dateModified": `${post.lastModified ?? post.date}T00:00:00+00:00`,
    "author": {
      "@type": "Person",
      "name": "Gregory Lebed",
      "jobTitle": "3rd Grade Teacher",
      "url": "https://getshorthandapp.com"
    },
    "publisher": {
      "@type": "Organization",
      "name": "ShortHand",
      "logo": { "@type": "ImageObject", "url": "https://getshorthandapp.com/icon.png" }
    },
    "url": `https://getshorthandapp.com/blog/${slug}`,
    "mainEntityOfPage": `https://getshorthandapp.com/blog/${slug}`
  };

  const faqSchema = post.faq && post.faq.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": post.faq.map((item: { q: string; a: string }) => ({
      "@type": "Question",
      "name": item.q,
      "acceptedAnswer": { "@type": "Answer", "text": item.a }
    }))
  } : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <div className="glow-field" aria-hidden>
        <span className="g1" /><span className="g2" /><span className="g3" />
        <span className="g4" /><span className="g5" />
      </div>

      {/* Report-card comment posts only, never sitewide: on those pages the
          library is what the reader is most likely to want next, and the app
          becomes the secondary link. LIBRARY_CTA_INTROS already enumerates
          exactly that set of posts, so the two cannot drift apart. */}
      <BlogNav showLibraryCta={Boolean(libraryIntro)} />
      {exampleType && <BlogExampleCopyTracker exampleType={exampleType} />}
      {COPY_APP_NUDGE_POSTS.has(slug) && <CopyAppNudge sourceSlug={slug} />}

      <main>
      <article style={{ maxWidth: '720px', margin: '0 auto', padding: '6rem 1.5rem 5rem' }}>
        <Link href="/blog" style={{ fontSize: '0.9rem', color: 'var(--text-dim)', textDecoration: 'none', display: 'inline-block', marginBottom: '2rem' }}>
          ← Back to Blog
        </Link>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {new Date(post.date + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} · <Link href="/about" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>{post.author}</Link>
        </div>

        <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 2.75rem)', fontWeight: 600, lineHeight: 1.1, marginBottom: '0.5rem' }}>
          {post.title}
        </h1>
        {post.subtitle && (
          <p style={{ fontSize: '1.2rem', color: 'var(--text-dim)', marginBottom: '2.5rem', lineHeight: 1.4 }}>
            {post.subtitle}
          </p>
        )}

        {isCommentList && <LibraryCtaLine sourceSlug={slug} library={LIBRARY_FACTS} />}

        {WORKFLOW_BRIDGES[slug] && post.contentHtml.includes(WORKFLOW_BRIDGE_MARKER) ? (
          <div className="blog-content">
            <PostBody slug={slug} html={post.contentHtml.split(WORKFLOW_BRIDGE_MARKER)[0]} />
            <BlogWorkflowBridge {...WORKFLOW_BRIDGES[slug]} sourceSlug={slug} />
            {PDF_GATES[slug] && post.contentHtml.split(WORKFLOW_BRIDGE_MARKER)[1].includes(PDF_GATE_MARKER) ? (
              <>
                <div dangerouslySetInnerHTML={{ __html: post.contentHtml.split(WORKFLOW_BRIDGE_MARKER)[1].split(PDF_GATE_MARKER)[0] }} />
                <PdfGate {...PDF_GATES[slug]} />
                <div dangerouslySetInnerHTML={{ __html: post.contentHtml.split(WORKFLOW_BRIDGE_MARKER)[1].split(PDF_GATE_MARKER)[1] }} />
              </>
            ) : (
              <div dangerouslySetInnerHTML={{ __html: post.contentHtml.split(WORKFLOW_BRIDGE_MARKER)[1] }} />
            )}
          </div>
        ) : PDF_GATES[slug] && post.contentHtml.includes(PDF_GATE_MARKER) ? (
          <div className="blog-content">
            <div dangerouslySetInnerHTML={{ __html: post.contentHtml.split(PDF_GATE_MARKER)[0] }} />
            <PdfGate {...PDF_GATES[slug]} />
            <div dangerouslySetInnerHTML={{ __html: post.contentHtml.split(PDF_GATE_MARKER)[1] }} />
          </div>
        ) : libraryIntro && post.contentHtml.includes(LIBRARY_CTA_MARKER) ? (
          <div className="blog-content">
            <PostBody slug={slug} html={post.contentHtml.split(LIBRARY_CTA_MARKER)[0]} />
            <LibraryCtaBlock
              sourceSlug={slug}
              placement="report-card-library-inline"
              intro={libraryIntro}
              library={LIBRARY_FACTS}
              compare={isCommentList}
            />
            <div dangerouslySetInnerHTML={{ __html: post.contentHtml.split(LIBRARY_CTA_MARKER)[1] }} />
          </div>
        ) : slug === 'best-classdojo-alternatives-2026' && post.contentHtml.includes(CLASSDOJO_PRODUCT_PROOF_MARKER) ? (
          <div className="blog-content">
            <div dangerouslySetInnerHTML={{ __html: post.contentHtml.split(CLASSDOJO_PRODUCT_PROOF_MARKER)[0] }} />
            <ClassDojoProductProof />
            <div dangerouslySetInnerHTML={{ __html: post.contentHtml.split(CLASSDOJO_PRODUCT_PROOF_MARKER)[1] }} />
          </div>
        ) : RESOURCE_OFFERS[slug] ? (
          <div className="blog-content">
            <PostBody slug={slug} html={post.contentHtml} />
          </div>
        ) : (
          <TrackedBlogContent className="blog-content" html={post.contentHtml} />
        )}

        {isCommentList && !post.contentHtml.includes(LIBRARY_BODY_LINK) && (
          <div className="blog-content">
            <LibraryCtaBlock
              sourceSlug={slug}
              placement="report-card-library-end"
              intro="Still have most of your class to write?"
              library={LIBRARY_FACTS}
            />
          </div>
        )}

        {/* Every report-card post (plans/rccl-free-library-2026-11-29.md, Step
            4B): the library is free, so this is the ShortHand ask. Copy makes
            no plan, price or trial claim, and does not claim ShortHand writes
            report card comments. */}
        {libraryIntro && (
          <div className="blog-content">
            <BlogWorkflowBridge
              title="Make next term's report cards easier"
              description="The comments above work best when you remember what each student actually did. That is the part ShortHand is for."
              steps={[
                'Log a quick note when something happens',
                "Keep each student's moments in one place",
                'Look back at real examples when report cards come around',
              ]}
              ctaCopy="Try the ShortHand demo"
              trackingLabel="report-card-shorthand-bridge"
              sourceSlug={slug}
            />
          </div>
        )}

        {post.faq && post.faq.length > 0 && (
          <div style={{ marginTop: '3rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1rem' }}>Frequently Asked Questions</h2>
            {post.faq.map((item: { q: string; a: string }, i: number) => (
              <details key={i} style={{
                marginBottom: '0.75rem',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                overflow: 'hidden',
              }}>
                <summary style={{
                  padding: '1rem 1.25rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: 'var(--surface)',
                  listStyle: 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  {item.q}
                  <span style={{ fontSize: '1.2rem', marginLeft: '0.5rem', flexShrink: 0 }}>+</span>
                </summary>
                <div style={{ padding: '1rem 1.25rem', color: 'var(--text-dim)', lineHeight: 1.6 }}>
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        )}

        <Link href="/blog" className="blog-back-link">
          ← Back to all blog posts
        </Link>

        {relatedPosts.length > 0 && (
          <div style={{ marginTop: '2.5rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)' }}>
              Keep Reading
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {relatedPosts.map((rp) => {
                const wordCount = rp.excerpt ? rp.excerpt.split(/\s+/).length * 8 : 800;
                const readTime = Math.max(3, Math.round(wordCount / 200));
                return (
                  <Link
                    key={rp.slug}
                    href={`/blog/${rp.slug}`}
                    style={{ textDecoration: 'none', display: 'block' }}
                  >
                    <div className="blog-related-card" style={{
                      padding: '1.25rem',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      height: '100%',
                      transition: 'border-color 0.2s, background 0.2s',
                    }}>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {readTime} min read
                      </p>
                      <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text)', lineHeight: 1.35, margin: 0 }}>
                        {rp.title}
                      </p>
                      {rp.excerpt && (
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginTop: '0.5rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {rp.excerpt}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div style={{
          marginTop: '3rem',
          padding: '1.75rem',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          textAlign: 'center',
        }}>
          <p style={{ marginBottom: '1rem', color: 'var(--text-dim)' }}>Stop trying to remember everything.</p>
          <TrackedLink
            href="https://app.getshorthandapp.com?demo=true"
            label="guided_demo"
            ctaSource={slug}
            className="btn-primary"
            style={{ display: 'inline-block' }}
          >
            Try ShortHand Free →
          </TrackedLink>
        </div>
      </article>
      </main>

      <Footer />
    </>
  );
}
