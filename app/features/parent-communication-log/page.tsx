import Link from 'next/link';
import type { Metadata } from 'next';
import AnimatedLogo from '../../../components/AnimatedLogo';
import TrackedLink from '../../../components/TrackedLink';
import FeatureNav from '../../../components/FeatureNav';
import FeatureVideo from '../../../components/FeatureVideo';
import HowToClips from '../../../components/HowToClips';
import Footer from '../../../components/Footer';
import { ExampleText, FeatureDemoCta, FeatureExample, FeatureFaq } from '../../../components/FeatureExtras';

export const metadata: Metadata = {
  title: 'Parent Communication Log | ShortHand',
  description: 'Log every parent call, email, and meeting in seconds. Your full communication history is always ready, so if admin asks, you\'re covered.',
  alternates: { canonical: 'https://getshorthandapp.com/features/parent-communication-log' },
  openGraph: {
    title: 'Parent Communication Log | ShortHand',
    description: 'Log every parent call, email, and meeting in seconds. Your full communication history is always ready, so if admin asks, you\'re covered.',
    url: 'https://getshorthandapp.com/features/parent-communication-log',
    type: 'website',
    images: [{ url: 'https://getshorthandapp.com/og-image-v2.png', width: 1200, height: 630, alt: 'ShortHand: Built by a teacher, for teachers.' }],
  },
};

export default function ParentCommunicationLogPage() {
  return (
    <>
      <nav>
        <div className="nav-inner">
          <div className="nav-left">
            <AnimatedLogo />
          </div>
          <TrackedLink href="https://app.getshorthandapp.com" className="btn-primary" label="nav_try_free_parent-communication-log">Get ShortHand</TrackedLink>
        </div>
      </nav>
      <main>

      <Link href="/" className="detail-back">← Back to home</Link>

      <div className="detail-hero">
        <h1 className="detail-title">Parent Communication <em>Log</em></h1>
        <FeatureDemoCta slug="parent-communication-log" />
        <p className="detail-desc">
          Keep every phone call, email, and meeting organized by student, with the date,
          contact type, and a short summary all in one place. No more searching through
          sent emails or trying to remember when you last reached out.
        </p>
        <p className="detail-desc">
          When you need to review a family&apos;s communication history, everything is easy
          to find. You can quickly see what happened, when it happened, and what was
          discussed.
        </p>
        <p className="detail-desc">
          Mark entries as IEP-related or urgent, set follow-up reminders, and export a
          student&apos;s communication history when you need it for a meeting or school
          documentation.
        </p>

        <FeatureVideo videoId="y72XmJboR7k" title="Parent Communication Log walkthrough" hideControls />

        <HowToClips
          heading="See it in 20 seconds"
          clips={[
            { videoId: 'XKQ4KmaNTQs', title: 'Log a parent phone call', description: 'Pick the student, tap Call, type one sentence, and save. The parent name fills in for you.' },
          ]}
        />

        <FeatureExample title="one family, three contacts">
          <p style={{ margin: 0 }}>
            Maya has turned in one of her last four reading logs. Here is how her teacher logged the next two
            weeks, copied out with <strong>Copy Full Log</strong> (separator lines left out):
          </p>
          <ExampleText>{`PARENT COMMUNICATION LOG
Student: Maya A.
Generated: November 12, 2026
Total Entries: 3

[1] EMAIL · OUTBOUND · 10/28/2026 3:15 PM
Subject: Missing reading logs
Parent/Guardian: Mr. Alvarez

Let Dad know Maya has turned in 1 of her last 4 reading logs and asked if anything has changed at home.

Follow-up: 11/4/2026 (COMPLETED)

[2] CALL · INBOUND · 10/30/2026 7:50 AM
Subject: Reading logs
Parent/Guardian: Mr. Alvarez

Dad called back. Maya has soccer three nights a week and the log gets forgotten. He will check it with her on Sunday nights.

[3] CALL · OUTBOUND · 11/12/2026 3:20 PM
Subject: Reading log update
Parent/Guardian: Mr. Alvarez

Good news call. Maya has turned in 3 logs in a row. Thanked Dad for the Sunday check-ins.

Follow-up: 11/26/2026 (PENDING)`}</ExampleText>
          <p style={{ margin: 0 }}>
            If the principal asks what has been done, or the topic comes up at a conference, the whole history
            is a tap away. Paste it into an email or a meeting note, or send it with <strong>Email Full Log</strong>.
          </p>
        </FeatureExample>

        <FeatureFaq
          items={[
            {
              q: 'Is the parent communication log free?',
              a: <>Yes. The log is part of the Free plan, which has no time limit and no cap on entries. Pro ($4.99 a month on the web) adds extras like reports and bulk parent emails. See <Link href="/pricing">what Free and Pro include</Link>.</>,
            },
            {
              q: 'Can parents see the log?',
              a: "No. Parents and students don't have ShortHand logins, and ShortHand never contacts families on its own. The log is your record. Families see only what you choose to copy or email to them.",
            },
            {
              q: 'How is this information protected?',
              a: <>Your log is stored in your ShortHand account, encrypted in storage and whenever it travels between your device and our servers. We never sell student information or use it for ads. Saving a log entry does not send it to AI. When you choose an AI feature, the text needed for that task, which can include student names, goes to our AI providers (currently OpenAI, with Groq as a backup). Both are set up so your data is not used to train their models. You can export or delete your data from Settings at any time. Details: <Link href="/privacy">privacy policy</Link> and <Link href="/for-schools">for schools</Link>.</>,
            },
          ]}
        />

        <Link href="/" className="detail-back" style={{ marginTop: '16px' }}>← Back to home</Link>
      </div>

      <FeatureNav current="parent-communication-log" />
      <div className="detail-cta-section">
        <h2 className="detail-cta-heading">Ready to try it?</h2>
        <p className="detail-cta-sub">Free plan with no time limit. Use it in your browser or the app.</p>
        <TrackedLink href="https://app.getshorthandapp.com/?signup=1" className="btn-primary" label="cta_get_started_parent-communication-log">Get Started Free →</TrackedLink>
      </div>

      </main>
      <Footer />
    </>
  );
}
