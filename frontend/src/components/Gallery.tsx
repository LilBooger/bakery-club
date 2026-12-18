import { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Picture } from './Picture';

const ITEMS = [
  { slug: 'herz-torte-leo', title: 'Vintage-Herztorte', text: 'Rüschen-Buttercreme in Schwarz, Leo-Muster, Satinschleifen.', tag: 'Geburtstag' },
  { slug: 'biker-torte', title: 'Biker-Torte', text: 'Schoko-Buttercreme, essbarer Druck und Motorrad-Topper.', tag: 'Motivtorte' },
  { slug: 'karottenkuchen', title: 'Karottenkuchen', text: 'Walnuss-Rand, Frischkäse-Frosting, Marzipan-Möhrchen.', tag: 'Klassiker' },
  { slug: 'cupcakes-perlen', title: 'Perlen-Cupcakes', text: 'Vanille-Buttercreme mit Zuckerperlen in der 6er-Box.', tag: 'Cupcakes' },
];

export function Gallery() {
  const [current, setCurrent] = useState<number | null>(null);
  const step = (d: number) => setCurrent((c) => ((c ?? 0) + d + ITEMS.length) % ITEMS.length);
  const item = ITEMS[current ?? 0];

  return (
    <section id="galerie" aria-labelledby="gal-title" className="on-dark bg-burgundy py-[clamp(4rem,8vw,6.5rem)] text-cream">
      <div className="wrap">
        <div className="mb-10 max-w-[680px]">
          <h2 id="gal-title" className="mb-3">Aus unserer Backstube</h2>
          <p>Echte Bestellungen, echte Anlässe. So sieht es aus, wenn ihr uns eure Ideen schickt.</p>
        </div>

        <ul className="grid grid-cols-2 items-start gap-4 lg:grid-cols-4 lg:gap-6">
          {ITEMS.map((it, i) => (
            <li key={it.slug} className={i % 2 === 1 ? 'mt-8 lg:mt-12' : undefined}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`${it.title} groß anzeigen`}
                className="group relative block w-full cursor-zoom-in overflow-hidden rounded-lg text-left text-cream"
              >
                <Picture
                  slug={it.slug}
                  alt={`${it.title}: ${it.text}`}
                  sizes="(max-width: 1024px) 46vw, 300px"
                  imgClassName="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 rounded-full bg-pink px-3 py-1 text-xs font-bold text-burgundy">{it.tag}</span>
                <span className="absolute inset-x-0 bottom-0 flex flex-col bg-gradient-to-b from-transparent to-ink/90 px-4 pt-10 pb-4 text-[.88rem] leading-snug">
                  <strong className="font-display text-xl font-normal">{it.title}</strong>
                  <span className="hidden sm:inline">{it.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <p className="mt-12 text-center text-lg">
          Lust auf so etwas?{' '}
          <a href="#anfrage" className="font-bold text-pink underline">
            Schick uns deine Idee
          </a>
        </p>
      </div>

      <Dialog open={current !== null} onOpenChange={(o) => !o && setCurrent(null)}>
        <DialogContent
          className="on-dark max-w-[min(640px,92vw)] border-0 bg-transparent p-0 text-cream shadow-none"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 'ArrowLeft') step(-1);
          }}
          closeLabel="Bild schließen"
        >
          <DialogTitle className="sr-only">{item.title}</DialogTitle>
          <DialogDescription className="sr-only">Mit den Pfeiltasten blätterst du durch die Galerie.</DialogDescription>
          <Picture
            key={item.slug}
            slug={item.slug}
            alt={`${item.title}: ${item.text}`}
            sizes="(max-width: 900px) 92vw, 640px"
            imgClassName="mx-auto max-h-[76vh] w-auto rounded-[18px] border-4 border-cream animate-in fade-in-0"
          />
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => step(-1)} aria-label="Vorheriges Bild" className="bg-burgundy text-cream">
              <ChevronLeftIcon aria-hidden="true" />
            </Button>
            <p className="flex-1 text-center" aria-live="polite">
              <strong>{item.title}</strong>
              <br />
              <span className="text-sm opacity-90">{item.text}</span>
            </p>
            <Button variant="outline" size="icon" onClick={() => step(1)} aria-label="Nächstes Bild" className="bg-burgundy text-cream">
              <ChevronRightIcon aria-hidden="true" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
