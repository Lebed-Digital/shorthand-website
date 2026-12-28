'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { END, rig } from './pencilMotion';
import styles from './page.module.css';

// The homepage pencil. Walks and waves once when the page opens, and again on
// every click. Stands still, with nothing to replay, when the visitor asks for
// reduced motion. The page renders it twice: `mini` beside the headline on
// phones and tablets, `scene` with the paper plane on desktop. CSS hides one.

const QUERY = '(prefers-reduced-motion: reduce)';
const subscribe = (changed: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', changed);
  return () => media.removeEventListener('change', changed);
};

// Drawn in its resting pose. pencilMotion.ts moves every data-part.
const character = (
  <>
    <ellipse data-part="shadow" cx="96" cy="189" ry="5" fill="#182335" opacity=".14" rx="56"/>
    <path data-part="floor" d="M22 194H178" stroke="#182335" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="17 22 6 15.7" opacity="0"/>
    <g fill="none" stroke="#182335" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
    <path data-part="legFar" d="M98 119Q120.81 137.48 109.11 164.4"/><use data-part="shoeFar" href="#p-shoe" transform="translate(109.11 164.4) rotate(0) scale(0.82)"/>
    <path data-part="legNear" d="M83 119Q98.07 145.06 75 164.4"/><use data-part="shoeNear" href="#p-shoe" transform="translate(75 164.4) rotate(0) scale(0.82)"/>
    <path data-part="armBack" d="M71.95 68.5Q75.03 110.8 38.95 88.5"/><path data-part="armFront" d="M126.08 69Q157.32 90.18 168.08 54"/>
    </g>
    <g data-part="body" transform="translate(90 125) rotate(10) scale(0.89) translate(-101 -145)"><use href="#p-body"/><g data-part="eyes" fill="#182335"><ellipse cx="94" cy="67" rx="4.1" ry="7.5"/><ellipse cx="119" cy="65" rx="4.1" ry="7.5"/></g></g>
    <use data-part="fist" href="#p-fist" transform="translate(38.95 88.5) rotate(-274.27) translate(-31 -91)"/><use data-part="palm" href="#p-palm" transform="translate(168.08 54) rotate(-6.43) translate(-176 -69)"/>
  </>
);

export default function Pencil({ scene = false }: { scene?: boolean }) {
  const still = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  const button = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);

  const play = useCallback(() => {
    const el = button.current!;
    cancelAnimationFrame(frame.current);
    const pose = rig(el.querySelector('svg')!);
    pose(0);
    // No offsetParent: this is the copy the current screen width hides.
    if (still || !el.offsetParent) return;
    let t = 0, last: number | null = null;
    const tick = (now: number) => {
      t += last === null ? 0.001 : Math.min(0.05, (now - last) / 1000); // a busy moment never skips a step
      last = now;
      if (t >= END) return pose(0);
      pose(t);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [still]);

  useEffect(() => {
    play();
    return () => cancelAnimationFrame(frame.current);
  }, [play]);

  return (
    <button ref={button} type="button" className={`${styles.pencil} ${scene ? styles.scene : styles.mini}`} aria-label="Play the pencil’s walk again" disabled={still} onClick={play}>
      {scene ? (
        <svg viewBox="0 0 516 198" aria-hidden="true">
          <defs><mask id="fly" maskUnits="userSpaceOnUse" x="200" y="0" width="316" height="198"><path data-part="trail" pathLength="1" strokeDasharray="1" d="M253 58c29-31 58-13 67 8 9 23-15 48-31 29-16-20 26-44 66-43l31 1" fill="none" stroke="#fff" strokeWidth="14"/></mask></defs>
          <path data-part="speed" d="M34 110h35m-42 12h23m-7 13h25" stroke="#182335" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0"/>
          <path mask="url(#fly)" d="M253 58c29-31 58-13 67 8 9 23-15 48-31 29-16-20 26-44 66-43l31 1" stroke="#182335" strokeWidth="2.6" strokeDasharray="7 8" strokeLinecap="round" fill="none"/>
          <g transform="translate(53)">{character}</g>
          <g data-part="plane"><use href="#plane" x="380" y="12" width="130" height="88" transform="rotate(-7 445 56)"/></g>
          <use href="#spark" x="65" y="20" width="30" height="33" fill="#ffcb37"/>
          <use href="#spark" x="344" y="110" width="32" height="35" fill="#7ed7b8"/>
          <use href="#spark" x="377" y="103" width="16" height="18" fill="#ffcb37"/>
        </svg>
      ) : (
        <svg viewBox="0 0 208 198" aria-hidden="true">{character}</svg>
      )}
    </button>
  );
}
