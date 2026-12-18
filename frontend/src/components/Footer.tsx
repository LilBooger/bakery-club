import { SITE, priceNote } from '@/lib/site';

export function Footer() {
  return (
    <footer className="on-dark bg-ink pt-14 pb-24 text-cream sm:pb-6">
      <div className="wrap grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <img src="./img/logo-cream.png" alt="baked club" width={180} height={135} className="mb-4 h-auto w-[150px]" />
          <p className="text-sm">Ehemals {SITE.formerName}. {priceNote}</p>
        </div>
        <div>
          <h2 className="mb-3 text-xl text-pink">Kontakt</h2>
          <p className="mb-3">
            {SITE.street}
            <br />
            {SITE.zipCity}
            <br />
            <a href={`mailto:${SITE.email}`} className="underline hover:text-pink">{SITE.email}</a>
          </p>
          {/* Reiner Link, kein eingebettetes Instagram-Widget -> keine Datenübertragung an Meta beim Seitenaufruf */}
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="underline hover:text-pink">
            Instagram @bakedclub___
          </a>
        </div>
        <nav aria-label="Rechtliches">
          <h2 className="mb-3 text-xl text-pink">Rechtliches</h2>
          <ul className="grid gap-1.5">
            <li><a href="#/impressum" className="underline hover:text-pink">Impressum</a></li>
            <li><a href="#/datenschutz" className="underline hover:text-pink">Datenschutz</a></li>
            <li><a href="#/agb" className="underline hover:text-pink">Bestell- &amp; Lieferbedingungen</a></li>
            <li><a href="#/allergene" className="underline hover:text-pink">Allergene &amp; Zutaten</a></li>
          </ul>
        </nav>
      </div>
      <p className="wrap mt-10 border-t border-cream/15 pt-5 text-sm opacity-80">
        © {new Date().getFullYear()} {SITE.brand}. Keine Cookies, kein Tracking.
      </p>
    </footer>
  );
}
