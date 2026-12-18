import { CakeSliceIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeartDoodle } from './Doodles';
import { Picture } from './Picture';

/** Über uns: Foto-Collage (Repo) auf dem dunklen Abschluss mit Bogenkante (ZIP). */
export function About() {
  return (
    <section id="ueber-uns" aria-labelledby="about-title" className="on-dark scallop-top bg-burgundy pt-[clamp(5rem,9vw,7rem)] pb-[clamp(4rem,7vw,5.5rem)] text-cream">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div aria-hidden="true" className="relative h-[340px] lg:h-[460px]">
          <Picture
            slug="karottenkuchen"
            alt=""
            sizes="260px"
            imgClassName="absolute top-0 left-0 h-[280px] w-[62%] -rotate-4 rounded-[24px] border-[5px] border-cream object-cover shadow-[8px_8px_0_var(--pink)] lg:h-[380px]"
          />
          <Picture
            slug="herz-torte-leo"
            alt=""
            sizes="220px"
            imgClassName="absolute right-0 bottom-0 h-[230px] w-[52%] rotate-5 rounded-[24px] border-[5px] border-cream object-cover shadow-[8px_8px_0_var(--pink)] lg:h-[320px]"
          />
          <div className="absolute top-[42%] left-[44%] grid size-24 -rotate-10 place-items-center rounded-full border-[3px] border-burgundy bg-pink text-center font-display leading-[1.05] text-burgundy">
            EST.
            <br />
            2026
          </div>
        </div>
        <div className="max-w-[38rem]">
          <h2 id="about-title" className="relative mb-4 w-fit pr-14">
            Zwei Schwestern, ein Club.
            <HeartDoodle className="absolute -top-3 right-0 w-10 rotate-12 text-pink" />
          </h2>
          <p className="mb-4">
            Früher kanntest du uns vielleicht als <strong>Sisters &amp; Dough</strong> – heute heißen wir{' '}
            <strong>baked club</strong>. Geblieben sind wir beide, unsere Rezepte und die Liebe zu den kleinen Details.
          </p>
          <p>
            Wir backen jede Bestellung frisch, mit echter Butter, guter Schokolade und ohne Fertigmischungen. Motivtorten
            planen wir gemeinsam mit dir, vom ersten Scribble bis zur letzten Schleife.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Button asChild variant="pink" className="border-pink">
              <a href="#anfrage">
                <CakeSliceIcon aria-hidden="true" />
                Wunschtorte anfragen
              </a>
            </Button>
            <p className="font-display text-2xl text-pink">Welcome to the club.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
