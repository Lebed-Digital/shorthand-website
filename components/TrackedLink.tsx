'use client';

import { fireCtaClick } from '../lib/gtag';
import { attributedHref, opensElsewhere } from '../lib/attribution';
import { useAttributedHref } from '../lib/useAttributedHref';

interface TrackedLinkProps {
  href: string;
  label: string;
  ctaSource?: string;
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  /** Runs first on click, before navigation. For a page's own analytics event. */
  onClick?: () => void;
}

export default function TrackedLink({ href, label, ctaSource = 'homepage', className, children, style, onClick }: TrackedLinkProps) {
  const renderedHref = useAttributedHref(href);

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.();
    const destination = attributedHref(href);
    // New tab or window: let the browser open the (already attributed) href.
    if (opensElsewhere(e)) {
      fireCtaClick({ cta_source: ctaSource, cta_destination: label, link_url: destination });
      return;
    }
    e.preventDefault();
    fireCtaClick({
      cta_source: ctaSource,
      cta_destination: label,
      link_url: destination,
      event_callback: () => { window.location.href = destination; },
    });
    // Fallback in case event_callback never fires
    setTimeout(() => { window.location.href = destination; }, 300);
  }

  return (
    <a href={renderedHref} className={className} style={style} onClick={handleClick}>
      {children}
    </a>
  );
}
