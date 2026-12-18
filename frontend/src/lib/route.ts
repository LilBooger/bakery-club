import { useEffect, useState } from 'react';

/**
 * Minimaler Hash-Router: "#/impressum" = eigene Seite,
 * "#sortiment" = Sprungmarke auf der Startseite.
 * Funktioniert auf jedem statischen Hosting ohne Server-Rewrites.
 */
export type Page = 'home' | 'impressum' | 'datenschutz' | 'agb' | 'allergene' | 'kasse' | 'danke';
const PATHS: Record<string, Page> = {
  impressum: 'impressum',
  datenschutz: 'datenschutz',
  agb: 'agb',
  allergene: 'allergene',
  kasse: 'kasse',
  'bestellung/danke': 'danke',
};

export interface Route {
  page: Page;
  anchor: string | null;
  params: URLSearchParams;
}

function parse(): Route {
  const h = window.location.hash;
  if (h.startsWith('#/')) {
    const [path, query = ''] = h.slice(2).split('?');
    return { page: PATHS[path] ?? 'home', anchor: null, params: new URLSearchParams(query) };
  }
  return { page: 'home', anchor: h.length > 1 ? h.slice(1) : null, params: new URLSearchParams() };
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
