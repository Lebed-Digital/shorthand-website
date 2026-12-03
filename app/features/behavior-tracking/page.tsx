import Link from 'next/link';
import type { Metadata } from 'next';
import AnimatedLogo from '../../../components/AnimatedLogo';
import TrackedLink from '../../../components/TrackedLink';
import FeatureNav from '../../../components/FeatureNav';
import FeatureVideo from '../../../components/FeatureVideo';
import Footer from '../../../components/Footer';
import { ExampleText, FeatureDemoCta, FeatureExample, FeatureFaq } from '../../../components/FeatureExtras';

// Colors for the example legend: the app's status dot shades (StudentsScreen: emerald-400, amber-400,
// red-400, slate-300). The app's grey ring itself is a lighter slate-200. Labels are always written out,
// so color is never the only cue.
const RINGS = [
  { color: '#34d399', name: 'Green', meaning: 'you wrote a note in the last 8 days' },
  { color: '#fbbf24', name: 'Amber', meaning: 'your last note was 9 to 15 days ago' },
  { color: '#f87171', name: 'Red', meaning: 'your last note was 16 or more days ago' },
  { color: '#cbd5e1', name: 'Grey', meaning: 'no notes yet' },
];

export const metadata: Metadata = {
  title: 'See When You Last Noted Each Student | ShortHand',
  description: 'Color-coded check-in rings show how long it has been since you last noted each student, plus an 8-week activity view. Built for K-12 teachers.',
  alternates: { canonical: 'https://getshorthandapp.com/features/behavior-tracking' },
  openGraph: {
    title: 'See When You Last Noted Each Student | ShortHand',
    description: 'Color-coded check-in rings show how long it has been since you last noted each student, plus an 8-week activity view. Built for K-12 teachers.',
    url: 'https://getshorthandapp.com/features/behavior-tracking',
    type: 'website',
    images: [{ url: 'https://getshorthandapp.com/og-image-v2.png', width: 1200, height: 630, alt: 'ShortHand: Built by a teacher, for teachers.' }],
  },
};

export default function NeverMissPage() {
  return (
    <>
      <nav>
        <div className="nav-inner">
          <div className="nav-left">
            <AnimatedLogo />
          </div>
          <TrackedLink href="https://app.getshorthandapp.com" className="btn-primary" label="nav_try_free_behavior-tracking">Get ShortHand</TrackedLink>
        </div>
      </nav>
      <main>

      <Link href="/" className="detail-back">← Back to home</Link>

      <div className="detail-hero">
        <h1 className="detail-title">See When You Last Noted <em>Each Student</em></h1>
        <FeatureDemoCta slug="behavior-tracking" />
        <p className="detail-desc">
          Never miss a student. Every teacher has a mental list of students they check in on regularly,
          and a few others who quietly go weeks without a real conversation.
          ShortHand makes that invisible problem visible.
        </p>
        <p className="detail-desc">
          Every student card on your roster glows <strong>Green</strong> if you&apos;ve logged in the last 8 days,{' '}
          <strong>Amber</strong> if it&apos;s been 9–15 days, and <strong>Red</strong> if it&apos;s been{' '}
          16 or more. A student you have never noted shows <strong>Grey</strong>. You see the rings every time you open your roster.
        </p>
        <p className="detail-desc">
          Open any student and you&apos;ll see their full note history, plus an 8-week
          activity view showing their recent documentation activity. It&apos;s a quick way
          to spot patterns before a conference or parent call.
        </p>
        <p className="detail-desc">
          You don&apos;t have to keep that list in your head. The rings show it.
        </p>
        <FeatureVideo videoId="hFTAPTm_MEY" title="Never Miss a Student: ShortHand" hideControls />

        <FeatureExample title="a Monday roster check">
          <p style={{ margin: '0 0 10px' }}>
            A ring shows how recently <em>you</em> wrote about a student. It says nothing about how the student is doing.
          </p>
          <ul style={{ listStyle: 'none', margin: '0 0 14px', padding: 0 }}>
            {RINGS.map(({ color, name, meaning }) => (
              <li key={name} style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0' }}>
                <span aria-hidden="true" style={{ width: 14, height: 14, borderRadius: '50%', border: `3px solid ${color}`, flexShrink: 0 }} />
                <span><strong>{name}:</strong> {meaning}</span>
              </li>
            ))}
          </ul>
          <p style={{ margin: 0 }}>
            Before reading groups, Ms. Diaz opens her roster. Jordan is green and Ava is amber. Leo is red: her last
            note about him was 19 days ago. He has been quiet and easy to overlook. Sam is grey, because she
            hasn&apos;t written anything about Sam yet this year. During groups she watches Leo and logs:
          </p>
          <ExampleText>{`Leo · Tue 10:42 AM · Check-In, Self-Regulation
Took a break at the calm corner when his group got loud. Came back on his own after about 3 minutes and finished the page.`}</ExampleText>
          <p style={{ margin: 0 }}>
            Leo&apos;s ring turns green because he now has a recent note, not because of what the note says. A
            concern would turn it green too. Sam is next on her list.
          </p>
        </FeatureExample>

        <FeatureFaq
          items={[
            {
              q: 'Are the check-in rings free?',
              a: <>Yes. The rings, behavior notes, and the 8-week activity view are on the Free plan, which has no time limit. The Documentation Coverage report is part of Pro, $4.99 a month on the web. See <Link href="/pricing">what Free and Pro include</Link>.</>,
            },
            {
              q: 'Do students or parents see the rings?',
              a: "No. Parents and students don't have ShortHand logins, and ShortHand never contacts families on its own. The rings and notes are for you. Families see only what you choose to send or share.",
            },
            {
              q: 'How is student information protected?',
              a: <>Your notes are stored in your ShortHand account, encrypted in storage and whenever they travel between your device and our servers. We never sell student information or use it for ads. The rings are worked out from your note dates. When you save a note without choosing tags yourself, its text goes to our AI providers (currently OpenAI, with Groq as a backup) so they can suggest tags, and other AI features send the text needed for that task, which can include student names. Both providers are set up so your data is not used to train their models. You can export or delete your data from Settings at any time. Details: <Link href="/privacy">privacy policy</Link> and <Link href="/for-schools">for schools</Link>.</>,
            },
          ]}
        />

        <Link href="/" className="detail-back" style={{ marginTop: '16px' }}>← Back to home</Link>
      </div>

      <FeatureNav current="behavior-tracking" />
      <div className="detail-cta-section">
        <h2 className="detail-cta-heading">Ready to try it?</h2>
        <p className="detail-cta-sub">Free plan with no time limit. Use it in your browser or the app.</p>
        <TrackedLink href="https://app.getshorthandapp.com/?signup=1" className="btn-primary" label="cta_get_started_behavior-tracking">Get Started Free →</TrackedLink>
      </div>

      </main>
      <Footer />
    </>
  );
}
