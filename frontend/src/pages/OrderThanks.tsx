import { useEffect } from 'react';
import { PartyPopperIcon } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { Button } from '@/components/ui/button';

/**
 * Rückkehr von Stripe nach erfolgreicher Zahlung. Verbindlich bestätigt wird die Zahlung
 * nur über den signierten Webhook – diese Seite zeigt deshalb keine Zahlungsdetails an.
 */
export function OrderThanksPage({ reference, demo }: { reference: string | null; demo: boolean }) {
  const { clear } = useCart();
  // Box leeren: Die Bestellung ist bei Stripe abgeschlossen
  useEffect(() => clear(), [clear]);
  // Nur unsere eigenen Referenzen anzeigen (kein Einschleusen beliebiger Texte über die URL)
  const ref = reference && /^BO-[A-Z0-9]{4,12}$/.test(reference) ? reference : null;

  return (
    <section className="py-[clamp(4rem,8vw,6rem)]" aria-labelledby="ty-title">
      <div className="narrow grid justify-items-center gap-5 rounded-xl border-2 border-burgundy bg-paper px-8 py-12 text-center" role="status">
        <div className="grid size-16 place-items-center rounded-full bg-pink text-burgundy">
          <PartyPopperIcon className="size-8" aria-hidden="true" />
        </div>
        <h1 id="ty-title" className="text-[clamp(2rem,5vw,3rem)] text-burgundy">Danke für deine Bestellung!</h1>
        <p className="max-w-md">
          Sobald die Zahlung bestätigt ist, backen wir los. Eine Bestätigung bekommst du per E-Mail.
          {ref && (
            <>
              {' '}Deine Bestellnummer: <strong>{ref}</strong>
            </>
          )}
        </p>
        {demo && <p className="text-sm text-muted-foreground">(Vorschau-Modus: Es wurde nichts bezahlt.)</p>}
        <Button asChild>
          <a href="#top">Zur Startseite</a>
        </Button>
      </div>
    </section>
  );
}
