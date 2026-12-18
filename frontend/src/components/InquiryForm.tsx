import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { CheckIcon, ImagePlusIcon, Loader2Icon, PartyPopperIcon, XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GALLERY, type GalleryItem } from './Gallery';
import { HeartDoodle, Spark } from './Doodles';
import type { InquiryPayload, Occasion } from '@/lib/types';
import { SITE, formatPrice } from '@/lib/site';
import { useCart } from '@/lib/cart';
import { ACCEPTED_MIME, checkUpload } from '@/lib/uploads';
import { sendInquiry, DEMO } from '@/lib/api';

const OCCASIONS: { v: Occasion; l: string }[] = [
  { v: 'GEBURTSTAG', l: 'Geburtstag' },
  { v: 'HOCHZEIT', l: 'Hochzeit' },
  { v: 'TAUFE_KOMMUNION', l: 'Taufe / Kommunion / Konfirmation' },
  { v: 'FIRMENFEIER', l: 'Firmenfeier' },
  { v: 'JUBILAEUM', l: 'Jubiläum' },
  { v: 'EINFACH_SO', l: 'Einfach so' },
  { v: 'SONSTIGES', l: 'Sonstiges' },
];

export const WISHES = ['Motivtorte', 'Vintage-Herztorte', 'Cupcakes', 'Melt Cookies', 'Fudge Brownies', 'Gemischte Box', 'Etwas anderes'];

