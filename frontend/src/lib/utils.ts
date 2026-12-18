import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Eigene Theme-Werte bekannt machen, damit z. B. „shadow-none“ einen „shadow-sticker-pink“ überschreibt
// und „animate-pop“ als Animation erkannt wird.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      shadow: [{ shadow: ['sticker', 'sticker-sm', 'sticker-pink'] }],
      animate: [{ animate: ['marquee', 'pop'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
