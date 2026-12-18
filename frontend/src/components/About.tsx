import { Picture } from './Picture';

export function About() {
  return (
    <section id="ueber-uns" aria-labelledby="about-title" className="py-[clamp(3.5rem,6vw,5rem)]">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div aria-hidden="true" className="relative h-[340px] lg:h-[460px]">
          <Picture
            slug="karottenkuchen"
            alt=""
            sizes="260px"
            imgClassName="absolute top-0 left-0 h-[280px] w-[62%] -rotate-4 rounded-[24px] border-[5px] border-paper object-cover shadow-sticker lg:h-[380px]"
          />
          <Picture
            slug="herz-torte-leo"
            alt=""
            sizes="220px"
            imgClassName="absolute right-0 bottom-0 h-[230px] w-[52%] rotate-5 rounded-[24px] border-[5px] border-paper object-cover shadow-sticker lg:h-[320px]"
          />
          <div className="absolute top-[42%] left-[44%] grid size-24 -rotate-10 place-items-center rounded-full border-[3px] border-pink bg-burgundy text-center font-display leading-[1.05] text-cream">
            EST.
            <br />
            2026
          </div>
        </div>
        <div className="max-w-[38rem]">
          <h2 id="about-title" className="mb-4">Neuer Name, gleiche Liebe.</h2>
          <p className="mb-4">
            Was als <strong>Sisters &amp; Dough</strong> in unserer Küche angefangen hat, heißt jetzt <strong>baked club</strong>.
            Wir sind immer noch zwei Schwestern mit denselben Rezepten – nur mit neuem Look und mehr Platz im Ofen.
          </p>
          <p>
            Wir backen jede Bestellung frisch, mit echter Butter, guter Schokolade und ohne Fertigmischungen. Motivtorten
            planen wir gemeinsam mit dir, vom ersten Scribble bis zur letzten Schleife.
          </p>
          <p className="mt-6 font-display text-[2rem] text-burgundy">Welcome to the club.</p>
        </div>
      </div>
    </section>
  );
}
