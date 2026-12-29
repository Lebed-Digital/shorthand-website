import Image from 'next/image';
import Link from 'next/link';
import TrackedLink from '../components/TrackedLink';
import QuickGridDemo from '../components/QuickGridDemo';
import { features } from '../components/FeatureNav';
import { honorlyLink } from '../components/HonorlyPrivacyGold';
import DemoLink from './DemoLink';
import HomeHeader from './HomeHeader';
import HomeSymbols from './HomeSymbols';
import Pencil from './Pencil';
import QuickNoteHome from './QuickNoteHome';
import WalkthroughLink from './WalkthroughLink';
import WalkthroughVideo from './WalkthroughVideo';
import styles from './page.module.css';

// The homepage, "Little notes. Big picture." (approved by Greg 2026-12-28).
// No metadata of its own: title, description, canonical and JSON-LD come from
// app/layout.tsx.
//
// The "Try the free demo" buttons go to the practice grid on this page, not to
// the app, so their GA4 cta_click labels are new (nav_quick_grid,
// hero_quick_grid, closing_quick_grid). See docs/funnel-decisions.md.

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.lebeddigital.shorthand';
const APP_STORE_URL = 'https://apps.apple.com/us/app/shorthand-for-teachers/id6811725040';
const TECH_LEARNING_URL = 'https://www.techlearning.com/learning/edtech/edtech-show-and-tell-november-2026';

// One line for each entry in components/FeatureNav.tsx.
const FEATURE_LINES: Record<string, { text: string; pro?: boolean }> = {
  'quick-note': { text: 'See your whole class on one screen. Tap a student, tap what you saw, save.' },
  'import-roster': { text: 'Paste your class list once. You choose how much of each name to keep.' },
  'ai-reports': { text: 'Turn your notes into a progress report you can edit before you share it.' },
  'parent-emails': { text: 'Start with a draft from your own notes. Send it from your own email.' },
  'parent-communication-log': { text: 'Log calls, texts and emails with the date and what was said.' },
  'behavior-tracking': { text: 'See how long it’s been since you last wrote about each student.' },
  'accommodations': { text: 'Check IEP, 504 and classroom supports before you need them.' },
  'ask-shorthand': { text: 'Ask a question and get an answer from the notes you’ve logged.', pro: true },
  'student-documentation-report': { text: 'Export one student’s dated notes as a clean PDF, in your own words.', pro: true },
  'meeting-prep-report': { text: 'Bring notes, family contact, goals and accommodations to the table, organized.', pro: true },
};

