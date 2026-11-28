'use client';

import { useAttributedHref } from '../lib/useAttributedHref';

// A plain link to the app that carries first-touch attribution (see
// lib/attribution.ts). No click tracking: use TrackedLink for that.
export default function AppLink({ href, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...rest} href={useAttributedHref(href)} />;
}
