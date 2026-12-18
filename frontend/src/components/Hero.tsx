import type { Product } from '../lib/types';
import { formatPrice } from '../lib/site';
import { Picture } from './Picture';

const ROW = 'melt cookies ✦ fudge brownies ✦ cupcakes ✦ torten ✦ ';

/**
 * Hero im Stil der Vorlage 1 (riesige, laufende Wortmarke) kombiniert mit dem
 * Sticker-/Badge-Look aus Vorlage 2 – in den baked-club-Farben.
 */
export function Hero({ highlights }: { highlights: Product[] }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="marquee" aria-hidden="true">
        <div className="marquee-row"><span>{ROW.repeat(4)}</span><span>{ROW.repeat(4)}</span></div>
        <div className="marquee-row reverse outline"><span>{ROW.repeat(4)}</span><span>{ROW.repeat(4)}</span></div>
        <div className="marquee-row"><span>{ROW.repeat(4)}</span><span>{ROW.repeat(4)}</span></div>
      </div>

      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="chip">Ehemals Sisters &amp; Dough</p>
          <h1 id="hero-title">
            Gleiche Schwestern.<br />
            <span className="pink">Gleiche Rezepte.</span>
          </h1>
          <p className="lead">
            Melt Cookies, Fudge Brownies, Kuchen &amp; Motivtorten – auf Bestellung frisch gebacken.
            Sieh dir das Sortiment an oder schick uns deine Tortenidee.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-cream" href="#sortiment">Zum Sortiment</a>
            <a className="btn btn-outline" href="#anfrage">Wunschtorte anfragen</a>
          </div>
        </div>

        <div className="hero-visual">
          <Picture slug="cupcakes-perlen" alt="Sechs Vanille-Cupcakes mit Perlen-Deko in einer Kraftpapier-Box" eager className="hero-photo" />
          <div className="sticker" aria-hidden="true">Frisch<br />auf<br />Bestellung ♥</div>
        </div>
      </div>

      {/* Preise auf den ersten Blick */}
      <div className="price-strip">
        <ul className="wrap" aria-label="Beliebte Produkte und Preise">
          {highlights.map((p) => (
            <li key={p.id}>
              <a href={`#p-${p.id}`}>
                <span className="ps-name">{p.name}</span>
                <span className="ps-price">
                  {p.fromPrice && 'ab '}
                  {formatPrice(p.priceCents)}
                  <small> / {p.unit.split(',')[0]}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
