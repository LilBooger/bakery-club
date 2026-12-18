import { useRef, useState } from 'react';
import { Picture } from './Picture';

const ITEMS = [
  { slug: 'herz-torte-leo', title: 'Vintage-Herztorte', text: 'Rüschen-Buttercreme in Schwarz, Leo-Muster, Satinschleifen.', tag: 'Geburtstag' },
  { slug: 'biker-torte', title: 'Biker-Torte', text: 'Schoko-Buttercreme, essbarer Druck und Motorrad-Topper.', tag: 'Motivtorte' },
  { slug: 'karottenkuchen', title: 'Karottenkuchen', text: 'Walnuss-Rand, Frischkäse-Frosting, Marzipan-Möhrchen.', tag: 'Klassiker' },
  { slug: 'cupcakes-perlen', title: 'Perlen-Cupcakes', text: 'Vanille-Buttercreme mit Zuckerperlen in der 6er-Box.', tag: 'Cupcakes' },
];

export function Gallery() {
  const dlg = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const open = (i: number) => {
    setCurrent(i);
    dlg.current?.showModal();
  };
  const step = (d: number) => setCurrent((c) => (c + d + ITEMS.length) % ITEMS.length);
  const item = ITEMS[current];

  return (
    <section className="section gallery" id="galerie" aria-labelledby="gal-title">
      <div className="wrap">
        <div className="section-head light">
          <p className="chip">Erfolgsgeschichten</p>
          <h2 id="gal-title">Aus unserer Backstube</h2>
          <p>Echte Bestellungen, echte Anlässe. So sieht es aus, wenn ihr uns eure Ideen schickt.</p>
        </div>
        <ul className="gal-grid">
          {ITEMS.map((it, i) => (
            <li key={it.slug} className={`gal-item g${i}`}>
              <button onClick={() => open(i)} aria-label={`${it.title} groß anzeigen`}>
                <Picture slug={it.slug} alt={`${it.title}: ${it.text}`} sizes="(max-width: 700px) 46vw, 300px" />
                <span className="gal-tag">{it.tag}</span>
                <span className="gal-caption">
                  <strong>{it.title}</strong>
                  <span>{it.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="gal-cta">
          Lust auf so etwas? <a href="#anfrage">Schick uns deine Idee</a>
        </p>
      </div>

      <dialog ref={dlg} className="lightbox" aria-label={item.title} onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}>
        <Picture slug={item.slug} alt={`${item.title}: ${item.text}`} sizes="(max-width: 900px) 92vw, 640px" />
        <div className="lb-bar">
          <button onClick={() => step(-1)} aria-label="Vorheriges Bild">←</button>
          <p><strong>{item.title}</strong> – {item.text}</p>
          <button onClick={() => step(1)} aria-label="Nächstes Bild">→</button>
        </div>
        <form method="dialog"><button className="lb-close" aria-label="Schließen">✕</button></form>
      </dialog>
    </section>
  );
}
