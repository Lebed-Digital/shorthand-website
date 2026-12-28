import styles from './page.module.css';

// The homepage's drawings and icons, once each. Everything else on the page
// shows them with <use href="#name" />.
export default function HomeSymbols() {
  return (
<svg className={styles.symbols} aria-hidden="true">
<defs>
<symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" strokeWidth="2.4"/></symbol>
<symbol id="reset" viewBox="0 0 24 24"><path d="M4 5v6h6M4 11a8 8 0 1 1 1.9 6"/></symbol>
<symbol id="mail" viewBox="0 0 24 24"><rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/></symbol>
<symbol id="spark" viewBox="0 0 40 44"><path d="M20 2Q23 19 38 22 23 25 20 42 17 25 2 22 17 19 20 2Z" stroke="#182335" strokeWidth="2.6" strokeLinejoin="round"/></symbol>
<symbol id="plane" viewBox="0 0 130 88">
 <g stroke="#182335" strokeWidth="3" strokeLinejoin="round">
 <path d="M3 24 126 3 47 82l-6-38Z" fill="#ff886f"/>
 <path d="M41 44 126 3 55 54l-8 28Z" fill="#e55144"/>
 <path d="M55 54 126 3 83 80Z" fill="#ffad93"/>
 <path d="M47 82 64 63l-9-9Z" fill="#b43834"/>
 </g>
</symbol>
{/* The original pencil, cut at its joints. Pencil.tsx moves the parts. */}
<g id="p-body" stroke="#182335" strokeWidth="3.1" strokeLinejoin="round" strokeLinecap="round" fill="#fffef8">
 <rect x="67" y="103" width="68" height="42" rx="12" fill="#fa8992"/>
 <path d="M67 108V47L98 6q3-4 6 0l31 41v61Z" fill="#ffce36"/>
 <path d="M122 40v67h13V47Z" fill="#eda02c" stroke="none"/>
 <path d="M67 47 98 6q3-4 6 0l31 41q-9-11-18 1-16-11-32 0-9-11-18-1Z" fill="#ffdfb9"/>
 <path fill="#182335" d="M91 16 99 5q2-2 4 0l9 12q-10 4-21-1Z"/>
 <path d="M75 54v39" stroke="#fff1a7" strokeWidth="5"/>
 <rect x="65" y="103" width="72" height="20" rx="4" fill="#9dded6"/>
 <path d="M66 110h69m-69 6h69" strokeWidth="1.6"/>
 <path d="M75 107v12" stroke="white" strokeWidth="4"/>
 <path d="M96 81q12 4 22-3c-3 17-18 17-22 3Z" fill="#182335"/>
 <path d="M102 88q5-4 10-2-4 6-10 2Z" fill="#ff8585" stroke="none"/>
 <path d="M84 79h4m37-3h3" stroke="#f87c4d" strokeWidth="5"/>
</g>
<g id="p-shoe" stroke="#182335" strokeWidth="3.1" strokeLinejoin="round" strokeLinecap="round" fill="#fffef8"><g transform="translate(-140 -157)">
 <path d="M132 153h17v14h-17z"/>
 <path d="M128 180v-18q13 4 24-4l4 6q26-10 27 16Z" fill="#3966f4"/>
 <path d="M127 179h57q2 7-3 8h-52q-3 0-2-8Z"/>
 <path d="m154 164-2 6m9-7-2 6" stroke="white" strokeWidth="2.3"/>
</g></g>
<g id="p-fist" stroke="#182335" strokeWidth="3.1" strokeLinejoin="round" strokeLinecap="round" fill="#fffef8">
 <path d="M24 90q-12 0-14 10-2 7 3 9 0 8 8 7 7 5 12-3l2-6q9 1 8-6-2-5-9-7Z"/>
 <path d="M13 109l2-5m6 12 2-7m12-2-5-4" fill="none" strokeWidth="2.3"/>
 <rect x="21" y="86" width="21" height="9" rx="4.5" transform="rotate(24 31 90)"/>
</g>
<g id="p-palm" stroke="#182335" strokeWidth="3.1" strokeLinejoin="round" strokeLinecap="round" fill="#fffef8">
 <path d="M171 67q-10-11-6-19 3-4 8 2l3 4q0-17 6-19 7-2 4 15 10-13 15-8 4 4-7 14 11-5 11 1 1 5-10 11-6 4-13 4Z"/>
 <path d="M176 54q11 2 9 8" fill="none" strokeWidth="2.2"/>
 <rect x="165" y="65" width="21" height="9" rx="4.5" transform="rotate(29 176 69)"/>
</g>
<symbol id="watch" viewBox="0 0 56 56">
 <g stroke="#182335" strokeWidth="2.4" strokeLinejoin="round" transform="rotate(-10 28 28)">
 <path d="M24 6h8v10h-8zM39 17l6-7 4 4-7 7" fill="#fff"/>
 <rect x="20" y="2" width="16" height="6" rx="2" fill="#ff8f83"/>
 <circle cx="28" cy="32" r="21.5" fill="#ffca36"/><circle cx="28" cy="32" r="16" fill="#fff"/>
 <path d="M28 19v13l9-5" fill="none" strokeLinecap="round"/><circle cx="28" cy="32" r="2"/>
 </g>
</symbol>
<symbol id="design" viewBox="0 0 56 56">
 <g stroke="#182335" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
 <path d="M9 5h30l9 9v37H9z" fill="#fffef8"/><path d="M39 5v9h9z" fill="#9dded6"/>
 <path d="M15 36 42 22 27 45l-3-7z" fill="#ff886f"/><path d="M24 38 42 22" fill="none"/>
 <path d="M15 14h15m-15 7h9" strokeWidth="2" fill="none"/>
 </g>
</symbol>
<symbol id="supplies" viewBox="0 0 56 56">
 <g stroke="#182335" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
 <path d="m15 28-4-19 6-2 6 21zM29 28V8h7v20z" fill="#ffcd38"/><path d="m11 9 1-6 5 4zM29 8l3.500-6L36 8z" fill="#fffef8"/>
 <path d="M6 27h44l-4 24H10z" fill="#7ed7b8"/><path d="M20 38h16" fill="none"/>
 </g>
</symbol>
<symbol id="apple" viewBox="0 0 190 155">
<g stroke="#182335" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
 <g transform="rotate(-6 90 110)">
 <path d="M26 111h131v30H26a15 15 0 0 1 0-30Z" fill="#376bff"/>
 <path d="M161 116H65q-12 11 0 20h96q-7-9 0-20Z" fill="#fffef8"/>
 <path d="M74 126h76m-119-10v20" strokeWidth="2"/>
 </g>
 <path d="M159 93H43q-12 0-12 14t12 14h116q15 0 15-14t-15-14Z" fill="#87d5b9"/>
 <path d="M30 98h102q10 9 0 18H30q7-9 0-18Z" fill="#fffef8"/>
 <path d="M43 107h78" strokeWidth="2"/>
 <path d="M77 107v23l8-6 8 6v-23" fill="#ff8c7d"/>
 <path d="M91 36Q104 22 95 8" fill="none"/>
 <path d="M95 27Q98 3 127 5q-8 25-32 22Z" fill="#54c392"/>
 <path d="M89 33C52 13 35 49 55 81q11 20 33 11 24 7 35-15c14-27 2-62-34-44Z" fill="#fc7466"/>
 <path d="M60 53q0-10 10-13" fill="none" stroke="#ffcdc0" strokeWidth="5"/>
 <path d="M77 60v4m24-4v4" strokeWidth="6"/>
 <path d="M81 72q7 8 15 0" fill="none"/>
 </g>
 <use href="#spark" x="8" y="49" width="27" height="30" fill="white"/>
 <use href="#spark" x="143" y="19" width="32" height="36" fill="white"/>
</symbol>
<pattern id="dot" width="50" height="50" patternUnits="userSpaceOnUse"><circle cx="23" cy="27" r="16" fill="#ff886f"/><circle cx="25" cy="25" r="16" fill="none" stroke="#182335" strokeWidth="2.6"/></pattern>
</defs></svg>
  );
}
