import { useState } from 'react';
import { CheckIcon, InfoIcon, MessageCircleHeartIcon, PlusIcon } from 'lucide-react';
import type { Catalog, Product } from '@/lib/types';
import { formatPrice, priceNote } from '@/lib/site';
import { ALLERGENS, splitHighlights } from '@/lib/allergens';
import { useCart } from '@/lib/cart';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Illustration } from './Illustration';
import { Picture } from './Picture';

const MEDIA_BG: Record<string, string> = {
  cookies: 'bg-pink',
  brownies: 'bg-brownie',
  cupcakes: 'bg-pink-soft',
  kuchen: 'bg-pink-soft',
};

function ProductInfo({ product }: { product: Product }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" size="inline" className="-my-2.5 self-start py-3.5">
          <InfoIcon aria-hidden="true" />
          Zutaten &amp; Allergene
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{product.name}</DialogTitle>
        <DialogDescription className="sr-only">Zutatenverzeichnis und Allergene</DialogDescription>
        <div>
          <h3 className="mb-1 font-sans text-sm font-bold">Zutaten</h3>
          <p>
            {splitHighlights(product.ingredients).map((s, i) =>
              s.strong ? <strong key={i}>{s.text}</strong> : <span key={i}>{s.text}</span>,
            )}
          </p>
        </div>
        <div>
          <h3 className="mb-2 font-sans text-sm font-bold">Enthält folgende Allergene</h3>
          <ul className="flex flex-wrap gap-1.5">
            {product.allergens.map((a) => (
              <li key={a}>
                <Badge variant="secondary">{ALLERGENS[a]}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-muted-foreground">
          Wir backen in einer Küche, in der alle Zutaten unseres Sortiments verarbeitet werden. Spuren anderer Allergene
          können wir nicht ausschließen.
        </p>
        <DialogClose asChild>
          <Button className="justify-self-start">Schließen</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

function ProductCard({ product, onInquire }: { product: Product; onInquire: (p: Product) => void }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <article
      id={`p-${product.id}`}
      aria-labelledby={`n-${product.id}`}
      className="relative flex overflow-hidden rounded-lg border-2 border-burgundy bg-card shadow-sticker-sm sm:flex-col sm:shadow-sticker"
    >
      {product.badge && <Badge className="absolute top-2 left-2 z-10 text-[.7rem] sm:top-3.5 sm:left-3.5">{product.badge}</Badge>}

      <div
        className={cn(
          'grid w-[36%] flex-none place-items-center overflow-hidden border-r-2 border-burgundy text-burgundy sm:aspect-[1/.85] sm:w-auto sm:border-r-0 sm:border-b-2 [&_.illu]:h-auto [&_.illu]:w-[90%] sm:[&_.illu]:w-[72%]',
          MEDIA_BG[product.category] ?? 'bg-pink-soft',
        )}
      >
        {product.image ? (
          <Picture
            slug={product.image}
            alt={`${product.name} – Beispiel aus unserer Backstube`}
            sizes="(max-width: 640px) 36vw, 300px"
            className="size-full"
            imgClassName="size-full object-cover"
          />
        ) : (
          <Illustration kind={product.illustration} title={product.name} />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5 sm:gap-2 sm:p-5">
        <h3 id={`n-${product.id}`} className="text-[1.1rem] sm:text-[1.35rem]">
          {product.name}
        </h3>
        <p className="text-[.88rem] leading-snug text-muted-foreground sm:text-[.95rem]">{product.description}</p>
        <ProductInfo product={product} />

        <div className="mt-auto flex flex-col items-start gap-2 pt-2 sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:pt-3">
          <p className="font-display text-[1.35rem] leading-none text-burgundy sm:text-[1.7rem]">
            {product.fromPrice && <span className="font-sans text-[.9rem] font-bold">ab </span>}
            {formatPrice(product.priceCents)}
            <span className="mt-1 block max-w-48 font-sans text-[.78rem] font-semibold leading-tight text-muted-foreground">
              {product.unit}
            </span>
          </p>

          {product.orderable ? (
            <Button
              size="sm"
              onClick={() => {
                add(product);
                setAdded(true);
                window.setTimeout(() => setAdded(false), 1400);
              }}
              aria-label={`${product.name} in die Box legen`}
              className={cn(added && 'bg-burgundy-2')}
            >
              {added ? <CheckIcon aria-hidden="true" /> : <PlusIcon aria-hidden="true" />}
              {added ? 'In der Box' : 'In die Box'}
            </Button>
          ) : (
            <Button variant="pink" size="sm" onClick={() => onInquire(product)}>
              <MessageCircleHeartIcon aria-hidden="true" />
              Anfragen
            </Button>
          )}
        </div>
      </div>
      {/* Für Screenreader: Bestätigung nach dem Hinzufügen */}
      <span className="sr-only" aria-live="polite">
        {added ? `${product.name} liegt in deiner Box.` : ''}
      </span>
    </article>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-7" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-40 animate-pulse rounded-lg border-2 border-burgundy/20 bg-pink-soft sm:h-[26rem]" />
      ))}
    </div>
  );
}

export function Shop({
  catalog,
  error,
  onInquire,
}: {
  catalog: Catalog | null;
  error: string | null;
  onInquire: (p: Product) => void;
}) {
  const [active, setActive] = useState<string>('alle');
  const products = catalog?.products.filter((p) => active === 'alle' || p.category === active) ?? [];

  return (
    <section id="sortiment" aria-labelledby="shop-title" className="pt-[clamp(2.5rem,5vw,4rem)] pb-[clamp(4rem,8vw,6.5rem)]">
      <div className="wrap">
        <div className="mb-10 max-w-[680px]">
          <h2 id="shop-title" className="mb-3">Was heute aus dem Ofen kommt</h2>
          <p className="text-muted-foreground">
            {priceNote} Abholung oder Lieferung nach Absprache. Bestellungen bitte mindestens 3 Tage vorher.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-md border-2 border-destructive bg-[#fde2e2] px-4 py-3.5 text-[#7a1212]">
            {error}
          </p>
        )}
        {!catalog && !error && (
          <div aria-busy="true">
            <p className="sr-only" aria-live="polite">Sortiment wird geladen …</p>
            <SkeletonGrid />
          </div>
        )}

        {catalog && (
          <>
            <div role="group" aria-label="Kategorie filtern" className="-mx-5 mb-8 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {[{ id: 'alle', label: 'Alles' }, ...catalog.categories].map((c) => (
                <Button
                  key={c.id}
                  size="sm"
                  variant={active === c.id ? 'default' : 'outline'}
                  aria-pressed={active === c.id}
                  onClick={() => setActive(c.id)}
                  className={cn('text-burgundy hover:translate-y-0', active === c.id && 'text-cream')}
                >
                  {c.label}
                </Button>
              ))}
            </div>
            <p className="sr-only" aria-live="polite">{products.length} Produkte</p>
            <div className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-7">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onInquire={onInquire} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
