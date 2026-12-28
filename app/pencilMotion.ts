// Moves the homepage pencil (Pencil.tsx): a small jointed character. Each frame
// works out where the feet, knees, elbows and hands belong, so a planted shoe
// stays planted on the ground. It walks briskly, launches the plane, waves,
// then stands still.

type Point = [number, number];
type Key = [time: number, value: number];

const RAD = Math.PI / 180;
const GROUND = 189;
const SHOE = 0.82;                             // shoe size next to the original drawing
const HEEL: Point = [-13 * SHOE, 30 * SHOE];   // sole corners, measured from the ankle
const TOE: Point = [42 * SHOE, 30 * SHOE];
const BODY = 0.89;                             // a little shorter body, so the legs show
const LEG = 25, ARM = 27;                      // length of each half of a leg or arm
const STRIDE = 22, LIFT = 16;
const CYCLE = 0.56;                            // seconds for two steps
const STANCE = 0.56;                           // share of a cycle each foot is on the ground
const WALK_END = 1.96, WAVE_START = 1.8, WAVE_END = 3.5;
/** Seconds until it stands still again. */
export const END = 3.9;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const turn = ([x, y]: Point, deg: number): Point => [x * Math.cos(deg * RAD) - y * Math.sin(deg * RAD), x * Math.sin(deg * RAD) + y * Math.cos(deg * RAD)];
const n = (v: number) => Math.round(v * 100) / 100;

// Values between key moments, eased.
function track(keys: Key[], t: number) {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [a, b] = [keys[i - 1], keys[i]];
  return mix(a[1], b[1], smooth(a[0], b[0], t));
}

// Two equal bones from a to b. side picks which way the knee or elbow points.
function limb(a: Point, b: Point, bone: number, side: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(0.01, Math.hypot(dx, dy));
  const h = Math.sqrt(Math.max(0, bone * bone - d * d / 4));
  const joint = [(a[0] + b[0]) / 2 + side * h * dy / d, (a[1] + b[1]) / 2 - side * h * dx / d];
  // A curve through the joint, the same rubber-hose line as the original art.
  const c = [2 * joint[0] - (a[0] + b[0]) / 2, 2 * joint[1] - (a[1] + b[1]) / 2];
  return { d: `M${n(a[0])} ${n(a[1])}Q${n(c[0])} ${n(c[1])} ${n(b[0])} ${n(b[1])}`, end: Math.atan2(b[1] - c[1], b[0] - c[0]) / RAD };
}

// Shoe tilt through one cycle: heel lands, sole flattens, heel peels up, toes lift to swing.
const TILT: Key[] = [[0, -16], [0.09, 0], [0.34, 0], [STANCE, 27], [0.68, 34], [0.84, 0], [1, -16]];
const drop = (deg: number) => Math.max(turn(HEEL, deg)[1], turn(TOE, deg)[1]);   // ankle height that touches the ground

function planted(p: number, stride: number) {
  const x = stride * (1 - 2 * p / STANCE);
  const deg = track(TILT, p);
  const pivot = deg < 0 ? HEEL : TOE;
  return deg === 0 ? x : x + pivot[0] - turn(pivot, deg)[0];
}
function foot(p: number, stride: number, lift: number) {
  const deg = track(TILT, p) * Math.min(1, lift * 1.2);
  const y = GROUND - drop(deg);
  if (p < STANCE) return { x: planted(p, stride), y, deg };
  const u = (p - STANCE) / (1 - STANCE);
  return { x: mix(planted(STANCE - 1e-6, stride), planted(0, stride), smooth(0, 1, u)), y: y - LIFT * lift * Math.sin(Math.PI * u) ** 1.2, deg };
}

