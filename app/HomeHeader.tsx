'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import TrackedLink from '../components/TrackedLink';
import DemoLink from './DemoLink';
import styles from './page.module.css';

// The homepage's top bar. Up to 1220px the links fold into the Menu button.
export default function HomeHeader() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLElement>(null);

  // Any click closes the menu, on a link or anywhere else, and so does Escape.
  // Tabbing out of the header closes it too (onBlur below).
  useEffect(() => {
    if (!open) return;
    links.current?.querySelector('a')?.focus();
    const onClick = (e: MouseEvent) => { if (!menu.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      menu.current?.focus();
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header id="top" onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className={`${styles.wrap} ${styles.row} ${styles.between}`}>
        <a href="#top" className={styles.brand}><Image src="/branding/shorthand/sh-teachers-icon.png" width={44} height={44} alt="" priority />ShortHand</a>
        <nav ref={links} id="links" aria-label="Main" className={open ? styles.open : undefined}>
          <a href="#story">How it works</a>
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <Link href="/blog">Blog</Link>
          <Link href="/tools">Tools</Link>
          <Link href="/resources">Resources</Link>
          <a href="#faq">FAQ</a>
          <TrackedLink href="https://app.getshorthandapp.com" label="nav_sign_in">Sign in</TrackedLink>
        </nav>
        <DemoLink label="nav_quick_grid">Try free demo</DemoLink>
        <button ref={menu} type="button" className={styles.menu} aria-label="Menu" aria-controls="links" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
        </button>
      </div>
    </header>
  );
}
