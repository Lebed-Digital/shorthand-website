import type { Metadata } from 'next';
import LibraryClient from './LibraryClient';
import { getFullLibrary } from '@/lib/report-card-teaser';

// Free and ungated since 2026-12 (plans/rccl-free-library-2026-11-29.md), so
// the page is static and crawlers see the real library. Robots is left to the
// layout (index, follow). The old paywall lives in git history.
const LIBRARY_URL = 'https://getshorthandapp.com/report-card-comment-library';
const LIBRARY_TITLE = 'Report Card Comment Library | ShortHand';
const LIBRARY_DESCRIPTION =
  "Free report card comments for Pre-K through grade 5. Type a student's name once, search or filter 374 comments, and copy. No sign-up.";

export const metadata: Metadata = {
  title: LIBRARY_TITLE,
  description: LIBRARY_DESCRIPTION,
  alternates: { canonical: LIBRARY_URL },
  openGraph: {
    title: LIBRARY_TITLE,
    description: LIBRARY_DESCRIPTION,
    url: LIBRARY_URL,
    type: 'website',
    images: [
      {
        url: 'https://getshorthandapp.com/og-image-v2.png',
        width: 1200,
        height: 630,
        alt: 'Report Card Comment Library from ShortHand',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: LIBRARY_TITLE,
    description: LIBRARY_DESCRIPTION,
    images: ['https://getshorthandapp.com/og-image-v2.png'],
  },
};

export default function ReportCardCommentLibraryPage() {
  return <LibraryClient comments={getFullLibrary()} />;
}
