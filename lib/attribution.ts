// Builds the query string appended to app.getshorthandapp.com links so the
// app can attach first-touch attribution at signup (see pulse 2.0
// src/lib/analytics.ts markAttribution / AuthScreen.tsx).
//   - `lp`: the pathname of the page the visitor clicks from, so organic
//     body/nav CTAs (which carry no UTM) still tell the app what page sent
//     the click.
//   - utm_source/utm_medium/utm_campaign, as one set, never mixed across
//     visits. Precedence: UTMs already on `href` win; then the first set this
//     tab arrived with (`stored`, see rememberUtm); then the current page's.
//     The stored set is what lets a social bio link (/ig, /tt, /yt, /fb, /th,
//     which land on the homepage) survive a click through to other pages
//     before the visitor opens the demo.
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;
const STORAGE_KEY = 'sh_first_touch_utm';

function utmSet(params: URLSearchParams): URLSearchParams | null {
  const set = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) set.set(key, value);
  }
  // toString, not .size: Safari before 17 has no URLSearchParams.size.
  return set.toString() ? set : null;
}

export function withAttribution(href: string, pathname: string, search: string, stored: string | null = null): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  if (url.hostname !== 'app.getshorthandapp.com') return href;

  if (!url.searchParams.has('lp')) {
    url.searchParams.set('lp', pathname);
  }

  if (!utmSet(url.searchParams)) {
    const set = utmSet(new URLSearchParams(stored ?? '')) ?? utmSet(new URLSearchParams(search));
    set?.forEach((value, key) => url.searchParams.set(key, value));
  }

  return url.toString();
}

function storedUtm(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

// Browser only, called by components/UtmMemory.tsx on every page. Saves the
// first UTM set this tab sees (sessionStorage, so it ends with the tab, like
// the app's own copy). Never overwrites. Storage blocked: nothing is saved,
// and withAttribution falls back to the current page's UTMs.
export function rememberUtm(search: string): void {
  try {
    const set = utmSet(new URLSearchParams(search));
    if (set && !sessionStorage.getItem(STORAGE_KEY)) sessionStorage.setItem(STORAGE_KEY, set.toString());
  } catch {
    // Storage unavailable: best effort only.
  }
}

// Browser only, read-only (safe during render): withAttribution for the
// current page and tab.
export function attributedHref(href: string): string {
  const { pathname, search } = window.location;
  return withAttribution(href, pathname, search, storedUtm());
}

// Ctrl/Cmd/Shift-click: the browser opens the link in a new tab or window, so
// a click handler must not cancel it and navigate this tab. (Middle clicks
// never reach onClick; Alt-click is a download in Chrome, so it is not here.)
export function opensElsewhere(e: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; button: number }): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0;
}
