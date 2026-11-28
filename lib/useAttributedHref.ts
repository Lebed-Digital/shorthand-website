import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { attributedHref } from './attribution';

const noSubscribe = () => () => {};

// The href to render on an app link: the plain href on the server and during
// hydration, the attributed one after. Rendering it on the link itself (not
// only in a click handler) means long-press, "Copy link" and new-tab opens
// carry the attribution too. usePathname re-renders it after client-side
// navigation, so `lp` follows the page.
export function useAttributedHref(href: string): string {
  usePathname();
  return useSyncExternalStore(noSubscribe, () => attributedHref(href), () => href);
}
