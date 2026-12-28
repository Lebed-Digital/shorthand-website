'use client';

import { fireCtaClick } from '../lib/gtag';
import { opensElsewhere } from '../lib/attribution';

// A link to the walkthrough video on the homepage itself. `label` says which
// link it was, nothing else.
export default function WalkthroughLink({ label, className, children }: { label: 'hero_walkthrough' | 'footer_walkthrough'; className?: string; children: React.ReactNode }) {
  function go(e: React.MouseEvent) {
    fireCtaClick({ cta_source: 'homepage', cta_destination: label, link_url: '#walkthrough' });
    const section = document.getElementById('walkthrough');
    if (opensElsewhere(e) || !section) return;
    e.preventDefault();
    if (window.location.hash !== '#walkthrough') {
      // pushState, not a plain jump: Next.js ignores Back to an entry made by a
      // plain #link, so leaving for another page and coming back would show the
      // wrong page. The mark tells WalkthroughVideo.tsx to hide again on Back.
      history.replaceState({ ...history.state, beforeWalkthrough: true }, '');
      history.pushState(null, '', '#walkthrough');
      window.dispatchEvent(new Event('hashchange'));
    }
    section.scrollIntoView({ behavior: 'instant' });
    section.focus({ preventScroll: true });
  }
  return <a href="#walkthrough" className={className} onClick={go}>{children}</a>;
}
