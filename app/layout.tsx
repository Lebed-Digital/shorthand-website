import type { Metadata } from 'next';
import AnalyticsGate from './AnalyticsGate';
import UtmMemory from '../components/UtmMemory';
import localFont from 'next/font/local';
import './globals.css';

// Pages render in the system UI font: globals.css :root sets --font-body and
// --font-display. The unused Inter and Space Grotesk imports were removed.
//
// Fredoka (the ShortHand wordmark) is served from app/fonts instead of
// next/font/google, so a build never downloads from Google Fonts (a failed
// download there failed a production build, 2026-11-25). The file is Google's
// own Fredoka variable latin woff2 (weights 300-700); license in
// app/fonts/Fredoka-OFL.txt.
const fredoka = localFont({
  src: './fonts/fredoka-latin.woff2',
  weight: '300 700',
  variable: '--font-fredoka',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://getshorthandapp.com'),
  title: 'ShortHand | The Teacher\'s Assistant for Parent Communication & Behavior Notes',
  description: 'Log a parent call, draft a behavior email, or write a progress report before you finish your sandwich. ShortHand turns classroom notes into parent-ready messages in seconds. Free for teachers.',
  icons: {
    icon: '/icon.png',
    apple: '/apple-icon.png',
  },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    siteName: 'ShortHand',
    title: 'ShortHand | The Teacher\'s Assistant for Parent Communication & Behavior Notes',
    description: 'Turn classroom notes into parent-ready messages in seconds. Log behavior, track parent contact, and generate AI reports. Built by a teacher, for teachers.',
    url: 'https://getshorthandapp.com',
    images: [{ url: '/og-image-v2.png', width: 1200, height: 630, alt: 'ShortHand: Built by a teacher, for teachers.' }],
    locale: 'en_US',
  },
  // Card type only. Next fills each page's twitter title, description and
  // image from the page's resolved openGraph (postProcessMetadata). A page
  // with its own openGraph gets its own share text; a page without one
  // (privacy, terms, dpa, delete-account, support) still inherits the
  // homepage openGraph above, for twitter too.
  twitter: {
    card: 'summary_large_image',
  },
  alternates: {
    canonical: 'https://getshorthandapp.com',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fredoka.variable}>
      <head>
        {/* Google Analytics (production hostname only, and only for real users — skips headless/automated browsers and Greg's dev flag) */}
        <script dangerouslySetInnerHTML={{ __html: `
          if (
            window.location.pathname !== '/auth/confirmed' &&
            window.location.hostname === 'getshorthandapp.com' &&
            !navigator.webdriver &&
            window.localStorage.getItem('sh_dev') !== '1'
          ) {
            var gaScript = document.createElement('script');
            gaScript.async = true;
            gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-Y954JF2V55';
            document.head.appendChild(gaScript);

            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-Y954JF2V55');
          }
        `}} />
        {/* JSON-LD Schema — SoftwareApplication */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "ShortHand",
          "url": "https://getshorthandapp.com",
          "applicationCategory": "EducationApplication",
          "operatingSystem": "Web, iOS, Android",
          "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
          "description": "ShortHand helps K-12 teachers quickly document student behavior, spot patterns over time, and create clearer parent communication.",
          "creator": {
            "@type": "Person",
            "name": "Gregory Lebed",
            "jobTitle": "3rd Grade Teacher & Former Registered Behavior Technician (RBT)"
          },
          "audience": {
            "@type": "EducationalAudience",
            "educationalRole": "teacher"
          }
        })}} />
        {/* JSON-LD Schema — Organization */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "ShortHand",
          "url": "https://getshorthandapp.com",
          "logo": "https://getshorthandapp.com/icon.png",
          "email": "info@getshorthandapp.com",
          "sameAs": [
            "https://www.tiktok.com/@shorthandapp",
            "https://www.instagram.com/getshorthand_app/",
            "https://www.capterra.com/p/10049021/ShortHand/",
            "https://www.softwareadvice.com/product/556571-ShortHand/",
            "https://www.getapp.com/all-software/a/shorthand-1/"
          ],
          "founder": {
            "@type": "Person",
            "name": "Gregory Lebed",
            "jobTitle": "3rd Grade Teacher & Former Registered Behavior Technician (RBT)"
          }
        })}} />
      </head>
      <body>{children}<AnalyticsGate /><UtmMemory /></body>
    </html>
  );
}
