'use client';

/**
 * Observation Coach: two short fictional scenes for practicing a factual note.
 *
 * Everything lives in React state, so a reload starts fresh. Nothing is stored
 * or sent, there is no text field, and no analytics event fires. The root's
 * `ph-no-capture` keeps Session Replay from recording the choices, which is
 * what makes the line at the bottom of the page true. Keep it.
 */

import { useEffect, useRef, useState } from 'react';
import styles from './ObservationCoach.module.css';

type Path = 'guided' | 'worked';

const SCENE =
  'During a gallery walk the teacher offered the starter “I notice…” A viewer used it to say, “I notice three blue circles.”';
const FITS = 2;
const NOTES = [
  ['The viewer independently described three circles.', '“Independently” hides the sentence starter that came just before the response.'],
  ['The viewer can only describe art with adult help.', 'This is one supported response. It does not tell us what the viewer could say without the starter.'],
  ['After a sentence starter, the viewer said, “I notice three blue circles.”', 'It keeps the support and the viewer’s exact words. It doesn’t guess at ability or motive.'],
];
const PATH_NAMES: Record<Path, string> = { guided: 'guided practice', worked: 'worked example' };
const CHECKS = [
  { name: 'the action', title: 'It says what the reader did.', why: '“Opened a book.” You could see it happen.' },
  { name: 'the support', title: 'It says where the reminder fits.', why: '“Before any reminder.” Without this, Monday and Thursday sound the same.' },
  { name: 'no guessed reason', title: 'It leaves out why.', why: '“Was more motivated” and “wanted to read” are guesses. The scene doesn’t say.' },
];
const DAYS = [
  {
    day: 'Monday',
    rows: [
      { time: '9:00', text: 'Reading time starts.' },
      { time: '9:01', text: 'An adult gives one reminder: “Books open, please.”', cue: true },
      { time: '9:02', text: 'The reader opens a book.' },
    ],
  },
  {
    day: 'Thursday',
    rows: [
      { time: '9:00', text: 'Reading time starts.' },
      { time: '9:01', text: 'The reader opens a book.' },
      { time: '9:02', text: 'An adult gives the day’s first reminder: “Books open, please.”', cue: true },
    ],
  },
];

type Lesson = {
  /** Goes up on every screen change. Resets the screen and moves focus. */
  turn: number;
  screen: 'home' | 'scene' | 'fresh' | 'model';
  path: Path | null;
  // Start over keeps these four, so a repeat is never labeled a first try.
  opened: Path[];
  met: boolean;
  seen: boolean;
  first: { after: string; marks: boolean[] } | null;
  /** This screen: the first scene had already been worked with. */
  repeat: boolean;
  /** This screen: how the model was reached. */
  tried: boolean;
  kind: 'first' | 'practice' | 'skipped';
};

const START: Lesson = {
  turn: 0,
  screen: 'home',
  path: null,
  opened: [],
  met: false,
  seen: false,
  first: null,
  repeat: false,
  tried: false,
  kind: 'first',
};

function Takeaway() {
  return (
    <>
      <h2>Take this with you</h2>
      <p>Record what the person did and what support came first. Leave the reason open.</p>
    </>
  );
}

function GuidedNotes({ repeat, onPick, onNext }: { repeat: boolean; onPick: () => void; onNext: () => void }) {
  const [state, setState] = useState({ picked: [] as number[], last: -1, solved: false, how: '' });
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.last >= 0) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [state]);

  function pick(i: number) {
    let how = '';
    if (!state.solved) {
      if (i !== FITS) how = 'Look at the scene again and try another note.';
      else if (repeat) how = 'Practice: you had already worked with this scene.';
      else if (state.picked.length > 0) how = 'You found it after coaching. That’s practice, not a first-choice match.';
      else how = 'This was your first choice.';
    }
    setState({ picked: [...state.picked, i], last: i, solved: state.solved || i === FITS, how });
    onPick();
  }

  return (
    <>
      <h2>Which note sticks to what happened?</h2>
      {NOTES.map(([note], i) => {
        const picked = state.picked.includes(i);
        return (
          <button
            key={note}
            type="button"
            className={`${styles.button} ${styles.pick} ${picked ? (i === FITS ? styles.yes : styles.no) : ''}`}
            onClick={() => pick(i)}
          >
            {note}
            {picked && <small>{i === FITS ? 'Fits the scene' : 'Goes beyond the scene'}</small>}
          </button>
        );
      })}
      <div role="status" ref={feedback} className={styles.feedback}>
        {state.last >= 0 && (
          <div className={`${styles.box} ${state.last === FITS ? styles.yes : styles.no}`}>
            <h3>{state.last === FITS ? 'This note fits' : 'Not quite'}</h3>
            <p>{NOTES[state.last][1]}</p>
            {state.how && <p><b>{state.how}</b></p>}
          </div>
        )}
      </div>
      {state.solved && (
        <>
          <Takeaway />
          <p className={styles.dim}>You can still open the other notes to see what they miss.</p>
          <NextSituation onNext={onNext} />
        </>
      )}
    </>
  );
}

