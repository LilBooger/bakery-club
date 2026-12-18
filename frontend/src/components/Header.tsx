import { useEffect, useRef, useState } from 'react';
import { MenuIcon, ShoppingBagIcon } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const NAV = [
  { href: '#sortiment', label: 'Sortiment' },
  { href: '#galerie', label: 'Galerie' },
  { href: '#anfrage', label: 'Wunschtorte' },
  { href: '#ueber-uns', label: 'Über uns' },
];

/** Zähler hüpft kurz, wenn sich die Anzahl ändert – zeigt, dass „In die Box“ geklappt hat. */
function useBump(value: number) {
  const [bump, setBump] = useState(false);
  const prev = useRef(value);
  useEffect(() => {
    if (value > prev.current) {
      setBump(true);
      const t = window.setTimeout(() => setBump(false), 340);
      prev.current = value;
      return () => window.clearTimeout(t);
    }
    prev.current = value;
  }, [value]);
  return bump;
}

export function Header({ onOpenCart }: { onOpenCart: () => void }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const bump = useBump(count);

  return (
    <header className="on-dark sticky top-0 z-40 border-b border-cream/15 bg-burgundy text-cream">
      <a
        href="#main"
        className="absolute -top-24 left-4 z-50 rounded-full bg-pink px-4 py-2.5 font-bold text-burgundy focus:top-3"
      >
        Zum Inhalt springen
      </a>
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <a href="#top" aria-label="baked club – zur Startseite" className="shrink-0">
          <img src="./img/logo-cream.png" alt="" width={530} height={397} className="h-[54px] w-auto" />
        </a>

        <nav aria-label="Hauptnavigation" className="hidden md:block">
          <ul className="flex gap-8">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="py-2 font-semibold no-underline transition-colors hover:text-pink">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="cream"
            size="sm"
            onClick={onOpenCart}
            aria-label={`Deine Box öffnen, ${count} Artikel`}
            className="relative shadow-none hover:shadow-none"
          >
            <ShoppingBagIcon aria-hidden="true" />
            <span className="hidden sm:inline">Box</span>
            {count > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute -top-2 -right-2 grid h-6 min-w-6 place-items-center rounded-full border-2 border-burgundy bg-pink px-1 text-xs text-burgundy',
                  bump && 'animate-pop',
                )}
              >
                {count}
              </span>
            )}
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-xl text-cream md:hidden" aria-label="Menü öffnen">
                <MenuIcon aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="top" closeLabel="Menü schließen" className="on-dark bg-burgundy px-5 pt-5 pb-8 text-cream">
              <SheetTitle className="sr-only">Menü</SheetTitle>
              <img src="./img/logo-cream.png" alt="" width={530} height={397} className="h-[54px] w-auto self-start" />
              <nav aria-label="Hauptnavigation mobil">
                <ul className="grid gap-1 text-2xl">
                  {NAV.map((n) => (
                    <li key={n.href}>
                      <a
                        href={n.href}
                        onClick={() => setOpen(false)}
                        className="block py-2.5 font-display no-underline transition-colors hover:text-pink"
                      >
                        {n.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
