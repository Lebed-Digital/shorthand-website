import Link from 'next/link';
import type { Metadata } from 'next';
import AnimatedLogo from '../../../components/AnimatedLogo';
import TrackedLink from '../../../components/TrackedLink';
import FeatureNav from '../../../components/FeatureNav';
import FeatureVideo from '../../../components/FeatureVideo';
import Footer from '../../../components/Footer';
import { ExampleText, FeatureDemoCta, FeatureExample, FeatureFaq } from '../../../components/FeatureExtras';

export const metadata: Metadata = {
  title: 'Ready-to-Send Parent Emails | ShortHand',
  description: 'Turn behavior notes into parent-ready emails in seconds. ShortHand writes the message, fills in the subject line, and even adds the parent email address. You just hit send.',
  alternates: { canonical: 'https://getshorthandapp.com/features/parent-emails' },
  openGraph: {
    title: 'Ready-to-Send Parent Emails | ShortHand',
    description: 'Turn behavior notes into parent-ready emails in seconds. ShortHand writes the message, fills in the subject line, and even adds the parent email address. You just hit send.',
    url: 'https://getshorthandapp.com/features/parent-emails',
    type: 'website',
    images: [{ url: 'https://getshorthandapp.com/og-image-v2.png', width: 1200, height: 630, alt: 'ShortHand: Built by a teacher, for teachers.' }],
  },
};

export default function ParentCommunicationPage() {
  return (
    <>
      <nav>
        <div className="nav-inner">
          <div className="nav-left">
            <AnimatedLogo />
          </div>
          <TrackedLink href="https://app.getshorthandapp.com" className="btn-primary" label="nav_try_free_parent-emails">Get ShortHand</TrackedLink>
        </div>
      </nav>
      <main>

      <Link href="/" className="detail-back">← Back to home</Link>

      <div className="detail-hero">
        <h1 className="detail-title">Parent Emails, <em>Ready to Send</em></h1>
        <FeatureDemoCta slug="parent-emails" />
        <p className="detail-desc">
          Turn behavior notes into parent-ready messages in seconds.
        </p>
        <p className="detail-desc">
          Log what happened during the day. ShortHand turns those notes into a professional parent email that&apos;s ready to review and send. Parent email address, subject line, and message body: all filled in automatically.
        </p>
        <p className="detail-desc">
          Need something more formal? Generate a detailed behavior report from the same notes in one click.
        </p>

        <FeatureVideo videoId="-Ek-vL61bKc" title="AI parent email generation walkthrough" hideControls />

        <FeatureExample title="two quick notes become an email home">
          <p style={{ margin: 0 }}>
            During the week, Ava&apos;s teacher logged two quick notes:
          </p>
          <ExampleText>{`Tue · Independent Work
Finished math centers on her own and checked her answers before turning them in.

Thu · Kindness
Saw Leo stuck on the word problem and walked him through it without giving him the answer.`}</ExampleText>
          <p style={{ margin: 0 }}>
            On Friday she opened Ava, chose <strong>Quick Note Home</strong> for the past 7 days, and got this draft:
          </p>
          <ExampleText>{`To: the parent email saved for Ava
Subject: A note about Ava

Dear Family,
Ava finished her math centers on her own this week and checked her answers before turning them in. She also helped another student work through a tricky word problem without giving away the answer.
I am very proud and thought you would be too!`}</ExampleText>
          <p style={{ margin: 0 }}>
            Leo&apos;s name became &ldquo;another student,&rdquo; since the email goes to Ava&apos;s family. The draft
            opens in her own email app, where she can change anything before she sends it.
          </p>
        </FeatureExample>

        <FeatureFaq
          items={[
            {
              q: 'Are parent emails free?',
              a: <>Yes. On the Free plan, which has no time limit, you can draft a Quick Note Home or a Detailed Report for one student at a time. Preparing emails for several students at once is part of Pro, $4.99 a month on the web. See <Link href="/pricing">what Free and Pro include</Link>.</>,
            },
            {
              q: 'What do parents see?',
              a: "An ordinary email from you. ShortHand never sends anything itself. The draft opens in your mail app or in Gmail with the subject and the parent's address (if you saved one) filled in, and you send it yourself. Parents don't need an account or an app. A very long draft may open shortened, and the full text is still in ShortHand and copied to your clipboard.",
            },
            {
              q: 'How is student information protected?',
              a: <>Your notes are stored in your ShortHand account, encrypted in storage and whenever they travel between your device and our servers. We never sell student information or use it for ads. Writing a draft is an AI feature: ShortHand sends the notes (and any shoutouts) the draft is based on, along with the student&apos;s name, to our AI providers (currently OpenAI, with Groq as a backup). Both are set up so your data is not used to train their models. You can export or delete your data from Settings at any time. Details: <Link href="/privacy">privacy policy</Link> and <Link href="/for-schools">for schools</Link>.</>,
            },
          ]}
        />

        <Link href="/" className="detail-back" style={{ marginTop: '16px' }}>← Back to home</Link>
      </div>

      <FeatureNav current="parent-emails" />
      <div className="detail-cta-section">
        <h2 className="detail-cta-heading">Ready to try it?</h2>
        <p className="detail-cta-sub">Free plan with no time limit. Use it in your browser or the app.</p>
        <TrackedLink href="https://app.getshorthandapp.com/?signup=1" className="btn-primary" label="cta_get_started_parent-emails">Get Started Free →</TrackedLink>
      </div>

      </main>
      <Footer />
    </>
  );
}
