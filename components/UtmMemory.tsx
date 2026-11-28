'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { rememberUtm } from '../lib/attribution';

// Saves the first UTM set this tab arrives with, on every page, including
// pages with no app link and tagged pages reached by client-side navigation.
export default function UtmMemory() {
  const pathname = usePathname();
  useEffect(() => { rememberUtm(window.location.search); }, [pathname]);
  return null;
}
