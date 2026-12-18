import { Picture } from './Picture';

export function About() {
  return (
    <section className="section about" id="ueber-uns" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <div className="about-photos" aria-hidden="true">
          <Picture slug="karottenkuchen" alt="" className="ap1" sizes="260px" />
          <Picture slug="herz-torte-leo" alt="" className="ap2" sizes="220px" />
          <div className="stamp">EST.<br />2026</div>
        </div>
        <div>
          <p className="chip chip-burgundy">Über uns</p>
          <h2 id="about-title">Neuer Name, gleiche Liebe.</h2>
          <p>
            Was als <strong>Sisters &amp; Dough</strong> in unserer Küche angefangen hat, heißt jetzt <strong>baked club</strong>.
            Wir sind immer noch zwei Schwestern mit denselben Rezepten – nur mit neuem Look und mehr Platz im Ofen.
          </p>
          <p>
            Wir backen jede Bestellung frisch, mit echter Butter, guter Schokolade und ohne Fertigmischungen.
            Motivtorten planen wir gemeinsam mit dir, vom ersten Scribble bis zur letzten Schleife.
          </p>
          <p className="welcome">Welcome to the club.</p>
        </div>
      </div>
    </section>
  );
}
