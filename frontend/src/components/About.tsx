import { CakeSliceIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeartDoodle } from './Doodles';
import { Picture } from './Picture';

/** Über uns: Foto-Collage (Repo) auf dem dunklen Abschluss mit Bogenkante (ZIP). */
export function About() {
  return (
    <section id="ueber-uns" aria-labelledby="about-title" className="on-dark scallop-top bg-burgundy pt-[clamp(5rem,9vw,7rem)] pb-[clamp(4rem,7vw,5.5rem)] text-cream">
      <div className="wrap grid justify-items-center">
        <div aria-hidden="true" className="max-auto max-w-[38rem] text-center">
        </div>
        <div className="max-auto max-w-[38rem] text-center">
          <h2 id="about-title" className="relative mx-auto mb-4 w-fit pr-14">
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
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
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