/** Finds the parts of one drawing and returns the function that poses them at t seconds. */
export function rig(svg: SVGSVGElement) {
  const parts = new Map([...svg.querySelectorAll<SVGElement>('[data-part]')].map((el) => [el.dataset.part, el]));
  // The small drawing has no plane, trail or speed lines, so a missing part is fine.
  const set = (name: string, attrs: Record<string, string | number>) => {
    for (const k in attrs) parts.get(name)?.setAttribute(k, String(attrs[k]));
  };

  return function pose(t: number) {
    const walk = smooth(0, 0.28, t) * (1 - smooth(WALK_END - 0.5, WALK_END, t));        // stride length
    const lift = smooth(0, 0.16, t) * (1 - smooth(WALK_END - 0.16, WALK_END + 0.1, t)); // how high feet come up
    const phase = 0.25 + Math.min(t, WALK_END + 0.1) / CYCLE;
    const greet = t <= 0 || t >= END ? 1 : Math.max(1 - smooth(0, 0.24, t), smooth(WAVE_START, WAVE_START + 0.36, t));

    // Weight drops as each foot takes the load and rises as the other one passes.
    const bounce = Math.cos(4 * Math.PI * (phase - 0.1));
    const breath = t > WALK_END && t < END ? Math.sin((t - WALK_END) / (END - WALK_END) * Math.PI) * -1.2 : 0;
    const hip: Point = [90, 119 + 2.6 * bounce * lift + 0.8 * walk + breath];
    const lean = 10 + 2 * walk + 1.4 * Math.sin(4 * Math.PI * phase) * lift;

    const legs = [['Near', 0, mix(-15, -5, walk), -7], ['Far', 0.5, mix(13, 5, walk), 8]] as const;
    for (const [name, offset, shift, hipX] of legs) {
      const f = foot((phase + offset) % 1, STRIDE * walk, lift);
      const ankle: Point = [hip[0] + shift + f.x, f.y];
      set('leg' + name, { d: limb([hip[0] + hipX, hip[1]], ankle, LEG, 1).d });
      set('shoe' + name, { transform: `translate(${n(ankle[0])} ${n(ankle[1])}) rotate(${n(f.deg)}) scale(${SHOE})` });
    }

    // The body turns around its own base, just above the hips.
    const base: Point = [hip[0], hip[1] + 6];
    set('body', { transform: `translate(${n(base[0])} ${n(base[1])}) rotate(${n(lean)}) scale(${BODY}) translate(-101 -145)` });
    const at = (x: number, y: number): Point => { const p = turn([(x - 101) * BODY, (y - 145) * BODY], lean); return [base[0] + p[0], base[1] + p[1]]; };

    // Arms swing against the leg on the same side. The front one comes up to wave.
    const swing = Math.sin(2 * Math.PI * (phase + 0.02)) * walk;
    const back = at(70, 86), front = at(130, 76);
    const wristBack: Point = [back[0] + mix(-33, -24 - 19 * swing, walk), back[1] + mix(20, 27 - 7 * Math.abs(swing), walk)];
    const wristFront: Point = [front[0] + mix(28 + 17 * swing, 42, greet), front[1] + mix(20 - 17 * swing, -15, greet)];
    const a = limb(back, wristBack, ARM, 1), b = limb(front, wristFront, ARM, -1);
    const waving = smooth(WAVE_START + 0.2, WAVE_START + 0.45, t) * (1 - smooth(WAVE_END - 0.35, WAVE_END, t));
    const wave = 20 * Math.sin((t - WAVE_START) * 2 * Math.PI / 0.44) * waving;
    set('armBack', { d: a.d });
    set('armFront', { d: b.d });
    set('fist', { transform: `translate(${n(wristBack[0])} ${n(wristBack[1])}) rotate(${n(a.end - 126)}) translate(-31 -91)` });
    set('palm', { transform: `translate(${n(wristFront[0])} ${n(wristFront[1])}) rotate(${n(mix(b.end + 40, b.end + 67, greet) + wave)}) translate(-176 -69)` });

    const shut = Math.max(0, ...[0.75, 2.35, 3.2].map((m) => 1 - Math.abs(t - m) / 0.075));
    set('eyes', { transform: `translate(0 ${n(66 * shut * 0.92)}) scale(1 ${n(1 - shut * 0.92)})` });

    // Ground marks run back at the speed of the planted shoe. The shadow never leaves the ground.
    set('shadow', { rx: n(56 + 5 * walk + 2 * bounce * lift) });
    set('floor', { 'stroke-dashoffset': n(2 * STRIDE / STANCE * phase), opacity: n(walk * 0.45) });
    set('speed', { opacity: n(walk), transform: `translate(${n(-4 * bounce * walk)} 0)` });

    // The last plane flies off as the walk starts. A new one leaves as the wave starts.
    const gone = smooth(0, 0.4, t), fly = smooth(WAVE_START + 0.05, WAVE_START + 0.95, t);
    const resting = t < WAVE_START;
    set('trail', { 'stroke-dashoffset': n(resting ? -gone : 1 - fly) });
    set('plane', resting
      ? { opacity: n(1 - gone), transform: `translate(${n(46 * gone)} ${n(-14 * gone)})` }
      : { opacity: n(clamp(fly * 5)), transform: `translate(${n(-112 * (1 - fly))} ${n(44 * (1 - fly) - 12 * Math.sin(Math.PI * fly))}) rotate(${n(-9 * Math.sin(Math.PI * fly))} 445 56)` });
  };
}
