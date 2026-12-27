'use client';

/**
 * "Try drafting a family note" on the homepage's second feature card: a button
 * that opens a short practice story in a modal dialog. One fictional student,
 * four notes, and a prewritten family note the visitor can edit.
 *
 * Nothing here is saved or sent, and no AI runs. The draft lives in React state
 * only, so closing the dialog keeps it and a reload clears it.
 *
 * The draft is a text field on a page that is not in SENSITIVE_PATH_PREFIXES
 * (lib/posthog-privacy.ts), so the dialog carries both `ph-no-capture` (Session
 * Replay skips the whole element) and `ph-mask` (its text is masked). Keep both:
 * the finished step shows the visitor's own words as ordinary text. No analytics
 * event is sent from here.
 *
 * The dialog is portaled to <body> so the homepage's `.page` and `.cards`
 * element styles do not reach it.
 */

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ArrowLeft, Check, Pencil, RotateCcw, X } from 'lucide-react';
import styles from './FamilyNoteDemo.module.css';

type Note = { date: string; tags: string[]; text: string };

const TODAY = 'Handed the plane to a partner who hadn’t had a turn and said, “You launch this one.”';
const EARLIER: Note[] = [
  { date: 'May 14', tags: ['Persistence'], text: 'Tried three wing shapes until the plane flew straight.' },
  { date: 'May 13', tags: ['Teamwork'], text: 'Passed the stopwatch around so everyone could time a flight.' },
  { date: 'May 11', tags: ['Teamwork'], text: 'Asked a quiet partner to choose the first design.' },
];
const SAMPLE_DRAFT = `Dear Family,

This week, Mira kept finding ways to give other people a turn. She asked a partner to choose the first design, passed the stopwatch around so everyone could time a flight, and handed over the plane with the words, “You launch this one.”

I am very proud and thought you would be too!`;

const BEHAVIORS = ['Teamwork', 'Kindness', 'Leadership'];
const TRACK = ['Log a note', 'Spot a pattern', 'Share it'];

const LOG = 0, NOTES = 1, COMPOSE = 2, EDIT = 3, DONE = 4;
const STEP_LABELS = ['01 / IN CLASS', '02 / AFTER CLASS', '03 / BEFORE DISMISSAL', '03 / YOUR TURN', 'READY TO SHARE'];

// Stops the page scrolling behind the dialog, and returns the undo. The padding
// stands in for the scrollbar, so nothing shifts sideways.
function lockPage() {
  const root = document.documentElement;
  const nav = document.querySelector<HTMLElement>('nav');
  const gap = `${window.innerWidth - root.clientWidth}px`;
  root.style.overflow = 'hidden';
  document.body.style.paddingRight = gap;
  if (nav) nav.style.right = gap;
  return () => {
    root.style.overflow = '';
    document.body.style.paddingRight = '';
    if (nav) nav.style.right = '';
  };
}

function Entry({ note }: { note: Note }) {
  return (
    <li>
      <div className={styles.meta}>
        <span className={styles.date}>{note.date}</span>
        {note.tags.map(tag => (
          <span key={tag} className={`${styles.tag} ${tag === 'Teamwork' ? styles.team : ''}`}>{tag}</span>
        ))}
      </div>
      <p>{note.text}</p>
    </li>
  );
}

function AppCard({ heading, date, badge, children }: { heading: string; date: string; badge?: string; children: React.ReactNode }) {
  return (
    <>
      {badge && <span className={styles.float} aria-hidden="true"><i><Check size={14} strokeWidth={3} /></i>{badge}</span>}
      <section className={styles.app} aria-label={heading}>
        <div className={styles.appTop}><h3>{heading}</h3><span className={styles.date}>{date}</span></div>
        {children}
      </section>
    </>
  );
}

function NextButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className={styles.button} onClick={onClick}>{label} <span aria-hidden="true">→</span></button>;
}

