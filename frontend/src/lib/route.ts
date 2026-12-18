import { useEffect, useState } from 'react';

/**
 * Minimaler Hash-Router: "#/impressum" = eigene Seite,
 * "#sortiment" = Sprungmarke auf der Startseite.
 * Funktioniert auf jedem statischen Hosting ohne Server-Rewrites.
 */
export type Page = 'home' | 'impressum' | 'datenschutz' | 'agb' | 'allergene';
const PAGES: Page[] = ['impressum', 'datenschutz', 'agb', 'allergene'];

function parse(): { page: Page; anchor: string | null } {
  const h = window.location.hash;
  if (h.startsWith('#/')) {
    const p = h.slice(2) as Page;
    return { page: PAGES.includes(p) ? p : 'home', anchor: null };
  }
  return { page: 'home', anchor: h.length > 1 ? h.slice(1) : null };
}

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
