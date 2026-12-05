'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CATEGORIES_BY_SECTION,
  CATEGORY_LABELS,
  GRADE_BANDS,
  GRADE_BAND_LABELS,
  SECTION_LABELS,
  TONES,
  type Comment,
  type GradeBand,
  type Section,
  type Tone,
} from '../../lib/report-card-comments';
import { SAMPLE_NAME, personalize, finalizeForCopy } from '../../lib/report-card-personalize';
import {
  fireFilterUsed,
  fireFreeCommentCopied,
  fireLibraryPageView,
  fireNameEntered,
} from '../../lib/gtag';
import TrackedLink from '../../components/TrackedLink';

// The comment data arrives as a prop from the Server Component rather than by
// importing REPORT_CARD_COMMENTS here, so the dataset ships once in this page's
// payload instead of in a shared client bundle.

const SECTIONS = Object.keys(CATEGORIES_BY_SECTION) as Section[];

function CommentCard({ comment, name, onCopied }: { comment: Comment; name: string; onCopied: () => void }) {
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  // An edit is stored WITH the name it was written against, so a render for a
  // different name simply does not see it. That is what makes the previous
  // student's name impossible to display: there is no window between the name
  // changing and the edit being discarded, not even a single render, and it
  // holds while the textarea is open.
  const [edit, setEdit] = useState<{ forName: string; text: string } | null>(null);

  const editForThisName = edit && edit.forName === name ? edit.text : null;
  const displayText = editForThisName ?? personalize(comment.text, name);

  async function copy() {
    const toCopy = editForThisName ?? finalizeForCopy(comment.text, name);
    await navigator.clipboard.writeText(toCopy);
    setCopied(true);
    onCopied();
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 14,
        padding: 18,
        marginBottom: 12,
        boxShadow: '0 1px 3px rgba(23,45,41,0.12)',
        border: '1px solid #e2e8f0',
      }}
    >
      <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
        <span style={badgeStyle(comment.tone === 'positive' ? '#0f766e' : '#d97706')}>
          {comment.tone === 'positive' ? 'Positive' : 'Growth'}
        </span>
        <span style={badgeStyle('#64748b')}>{CATEGORY_LABELS[comment.category]}</span>
        <span style={badgeStyle('#64748b')}>
          {comment.gradeBands.map((b) => GRADE_BAND_LABELS[b]).join(' / ')}
        </span>
      </div>

      {editing ? (
        <textarea
          value={displayText}
          onChange={(e) => setEdit({ forName: name, text: e.target.value })}
          rows={4}
          aria-label="Edit this comment"
          style={{
            width: '100%',
            fontSize: 14,
            lineHeight: 1.6,
            color: '#1e293b',
            borderRadius: 10,
            border: '1.5px solid #0d9488',
            padding: '10px 12px',
            resize: 'vertical',
            outline: 'none',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
            marginBottom: 10,
          }}
        />
      ) : (
        <p
          onClick={() => setEditing(true)}
          style={{
            fontSize: 14,
            lineHeight: 1.6,
            color: '#1e293b',
            margin: '0 0 10px',
            cursor: 'text',
          }}
          title="Click to edit"
        >
          {displayText}
        </p>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={copy} style={primaryButtonStyle}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button onClick={() => setEditing(!editing)} style={secondaryButtonStyle}>
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>
    </div>
  );
}

function badgeStyle(color: string): React.CSSProperties {
  return {
    fontSize: 11,
    fontWeight: 600,
    color,
    background: `${color}1a`,
    borderRadius: 999,
    padding: '3px 9px',
  };
}

