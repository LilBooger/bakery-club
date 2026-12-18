import { MinusIcon, PlusIcon, ShoppingBagIcon, Trash2Icon } from 'lucide-react';
import { useCart } from '@/lib/cart';
import type { Catalog } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ProductVisual, TINT } from './Shop';
import { formatPrice, priceNote } from '@/lib/site';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

export function CartDrawer({ open, onClose, catalog }: { open: boolean; onClose: () => void; catalog: Catalog | null }) {
  const { lines, count, totalCents, setQty } = useCart();

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" closeLabel="Box schließen" className="gap-0 text-burgundy">
        <SheetHeader>
          <SheetTitle>Deine Box</SheetTitle>
          <SheetDescription>
            {count === 0 ? 'Noch nichts drin.' : `${count} Artikel – unverbindlich, du fragst nur an.`}
          </SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center text-ink">
            <div className="grid size-20 place-items-center rounded-full bg-pink-soft text-burgundy">
              <ShoppingBagIcon className="size-9" aria-hidden="true" />
            </div>
            <p className="max-w-64 text-muted-foreground">Leg Cookies, Brownies oder Kuchen aus dem Sortiment hinein.</p>
            <Button asChild>
              <a href="#sortiment" onClick={onClose}>Zum Sortiment</a>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6 text-ink">
              {lines.map((l) => {
                const product = catalog?.products.find((p) => p.id === l.productId);
                return (
                <li key={l.productId} className="grid grid-cols-[auto_1fr_auto] gap-x-3 gap-y-2 py-4">
                  <div aria-hidden="true" className={cn('row-span-2 size-16 overflow-hidden rounded-[14px] p-1.5', product ? TINT[product.category] : 'bg-pink-soft')}>
                    {product && <ProductVisual product={product} />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold leading-snug">{l.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(l.priceCents)} / {l.unit.split(',')[0]}
                    </p>
                  </div>
                  <p className="text-right font-bold tabular-nums">{formatPrice(l.quantity * l.priceCents)}</p>

                  <div className="col-span-2 col-start-2 flex items-center justify-between">
                    <div role="group" aria-label={`Menge ${l.name}`} className="inline-flex items-center rounded-full border-2 border-burgundy text-burgundy">
                      <button
                        type="button"
                        onClick={() => setQty(l.productId, l.quantity - 1)}
                        aria-label={l.quantity === 1 ? `${l.name} entfernen` : `${l.name}: eins weniger`}
                        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-pink-soft"
                      >
                        <MinusIcon className="size-4" aria-hidden="true" />
                      </button>
                      <span aria-live="polite" className="min-w-7 text-center font-bold tabular-nums">{l.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQty(l.productId, l.quantity + 1)}
                        aria-label={`${l.name}: eins mehr`}
                        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-pink-soft"
                      >
                        <PlusIcon className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setQty(l.productId, 0)}
                      aria-label={`${l.name} aus der Box entfernen`}
                      className="text-muted-foreground"
                    >
                      <Trash2Icon aria-hidden="true" />
                      Entfernen
                    </Button>
                  </div>
                </li>
                );
              })}
            </ul>

            <SheetFooter className="border-t-2 border-dashed border-burgundy/40 text-ink">
              <p className="flex items-baseline justify-between text-lg">
                Summe <strong className="font-display text-2xl font-normal text-burgundy">{formatPrice(totalCents)}</strong>
              </p>
              <p className="text-sm text-muted-foreground">{priceNote} Ggf. zzgl. Liefergebühr – die nennen wir dir im Angebot.</p>
              <Button asChild size="lg" className="w-full">
                <a href="#anfrage" onClick={onClose}>Weiter: Termin &amp; Kontakt</a>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
