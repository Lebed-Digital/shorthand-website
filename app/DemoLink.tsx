'use client';

import { fireCtaClick } from '../lib/gtag';
import { opensElsewhere } from '../lib/attribution';
import styles from './page.module.css';

// "Try the free demo" on the homepage: goes to the practice Quick Grid on the
// same page (#demo) and puts focus on its first student, so the next tap or
// Enter starts a note. The link to the app's own demo is inside the grid.
export default function DemoLink({ label, children }: { label: string; children: React.ReactNode }) {
  function go(e: React.MouseEvent) {
    fireCtaClick({ cta_source: 'homepage', cta_destination: label, link_url: '#demo' });
    if (opensElsewhere(e)) return;
    const demo = document.getElementById('demo');
    // While a student's sheet is open the tiles are inert, so go to the sheet.
    const sheet = demo?.querySelector<HTMLElement>('[role="dialog"]');
    const target = sheet ?? demo?.querySelector<HTMLElement>('[data-student]');
    if (!demo || !target) return;
    e.preventDefault();
    const view = sheet ?? demo;
    view.scrollIntoView({ block: view.offsetHeight < window.innerHeight ? 'center' : 'start' });
    target.focus({ preventScroll: true });
  }
  return (
    <a className={styles.btn} href="#demo" onClick={go}>
      {children} <svg className={styles.icon} aria-hidden="true"><use href="#arrow" /></svg>
    </a>
  );
}
