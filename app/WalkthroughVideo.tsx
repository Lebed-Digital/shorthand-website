'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import FeatureVideo from '../components/FeatureVideo';
import { fireVideoPlay } from '../lib/gtag';
import styles from './page.module.css';

const subscribe = (changed: () => void) => {
  window.addEventListener('hashchange', changed);
  return () => {
    window.removeEventListener('hashchange', changed);
    shown = false;
  };
};

// Once shown, it stays while the visitor follows other links on the page:
// taking it away would stop a playing video, and would move the page up under
// the section they just asked for. Going back to where they were before it opened
// (marked by WalkthroughLink.tsx, or the plain address) hides it.
let shown = false;
const isAsked = () => {
  const { hash } = window.location;
  shown = hash === '#walkthrough' || (shown && hash !== '' && !window.history.state?.beforeWalkthrough);
  return shown;
};

// The walkthrough video, shown only to visitors who came for it: links to
// /#walkthrough say so by name (the hero and footer links on this page, the blog
// menu, /classdojo-alternative, and the /how-it-works shortlink). Nobody else
// sees it or loads its thumbnail.
export default function WalkthroughVideo() {
  const asked = useSyncExternalStore(subscribe, isAsked, () => false);
  const section = useRef<HTMLElement>(null);

  // It appears after the browser has already jumped to the anchor.
  useEffect(() => { if (asked) section.current?.scrollIntoView({ behavior: 'instant' }); }, [asked]);

  return (
    <section ref={section} id="walkthrough" tabIndex={-1} aria-label="Walkthrough video">
      {asked && (
        <div className={`${styles.wrap} ${styles.walkthrough}`}>
          <div><h2>A calmer workflow. Not another chore.</h2><p>See how ShortHand fits into the day you already have.</p></div>
          <FeatureVideo videoId="FGeXjIG_c8c" title="ShortHand full walkthrough" wide onPlay={() => fireVideoPlay('FGeXjIG_c8c', 'homepage_walkthrough')} />
        </div>
      )}
    </section>
  );
}
