'use client';

import AfterDownload from './AfterDownload';

/**
 * Direct-download resource offer. No email is ever required to get the file.
 *
 * This is the ungated counterpart to PdfGate, matching the "No sign-up required"
 * promise already made on /resources. After the click, AfterDownload shows one
 * line and a link to the sample class. (Until 2026-12 it showed an optional
 * email box there instead, which brought in 2 addresses in three months.)
 *
 * Every download fires `resource_download` with the source page and asset, so
 * article/resource pairings can be compared against each other in GA4 rather
 * than collapsing into one undifferentiated file_download total.
 */
export default function ResourceOffer({
  source,
  href,
  linkText,
  blurb,
  buttonLabel = 'Download the free PDF',
}: {
  /** Stable per-placement id, e.g. 'positive-email-post'. Sent to GA4. */
  source: string;
  href: string;
  linkText: string;
  /** One line on what the file is, specific to the page it sits on. */
  blurb: string;
  buttonLabel?: string;
}) {
  function handleDownload() {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'resource_download', {
        resource_source: source,
        resource_asset: href,
        resource_page: window.location.pathname,
      });
    }
  }

  return (
    <div
      style={{
        margin: '1.75rem 0',
        padding: '20px 22px',
        borderRadius: 14,
        border: '1.5px solid #e2e8f0',
        background: '#f8fafc',
      }}
    >
      <p style={{ fontSize: 15, color: '#334155', margin: '0 0 14px', lineHeight: 1.6 }}>{blurb}</p>

      <AfterDownload source={source}>
        <a
          href={href}
          download
          onClick={handleDownload}
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #0d9488, #0891b2)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 14,
            padding: '11px 20px',
            borderRadius: 10,
            textDecoration: 'none',
          }}
        >
          {buttonLabel}{' '}&rarr;
        </a>

        <p style={{ fontSize: 13, color: '#64748b', margin: '10px 0 0' }}>
          {linkText}. No sign-up required.
        </p>
      </AfterDownload>
    </div>
  );
}
