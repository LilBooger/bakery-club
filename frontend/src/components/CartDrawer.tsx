import { useEffect, useRef } from 'react';
import { useCart } from '../lib/cart';
import { formatPrice, priceNote } from '../lib/site';

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, totalCents, setQty } = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="drawer" aria-labelledby="cart-title" onClose={onClose}>
      <div className="drawer-head">
        <h2 id="cart-title">Deine Box</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Box schließen">✕</button>
      </div>
      {lines.length === 0 ? (
        <p className="muted">Noch leer. Leg Cookies, Brownies oder Kuchen aus dem Sortiment hinein.</p>
      ) : (
        <>
          <ul className="cart-lines">
            {lines.map((l) => (
              <li key={l.productId}>
                <div>
                  <strong>{l.name}</strong>
                  <span className="muted small">{formatPrice(l.priceCents)} / {l.unit.split(',')[0]}</span>
                </div>
                <div className="qty" role="group" aria-label={`Menge ${l.name}`}>
                  <button onClick={() => setQty(l.productId, l.quantity - 1)} aria-label="Eins weniger">−</button>
                  <span aria-live="polite">{l.quantity}</span>
                  <button onClick={() => setQty(l.productId, l.quantity + 1)} aria-label="Eins mehr">+</button>
                </div>
                <span className="line-total">{formatPrice(l.quantity * l.priceCents)}</span>
              </li>
            ))}
          </ul>
          <p className="cart-total">
            Summe <strong>{formatPrice(totalCents)}</strong>
          </p>
          <p className="muted small">{priceNote} Ggf. zzgl. Liefergebühr – die nennen wir dir im Angebot.</p>
          <a className="btn btn-burgundy btn-lg block" href="#anfrage" onClick={onClose}>
            Weiter: Termin &amp; Kontakt
          </a>
        </>
      )}
    </dialog>
  );
}
