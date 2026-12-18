import { SITE, priceNote } from '../lib/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <img src="./img/logo-cream.png" alt="baked club" width={180} height={135} className="footer-logo" />
          <p className="small">Ehemals {SITE.formerName}. {priceNote}</p>
        </div>
        <div>
          <h2 className="footer-h">Kontakt</h2>
          <p>
            {SITE.street}<br />{SITE.zipCity}<br />
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
          {/* Reiner Link, kein eingebettetes Instagram-Widget -> keine Datenübertragung an Meta beim Seitenaufruf */}
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">Instagram @bakedclub___</a>
        </div>
        <nav aria-label="Rechtliches">
          <h2 className="footer-h">Rechtliches</h2>
          <ul>
            <li><a href="#/impressum">Impressum</a></li>
            <li><a href="#/datenschutz">Datenschutz</a></li>
            <li><a href="#/agb">Bestell- &amp; Lieferbedingungen</a></li>
            <li><a href="#/allergene">Allergene &amp; Zutaten</a></li>
          </ul>
        </nav>
      </div>
      <p className="wrap small copyright">© {new Date().getFullYear()} {SITE.brand}. Keine Cookies, kein Tracking.</p>
    </footer>
  );
}
