import { useRef, useState, type TouchEvent } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, HeartIcon, ZoomInIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { HeartDoodle } from './Doodles';

/** Originalaufnahmen echter Bestellungen (aus dem ZIP-Entwurf), mit leichtem Zuschnitt/Aufhellung per CSS. */
export const GALLERY = [
  {
    file: 'galerie-6',
    title: 'Leo Love',
    text: 'Herztorte mit Leopardenmuster, schwarzen Rüschen und Satinschleifen.',
    wish: 'Vintage-Herztorte',
    img: 'brightness-[1.23] contrast-[1.06]',
  },
  {
    file: 'galerie-3',
    title: 'Vanilla Pearls',
    text: 'Sechs Vanille-Cupcakes mit feinen Cremewirbeln und schimmernden Zuckerperlen.',
    wish: 'Cupcakes',
    img: 'object-[center_65%]',
  },
  {
    file: 'galerie-4',
    title: 'Black Rider',
    text: 'Schwarze Motivtorte mit Miniaturmotorrad und kleinen Rädern.',
    wish: 'Motivtorte',
    img: 'brightness-[1.23] contrast-[1.06]',
  },
  {
    file: 'galerie-5',
    title: 'Carrot Cake',
    text: 'Runde Karottentorte mit Nussrand und einem Kranz aus kleinen Möhren.',
    wish: 'Etwas anderes',
    img: 'object-[center_62%]',
  },
] as const;

export type GalleryItem = (typeof GALLERY)[number];
const src = (it: GalleryItem) => `./img/galerie/${it.file}.webp`;

/** Wischgeste: horizontal > 55 px und deutlich mehr als vertikal. */
function useSwipe(onSwipe: (dir: number) => void) {
  const start = useRef({ x: 0, y: 0 });
  return {
    onTouchStart: (e: TouchEvent) => {
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    onTouchEnd: (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - start.current.x;
      const dy = e.changedTouches[0].clientY - start.current.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx > 0 ? -1 : 1);
    },
  };
}

export function Gallery({ onUseAsTemplate }: { onUseAsTemplate: (item: GalleryItem) => void }) {
  const [current, setCurrent] = useState<number | null>(null);
  const step = (d: number) => setCurrent((c) => ((c ?? 0) + d + GALLERY.length) % GALLERY.length);
  const swipe = useSwipe(step);
  const item = GALLERY[current ?? 0];

  return (
    <section id="galerie" aria-labelledby="gal-title" className="py-[clamp(4rem,8vw,6.5rem)]">
      <div className="wrap">
        <div className="mb-8 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="gal-title" className="relative w-fit pr-14 text-burgundy">
            Unsere Galerie
            <HeartDoodle className="absolute -top-4 right-0 w-10 rotate-12 text-[#e0607e]" />
          </h2>
          <p className="text-muted-foreground">Echte Bestellungen – ein Blick in die Schachtel, kurz bevor der Deckel zugeht.</p>
        </div>

        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {GALLERY.map((it, i) => (
            <li key={it.file}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`${it.title} vergrößern`}
                className="group block w-full text-left"
              >
                <span className="relative block aspect-[5/6] overflow-hidden rounded-[21px] bg-[#f5e1d3]">
                  <img
                    src={src(it)}
                    alt={it.text}
                    width={936}
                    height={1231}
                    loading="lazy"
                    decoding="async"
                    className={cn('absolute inset-0 size-full scale-[1.11] object-cover transition-transform duration-500 group-hover:scale-[1.17]', it.img)}
                  />
                  <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-cream text-burgundy shadow-sm">
                    <ZoomInIcon className="size-5" aria-hidden="true" />
                  </span>
                </span>
                <span className="mt-3 block font-display text-xl text-burgundy">{it.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Dialog open={current !== null} onOpenChange={(o) => !o && setCurrent(null)}>
        <DialogContent
          className="max-w-xl gap-0 overflow-hidden p-0"
          closeLabel="Foto schließen"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 'ArrowLeft') step(-1);
          }}
        >
          <div {...swipe} className="relative h-[min(54dvh,520px)] overflow-hidden bg-[#f5e1d3]">
            <img
              key={item.file}
              src={src(item)}
              alt={item.text}
              className={cn('absolute inset-0 size-full object-cover animate-in fade-in-0', item.img)}
            />
            <Button variant="cream" size="icon" onClick={() => step(-1)} aria-label="Vorheriges Foto" className="absolute top-1/2 left-3 -translate-y-1/2 shadow-none hover:-translate-y-1/2">
              <ChevronLeftIcon aria-hidden="true" />
            </Button>
            <Button variant="cream" size="icon" onClick={() => step(1)} aria-label="Nächstes Foto" className="absolute top-1/2 right-3 -translate-y-1/2 shadow-none hover:-translate-y-1/2">
              <ChevronRightIcon aria-hidden="true" />
            </Button>
          </div>
          <div className="grid gap-3 p-6">
            <div aria-live="polite">
              <DialogTitle>{item.title}</DialogTitle>
              <DialogDescription className="mt-1 text-ink">{item.text}</DialogDescription>
            </div>
            <p className="text-sm text-muted-foreground">
              Foto {(current ?? 0) + 1} von {GALLERY.length}. Wischen oder Pfeiltasten zum Blättern.
            </p>
            <Button
              className="justify-self-start"
              onClick={() => {
                onUseAsTemplate(item);
                setCurrent(null);
              }}
            >
              <HeartIcon aria-hidden="true" />
              Als Vorlage anfragen
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
