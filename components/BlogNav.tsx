'use client';
import { useState } from 'react';
import Link from 'next/link';
import AppLink from './AppLink';
import { Menu, X } from 'lucide-react';
import AnimatedLogo from './AnimatedLogo';
import { fireCtaClick } from '../lib/gtag';

// Counted like the library links inside the post (see LibraryCtaBlock.tsx), so
// the nav button's share of clicks can be read next to theirs. The link is a
// client-side navigation, so the page stays alive long enough to send it.
function trackLibraryNav() {
  fireCtaClick({
    cta_source: window.location.pathname.split('/').filter(Boolean).pop() ?? 'blog',
    cta_destination: 'report-card-library-nav',
    link_url: '/report-card-comment-library',
  });
}

export default function BlogNav({ showLibraryCta }: { showLibraryCta: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav>
      <div className="nav-inner">
        <div className="nav-left">
          <AnimatedLogo />
        </div>
        <div className="nav-links">
          <Link href="/#features" className="nav-link">Features</Link>
          <Link href="/blog" className="nav-link">Blog</Link>
          <Link href="/tools" className="nav-link">Tools</Link>
          <Link href="/resources" className="nav-link">Resources</Link>
        </div>
        <div className="nav-right">
          {showLibraryCta ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <AppLink href="https://app.getshorthandapp.com?demo=true" className="nav-link">Get ShortHand</AppLink>
              <Link href="/report-card-comment-library" className="btn-primary" onClick={trackLibraryNav}>Comment library: $4.99</Link>
            </div>
          ) : (
            <AppLink href="https://app.getshorthandapp.com?demo=true" className="btn-primary">Get ShortHand</AppLink>
          )}
          <button type="button" className="nav-hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu" aria-expanded={menuOpen} aria-controls="blog-mobile-menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div id="blog-mobile-menu" className="nav-mobile-menu" onClick={() => setMenuOpen(false)}>
          <Link href="/#features" className="nav-mobile-link">Features</Link>
          <Link href="/#walkthrough" className="nav-mobile-link">Walkthrough</Link>
          <Link href="/blog" className="nav-mobile-link">Blog</Link>
          <Link href="/tools" className="nav-mobile-link">Tools</Link>
          <Link href="/resources" className="nav-mobile-link">Resources</Link>
          {showLibraryCta && (
            <Link href="/report-card-comment-library" className="nav-mobile-link" onClick={trackLibraryNav}>Comment library: $4.99</Link>
          )}
          <AppLink href="https://app.getshorthandapp.com?demo=true" className="nav-mobile-link nav-mobile-cta">Get ShortHand →</AppLink>
        </div>
      )}
    </nav>
  );
}
