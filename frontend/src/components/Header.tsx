import { useState } from 'react';
import { useCart } from '../lib/cart';

const NAV = [
  { href: '#sortiment', label: 'Sortiment' },
  { href: '#galerie', label: 'Galerie' },
  { href: '#anfrage', label: 'Wunschtorte' },
  { href: '#ueber-uns', label: 'Über uns' },
];

export function Header({ onOpenCart }: { onOpenCart: () => void }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <a className="skip" href="#main">Zum Inhalt springen</a>
      <div className="wrap header-row">
        <a href="#top" className="brand" aria-label="baked club – zur Startseite">
          <img src="./img/logo-cream.png" alt="" width={530} height={397} />
        </a>
        <nav id="hauptnav" aria-label="Hauptnavigation" className={open ? 'nav open' : 'nav'}>
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={() => setOpen(false)}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-actions">
          <button className="cart-btn" onClick={onOpenCart} aria-label={`Deine Box öffnen, ${count} Artikel`}>
            <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22">
              <path d="M4 8h16l-1.5 12h-13z M8 8V6a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            </svg>
            <span>Box</span>
            {count > 0 && <span className="cart-count">{count}</span>}
          </button>
          <button
            className="menu-btn"
            aria-expanded={open}
            aria-controls="hauptnav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">Menü</span>
            <span aria-hidden="true">{open ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