export default function FamilyNoteDemo({ className }: { className?: string }) {
  // Mounted on the first open and kept, so closing never loses an edit.
  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState(LOG);
  const [behaviors, setBehaviors] = useState(['Teamwork']);
  const [filtered, setFiltered] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const draftBox = useRef<HTMLTextAreaElement>(null);
  const unlockPage = useRef<(() => void) | null>(null);

  // Grows the draft box to fit its text, so there is no scroll area inside the
  // dialog's own.
  function fitDraft() {
    const box = draftBox.current;
    if (!box || !scroller.current || !box.scrollHeight) return;
    const top = scroller.current.scrollTop;
    box.style.height = 'auto';
    box.style.height = `${box.scrollHeight + 4}px`;
    scroller.current.scrollTop = top;
  }

  useEffect(() => {
    window.addEventListener('resize', fitDraft);
    return () => {
      window.removeEventListener('resize', fitDraft);
      // Leaving the page with the dialog open (browser Back) skips onClose.
      unlockPage.current?.();
    };
  }, []);

  function showStep() {
    fitDraft();
    if (scroller.current) scroller.current.scrollTop = 0;
    title.current?.focus({ preventScroll: true });
  }

  function go(next: number) {
    flushSync(() => setStage(next));
    showStep();
  }

  function open() {
    flushSync(() => setMounted(true));
    unlockPage.current = lockPage();
    dialog.current?.showModal();
    showStep();
  }

  function handleClose() {
    unlockPage.current?.();
    unlockPage.current = null;
    opener.current?.focus({ preventScroll: true });
  }

  function restart() {
    setBehaviors(['Teamwork']);
    setFiltered(false);
    setDraft(null);
    go(LOG);
  }

  function saveNote() {
    setFiltered(false);
    go(NOTES);
  }

  function generate() {
    setDraft(current => current ?? SAMPLE_DRAFT);
    go(EDIT);
  }

  // In the app's own order, whatever order they were tapped in.
  const today: Note = { date: 'May 15', tags: BEHAVIORS.filter(b => behaviors.includes(b)), text: TODAY };
  const notes = [today, ...EARLIER];
  const teamwork = notes.filter(note => note.tags.includes('Teamwork'));
  const count = filtered
    ? `${teamwork.length} of ${notes.length} notes show Teamwork`
    : `${notes.length} notes this week, ${teamwork.length} tagged Teamwork`;

  const story = {
    [LOG]: {
      lead: 'It starts with', accent: 'a paper plane.',
      copy: <>It’s flight day in science. Mira gives up her turn so a classmate can try. <b>Save a quick note</b>{' '}while the class resets.</>,
    },
    [NOTES]: filtered
      ? {
          lead: 'A turn for', accent: 'everyone.',
          copy: <>{teamwork.length === 3 ? 'Three times this week, Mira made sure someone else got a turn.' : 'Two earlier Teamwork notes tell the same story as today’s flight.'} <b>Write a Quick Note Home</b>{' '}so her family hears about it.</>,
        }
      : {
          lead: 'What keeps', accent: 'showing up?',
          copy: <>Here’s Mira’s week. <b>Filter by Teamwork</b>{' '}and look for what she does, even when the job changes.</>,
        },
    [COMPOSE]: {
      lead: 'Share it with', accent: 'her family.',
      copy: <>Quick Note Home turns your notes into a short, friendly update. <b>Generate the sample</b>{' '}and see how it reads.</>,
    },
    [EDIT]: {
      lead: 'Make it', accent: 'sound like you.',
      copy: <>The draft is only a starting point. <b>Tap the note and edit it</b>, or keep it as it is.</>,
    },
    [DONE]: {
      lead: 'Good news,', accent: 'ready to go.',
      copy: <>A few quick notes became something Mira’s family can picture. <b>You have the final say</b>{' '}on every word.</>,
    },
  }[stage]!;

  return (
    <>
      <button ref={opener} type="button" className={className} aria-haspopup="dialog" onClick={open}>
        Try drafting a family note <span aria-hidden="true">→</span>
      </button>

      {mounted && createPortal(
        <dialog ref={dialog} className={`${styles.demo} ph-no-capture ph-mask`} aria-labelledby="family-note-title" onClose={handleClose}>
          <div className={styles.bar}>
            <span className={styles.logo}>
              {/* 40 matches the nav logo, so the file already on the page is reused and opening requests nothing. */}
              <Image src="/branding/shorthand/sh-teachers-icon.png" alt="" width={40} height={40} /> ShortHand <small>Interactive demo</small>
            </span>
            <ol className={styles.track} aria-label="Demo progress">
              {TRACK.map((label, i) => {
                const current = Math.min(stage, COMPOSE);
                const past = i < current || stage === DONE;
                return (
                  <li key={label} className={past ? styles.past : undefined} aria-current={!past && i === current ? 'step' : undefined}>
                    <i>{past ? '✓' : i + 1}</i>{label}{past && <span className={styles.srOnly}> (done)</span>}
                  </li>
                );
              })}
            </ol>
            <div className={styles.tools}>
              <button type="button" className={styles.tool} onClick={restart}><RotateCcw size={18} aria-hidden="true" /><span>Restart</span></button>
              <button type="button" className={`${styles.tool} ${styles.close}`} onClick={() => dialog.current?.close()} aria-label="Close demo"><X size={20} aria-hidden="true" /></button>
            </div>
          </div>

          <div ref={scroller} className={styles.scroller}>
            <div className={styles.stage}>
              <div className={styles.story}>
                <span className={styles.eyebrow}><span />{STEP_LABELS[stage]}</span>
                <h2 ref={title} id="family-note-title" tabIndex={-1}>{story.lead}<br /><em>{story.accent}</em></h2>
                <p>{story.copy}</p>
                <svg className={styles.plane} viewBox="0 0 460 210" aria-hidden="true">
                  <path d="M7 152C85 211 212 123 148 93 93 66 73 220 229 150L281 118" stroke="#2f8f7a" strokeLinecap="round" strokeDasharray="6 10" strokeWidth="3.5" fill="none" />
                  <g key={stage} strokeLinejoin="round">
                    <path fill="#a74415" d="M282 106 303 159 439 22Z" />
                    <path fill="#c95f28" d="M303 159 318 116 439 22Z" />
                    <path fill="#f8a874" d="M200 70 440 21 283 108Z" />
                    <path fill="#fde3d0" d="M200 70 440 21 216 77Z" />
                    <path fill="#fff3ea" d="M283 108 440 21 288 119 303 159Z" />
                    <path fill="#ee7a3c" d="M288 119 440 21 380 166Z" />
                  </g>
                </svg>
              </div>

              <div className={styles.panel}>
                {stage === LOG && <AppCard heading="Log Notes" date="Fri, May 15">
                  <div className={styles.student}>
                    <span className={styles.avatar} aria-hidden="true">MC</span>
                    <span><b>Mira Chen</b><span>Period 2, Science</span></span>
                  </div>
                  <span className={styles.label} id="family-note-behaviors">Behaviors (optional)</span>
                  <div className={styles.chips} role="group" aria-labelledby="family-note-behaviors">
                    {BEHAVIORS.map(label => {
                      const on = behaviors.includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          className={styles.chip}
                          aria-pressed={on}
                          onClick={() => setBehaviors(on ? behaviors.filter(b => b !== label) : [...behaviors, label])}
                        >
                          {label}{on && <Check size={13} strokeWidth={3.4} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                  <span className={styles.label}>Your note</span>
                  <p className={styles.note}>{TODAY}</p>
                  <button type="button" className={styles.save} onClick={saveNote}>Save</button>
                </AppCard>}

                {stage === NOTES && <AppCard heading="Mira’s notes" date="May 11 to 15" badge="Note logged">
                  <div className={styles.filters} role="group" aria-label="Filter notes by behavior">
                    <button type="button" aria-pressed={!filtered} onClick={() => setFiltered(false)}>All notes ({notes.length})</button>
                    <button type="button" aria-pressed={filtered} onClick={() => setFiltered(true)}>Teamwork ({teamwork.length})</button>
                  </div>
                  <p className={styles.count}>{count}</p>
                  <ul className={styles.entries}>{(filtered ? teamwork : notes).map(note => <Entry key={note.date} note={note} />)}</ul>
                  {filtered && <NextButton label="Write a Quick Note Home" onClick={() => go(COMPOSE)} />}
                </AppCard>}

                {stage === COMPOSE && <AppCard heading="Quick Note Home" date="Fri, May 15">
                  <div className={styles.range}>Days of notes <b>5 Days</b></div>
                  <p className={styles.count}>4 notes in range. The draft uses these 3:</p>
                  <ul className={styles.entries}>{[EARLIER[2], EARLIER[1], today].map(note => <Entry key={note.date} note={note} />)}</ul>
                  <p className={styles.also}>Also in range: May 14, Persistence.</p>
                  <NextButton label="Generate Quick Note" onClick={generate} />
                </AppCard>}

                {stage === EDIT && <AppCard heading="Quick Note Home" date="Last 5 Days">
                  <label className={styles.editLabel} htmlFor="family-note-draft"><Pencil size={18} aria-hidden="true" />Try changing a word or a sentence.</label>
                  {/* spellCheck off: some browsers send text to an online spelling service. */}
                  <textarea
                    ref={draftBox}
                    id="family-note-draft"
                    value={draft ?? ''}
                    onChange={e => {
                      const text = e.target.value;
                      flushSync(() => setDraft(text));
                      fitDraft();
                    }}
                    spellCheck={false}
                    autoComplete="off"
                    aria-describedby="family-note-aside"
                  />
                  <p className={styles.aside} id="family-note-aside">Prewritten sample, no AI runs here. In the app, AI writes the draft and you check it for accuracy and student privacy.</p>
                  <NextButton label="See the finished note" onClick={() => go(DONE)} />
                </AppCard>}

                {stage === DONE && <AppCard heading="Quick Note Home" date="Fri, May 15" badge="Family note ready">
                  <div className={styles.letter}>
                    <div className={styles.meta}><h4>For Mira’s family</h4>{draft !== SAMPLE_DRAFT && <span className={styles.tag}>With your edits</span>}</div>
                    <p>{draft?.trim() || '(This note is blank. Go back to add a few words.)'}</p>
                  </div>
                  <p className={styles.aside}>In the app, you could copy, email, or save it here.</p>
                  <button type="button" className={styles.button} onClick={restart}>Play again <RotateCcw size={18} aria-hidden="true" /></button>
                </AppCard>}

                <div className={styles.under}>
                  {stage > LOG && <button type="button" className={styles.back} onClick={() => go(stage - 1)}><ArrowLeft size={15} aria-hidden="true" />Back</button>}
                  <span>Fictional class. Nothing is saved or sent.</span>
                </div>
              </div>
            </div>
          </div>
          <p role="status" className={styles.srOnly}>{stage === NOTES ? `${count}. ` : ''}{story.copy}</p>
        </dialog>,
        document.body,
      )}
    </>
  );
}
