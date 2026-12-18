import { useId, useState } from 'react';
import { ChevronDownIcon, MessageCircleHeartIcon, MinusIcon, PlusIcon, ShoppingBagIcon } from 'lucide-react';
import type { Catalog, Product } from '@/lib/types';
import { formatPrice, priceNote } from '@/lib/site';
import { ALLERGENS, splitHighlights } from '@/lib/allergens';
import { MAX_QTY, useCart } from '@/lib/cart';
import { useToast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Rays } from './Doodles';
import { Illustration } from './Illustration';
import { Picture } from './Picture';

/** Kartenfarben je Kategorie – Töne aus dem ZIP-Entwurf, passend zu den freigestellten Fotos. */
export const TINT: Record<string, string> = {
  cookies: 'bg-[#f9d5dc]',
  brownies: 'bg-[#f2dec7]',
  cupcakes: 'bg-[#f7d8c6]',
  kuchen: 'bg-[#e5e7cc]',
};

/** Bildbereich einer Karte: freigestelltes Foto > Backstuben-Foto > Illustration. */
export function ProductVisual({ product, large = false }: { product: Product; large?: boolean }) {
  if (product.photo) {
    return (
      <img
        src={`./img/${product.photo}`}
        alt=""
        width={627}
        height={627}
        loading={large ? 'eager' : 'lazy'}
        decoding="async"
        className="size-full object-contain transition-transform duration-300 group-hover:scale-105"
      />
    );
  }
  if (product.image) {
    return (
      <Picture
        slug={product.image}
        alt=""
        sizes={large ? '520px' : '(max-width: 640px) 46vw, 280px'}
        className="size-full"
        imgClassName="size-full rounded-[14px] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    );
  }
  return (
    <div className="grid size-full place-items-center text-burgundy transition-transform duration-300 group-hover:scale-105 [&_.illu]:h-auto [&_.illu]:w-[82%]">
      <Illustration kind={product.illustration} title={product.name} />
    </div>
  );
}

function QuantityStepper({ value, onChange, max, label }: { value: number; onChange: (n: number) => void; max: number; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border-2 border-burgundy text-burgundy">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Eins weniger"
        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-pink-soft disabled:opacity-40"
      >
        <MinusIcon className="size-4" aria-hidden="true" />
      </button>
      <span aria-live="polite" className="min-w-7 text-center font-bold tabular-nums">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Eins mehr"
        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-pink-soft disabled:opacity-40"
      >
        <PlusIcon className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Aufklappbarer Bereich „Zutaten & Allergene“.
 * Statt <details> (springt ohne Übergang auf) wird die Höhe per Grid-Trick animiert:
 * grid-template-rows 0fr → 1fr lässt sich weich überblenden, ohne die Inhaltshöhe zu kennen.
 */
function Ingredients({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="rounded-md bg-pink-soft text-sm">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 w-full items-center justify-between gap-2 px-4 font-bold text-burgundy"
      >
        Zutaten &amp; Allergene
        <ChevronDownIcon
          aria-hidden="true"
          className={cn('size-4 transition-transform duration-300 ease-out', open && 'rotate-180')}
        />
      </button>
      <div
        id={id}
        role="region"
        aria-label={`Zutaten und Allergene ${product.name}`}
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="px-4 pb-4">
            <p>
              {splitHighlights(product.ingredients).map((s, i) =>
                s.strong ? <strong key={i}>{s.text}</strong> : <span key={i}>{s.text}</span>,
              )}
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Enthaltene Allergene">
              {product.allergens.map((a) => (
                <li key={a}>
                  <Badge variant="outline" className="bg-paper">{ALLERGENS[a]}</Badge>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-muted-foreground">
              Wir backen in einer Küche, in der alle Zutaten unseres Sortiments verarbeitet werden. Spuren anderer
              Allergene können wir nicht ausschließen.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductDetail({
  product,
  onClose,
  onAdd,
  onInquire,
}: {
  product: Product | null;
  onClose: () => void;
  onAdd: (p: Product, qty: number) => void;
  onInquire: (p: Product) => void;
}) {
  const { quantityOf } = useCart();
  const [qty, setQty] = useState(1);
  const room = product ? MAX_QTY - quantityOf(product.id) : 0;
  const n = Math.min(qty, Math.max(1, room));

  return (
    <Dialog
      open={product !== null}
      onOpenChange={(o) => {
        if (!o) {
          onClose();
          setQty(1);
        }
      }}
    >
      {product && (
        <DialogContent className="top-[6dvh] max-h-[88dvh] max-w-2xl translate-y-0 gap-0 p-0 sm:grid-cols-[.9fr_1.1fr]">
          <div className={cn('grid aspect-[4/3] place-items-center p-6 sm:aspect-auto sm:rounded-l-[20px]', TINT[product.category])}>
            <ProductVisual product={product} large />
          </div>
          <div className="grid content-start gap-4 p-6 sm:pt-8">
            <div>
              {product.badge && <Badge className="mb-2">{product.badge}</Badge>}
              <DialogTitle>{product.name}</DialogTitle>
              <p className="mt-1 font-display text-2xl text-burgundy">
                {product.fromPrice && 'ab '}
                {formatPrice(product.priceCents)}
                <span className="font-sans text-sm font-semibold text-muted-foreground"> / {product.unit}</span>
              </p>
            </div>
            <DialogDescription className="text-ink">{product.description}</DialogDescription>

            <Ingredients product={product} />

            {product.orderable ? (
              <div className="flex flex-wrap items-center gap-3">
                <QuantityStepper value={n} onChange={setQty} max={Math.max(1, room)} label={`Menge ${product.name}`} />
                <Button
                  disabled={room <= 0}
                  onClick={() => {
                    onAdd(product, n);
                    setQty(1);
                  }}
                  className="flex-1"
                >
                  <ShoppingBagIcon aria-hidden="true" />
                  {room <= 0 ? `${MAX_QTY} in der Box` : `In die Box – ${formatPrice(n * product.priceCents)}`}
                </Button>
              </div>
            ) : (
              <Button variant="pink" onClick={() => onInquire(product)}>
                <MessageCircleHeartIcon aria-hidden="true" />
                Individuell anfragen
              </Button>
            )}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}

function ProductCard({
  product,
  onOpen,
  onAdd,
  onInquire,
}: {
  product: Product;
  onOpen: () => void;
  onAdd: () => void;
  onInquire: () => void;
}) {
  const { quantityOf } = useCart();
  const inBox = quantityOf(product.id);

  return (
    <article id={`p-${product.id}`} className={cn('group relative rounded-[22px] transition-shadow hover:shadow-sticker-sm', TINT[product.category])}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${product.name}: Details, Zutaten und Allergene`}
        className="flex size-full flex-col rounded-[22px] p-3.5 text-left sm:p-5"
      >
        <span className="pr-11 font-display text-[1.05rem] leading-tight text-burgundy sm:pr-12 sm:text-[1.45rem]">{product.name}</span>
        <span className="mt-1 text-sm font-bold text-ink sm:text-base">
          {product.fromPrice && 'ab '}
          {formatPrice(product.priceCents)}
          <small className="text-[.78rem] font-semibold"> / {product.unit.split(',')[0]}</small>
        </span>
        {product.badge && (
          <span className="mt-2 w-fit rounded-full bg-paper/80 px-2.5 py-1 text-[.72rem] font-bold text-burgundy">{product.badge}</span>
        )}
        <span className="mt-auto block aspect-[5/4] w-full pt-3">
          <ProductVisual product={product} />
        </span>
      </button>

      {product.orderable ? (
        <button
          type="button"
          onClick={onAdd}
          disabled={inBox >= MAX_QTY}
          aria-label={`${product.name} in die Box legen${inBox ? `, ${inBox} schon drin` : ''}`}
          className="absolute top-2.5 right-2.5 grid size-11 place-items-center rounded-full bg-burgundy text-cream transition-transform hover:scale-110 active:scale-95 disabled:opacity-50 sm:top-4 sm:right-4"
        >
          <PlusIcon className="size-5" aria-hidden="true" />
          {inBox > 0 && (
            <span
              key={inBox}
              aria-hidden="true"
              className="absolute -top-1.5 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-paper px-1 text-xs font-extrabold text-burgundy animate-pop"
            >
              {inBox}
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={onInquire}
          aria-label={`${product.name} anfragen`}
          className="absolute top-2.5 right-2.5 grid size-11 place-items-center rounded-full border-2 border-burgundy bg-pink text-burgundy transition-transform hover:scale-110 sm:top-4 sm:right-4"
        >
          <MessageCircleHeartIcon className="size-5" aria-hidden="true" />
        </button>
      )}
    </article>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="aspect-[4/5] animate-pulse rounded-[22px] bg-pink-soft" />
      ))}
    </div>
  );
}

export function Shop({
  catalog,
  error,
  onInquire,
  onOpenCart,
}: {
  catalog: Catalog | null;
  error: string | null;
  onInquire: (p: Product) => void;
  onOpenCart: () => void;
}) {
  const { add } = useCart();
  const toast = useToast();
  const [active, setActive] = useState<string>('alle');
  const [detail, setDetail] = useState<Product | null>(null);
  const products = catalog?.products.filter((p) => active === 'alle' || p.category === active) ?? [];

  const addToBox = (p: Product, qty = 1) => {
    add(p, qty);
    setDetail(null);
    toast({ text: `${qty > 1 ? `${qty} × ` : ''}${p.name} in der Box`, action: { label: 'Ansehen', run: onOpenCart } });
  };
  const inquire = (p: Product) => {
    setDetail(null);
    onInquire(p);
  };

  return (
    <section id="sortiment" aria-labelledby="shop-title" className="pt-[clamp(3rem,6vw,4.5rem)] pb-[clamp(4rem,8vw,6.5rem)]">
      <div className="wrap">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="lg:max-w-lg">
            <h2 id="shop-title" className="relative mb-2 w-fit pr-10 whitespace-nowrap text-burgundy">
              Unser Sortiment
              <Rays className="absolute -top-3 right-0 w-8 -rotate-12 text-[#e0607e]" />
            </h2>
            <p className="text-muted-foreground">{priceNote} Bestellungen bitte mindestens 3 Tage vorher.</p>
          </div>
          {catalog && (
            <div role="group" aria-label="Sortiment filtern" className="-mx-5 flex shrink-0 gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:px-0">
              {[{ id: 'alle', label: 'Alle' }, ...catalog.categories].map((c) => (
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
          )}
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
            <p className="sr-only" aria-live="polite">{products.length} Produkte</p>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOpen={() => setDetail(p)}
                  onAdd={() => addToBox(p)}
                  onInquire={() => inquire(p)}
                />
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Die freigestellten Produktfotos sind Beispielmotive. Echte Bestellungen siehst du in der{' '}
              <a href="#galerie" className="font-semibold text-burgundy underline">Galerie</a>.
            </p>
          </>
        )}
      </div>

      <ProductDetail product={detail} onClose={() => setDetail(null)} onAdd={addToBox} onInquire={inquire} />
    </section>
  );
}
