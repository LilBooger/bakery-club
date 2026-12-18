import type { AllergenCode } from './types';

/** Die 14 Hauptallergene nach Anhang II LMIV (VO (EU) 1169/2011) */
export const ALLERGENS: Record<AllergenCode, string> = {
  gluten: 'Glutenhaltiges Getreide',
  crustaceans: 'Krebstiere',
  eggs: 'Eier',
  fish: 'Fisch',
  peanuts: 'Erdnüsse',
  soy: 'Soja',
  milk: 'Milch (inkl. Laktose)',
  nuts: 'Schalenfrüchte (Nüsse)',
  celery: 'Sellerie',
  mustard: 'Senf',
  sesame: 'Sesam',
  sulphites: 'Schwefeldioxid und Sulfite',
  lupin: 'Lupinen',
  molluscs: 'Weichtiere',
};

/** Zerlegt "**Weizenmehl**, Zucker" in Text- und Hervorhebungs-Segmente. */
export function splitHighlights(text: string): { text: string; strong: boolean }[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('**') ? { text: part.slice(2, -2), strong: true } : { text: part, strong: false },
    );
}
