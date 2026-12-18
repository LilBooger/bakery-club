import { ShoppingBagIcon } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { formatPrice } from '@/lib/site';

/**
 * Mobile: Sobald etwas in der Box liegt, bleibt der Weg zur Anfrage am Daumen erreichbar.
 * Auf größeren Bildschirmen reicht der Box-Button im Header.
 */
export function MobileCartBar({ onOpenCart }: { onOpenCart: () => void }) {
  const { count, totalCents } = useCart();
  if (count === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] sm:hidden">
      <button
        type="button"
        onClick={onOpenCart}
        className="flex min-h-14 w-full items-center gap-3 rounded-full border-2 border-burgundy bg-burgundy px-5 text-cream shadow-[4px_4px_0_var(--pink)] animate-in slide-in-from-bottom-4 fade-in-0"
      >
        <ShoppingBagIcon className="size-5" aria-hidden="true" />
        <span className="font-bold">Box ansehen</span>
        <span className="grid size-7 place-items-center rounded-full bg-pink text-sm font-bold text-burgundy tabular-nums">
          <span className="sr-only">Anzahl: </span>
          {count}
        </span>
        <span className="ml-auto font-display text-lg tabular-nums">{formatPrice(totalCents)}</span>
      </button>
    </div>
  );
}
