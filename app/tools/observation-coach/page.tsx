import type { Metadata } from 'next';
import BlogNav from '../../../components/BlogNav';
import Footer from '../../../components/Footer';
import ObservationCoach from './ObservationCoach';

const TITLE = 'Observation Coach: Practice Writing Factual Classroom Notes | ShortHand';
const DESCRIPTION =
  'Practice writing a factual classroom note with two short fictional scenes. Free for teachers, with guided practice or a worked example. No sign-up, nothing to type.';
const URL = 'https://getshorthandapp.com/tools/observation-coach';
const IMAGE = 'https://getshorthandapp.com/og-image-v2.png';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    type: 'website',
    images: [{ url: IMAGE, width: 1200, height: 630, alt: 'Observation Coach from ShortHand' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [IMAGE] },
};

export default function ObservationCoachPage() {
  return (
    <>
      <BlogNav showLibraryCta={false} />
      <ObservationCoach />
      <Footer />
    </>
  );
}
