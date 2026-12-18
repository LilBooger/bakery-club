import { useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowLeftIcon, LockIcon, Loader2Icon, MinusIcon, PlusIcon, ShoppingBagIcon, Trash2Icon } from 'lucide-react';
import { I18nProvider } from '@heroui/react';
import type { Catalog, Fulfilment, OrderPayload } from '@/lib/types';
import { MAX_QTY, useCart } from '@/lib/cart';
import { SITE, formatPrice, priceNote } from '@/lib/site';
import { createOrder } from '@/lib/api';
import {
  CITY_RE, LIMITS, PHONE_ALLOWED, STREET_RE, ZIP_RE, charCount, checkEmail, checkName, checkPhone, hasForbiddenChars, normalizeText,
} from '@/lib/validation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ConsentCheckbox, DesiredDateField, FulfilmentRadio } from '@/components/HeroFields';
import { ProductVisual, TINT } from '@/components/Shop';

function minDate(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Kasse für das feste Sortiment: Box → Termin & Kontakt → Stripe.
 * Gestaltet nach § 312j BGB (Button-Lösung): Zusammenfassung, Gesamtpreis und Lieferkosten
 * direkt über dem Button „Zahlungspflichtig bestellen“.
 */
export function CheckoutPage({ catalog, cancelled }: { catalog: Catalog | null; cancelled: boolean }) {
  const { lines, totalCents, setQty } = useCart();
  const [fulfilment, setFulfilment] = useState<Fulfilment>('ABHOLUNG');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [noteLen, setNoteLen] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const earliest = useMemo(() => minDate(SITE.leadTimeDays), []);

  const deliveryCents = fulfilment === 'LIEFERUNG' ? SITE.deliveryFeeCents : 0;
  const grandTotal = totalCents + deliveryCents;
  const productOf = (id: string) => catalog?.products.find((p) => p.id === id);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? '').trim();

    const payload: OrderPayload = {
      items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      fulfilment,
      desiredDate: get('desiredDate'),
      name: normalizeText(get('name')),
      email: get('email'),
      phone: get('phone'),
      street: fulfilment === 'LIEFERUNG' ? normalizeText(get('street')) : '',
      zip: fulfilment === 'LIEFERUNG' ? get('zip') : '',
      city: fulfilment === 'LIEFERUNG' ? normalizeText(get('city')) : '',
      note: normalizeText(String(fd.get('note') ?? '')),
      acceptTerms: fd.get('acceptTerms') === 'on',
      website: get('website'),
    };

    const errs: Record<string, string> = {};
    const add = (k: string, m: string | null) => {
      if (m) errs[k] = m;
    };
    if (!payload.desiredDate || payload.desiredDate < earliest) {
      errs.desiredDate = `Frühestens ab ${new Date(earliest).toLocaleDateString('de-DE')}.`;
    }
    if (fulfilment === 'LIEFERUNG') {
      if (!STREET_RE.test(payload.street) || hasForbiddenChars(payload.street)) errs.street = 'Bitte gib Straße und Hausnummer an.';
      if (!ZIP_RE.test(payload.zip)) errs.zip = 'Bitte eine fünfstellige PLZ.';
      else if (!SITE.deliveryZipPrefixes.some((p) => payload.zip.startsWith(p))) {
        errs.zip = 'An diese PLZ liefern wir leider nicht – wähle bitte Abholung.';
      }
      if (!CITY_RE.test(payload.city) || hasForbiddenChars(payload.city)) errs.city = 'Bitte gib den Ort an.';
    }
    add('name', checkName(payload.name));
    add('email', checkEmail(payload.email));
    add('phone', checkPhone(payload.phone, true));
    if (charCount(payload.note) > LIMITS.note || hasForbiddenChars(payload.note, true)) {
      errs.note = `Bitte höchstens ${LIMITS.note} Zeichen, ohne unsichtbare Steuerzeichen.`;
    }
    if (!payload.acceptTerms) errs.acceptTerms = 'Bitte bestätige die Bestell- und Lieferbedingungen.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      const key = Object.keys(errs)[0];
      formRef.current
        ?.querySelector<HTMLElement>(`[data-field="${key}"] [role="spinbutton"], [data-field="${key}"] input:not([type="hidden"]), [name="${key}"]:not([type="hidden"])`)
        ?.focus();
      return;
    }

    setSending(true);
    try {
      const { checkoutUrl } = await createOrder(payload);
      // Weiter zur Bezahlseite (Stripe). Die Box bleibt erhalten, falls abgebrochen wird.
      window.location.assign(checkoutUrl);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unbekannter Fehler.');
      setSending(false);
    }
  }

  const errProps = (name: string) =>
    errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': `co-${name}-err` } : {};
  const Err = ({ name }: { name: string }) =>
    errors[name] ? <p className="text-[.88rem] font-semibold text-destructive" id={`co-${name}-err`}>{errors[name]}</p> : null;
  const field = 'grid gap-1.5';
  const legend = 'mb-3 p-0 font-display text-[1.35rem] text-burgundy';

  if (lines.length === 0) {
    return (
      <section className="py-[clamp(4rem,8vw,6rem)]" aria-labelledby="co-title">
        <div className="narrow grid justify-items-center gap-5 text-center">
          <div className="grid size-20 place-items-center rounded-full bg-pink-soft text-burgundy">
            <ShoppingBagIcon className="size-9" aria-hidden="true" />
          </div>
          <h1 id="co-title" className="text-[clamp(2rem,5vw,3rem)] text-burgundy">Deine Box ist leer</h1>
          <p className="text-muted-foreground">Leg Cookies, Brownies oder Kuchen aus dem Sortiment hinein.</p>
          <Button asChild>
            <a href="#sortiment">Zum Sortiment</a>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-[clamp(2.5rem,6vw,4.5rem)]" aria-labelledby="co-title">
      <div className="wrap">
        <a href="#sortiment" className="mb-6 inline-flex min-h-11 items-center gap-1.5 font-bold text-burgundy">
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Weiter einkaufen
        </a>
        <h1 id="co-title" className="mb-2 text-[clamp(2.2rem,5vw,3.4rem)] text-burgundy">Kasse</h1>
        <p className="mb-8 text-muted-foreground">
          Für Wunschtorten und individuelle Motive nutze bitte das <a href="#anfrage" className="font-semibold text-burgundy underline">Anfrageformular</a>.
        </p>

        {cancelled && (
          <p role="status" className="mb-6 rounded-md border-2 border-burgundy bg-pink-soft px-4 py-3">
            Die Zahlung wurde abgebrochen. Deine Box ist noch da – du kannst es einfach noch einmal versuchen.
          </p>
        )}

        <I18nProvider locale="de-DE">
          <form ref={formRef} onSubmit={onSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-[1.2fr_.8fr]">
            <div className="grid gap-8 rounded-xl border-2 border-burgundy bg-paper p-[clamp(1.4rem,3vw,2.4rem)]">
              <fieldset className="grid gap-4">
                <legend className={legend}>Wann und wie?</legend>
                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <DesiredDateField min={earliest} error={errors.desiredDate} />
                  <FulfilmentRadio value={fulfilment} onChange={setFulfilment} deliveryHint={`+${formatPrice(SITE.deliveryFeeCents)}`} />
                </div>
                {fulfilment === 'LIEFERUNG' && (
                  <div className="grid gap-4 rounded-lg bg-pink-soft p-4 animate-in fade-in-0 slide-in-from-top-1">
                    <p className="text-sm">Wir liefern in Neuss (PLZ 414…). Andere Orte gern auf Anfrage.</p>
                    <div className={field}>
                      <Label htmlFor="co-street">Straße und Hausnummer *</Label>
                      <Input id="co-street" name="street" autoComplete="street-address" maxLength={LIMITS.street} {...errProps('street')} />
                      <Err name="street" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-[.4fr_1fr]">
                      <div className={field}>
                        <Label htmlFor="co-zip">PLZ *</Label>
                        <Input
                          id="co-zip" name="zip" inputMode="numeric" autoComplete="postal-code" maxLength={LIMITS.zip}
                          onChange={(e) => {
                            const clean = e.target.value.replace(/[^0-9]/g, '');
                            if (clean !== e.target.value) e.target.value = clean;
                          }}
                          {...errProps('zip')}
                        />
                        <Err name="zip" />
                      </div>
                      <div className={field}>
                        <Label htmlFor="co-city">Ort *</Label>
                        <Input id="co-city" name="city" autoComplete="address-level2" maxLength={LIMITS.city} {...errProps('city')} />
                        <Err name="city" />
                      </div>
                    </div>
                  </div>
                )}
              </fieldset>

              <fieldset className="grid gap-4">
                <legend className={legend}>Deine Kontaktdaten</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className={field}>
                    <Label htmlFor="co-name">Name *</Label>
                    <Input id="co-name" name="name" autoComplete="name" maxLength={LIMITS.name} {...errProps('name')} />
                    <Err name="name" />
                  </div>
                  <div className={field}>
                    <Label htmlFor="co-email">E-Mail *</Label>
                    <Input
                      id="co-email" name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false}
                      maxLength={LIMITS.email} {...errProps('email')}
                    />
                    <Err name="email" />
                  </div>
                </div>
                <div className={field}>
                  <Label htmlFor="co-phone">Telefon für Rückfragen *</Label>
                  <Input
                    id="co-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={LIMITS.phone}
                    onChange={(e) => {
                      const clean = e.target.value.replace(PHONE_ALLOWED, '');
                      if (clean !== e.target.value) e.target.value = clean;
                    }}
                    {...errProps('phone')}
                  />
                  <Err name="phone" />
                </div>
                <div className={field}>
                  <Label htmlFor="co-note">Hinweis zur Bestellung (optional)</Label>
                  <Textarea
                    id="co-note" name="note" rows={3} maxLength={LIMITS.note} className="min-h-24"
                    onChange={(e) => setNoteLen(charCount(e.target.value))}
                    aria-describedby={`${errors.note ? 'co-note-err ' : ''}co-note-hint`}
                    aria-invalid={errors.note ? true : undefined}
                  />
                  <p id="co-note-hint" className="flex justify-between gap-3 text-sm text-muted-foreground">
                    <span>z. B. Sortenwunsch für die Box oder Klingel-Hinweis.</span>
                    <span aria-live="polite">{noteLen}/{LIMITS.note}</span>
                  </p>
                  <Err name="note" />
                </div>
                {/* Honeypot gegen Spam-Bots – für Menschen unsichtbar */}
                <div className="absolute -left-[10000px] size-px overflow-hidden" aria-hidden="true">
                  <label htmlFor="co-website">Website</label>
                  <input id="co-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>
              </fieldset>
            </div>

            {/* Zusammenfassung direkt über dem Bestell-Button (§ 312j Abs. 2 BGB) */}
            <aside className="grid gap-5 rounded-xl border-2 border-burgundy bg-paper p-[clamp(1.4rem,3vw,2rem)] lg:sticky lg:top-24" aria-labelledby="co-sum">
              <h2 id="co-sum" className="text-[1.6rem] text-burgundy">Deine Box</h2>
              <ul className="grid divide-y divide-border">
                {lines.map((l) => {
                  const p = productOf(l.productId);
                  return (
                    <li key={l.productId} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-3">
                      <div aria-hidden="true" className={cn('size-14 overflow-hidden rounded-[12px] p-1', p ? TINT[p.category] : 'bg-pink-soft')}>
                        {p && <ProductVisual product={p} />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold leading-snug">{l.name}</p>
                        <div className="mt-1 flex items-center gap-1">
                          <button
                            type="button" onClick={() => setQty(l.productId, l.quantity - 1)}
                            aria-label={l.quantity === 1 ? `${l.name} entfernen` : `${l.name}: eins weniger`}
                            className="grid size-9 place-items-center rounded-full border-2 border-burgundy text-burgundy hover:bg-pink-soft"
                          >
                            {l.quantity === 1 ? <Trash2Icon className="size-4" aria-hidden="true" /> : <MinusIcon className="size-4" aria-hidden="true" />}
                          </button>
                          <span className="min-w-7 text-center font-bold tabular-nums" aria-live="polite">{l.quantity}</span>
                          <button
                            type="button" onClick={() => setQty(l.productId, l.quantity + 1)} disabled={l.quantity >= MAX_QTY}
                            aria-label={`${l.name}: eins mehr`}
                            className="grid size-9 place-items-center rounded-full border-2 border-burgundy text-burgundy hover:bg-pink-soft disabled:opacity-40"
                          >
                            <PlusIcon className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <p className="text-right font-bold tabular-nums">{formatPrice(l.quantity * l.priceCents)}</p>
                    </li>
                  );
                })}
              </ul>
              <dl className="grid gap-1 border-t-2 border-dashed border-burgundy/40 pt-4">
                <div className="flex justify-between"><dt>Zwischensumme</dt><dd className="tabular-nums">{formatPrice(totalCents)}</dd></div>
                <div className="flex justify-between">
                  <dt>{fulfilment === 'LIEFERUNG' ? 'Lieferung' : 'Abholung'}</dt>
                  <dd className="tabular-nums">{deliveryCents ? formatPrice(deliveryCents) : 'kostenlos'}</dd>
                </div>
                <div className="mt-2 flex items-baseline justify-between text-lg">
                  <dt className="font-bold">Gesamt</dt>
                  <dd className="font-display text-3xl text-burgundy tabular-nums">{formatPrice(grandTotal)}</dd>
                </div>
                <p className="text-sm text-muted-foreground">{priceNote}</p>
              </dl>

              <div className="grid gap-1.5">
                <ConsentCheckbox name="acceptTerms" error={errors.acceptTerms}>
                  Ich habe die <a href="#/agb" target="_blank" rel="noopener" className="font-semibold underline">Bestell- und Lieferbedingungen</a> gelesen
                  und akzeptiere sie. *
                </ConsentCheckbox>
                <Err name="acceptTerms" />
              </div>
              <p className="text-sm text-muted-foreground">
                Kein Widerrufsrecht: Unsere Backwaren sind frisch und schnell verderblich (§ 312g Abs. 2 Nr. 2 BGB).
                Wie wir deine Daten verarbeiten, steht in der <a href="#/datenschutz" target="_blank" rel="noopener" className="underline">Datenschutzerklärung</a>.
              </p>

              {serverError && (
                <p role="alert" className="rounded-md border-2 border-destructive bg-[#fde2e2] px-4 py-3 text-[#7a1212]">{serverError}</p>
              )}

              <Button type="submit" size="lg" disabled={sending} aria-busy={sending} className="w-full">
                {sending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : <LockIcon aria-hidden="true" />}
                {sending ? 'Weiter zur Zahlung …' : 'Zahlungspflichtig bestellen'}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Bezahlt wird sicher über Stripe (Karte, Apple Pay, Google Pay u. a.). Deine Kartendaten sehen wir nicht.
              </p>
            </aside>
          </form>
        </I18nProvider>
      </div>
    </section>
  );
}
