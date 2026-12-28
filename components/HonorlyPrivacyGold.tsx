// The one place for the Honorly Privacy Gold mark and its link, used on
// /for-schools and /press. The homepage uses the link only. Plain text until Honorly gives permission
// to host the badge artwork here. To swap it in, replace the span below with a
// next/image of a file in /public (alt "Honorly Privacy Gold"). Never load the
// badge from honorlyai.com: that would send every visitor's request to them.

export const honorlyLink = {
  href: 'https://honorlyai.com/ai-index/family-communication/shorthand',
  target: '_blank',
  rel: 'noopener noreferrer',
  referrerPolicy: 'no-referrer',
} as const;

export default function HonorlyPrivacyGold() {
  return (
    <span style={{ display: 'block', width: 'fit-content', borderLeft: '3px solid #b8892b', paddingLeft: '0.6rem', marginBottom: '0.35rem', fontSize: '0.95rem', lineHeight: 1.4, fontWeight: 700, color: 'var(--text)' }}>
      Honorly Privacy Gold
    </span>
  );
}