const primaryButtonStyle: React.CSSProperties = {
  flex: 1,
  background: 'var(--teal)',
  color: '#fff',
  fontWeight: 700,
  fontSize: 13,
  padding: '9px',
  borderRadius: 10,
  border: 'none',
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const secondaryButtonStyle: React.CSSProperties = {
  padding: '9px 16px',
  borderRadius: 10,
  border: '1.5px solid #e2e8f0',
  background: '#f8fafc',
  color: '#64748b',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
};

export default function LibraryClient({ comments }: { comments: Comment[] }) {
  const [name, setName] = useState('');

  // 'free' is the same variant the old 20-comment sample reported; the launch
  // date separates before and after in GA4.
  useEffect(() => {
    fireLibraryPageView('free');
  }, []);

  // One-shot guards: these answer "did this visitor use the library at all",
  // so they must not fire per keystroke or per click. Never sends typed text.
  const nameFired = useRef(false);
  const filtersFired = useRef<Set<string>>(new Set());

  function onNameChange(value: string) {
    setName(value);
    if (!nameFired.current && value.trim()) {
      nameFired.current = true;
      fireNameEntered();
    }
  }

  function trackFilter(which: string) {
    if (filtersFired.current.has(which)) return;
    filtersFired.current.add(which);
    fireFilterUsed(which);
  }

  const [section, setSection] = useState<Section>('behavior');
  const [category, setCategory] = useState<string>('all');
  const [tone, setTone] = useState<Tone | 'all'>('all');
  const [gradeBand, setGradeBand] = useState<GradeBand | 'all'>('all');
  const [search, setSearch] = useState('');

  const categoriesForSection = CATEGORIES_BY_SECTION[section];

  function selectSection(next: Section) {
    if (next !== section || category !== 'all') trackFilter('section');
    setSection(next);
    setCategory('all');
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return comments.filter((c) => {
      if (q) {
        const haystack = `${c.text} ${CATEGORY_LABELS[c.category]}`.toLowerCase();
        return haystack.includes(q);
      }
      if (c.section !== section) return false;
      if (category !== 'all' && c.category !== category) return false;
      if (tone !== 'all' && c.tone !== tone) return false;
      if (gradeBand !== 'all' && !c.gradeBands.includes(gradeBand)) return false;
      return true;
    });
  }, [comments, search, section, category, tone, gradeBand]);

  return (
    // ph-mask: Session Replay masks all text in here, including the typed
    // student name once it is substituted into the comments. See lib/posthog-privacy.ts.
    <div className="ph-mask" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '10px 20px' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none', color: 'var(--text-dim)', fontSize: 13, fontWeight: 500 }}>
          <span style={{ fontSize: 16 }}>&larr;</span> Back to ShortHand
        </Link>
      </div>

      <div style={{ background: 'var(--hero-bg)', padding: '40px 24px 32px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: 26, fontWeight: 600, color: 'var(--text)', margin: '0 0 8px', letterSpacing: '-0.01em' }}>
            Report Card Comment Library
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-dim)', margin: 0 }}>
            Search, browse by section, and personalize with a name.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px 48px' }}>
        <div style={{ background: '#f0f9ff', borderRadius: 16, padding: 20, marginBottom: 16, borderLeft: '4px solid #0ea5e9' }}>
          <label htmlFor="library-student-name" style={labelStyle}>
            Student name <span style={{ fontWeight: 400, textTransform: 'none', color: 'var(--text-faint)' }}>(optional, defaults to a sample name)</span>
          </label>
          <input
            id="library-student-name"
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={`e.g. Alex (previewing as "${SAMPLE_NAME}")`}
            style={inputStyle}
          />
          <p style={{ fontSize: 12, color: '#64748b', margin: '6px 0 0' }}>
            Changing the student name resets any edited comments.
          </p>
        </div>

        <div style={{ background: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, border: '1px solid #e2e8f0' }}>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value.trim()) trackFilter('search');
            }}
            placeholder="Search all comments..."
            aria-label="Search all comments"
            style={inputStyle}
          />
        </div>

        {!search.trim() && (
          <>
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
              {SECTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => selectSection(s)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: 600,
                    border: '1.5px solid',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    borderColor: section === s ? 'var(--teal)' : '#e2e8f0',
                    background: section === s ? 'var(--teal)' : '#fff',
                    color: section === s ? '#fff' : '#475569',
                  }}
                >
                  {SECTION_LABELS[s]}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              <select value={category} onChange={(e) => { setCategory(e.target.value); trackFilter('category'); }} style={selectStyle}>
                <option value="all">All categories</option>
                {categoriesForSection.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>

              <select value={tone} onChange={(e) => { setTone(e.target.value as Tone | 'all'); trackFilter('tone'); }} style={selectStyle}>
                <option value="all">All tones</option>
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t === 'positive' ? 'Positive' : 'Growth'}
                  </option>
                ))}
              </select>

              <select value={gradeBand} onChange={(e) => { setGradeBand(e.target.value as GradeBand | 'all'); trackFilter('grade'); }} style={selectStyle}>
                <option value="all">All grade bands</option>
                {GRADE_BANDS.map((b) => (
                  <option key={b} value={b}>
                    {GRADE_BAND_LABELS[b]}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <ShortHandCard />

        {filtered.length === 0 ? (
          <p style={{ color: 'var(--text-faint)', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>
            No comments match. Try a different search or filter.
          </p>
        ) : (
          filtered.map((c) => (
            <CommentCard key={c.id} comment={c} name={name} onCopied={() => fireFreeCommentCopied(c.section)} />
          ))
        )}
      </div>
    </div>
  );
}

// Above the list, not after it: the default Behavior tab shows 145 cards, so a
// card at the bottom would sit thousands of pixels down on a phone. The copy
// makes no plan, price or trial claim so it stays true through the pricing
// switch (plans/rccl-free-library-2026-11-29.md, Step 4A).
function ShortHandCard() {
  return (
    <aside
      aria-label="ShortHand"
      style={{
        background: '#f0fdfa',
        border: '1px solid #99f6e4',
        borderRadius: 16,
        padding: '16px 18px',
        marginBottom: 16,
      }}
    >
      <p style={{ fontSize: 15, fontWeight: 700, color: '#134e4a', margin: '0 0 6px' }}>
        Next term, start from what you actually saw.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: '#334155', margin: '0 0 12px' }}>
        These comments get you through tonight. ShortHand is the app I built so the next round starts from real
        notes: log a quick note when something happens, and each student&apos;s moments are in one place when
        report cards come around.
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <TrackedLink
          href="https://app.getshorthandapp.com?demo=true"
          label="library-shorthand-cta"
          ctaSource="report-card-comment-library"
          style={{
            display: 'inline-block',
            background: 'var(--teal)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 13,
            padding: '9px 16px',
            borderRadius: 10,
            textDecoration: 'none',
          }}
        >
          Try the ShortHand demo
        </TrackedLink>
        <span style={{ fontSize: 12, color: '#64748b' }}>No account needed</span>
      </div>
    </aside>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 700,
  color: '#64748b',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: 8,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  borderRadius: 10,
  border: '1.5px solid #e2e8f0',
  padding: '10px 14px',
  fontSize: 14,
  color: '#1e293b',
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const selectStyle: React.CSSProperties = {
  flex: '1 1 140px',
  borderRadius: 10,
  border: '1.5px solid #e2e8f0',
  padding: '8px 10px',
  fontSize: 13,
  color: '#1e293b',
  outline: 'none',
  fontFamily: 'inherit',
  background: '#fff',
};