const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: 'Will this add to my workload?',
    a: 'It’s meant to do the opposite. If you can send a text, you can log a note. The payoff comes later, when you’re not trying to remember what happened three weeks ago.',
  },
  {
    q: 'What happens to student data?',
    a: 'Notes are encrypted and tied to your account. A limited set of service providers help run ShortHand. AI features are processed by OpenAI, with Groq as a backup, and neither uses your data to train its models.',
  },
  {
    q: 'Does ShortHand email parents for me?',
    a: 'No. It gives you a draft. You review it, change it and send it from your own email.',
  },
  {
    q: 'Do I need to download anything?',
    a: <>No. ShortHand works in the browser on any device. If you prefer an app, there’s one for iPhone and one for Android. <Link href="/install">See your options</Link></>,
  },
  {
    q: 'Can my whole grade level use it?',
    a: 'Yes, each teacher with their own free account. Notes stay separate. There are no shared school or team accounts yet.',
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <HomeSymbols />
      <a className={styles.skip} href="#main">Skip to content</a>
      <HomeHeader />

      <main id="main">
        <section className={`${styles.wrap} ${styles.hero}`} aria-labelledby="title">
          <div className={styles.intro}>
            <h1 id="title">
              Little notes.<br />
              <span className={styles.big}>
                Big picture.
                <svg className={styles.swoop} viewBox="0 0 480 25" preserveAspectRatio="none" aria-hidden="true"><path d="M3 17Q200-12 473 10L463 15 477 19Q211 7 6 25Z" fill="#ffca2d" /></svg>
                <svg className={styles.burst} viewBox="0 0 60 68" aria-hidden="true"><path d="m8 35 6-27m6 33L46 16M29 53l24-6" fill="none" stroke="#182335" strokeLinecap="round" strokeWidth="5.5" /></svg>
              </span>
            </h1>
            <Pencil />
            <p>ShortHand helps teachers log classroom observations in a few taps and turn them into personal notes home and progress reports.</p>
            <div className={styles.try}>
              <DemoLink label="hero_quick_grid">Try the free demo</DemoLink>
              <div className={styles.fine}>
                <span>No&nbsp;signup needed.</span>
                <TrackedLink href="https://app.getshorthandapp.com/?signup=1" label="hero_start_free_classroom">Start my free classroom</TrackedLink>
              </div>
              <div className={styles.badges}>
                <TrackedLink href={APP_STORE_URL} label="app_store_badge"><Image src="/badges/app-store-badge.svg" alt="Download on the App Store" width={126} height={42} unoptimized /></TrackedLink>
                <TrackedLink href={PLAY_STORE_URL} label="google_play_badge" className={styles.play}><Image src="/badges/google-play-badge.png" alt="Get it on Google Play" width={162} height={63} /></TrackedLink>
              </div>
            </div>
            <WalkthroughLink label="hero_walkthrough" className={`${styles.textBtn} ${styles.watch}`}>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="m10 8 6 4-6 4Z" fill="currentColor" /></svg>
              Watch the full walkthrough (6&nbsp;min)
            </WalkthroughLink>
            <ul className={styles.recognition} id="recognition">
              <li>Featured in <a href={TECH_LEARNING_URL} target="_blank" rel="noopener noreferrer"><b>Tech &amp; Learning’s Edtech Show &amp; Tell</b></a></li>
              <li>Rated <b>Privacy Gold</b>{' '}by the <a {...honorlyLink}>Honorly K-12 AI Index</a></li>
            </ul>
            <Pencil scene />
          </div>
          <div className={styles.demo} id="demo"><QuickGridDemo /></div>
        </section>

        <WalkthroughVideo />

        <section className={styles.story} id="story" aria-labelledby="story-title">
          <div className={styles.wrap}>
            <div className={styles.storyTop}>
              <div>
                <h2 id="story-title">One week.<br />One note home.</h2>
                <p>Nobody emails home about a stopwatch. But put Mira’s week in science together, and there’s something her family would love to hear.</p>
              </div>
              <Image className={styles.kids} src="/home/mira-paper-plane.webp" width={1500} height={844} sizes="(max-width: 640px) 100vw, (max-width: 1350px) 55vw, 740px" alt="Cartoon of three children in science. A girl holds up a stopwatch while Mira hands her paper airplane to a smiling classmate." />
            </div>
            <QuickNoteHome />
          </div>
        </section>

        <section className={`${styles.narrow} ${styles.examples}`} id="examples" aria-label="Examples from the app">
          <div className={styles.pair}>
            <div>
              <h2>Monday’s worry. Friday’s thank you.</h2>
              <ol>
                <li><b>Mom emails on Monday.</b>{' '}Ethan feels left out. He worked alone in science.</li>
                <li><b>You call on Wednesday.</b>{' '}He’s team recorder now, and he runs the lab chart.</li>
                <li><b>Mom texts on Friday.</b>{' '}He felt included, and he told them all about the lab.</li>
              </ol>
              <p>You log each call, text and email in Parent Comms, so the whole story is in one place.</p>
            </div>
            <figure>
              <figcaption>Parent Comms · Newest first</figcaption>
              <Image width={1216} height={1124} sizes="(max-width: 640px) 90vw, 500px" src="/home/parent-comms-ethan.png" alt="ShortHand Parent Comms with three entries for Ethan. May 15, 4:05 PM, incoming text: Thanks! He felt included. Mom: he told us all about the lab. May 13, 3:15 PM, outgoing call: Made Ethan team recorder. Told Mom he runs the lab chart now. May 11, 5:20 PM, incoming email: Ethan feels left out. Mom: he worked alone in science." />
            </figure>
          </div>
          <div className={`${styles.pair} ${styles.flip}`}>
            <Image width={1224} height={1132} sizes="(max-width: 640px) 90vw, 440px" src="/home/report-maya.png" alt="Strengths section of a ShortHand Detailed Report. On Monday, Maya needed several reminders to start her math. On Wednesday, she needed one. On Friday, Maya solved all eight problems on her own. Then she showed a classmate how to draw a 3 by 4 array." />
            <div>
              <h2>By Friday, Maya was the one explaining it.</h2>
              <p>A Detailed Report turns three quick notes into strengths her family can picture. Read it over, change what you want, and bring it to the conference.</p>
              <svg className={styles.array} viewBox="0 0 200 150" aria-hidden="true"><rect width="200" height="150" fill="url(#dot)" /></svg>
            </div>
          </div>
        </section>

        <section className={styles.people} id="people" aria-label="Who built ShortHand, and what one teacher says">
          <div className={styles.narrow}>
            <div className={styles.creator}>
              <Image src="/home/creator.webp" width={112} height={112} alt="Gregory, creator of ShortHand" />
              <p><b>Built by Gregory, a 3rd grade teacher</b>{' '}with 20+ years in education. <Link href="/about">Read the story</Link></p>
            </div>
            <figure className={styles.dana}>
              <Image src="/home/dana.webp" width={88} height={88} alt="" />
              <div>
                <blockquote>“The app was quick and easy to learn, even for a not-so-techy teacher like me, and it saves so much time.”</blockquote>
                <figcaption><b>Dana R.</b>, Elementary Teacher</figcaption>
              </div>
            </figure>
          </div>
        </section>

        <section className={`${styles.narrow} ${styles.features}`} id="features" aria-labelledby="features-title">
          <div>
            <h2 id="features-title">What else can ShortHand do?</h2>
            <svg className={styles.apple} aria-hidden="true"><use href="#apple" /></svg>
          </div>
          <ul>
            {features.map(({ slug, label }) => (
              <li key={slug}>
                <Link href={`/features/${slug}`}><b>{label}</b> {FEATURE_LINES[slug]?.pro && <><i>Pro</i> </>}<span>{FEATURE_LINES[slug]?.text}</span></Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.narrow} ${styles.plans}`} id="pricing" aria-labelledby="plans-title">
          <h2 id="plans-title">Start with a free classroom.</h2>
          <div className={styles.split}>
            <div className={styles.plan}>
              <h3>Free</h3><div className={styles.price}>$0 <small>with no time limit</small></div>
              <p>Log notes for your own class, keep a parent communication log, and draft notes home one student at a time.</p>
            </div>
            <div className={styles.plan}>
              <h3>Pro</h3><div className={styles.price}>$4.99 <small>/ month on the web</small></div>
              <p>Adds documentation and meeting reports, plus Ask ShortHand. Eligible accounts get one 30-day trial, no credit card.</p>
            </div>
            <div className={`${styles.plan} ${styles.privacy}`} id="privacy">
              <h3>Initials are plenty.</h3>
              <p>Full names and student IDs aren’t required. Your notes are never sold or used for advertising, and you can delete them with your account.</p>
              <p><Link href="/privacy">Privacy policy</Link> <Link href="/for-schools">For schools</Link></p>
            </div>
          </div>
          <p className={styles.more}><Link href="/pricing">See everything in Free and Pro</Link></p>
        </section>

        <section className={`${styles.narrow} ${styles.questions}`} id="faq" aria-labelledby="qa-title">
          <h2 id="qa-title">Questions from the classroom.</h2>
          <div>{FAQ.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
      </main>

      <div className={styles.end}>
        <div className={styles.narrow}>
          <section className={`${styles.row} ${styles.between}`} aria-labelledby="end-title">
            <h2 id="end-title">Notice it today. Remember it Friday.</h2>
            <DemoLink label="closing_quick_grid">Try the free demo</DemoLink>
          </section>
          <footer>
            <a href="#top" className={styles.brand}><Image src="/branding/shorthand/sh-teachers-icon.png" width={36} height={36} alt="" />ShortHand</a>
            <div className={styles.footLinks}><WalkthroughLink label="footer_walkthrough">Walkthrough</WalkthroughLink><Link href="/tools">Free tools</Link><Link href="/resources">Resources</Link><Link href="/blog">Blog</Link><Link href="/for-schools">For schools</Link><Link href="/press">Press &amp; Mentions</Link><Link href="/support">Support</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div>
            <small>All students shown are fictional. © 2026 Lebed Digital LLC</small>
          </footer>
        </div>
      </div>
    </div>
  );
}
