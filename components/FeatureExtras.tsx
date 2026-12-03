import type { ReactNode } from 'react';
import TrackedLink from './TrackedLink';

// Small blocks for feature pages (website audit 2026-11-15, B5).
// Examples use made-up first names (never real students) and must stay labeled "Example".
// FAQs are visible text only: do not add FAQPage JSON-LD to non-blog pages (AGENTS.md).
// Every claim in an example or FAQ traces to the app code or docs/product-facts.md.

// The "Try the demo" button under a feature page's H1. The label `demo_top_<slug>` has been
// in use since PR #191; keep it so GA4 click data stays comparable.
export function FeatureDemoCta({ slug }: { slug: string }) {
  return (
    <div style={{ margin: '0 0 48px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <TrackedLink
        href="https://app.getshorthandapp.com/?demo=true"
        className="btn-primary"
        label={`demo_top_${slug}`}
        ctaSource={`features_${slug}`}
      >
        Try the demo →
      </TrackedLink>
      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-dim)' }}>
        No account needed. Sample students are already loaded.
      </p>
    </div>
  );
}

// A monospace block for example text inside a FeatureExample: made-up notes, a draft, or app output
// such as Copy Full Log. Say in the surrounding text which one it is; do not present invented layout as app output.
export function ExampleText({ children }: { children: ReactNode }) {
  return (
    <pre
      style={{
        margin: '12px 0',
        padding: '14px 16px',
        borderRadius: 12,
        background: 'var(--bg)',
        border: '1px solid var(--border)',
        color: 'var(--text)',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        fontSize: '0.8rem',
        lineHeight: 1.6,
        whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere',
      }}
    >
      {children}
    </pre>
  );
}

export function FeatureExample({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure
      style={{
        width: '100%',
        maxWidth: 600,
        margin: '0 0 48px',
        padding: '20px 22px',
        borderRadius: 16,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        textAlign: 'left',
      }}
    >
      <figcaption
        style={{
          fontSize: '0.72rem',
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'var(--accent, #a78bfa)',
          marginBottom: 12,
        }}
      >
        Example: {title}
      </figcaption>
      <div style={{ color: 'var(--text-dim)', fontSize: '0.95rem', lineHeight: 1.7 }}>{children}</div>
    </figure>
  );
}

export function FeatureFaq({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <section aria-labelledby="feature-faq-heading" style={{ width: '100%', maxWidth: 600, margin: '0 0 48px', textAlign: 'left' }}>
      <h2 id="feature-faq-heading" style={{ fontSize: '1.3rem', fontWeight: 600, marginBottom: 8 }}>
        Questions
      </h2>
      {items.map(({ q, a }) => (
        <div key={q} style={{ borderBottom: '1px solid var(--border)', padding: '1rem 0' }}>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text)', margin: '0 0 0.4rem' }}>{q}</h3>
          <p style={{ color: 'var(--text-dim)', lineHeight: 1.7, fontSize: '0.95rem', margin: 0 }}>{a}</p>
        </div>
      ))}
    </section>
  );
}
