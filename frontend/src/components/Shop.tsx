import { useRef, useState } from 'react';
import type { Catalog, Product } from '../lib/types';
import { formatPrice, priceNote } from '../lib/site';
import { ALLERGENS, splitHighlights } from '../lib/allergens';
import { useCart } from '../lib/cart';
import { Illustration } from './Illustration';
import { Picture } from './Picture';

function ProductInfo({ product }: { product: Product }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="link-btn" onClick={() => ref.current?.showModal()}>
        Zutaten &amp; Allergene
      </button>
      <dialog ref={ref} className="info-dialog" aria-labelledby={`info-${product.id}`}>
        <h3 id={`info-${product.id}`}>{product.name}</h3>
        <h4>Zutaten</h4>
        <p>
          {splitHighlights(product.ingredients).map((s, i) =>
            s.strong ? <strong key={i}>{s.text}</strong> : <span key={i}>{s.text}</span>,
          )}
        </p>
        <h4>Enthält folgende Allergene</h4>
        <ul className="allergen-list">
          {product.allergens.map((a) => (
            <li key={a}>{ALLERGENS[a]}</li>
          ))}
        </ul>
        <p className="muted small">
          Wir backen in einer Küche, in der alle Zutaten unseres Sortiments verarbeitet werden. Spuren anderer
          Allergene können wir nicht ausschließen.
        </p>
        <form method="dialog">
          <button className="btn btn-burgundy">Schließen</button>
        </form>
      </dialog>
    </>
  );
}

function ProductCard({ product, onInquire }: { product: Product; onInquire: (p: Product) => void }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <article className="card" id={`p-${product.id}`} aria-labelledby={`n-${product.id}`}>
      {product.badge && <span className="badge">{product.badge}</span>}
      <div className={`card-media media-${product.category}`}>
        {product.image ? (
          <Picture slug={product.image} alt={`${product.name} – Beispiel aus unserer Backstube`} sizes="(max-width: 700px) 92vw, 300px" />
        ) : (
          <Illustration kind={product.illustration} title={product.name} />
        )}
      </div>
      <div className="card-body">
        <h3 id={`n-${product.id}`}>{product.name}</h3>
        <p className="card-desc">{product.description}</p>
        <ProductInfo product={product} />
        <div className="card-foot">
          <p className="price">
            {product.fromPrice && <span className="from">ab </span>}
            {formatPrice(product.priceCents)}
            <span className="unit">{product.unit}</span>
          </p>
          {product.orderable ? (
            <button
              className="btn btn-burgundy btn-sm"
              onClick={() => {
                add(product);
                setAdded(true);
                window.setTimeout(() => setAdded(false), 1400);
              }}
              aria-label={`${product.name} in die Box legen`}
            >
              {added ? '✓ In der Box' : '+ In die Box'}
            </button>
          ) : (
            <button className="btn btn-pink btn-sm" onClick={() => onInquire(product)}>
              Anfragen
            </button>
          )}
        </div>
      </div>
    </article>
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
    <section className="section shop" id="sortiment" aria-labelledby="shop-title">
      <div className="wrap">
        <div className="section-head">
          <p className="chip chip-burgundy">Unser Sortiment</p>
          <h2 id="shop-title">Was heute aus dem Ofen kommt</h2>
          <p className="muted">
            {priceNote} Abholung oder Lieferung nach Absprache. Bestellungen bitte mindestens 3 Tage vorher.
          </p>
        </div>

        {error && <p className="alert" role="alert">{error}</p>}
        {!catalog && !error && <p aria-live="polite">Sortiment wird geladen …</p>}

        {catalog && (
          <>
            <div className="tabs" role="group" aria-label="Kategorie filtern">
              {[{ id: 'alle', label: 'Alles' }, ...catalog.categories].map((c) => (
                <button
                  key={c.id}
                  className={active === c.id ? 'tab active' : 'tab'}
                  aria-pressed={active === c.id}
                  onClick={() => setActive(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="grid">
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
