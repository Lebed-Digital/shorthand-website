'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TrackedLink from './TrackedLink';
import { exampleAt } from './BlogExampleCopyTracker';

// After a reader copies one of the post's example comments, one quiet line
// appears under that example's list pointing to ShortHand. Once per page load.
//
// Like BlogExampleCopyTracker, only where the selection sits is read. The
// copied text and the clipboard are never read, and nothing new is sent to
// analytics: a click on the link is counted by the existing app_link_clicked
// (blog_body) and GA4 cta_click events.
//
// The line goes after the example's top-level block (the whole list, not the
// list item), so the item's text stays exactly what the copy tracker matches
// and every example keeps its position number.
export default function CopyAppNudge({ sourceSlug }: { sourceSlug: string }) {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    function handleCopy() {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      const example = exampleAt(range.startContainer) ?? (range.endOffset > 0 ? exampleAt(range.endContainer) : null);
      if (!example) return;

      let block: Element = example;
      while (block.parentElement && block.parentElement.tagName !== 'DIV') block = block.parentElement;
      const aside = document.createElement('aside');
      aside.className = 'blog-copy-nudge';
      aside.setAttribute('aria-label', 'ShortHand');
      block.after(aside);
      setHost(aside);
      document.removeEventListener('copy', handleCopy);
    }

    document.addEventListener('copy', handleCopy);
    return () => document.removeEventListener('copy', handleCopy);
  }, []);

  if (!host) return null;
  return createPortal(
    <p role="status">
      Copied. The best comments add one real moment from this child. ShortHand keeps those quick notes by student, so next term they are already there.{' '}
      <TrackedLink href="https://app.getshorthandapp.com?demo=true" label="report-card-copy-nudge" ctaSource={sourceSlug}>
        Try the demo ↗
      </TrackedLink>
    </p>,
    host,
  );
}
