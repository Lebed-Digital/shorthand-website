'use client';

/**
 * "Quick Note Home" on the homepage: one fictional student's four notes, three
 * sets of dates, and a prewritten letter for each that the visitor can edit.
 *
 * Nothing here is saved or sent, and no AI runs. Edits live in React state, so
 * a reload clears them. No analytics event is sent from here.
 *
 * The letter is a text field on a page that is not in SENSITIVE_PATH_PREFIXES
 * (lib/posthog-privacy.ts), so the sheet carries both `ph-no-capture` (Session
 * Replay skips the whole element) and `ph-mask` (its text is masked). Keep both.
 * Checked in section 2c of tests/manual/posthog-privacy-check.mjs.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import styles from './page.module.css';

type Days = 1 | 5 | 14;

const RANGES: { days: Days; name: string }[] = [
  { days: 1, name: 'Today' },
  { days: 5, name: '5 Days' },
  { days: 14, name: '14 Days' },
];
const START: Days = 5;

// "Today" is Friday, May 15. `age` is how many days ago the note was written.
const NOTES = [
  { age: 7, date: 'Friday, May 8', icon: '#supplies', text: 'Mira needed a reminder to return her science materials.' },
  { age: 4, date: 'Monday, May 11', icon: '#design', text: 'Invited a quiet partner to choose the plane design.' },
  { age: 2, date: 'Wednesday, May 13', icon: '#watch', text: 'Passed the stopwatch around so everyone could time a flight.' },
  { age: 0, date: 'Friday, May 15', icon: '#plane', text: 'Handed her partner the plane and said, “You launch this one.”' },
];

const DRAFTS: Record<Days, string> = {
  1: `Dear Family,

In science today, Mira handed her partner the paper plane and said, “You launch this one.”

It was a small moment, and I wanted you to hear about it before the weekend.`,
  5: `Dear Family,

We flew paper planes in science this week, and Mira kept making room for other people. On Monday, she invited a quiet partner to choose the design. On Wednesday, she passed the stopwatch around so everyone could time a flight. Then today, she handed her partner the plane and said, “You launch this one.”

I am very proud of her and thought you would be too!`,
  14: `Dear Family,

We flew paper planes in science this week, and Mira kept making room for other people. On Monday, she invited a quiet partner to choose the design. On Wednesday, she passed the stopwatch around so everyone could time a flight. Then today, she handed her partner the plane and said, “You launch this one.”

One thing to keep practicing is putting materials back. Last Friday, she needed a reminder to return hers.

It was a good week, and I wanted you to know.`,
};

export default function QuickNoteHome() {
  const [days, setDays] = useState<Days>(START);
  const [texts, setTexts] = useState(DRAFTS); // one letter per set of dates, with the visitor's edits
  const [asking, setAsking] = useState(false); // Reset is waiting for an answer
  const draft = useRef<HTMLTextAreaElement>(null);
  const ruler = useRef<HTMLTextAreaElement>(null);
  const resetButton = useRef<HTMLButtonElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);

  // The paper is as tall as the longest letter, so changing dates never moves
  // the page. Measured in a second, hidden textarea, because browsers wrap
  // textarea text a little differently from ordinary text.
  useLayoutEffect(() => {
    function fit() {
      const box = draft.current!, r = ruler.current!;
      r.style.width = `${box.offsetWidth}px`;
      const tall = Object.values(texts).map(text => { r.value = text; return r.scrollHeight; });
      r.value = '';
      box.style.height = `${Math.max(...tall) + 2}px`;
    }
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [texts]);

  // The question opens on the safe answer.
  useEffect(() => { if (asking) keepButton.current?.focus(); }, [asking]);

  const name = RANGES.find(r => r.days === days)!.name;
  const used = NOTES.filter(note => note.age < days).length;
  const count = `${used} ${used === 1 ? 'note' : 'notes'}`;
  const edited = RANGES.filter(r => texts[r.days] !== DRAFTS[r.days]);
  const editedHere = texts[days] !== DRAFTS[days];
  const editedNames = edited.map(r => r.name).join(', ').replace(/, ([^,]*)$/, ' and $1');

  function reset() {
    setTexts(DRAFTS);
    setDays(START);
  }

  // Throwing away the visitor's own words, in any set of dates, takes a second click.
  function answer(discard: boolean) {
    flushSync(() => {
      setAsking(false);
      if (discard) reset();
    });
    resetButton.current?.focus();
  }

  function edit() {
    const box = draft.current!;
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  }

  return (
    <div className={`${styles.sheet} ph-no-capture ph-mask`} id="note-home">
      <span className={styles.tape} aria-hidden="true" />
      <div className={styles.noteHead}>
        <h3><svg className={styles.icon} aria-hidden="true"><use href="#mail" /></svg>Quick Note Home</h3>
        <span className={styles.today}>Friday, May 15, 2026</span>
        <button ref={resetButton} type="button" className={styles.textBtn} aria-label="Reset Quick Note Home" onClick={() => (edited.length ? setAsking(true) : reset())}>
          <svg className={styles.icon} aria-hidden="true"><use href="#reset" /></svg>Reset
        </button>
      </div>
      <div className={styles.panes}>
        <div>
          <fieldset className={styles.range}>
            <legend>Days of notes</legend>
            {RANGES.map(r => (
              <label key={r.days}>
                <input type="radio" name="days" value={r.days} autoComplete="off" checked={r.days === days} onChange={() => { setDays(r.days); setAsking(false); }} />
                <span>{r.name}</span>
              </label>
            ))}
          </fieldset>
          <p className={styles.count}>{count} in these dates</p>
          <ul className={styles.notes}>
            {NOTES.map(note => (
              <li key={note.date} className={note.age < days ? styles.in : undefined}>
                <svg aria-hidden="true"><use href={note.icon} /></svg>
                <div><b>{note.date}</b><em>{note.age < days ? 'Included' : 'Outside selected dates'}</em><p>{note.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.letter}>
          <div className={`${styles.row} ${styles.between} ${styles.from}`}>
            <label htmlFor="draft">Draft for Mira’s family</label>
            <span role="status">From {name}, {count}{editedHere && ', edited by you'}</span>
          </div>
          {/* spellCheck off: some browsers send text to an online spelling service. */}
          <textarea
            ref={draft}
            id="draft"
            rows={5}
            value={texts[days]}
            onChange={e => { setTexts({ ...texts, [days]: e.target.value }); setAsking(false); }}
            aria-describedby="say fiction"
            spellCheck={false}
            autoComplete="off"
            maxLength={2000}
          />
          <textarea ref={ruler} className={styles.ruler} aria-hidden="true" tabIndex={-1} readOnly />
          <p className={`${styles.say} ${asking ? styles.ask : ''}`} id="say" role="status">
            {asking ? `Reset will discard your edits to ${editedNames}.`
              : editedHere ? `Your edits stay with ${name} if you look at other dates.`
              : 'Make it sound like you. Change any word.'}
          </p>
          {asking ? (
            <div className={`${styles.row} ${styles.acts}`} role="group" aria-labelledby="say">
              <button ref={keepButton} type="button" className={styles.btn} onClick={() => answer(false)}>Keep my edits</button>
              <button type="button" className={`${styles.textBtn} ${styles.discard}`} onClick={() => answer(true)}>Discard and reset</button>
            </div>
          ) : (
            <div className={`${styles.row} ${styles.acts}`}>
              <button type="button" className={`${styles.textBtn} ${styles.edit}`} onClick={edit}>
                <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true"><path d="m3 21 5-1 13-13-4-4L4 16zM14 6l4 4" /></svg>Edit draft
              </button>
            </div>
          )}
          <small id="fiction">Fictional student, prewritten drafts. No AI runs here, and nothing is saved or sent.</small>
        </div>
      </div>
    </div>
  );
}