function minDate(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

interface Attachment {
  file: File;
  url: string;
}

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ok'; ref: string } | { kind: 'error'; msg: string };

export interface Prefill {
  wish: string;
  template?: GalleryItem;
}

export function InquiryForm({ prefill, onPrefillUsed }: { prefill: Prefill | null; onPrefillUsed: () => void }) {
  const uid = useId();
  const { lines, totalCents, clear } = useCart();
  const [wish, setWish] = useState('Motivtorte');
  const [files, setFiles] = useState<Attachment[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const earliest = useMemo(() => minDate(SITE.leadTimeDays), []);

  // Vorlage aus der Galerie („Als Vorlage anfragen“, aus dem ZIP-Entwurf)
  const [template, setTemplate] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (prefill) {
      setWish(WISHES.includes(prefill.wish) ? prefill.wish : 'Motivtorte');
      if (prefill.template) setTemplate(prefill.template);
      onPrefillUsed();
    }
  }, [prefill, onPrefillUsed]);

  // Object-URLs der Vorschauen wieder freigeben
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);

  async function onFiles(list: FileList | null) {
    if (!list) return;
    const errs: string[] = [];
    const next: Attachment[] = [...files];
    for (const file of Array.from(list)) {
      if (next.length >= SITE.maxUploadFiles) {
        errs.push(`Maximal ${SITE.maxUploadFiles} Bilder möglich – „${file.name}“ wurde nicht hinzugefügt.`);
        continue;
      }
      const res = await checkUpload(file, SITE.maxUploadMb);
      if (res.ok) next.push({ file, url: URL.createObjectURL(file) });
      else errs.push(`„${file.name}“: ${res.reason}`);
    }
    setFiles(next);
    setFileErrors(errs);
    if (fileInput.current) fileInput.current.value = '';
  }

  function removeFile(i: number) {
    setFiles((f) => {
      URL.revokeObjectURL(f[i].url);
      return f.filter((_, j) => j !== i);
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? '').trim();

    const payload: InquiryPayload = {
      type: lines.length ? 'SORTIMENT_BESTELLUNG' : 'INDIVIDUELLE_ANFRAGE',
      occasion: get('occasion') as Occasion,
      productWish: wish,
      servings: get('servings') ? Number(get('servings')) : null,
      desiredDate: get('desiredDate'),
      fulfilment: get('fulfilment') === 'LIEFERUNG' ? 'LIEFERUNG' : 'ABHOLUNG',
      budget: get('budget'),
      message: template ? `[Vorlage aus der Galerie: ${template.title}]\n${get('message')}` : get('message'),
      name: get('name'),
      email: get('email'),
      phone: get('phone'),
      cart: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      privacyConsent: fd.get('privacyConsent') === 'on',
      website: get('website'),
    };

    const errs: Record<string, string> = {};
    if (!payload.name) errs.name = 'Bitte gib deinen Namen an.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) errs.email = 'Bitte gib eine gültige E-Mail-Adresse an.';
    if (!payload.desiredDate || payload.desiredDate < earliest) errs.desiredDate = `Frühestens ab ${new Date(earliest).toLocaleDateString('de-DE')}.`;
    if (get('message').length < 10) errs.message = 'Beschreib uns kurz deinen Wunsch (mind. 10 Zeichen).';
    if (!payload.privacyConsent) errs.privacyConsent = 'Bitte bestätige die Datenschutzhinweise.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`);
      first?.focus();
      return;
    }

    setStatus({ kind: 'sending' });
    try {
      const res = await sendInquiry(payload, files.map((f) => f.file));
      setStatus({ kind: 'ok', ref: res.reference });
      formRef.current?.reset();
      setFiles([]);
      setTemplate(null);
      clear();
    } catch (err) {
      setStatus({ kind: 'error', msg: err instanceof Error ? err.message : 'Unbekannter Fehler.' });
    }
  }

  const f = (name: string) => `${uid}-${name}`;
  const errProps = (name: string) =>
    errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': `${f(name)}-err` } : {};
  const Err = ({ name }: { name: string }) =>
    errors[name] ? (
      <p className="text-[.88rem] font-semibold text-destructive" id={`${f(name)}-err`}>
        {errors[name]}
      </p>
    ) : null;

  const sectionCls = 'scroll-mt-20 bg-pink-soft py-[clamp(5rem,10vw,8rem)]';
  const legendCls = 'mb-3 p-0 font-display text-[1.35rem] text-burgundy';
  const fieldCls = 'grid gap-1.5';

  if (status.kind === 'ok') {
    return (
      <section className={sectionCls} id="anfrage" aria-labelledby="inq-title">
        <div className="narrow rounded-xl border-2 border-burgundy bg-paper px-8 py-12 text-center shadow-sticker" role="status">
          <div className="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-pink text-burgundy">
            <PartyPopperIcon className="size-8" aria-hidden="true" />
          </div>
          <h2 id="inq-title" className="mb-4">Danke, deine Anfrage ist da!</h2>
          <p className="mb-4">
            Wir melden uns innerhalb von 48 Stunden per E-Mail mit Rückfragen oder einem Angebot.
            Deine Referenz: <strong>{status.ref}</strong>
          </p>
          {DEMO && <p className="mb-4 text-sm text-muted-foreground">(Vorschau-Modus: Es wurde nichts übertragen.)</p>}
          <Button onClick={() => setStatus({ kind: 'idle' })}>Neue Anfrage</Button>
        </div>
      </section>
    );
  }

  return (
    <section className={sectionCls} id="anfrage" aria-labelledby="inq-title">
      <div className="wrap grid items-start gap-14 lg:grid-cols-[.8fr_1.2fr]">
        <div className="lg:sticky lg:top-[100px]">
          <h2 id="inq-title" className="mb-4">Erzähl uns, was du feierst.</h2>
          <p>
            Geburtstagstorte, Hochzeits-Cupcakes oder einfach eine Box Cookies für zwischendurch –
            schreib uns deinen Wunsch und häng gern Referenzbilder an. Du bekommst ein unverbindliches Angebot.
          </p>
          {/* Echte Abfolge → nummerierte Schritte sind hier berechtigt */}
          <ol className="mt-8 grid gap-4">
            {[
              ['Anfrage senden', 'mit Anlass, Termin und Ideen'],
              ['Angebot erhalten', 'innerhalb von 48 Stunden'],
              ['Bestätigen', 'erst dann wird’s verbindlich'],
            ].map(([t, d], i) => (
              <li key={t} className="flex items-baseline gap-3.5">
                <span aria-hidden="true" className="grid size-9 flex-none translate-y-2.5 place-items-center rounded-full bg-burgundy font-display text-cream">
                  {i + 1}
                </span>
                <span><strong>{t}</strong> – {d}</span>
              </li>
            ))}
          </ol>

          {/* Polaroid aus dem ZIP-Entwurf: zeigt die gewählte Vorlage, sonst ein Beispiel */}
          <figure className="relative mx-auto mt-10 hidden w-[min(340px,90%)] -rotate-3 border-[10px] border-b-[38px] border-cream bg-cream shadow-[0_12px_26px_#4e0a201c] lg:block">
            <img
              src={`./img/galerie/${(template ?? GALLERY[0]).file}.webp`}
              alt=""
              width={936}
              height={1231}
              loading="lazy"
              className={cn('aspect-[1.13] w-full object-cover', (template ?? GALLERY[0]).img)}
            />
            <figcaption className="absolute inset-x-0 -bottom-8 text-center font-display text-burgundy">
              {template ? `Deine Vorlage: ${template.title}` : (template ?? GALLERY[0]).title}
            </figcaption>
            <Spark className="absolute -top-6 -right-6 w-10 text-paper" />
            <HeartDoodle className="absolute -bottom-12 -left-8 w-12 -rotate-12 text-burgundy" />
          </figure>
        </div>

        <form
          ref={formRef}
          onSubmit={onSubmit}
          noValidate
          aria-describedby={`${uid}-req`}
          className="grid gap-6 rounded-xl border-2 border-burgundy bg-paper p-[clamp(1.4rem,3vw,2.4rem)] shadow-sticker"
        >
          <p id={`${uid}-req`} className="text-sm text-muted-foreground">Pflichtfelder sind mit * markiert.</p>

          {lines.length > 0 && (
            <fieldset className="rounded-lg bg-pink-soft px-5 py-4">
              <legend className="sr-only">Deine Box</legend>
              <p className="mb-2 font-display text-lg text-burgundy" aria-hidden="true">Deine Box</p>
              <ul className="grid gap-1">
                {lines.map((l) => (
                  <li key={l.productId} className="flex justify-between gap-4">
                    {l.quantity} × {l.name} <span className="tabular-nums">{formatPrice(l.quantity * l.priceCents)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 flex justify-between border-t-2 border-dashed border-burgundy pt-2">
                Zwischensumme <strong className="tabular-nums">{formatPrice(totalCents)}</strong>
              </p>
            </fieldset>
          )}

          {template && (
            <div className="flex items-center gap-3 rounded-lg border-2 border-burgundy bg-pink-soft p-2 pr-3">
              <img src={`./img/galerie/${template.file}.webp`} alt="" className={cn('size-14 rounded-md object-cover', template.img)} />
              <p className="flex-1 text-sm">
                <strong className="block text-burgundy">Vorlage: {template.title}</strong>
                Wird deiner Anfrage mitgeschickt.
              </p>
              <button
                type="button"
                onClick={() => setTemplate(null)}
                aria-label={`Vorlage ${template.title} entfernen`}
                className="grid size-11 place-items-center rounded-full text-burgundy hover:bg-pink"
              >
                <XIcon className="size-5" aria-hidden="true" />
              </button>
            </div>
          )}

          <fieldset className="grid gap-4">
            <legend className={legendCls}>Was dürfen wir backen?</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Produktwunsch">
              {WISHES.map((w) => (
                <label
                  key={w}
                  className={cn(
                    'relative inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-burgundy px-4 text-[.9rem] font-bold text-burgundy transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-burgundy',
                    wish === w ? 'bg-burgundy text-cream' : 'hover:bg-pink-soft',
                  )}
                >
                  <input
                    type="radio"
                    name="productWish"
                    value={w}
                    checked={wish === w}
                    onChange={() => setWish(w)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                  {wish === w && <CheckIcon className="size-4" aria-hidden="true" />}
                  {w}
                </label>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className={fieldCls}>
                <Label htmlFor={f('occasion')}>Anlass *</Label>
                <NativeSelect id={f('occasion')} name="occasion" defaultValue="GEBURTSTAG" required>
                  {OCCASIONS.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
                </NativeSelect>
              </div>
              <div className={fieldCls}>
                <Label htmlFor={f('servings')}>Personen / Stückzahl</Label>
                <Input id={f('servings')} name="servings" type="number" min={1} max={500} inputMode="numeric" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className={fieldCls}>
                <Label htmlFor={f('desiredDate')}>Wunschtermin *</Label>
                <Input id={f('desiredDate')} name="desiredDate" type="date" min={earliest} required {...errProps('desiredDate')} />
                <Err name="desiredDate" />
              </div>
              <div className={fieldCls}>
                <span className="text-[.92rem] font-bold" id={f('fulfil')}>Abholung oder Lieferung</span>
                <div className="flex min-h-12 items-center gap-5" role="radiogroup" aria-labelledby={f('fulfil')}>
                  {[['ABHOLUNG', 'Abholung'], ['LIEFERUNG', 'Lieferung']].map(([v, l]) => (
                    <label key={v} className="inline-flex min-h-11 items-center gap-2 font-semibold">
                      <input type="radio" name="fulfilment" value={v} defaultChecked={v === 'ABHOLUNG'} className="size-5 accent-burgundy" />
                      {l}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className={fieldCls}>
              <Label htmlFor={f('budget')}>Budget (optional)</Label>
              <Input id={f('budget')} name="budget" maxLength={40} placeholder="z. B. 60–80 €" />
            </div>
            <div className={fieldCls}>
              <Label htmlFor={f('message')}>Deine Idee *</Label>
              <Textarea
                id={f('message')} name="message" rows={5} maxLength={3000} required
                aria-describedby={errors.message ? `${f('message')}-err` : `${f('message')}-hint`}
                aria-invalid={errors.message ? true : undefined}
              />
              <p id={`${f('message')}-hint`} className="text-sm text-muted-foreground">
                Farben, Motiv, Geschmack, Schriftzug und eventuelle Allergien.
              </p>
              <Err name="message" />
            </div>
          </fieldset>

          <fieldset className="grid gap-3">
            <legend className={legendCls}>Referenzbilder (optional)</legend>
            <p className="text-sm text-muted-foreground" id={f('files-hint')}>
              Bis zu {SITE.maxUploadFiles} Bilder als JPG, PNG oder WebP, je max. {SITE.maxUploadMb} MB.
              Wir entfernen Metadaten (z. B. Standort) automatisch. Bitte lade nur Bilder hoch, an denen du die Rechte hast,
              und keine Fotos, auf denen Personen erkennbar sind.
            </p>
            <div className="relative grid place-items-center gap-2 rounded-lg border-2 border-dashed border-burgundy bg-pink-soft p-6 text-center text-burgundy transition-colors hover:bg-pink/50 has-[:disabled]:opacity-50 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-burgundy">
              <input
                ref={fileInput}
                id={f('files')}
                type="file"
                accept={ACCEPTED_MIME.join(',')}
                multiple
                aria-describedby={f('files-hint')}
                disabled={files.length >= SITE.maxUploadFiles}
                onChange={(e) => onFiles(e.target.files)}
                className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
              <ImagePlusIcon className="size-7" aria-hidden="true" />
              <label htmlFor={f('files')}>
                <strong>Bilder auswählen</strong> oder hierher ziehen
              </label>
              <span className="text-sm">{files.length} von {SITE.maxUploadFiles}</span>
            </div>
            {fileErrors.length > 0 && (
              <ul className="grid gap-1 text-[.88rem] font-semibold text-destructive" role="alert">
                {fileErrors.map((e) => <li key={e}>{e}</li>)}
              </ul>
            )}
            {files.length > 0 && (
              <ul className="flex flex-wrap gap-3">
                {files.map((a, i) => (
                  <li key={a.url} className="relative">
                    <img src={a.url} alt={`Vorschau Referenzbild ${i + 1}`} className="size-24 rounded-md border-2 border-burgundy object-cover" />
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      aria-label={`Referenzbild ${i + 1} entfernen`}
                      className="absolute -top-3 -right-3 grid size-9 place-items-center rounded-full border-2 border-burgundy bg-cream text-burgundy hover:bg-pink"
                    >
                      <XIcon className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>

          <fieldset className="grid gap-4">
            <legend className={legendCls}>Wie erreichen wir dich?</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className={fieldCls}>
                <Label htmlFor={f('name')}>Name *</Label>
                <Input id={f('name')} name="name" autoComplete="name" maxLength={100} required {...errProps('name')} />
                <Err name="name" />
              </div>
              <div className={fieldCls}>
                <Label htmlFor={f('email')}>E-Mail *</Label>
                <Input id={f('email')} name="email" type="email" autoComplete="email" maxLength={254} required {...errProps('email')} />
                <Err name="email" />
              </div>
            </div>
            <div className={fieldCls}>
              <Label htmlFor={f('phone')}>Telefon (optional, für Rückfragen)</Label>
              <Input id={f('phone')} name="phone" type="tel" autoComplete="tel" maxLength={30} />
            </div>
            {/* Honeypot gegen Spam-Bots – für Menschen unsichtbar */}
            <div className="absolute -left-[10000px] size-px overflow-hidden" aria-hidden="true">
              <label htmlFor={f('website')}>Website</label>
              <input id={f('website')} name="website" tabIndex={-1} autoComplete="off" />
            </div>
          </fieldset>

          <div className="grid gap-1.5">
            <div className="flex items-start gap-3 text-[.92rem]">
              <input
                id={f('privacyConsent')} type="checkbox" name="privacyConsent" required
                className="mt-0.5 size-5 flex-none accent-burgundy" {...errProps('privacyConsent')}
              />
              <label htmlFor={f('privacyConsent')}>
                Ich habe die <a href="#/datenschutz" target="_blank" rel="noopener" className="font-semibold underline">Datenschutzhinweise</a> gelesen.
                Meine Angaben und Bilder werden nur zur Bearbeitung dieser Anfrage verwendet und spätestens {SITE.retentionDays} Tage
                nach Abschluss gelöscht. *
              </label>
            </div>
            <Err name="privacyConsent" />
          </div>

          {status.kind === 'error' && (
            <p role="alert" className="rounded-md border-2 border-destructive bg-[#fde2e2] px-4 py-3.5 text-[#7a1212]">{status.msg}</p>
          )}

          <Button type="submit" size="lg" disabled={status.kind === 'sending'} aria-busy={status.kind === 'sending'} className="justify-self-start">
            {status.kind === 'sending' && <Loader2Icon className="animate-spin" aria-hidden="true" />}
            {status.kind === 'sending' ? 'Wird gesendet …' : 'Unverbindlich anfragen'}
          </Button>
          <p className="text-sm text-muted-foreground">
            Mit dem Absenden entsteht noch kein Kaufvertrag. Verbindlich wird es erst, wenn du unser Angebot bestätigst.
          </p>
        </form>
      </div>
    </section>
  );
}
