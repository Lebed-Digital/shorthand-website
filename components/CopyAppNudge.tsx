'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TrackedLink from './TrackedLink';
import { exampleAt } from './BlogExampleCopyTracker';

// After a reader copies one of the post's example comments, one quiet line
// appears right under that comment pointing to ShortHand. Once per page load.
//
// Like BlogExampleCopyTracker, only where the selection sits is read. The
// copied text and the clipboard are never read, and nothing new is sent to
// analytics: a click on the link is counted by the existing app_link_clicked
// (blog_body) and GA4 cta_click events. Only GA4 (cta_destination
// report-card-copy-nudge) tells this link apart from the post's other in-body
// app links.
//
// The line is a sibling of the copied example, never inside it, so every
// example's text stays what the copy tracker matches and keeps its number.
export default function CopyAppNudge({ sourceSlug }: { sourceSlug: string }) {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    function handleCopy() {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      const example = exampleAt(range.startContainer) ?? (range.endOffset > 0 ? exampleAt(range.endContainer) : null);
      if (!example) return;

      // A list item gets a sibling item, so the list stays valid HTML.
      const line = document.createElement(example.tagName === 'LI' ? 'li' : 'aside');
      line.className = 'blog-copy-nudge';
      example.after(line);
      setHost(line);
      document.removeEventListener('copy', handleCopy);
    }

    document.addEventListener('copy', handleCopy);
    return () => document.removeEventListener('copy', handleCopy);
  }, []);

  if (!host) return null;
  return createPortal(
    <p>
      Copied. The best comments add one real moment from this child. ShortHand keeps those quick notes by student, so next term they are already there.{' '}
      <TrackedLink href="https://app.getshorthandapp.com?demo=true" label="report-card-copy-nudge" ctaSource={sourceSlug}>
        Try the demo ↗
      </TrackedLink>
    </p>,
    host,
  );
}