function NextSituation({ onNext }: { onNext: () => void }) {
  return (
    <div className={styles.row}>
      <button type="button" className={`${styles.button} ${styles.primary}`} onClick={onNext}>Go to a new situation</button>
    </div>
  );
}

function Board({ showCue = false }: { showCue?: boolean }) {
  return (
    <div className={styles.two}>
      {DAYS.map(({ day, rows }) => (
        <div key={day} className={`${styles.box} ${styles.day}`}>
          <h3>{day}</h3>
          <ol>
            {rows.map(({ time, text, cue }) => (
              <li key={time} className={showCue && cue ? styles.cue : undefined}><time>{time}</time><span>{text}</span></li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

export default function ObservationCoach() {
  const [lesson, setLesson] = useState(START);
  const { turn, screen, path, opened, met, seen, first, repeat, tried, kind } = lesson;
  const root = useRef<HTMLElement>(null);
  const other: Path = path === 'guided' ? 'worked' : 'guided';

  // A new screen starts at its heading, for keyboard and screen reader users
  // too. Not on arrival, so the page loads like any other.
  useEffect(() => {
    if (turn === 0) return;
    root.current?.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [turn]);

  const go = (next: Partial<Lesson>) => setLesson({ ...lesson, ...next, turn: turn + 1 });
  const start = (p: Path) =>
    go({ screen: 'scene', path: p, opened: opened.includes(p) ? opened : [...opened, p], repeat: met, met: met || p === 'worked' });
  const fresh = () => go({ screen: 'fresh' });
  const reveal = (didTry: boolean) => {
    const after = opened.length > 1 ? 'opening both paths' : path === 'worked' ? 'the worked example' : 'guided practice';
    go({
      screen: 'model',
      tried: didTry,
      kind: seen ? 'practice' : didTry ? 'first' : 'skipped',
      seen: true,
      first: seen ? first : didTry ? { after, marks: CHECKS.map(() => false) } : null,
    });
  };
  // Only a real first try is remembered. Ticks on a practice note are not.
  const mark = (i: number, on: boolean) => {
    if (kind === 'first' && first) setLesson({ ...lesson, first: { ...first, marks: first.marks.map((m, j) => (j === i ? on : m)) } });
  };

  let label = `First try on your own, after ${first?.after} and before the model`;
  if (kind === 'skipped') label = 'No first try. You opened the model without one';
  if (kind === 'practice') label = tried ? 'Practice try, made after seeing the model' : 'Model reopened, no new try';
  const ticked = CHECKS.filter((_, i) => first?.marks[i]).map((c) => c.name).join(', ');

  return (
    // ph-mask: see lib/posthog-privacy.ts. ph-no-capture: see the top comment.
    <main ref={root} className={`${styles.page} ph-no-capture ph-mask`}>
      <div className={styles.bar}>
        <span className={styles.name}>Observation Coach</span>
        {path && (
          <>
            <button type="button" className={styles.button} onClick={() => start(other)}>
              Switch <span className={styles.wide}>to {PATH_NAMES[other]}</span><span className={styles.slim}>path</span>
            </button>
            <button type="button" className={styles.button} onClick={() => go({ screen: 'home', path: null })}>Start over</button>
          </>
        )}
      </div>

      <div key={turn}>
        {screen === 'home' && (
          <>
            <h1 tabIndex={-1}>Write what happened. Leave out why.</h1>
            <p>Practice a factual classroom note with two short fictional scenes. Pick how you’d like to start.</p>
            <div className={styles.two}>
              <button type="button" className={`${styles.button} ${styles.path}`} onClick={() => start('guided')}>
                <strong>Guided practice</strong> Choose a note and get coaching on that choice.
              </button>
              <button type="button" className={`${styles.button} ${styles.path}`} onClick={() => start('worked')}>
                <strong>Worked example</strong> Read the same scene with the note and reasons filled in.
              </button>
            </div>
            <p className={styles.dim}>Both paths lead to the same new situation, where you try a note on your own.</p>
            {(met || seen) && (
              <div className={styles.box}>
                <p>You’ve already worked with these scenes, so repeats are labeled as practice.</p>
                <button type="button" className={styles.button} onClick={() => go(START)}>Clear for a new teacher</button>
              </div>
            )}
          </>
        )}

        {screen === 'scene' && path && (
          <>
            <p className={styles.tag}>Step 1 of 2, {PATH_NAMES[path]}</p>
            <h1 tabIndex={-1}>Sharing a sketch</h1>
            <p className={styles.scene}>{SCENE}</p>
            {path === 'guided' ? (
              // Functional update: the pick only adds to the lesson's memory.
              <GuidedNotes repeat={repeat} onPick={() => setLesson((l) => ({ ...l, met: true }))} onNext={fresh} />
            ) : (
              <>
                <h2>The note that fits</h2>
                <div className={`${styles.box} ${styles.yes}`}><h3>{NOTES[FITS][0]}</h3><p>{NOTES[FITS][1]}</p></div>
                <h2>Two notes that don’t</h2>
                {NOTES.slice(0, FITS).map(([note, why]) => (
                  <div key={note} className={`${styles.box} ${styles.no}`}><h3>{note}</h3><p>{why}</p></div>
                ))}
                <Takeaway />
                <NextSituation onNext={fresh} />
              </>
            )}
          </>
        )}

        {screen === 'fresh' && (
          <>
            <p className={styles.tag}>Step 2 of 2, {seen ? 'practice try (you’ve seen the model)' : 'a new situation'}</p>
            <h1 tabIndex={-1}>Same reader, two days</h1>
            <Board />
            <h2>{seen ? 'Your turn again' : 'Your turn, before any answers'}</h2>
            <ol>
              <li>Which detail changed between Monday and Thursday?</li>
              <li>Put together one factual note for Thursday.</li>
            </ol>
            <p className={`${styles.dim} ${styles.after}`}>Say it out loud or use scrap paper. Leave real students out of it. There’s nothing to type here.</p>
            <div className={styles.row}>
              <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => reveal(true)}>I have my note. Show the model</button>
              <button type="button" className={styles.button} onClick={() => reveal(false)}>Show me without trying</button>
            </div>
          </>
        )}

        {screen === 'model' && (
          <>
            <p className={styles.tag}>{label}</p>
            <h1 tabIndex={-1}>The reminder moved</h1>
            <p>On Monday it came before the reader opened a book. On Thursday the book was open first.</p>
            <Board showCue />
            <h2>One way to write it</h2>
            <div className={`${styles.box} ${styles.yes}`}>
              <h3>Thursday</h3>
              <p>Before any adult reminder, the reader opened a book one minute after reading time started.</p>
            </div>
            <p className={`${styles.dim} ${styles.after}`}>For comparison, Monday: “After one adult reminder, the reader opened a book.” Your wording can differ, and the time is optional.</p>
            {tried ? (
              <fieldset>
                <legend>Check your {kind === 'first' ? 'first try' : 'practice note'}</legend>
                <p className={styles.dim}>Tick what your original wording included. This is your own check, not a score.</p>
                {CHECKS.map((c, i) => (
                  <label key={c.name}>
                    <input type="checkbox" onChange={(e) => mark(i, e.target.checked)} />
                    <span><b>{c.title}</b> <span>{c.why}</span></span>
                  </label>
                ))}
              </fieldset>
            ) : (
              <>
                <h2>What to look for</h2>
                <ul>{CHECKS.map((c) => <li key={c.name}><b>{c.title}</b> {c.why}</li>)}</ul>
              </>
            )}
            {kind === 'practice' && first && (
              <p className={styles.box}>
                Your first try, after {first.after}: {ticked ? `you ticked ${ticked}` : 'nothing ticked'}. This practice doesn’t change it.
              </p>
            )}
            <p className={styles.after}>Two days show two moments. They don’t show a pattern or a reason, so the next useful step is another observation.</p>
            <div className={styles.row}>
              <button type="button" className={`${styles.button} ${styles.primary}`} onClick={fresh}>Try again as practice</button>
              <button type="button" className={styles.button} onClick={() => start(other)}>See the {PATH_NAMES[other]} path</button>
            </div>
            <div className={styles.end}>
              <h2>Back in your classroom</h2>
              <p>If you use ShortHand, <b>Log Notes</b> is where a short note like this goes. Nothing from this practice carries over.</p>
            </div>
          </>
        )}
      </div>

      <p className={styles.fine}>Every person and scene here is fictional. Your choices here aren’t saved or sent anywhere.</p>
    </main>
  );
}
