'use client';

import { useState } from 'react';
import TrackedLink from './TrackedLink';

/**
 * Wraps the download link(s) of a free, ungated PDF. Once one is clicked, one
 * line and a button to the sample class appear underneath. The links stay where
 * they are, so a failed download can simply be tried again.
 *
 * Nothing is asked for and nothing new is stored. A click on the button is the
 * ordinary GA4 cta_click with cta_destination "post-download-note" and this
 * placement's own `source`, separate from the click on the PDF. In PostHog it is
 * app_link_clicked with cta_location "post_download", read off the
 * data-post-download attribute by instrumentation-client.ts. Both say the
 * button was clicked, not that the app opened or a note was saved.
 * How to read it: docs/post-download-next-step.md.
 */
export default function AfterDownload({ source, children }: { source: string; children: React.ReactNode }) {
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a[download]')) setDownloaded(true);
      }}
    >
      {children}
      {/* Always in the page, so a screen reader announces the line when it appears. */}
      <div role="status">
        {downloaded && (
          <div data-post-download style={{ marginTop: 18, borderTop: '1px solid #cbd5e1', paddingTop: 16 }}>
            <p style={{ fontSize: 15, color: '#334155', margin: '0 0 12px', lineHeight: 1.6 }}>
              Want to try the next step? Save one note for a sample student. No sign-up needed.
            </p>
            <TrackedLink
              href="https://app.getshorthandapp.com?demo=true"
              label="post-download-note"
              ctaSource={source}
              className="btn-primary"
              // .blog-content a would otherwise recolor and underline it.
              style={{ color: 'var(--cta-text)', textDecoration: 'none' }}
            >
              Try logging a note
            </TrackedLink>
            <p style={{ fontSize: 13, color: '#475569', margin: '10px 0 0', lineHeight: 1.5 }}>
              Already signed in? Open in a private window to try the sample class.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
