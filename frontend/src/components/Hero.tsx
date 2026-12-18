import type { Product } from '@/lib/types';
import { formatPrice } from '@/lib/site';
import { Button } from '@/components/ui/button';
import { Picture } from './Picture';

const ROW = 'melt cookies ✦ fudge brownies ✦ cupcakes ✦ torten ✦ ';

function MarqueeRow({ reverse, outline }: { reverse?: boolean; outline?: boolean }) {
  return (
    <div
      className={`flex w-max animate-marquee whitespace-nowrap font-display text-[clamp(4rem,11vw,9rem)] leading-none ${outline ? 'text-outline' : ''}`}
      style={reverse ? { animationDirection: 'reverse' } : undefined}
    >
      <span className="pr-[.3em]">{ROW.repeat(4)}</span>
      <span className="pr-[.3em]">{ROW.repeat(4)}</span>
    </div>
  );
}

/**
 * Hero: laufende Wortmarke + Sticker-Look in den baked-club-Farben.
 * Die einzige Dauer-Animation der Seite (frontend-design: „Boldness an einer Stelle“).
 */
export function Hero({ highlights }: { highlights: Product[] }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="on-dark relative overflow-hidden bg-burgundy pt-[clamp(2.5rem,6vw,5rem)] text-cream">
      <div aria-hidden="true" className="pointer-events-none absolute -inset-x-[20%] -top-[10%] -rotate-[7deg] opacity-[.13]">
        <MarqueeRow />
        <MarqueeRow reverse outline />
        <MarqueeRow />
      </div>

      <div className="wrap relative grid items-center gap-12 pb-[4.5rem] lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <p className="mb-4 inline-block -rotate-2 rounded-full bg-pink px-4 py-2 text-sm font-bold text-burgundy">
            Ehemals Sisters &amp; Dough
          </p>
          <h1 id="hero-title" className="mb-[.35em] text-[clamp(2.8rem,6.6vw,5.6rem)]">
            Gleiche Schwestern.
            <br />
            <span className="text-pink">Gleiche Rezepte.</span>
          </h1>
          <p className="max-w-[34rem] text-[1.2rem] opacity-90">
            Melt Cookies, Fudge Brownies, Kuchen &amp; Motivtorten – auf Bestellung frisch gebacken. Sieh dir das
            Sortiment an oder schick uns deine Tortenidee.
          </p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            <Button asChild variant="cream">
              <a href="#sortiment">Zum Sortiment</a>
            </Button>
            <Button asChild variant="outline" className="text-cream">
              <a href="#anfrage">Wunschtorte anfragen</a>
            </Button>
          </div>
        </div>

        <div className="relative w-[min(340px,86%)] justify-self-center lg:w-[min(420px,100%)]">
          <Picture
            slug="cupcakes-perlen"
            alt="Vanille-Cupcake mit Buttercreme-Swirl und Zuckerperlen"
            eager
            sizes="(max-width: 1024px) 340px, 420px"
            imgClassName="aspect-[4/5] w-full rotate-3 rounded-[28px] border-[6px] border-cream object-cover shadow-[14px_14px_0_var(--pink)]"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-8 -left-3.5 grid size-[104px] -rotate-12 place-items-center rounded-full border-[3px] border-burgundy bg-pink text-center font-display text-[.85rem] leading-[1.05] text-burgundy shadow-[4px_4px_0_var(--ink)] lg:-left-10 lg:size-32 lg:text-base"
          >
            Frisch
            <br />
            auf
            <br />
            Bestellung ♥
          </div>
        </div>
      </div>

      {/* Preise auf den ersten Blick */}
      <div className="wave-top relative bg-pink pt-6 pb-5 text-burgundy">
        <ul
          aria-label="Beliebte Produkte und Preise"
          className="wrap flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4"
        >
          {highlights.map((p) => (
            <li key={p.id} className="flex-[0_0_62%] snap-start">
              <a
                href={`#p-${p.id}`}
                className="flex flex-col border-l-[3px] border-burgundy py-1 pl-3.5 no-underline transition-colors hover:bg-pink-soft/60"
              >
                <span className="font-bold">{p.name}</span>
                <span className="font-display text-[1.6rem] leading-tight">
                  {p.fromPrice && 'ab '}
                  {formatPrice(p.priceCents)}
                  <small className="font-sans text-[.8rem] font-semibold opacity-80"> / {p.unit.split(',')[0]}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
