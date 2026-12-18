import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import type { InquiryPayload, Occasion } from '../lib/types';
import { SITE, formatPrice } from '../lib/site';
import { useCart } from '../lib/cart';
import { ACCEPTED_MIME, checkUpload } from '../lib/uploads';
import { sendInquiry, DEMO } from '../lib/api';

const OCCASIONS: { v: Occasion; l: string }[] = [
  { v: 'GEBURTSTAG', l: 'Geburtstag' },
  { v: 'HOCHZEIT', l: 'Hochzeit' },
  { v: 'TAUFE_KOMMUNION', l: 'Taufe / Kommunion / Konfirmation' },
  { v: 'FIRMENFEIER', l: 'Firmenfeier' },
  { v: 'JUBILAEUM', l: 'Jubiläum' },
  { v: 'EINFACH_SO', l: 'Einfach so' },
  { v: 'SONSTIGES', l: 'Sonstiges' },
];

const WISHES = ['Motivtorte', 'Vintage-Herztorte', 'Cupcakes', 'Melt Cookies', 'Fudge Brownies', 'Gemischte Box', 'Etwas anderes'];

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

export function InquiryForm({ prefillWish, onPrefillUsed }: { prefillWish: string | null; onPrefillUsed: () => void }) {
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

  useEffect(() => {
    if (prefillWish) {
      setWish(WISHES.includes(prefillWish) ? prefillWish : 'Motivtorte');
      onPrefillUsed();
    }
  }, [prefillWish, onPrefillUsed]);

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
      message: get('message'),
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
    if (payload.message.length < 10) errs.message = 'Beschreib uns kurz deinen Wunsch (mind. 10 Zeichen).';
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
      clear();
    } catch (err) {
      setStatus({ kind: 'error', msg: err instanceof Error ? err.message : 'Unbekannter Fehler.' });
    }
  }

  const f = (name: string) => `${uid}-${name}`;
  const errProps = (name: string) =>
    errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': `${f(name)}-err` } : {};
  const Err = ({ name }: { name: string }) =>
    errors[name] ? <p className="field-err" id={`${f(name)}-err`}>{errors[name]}</p> : null;

  if (status.kind === 'ok') {
    return (
      <section className="section inquiry" id="anfrage" aria-labelledby="inq-title">
        <div className="wrap narrow success" role="status">
          <h2 id="inq-title">Danke, deine Anfrage ist da! ♥</h2>
          <p>
            Wir melden uns innerhalb von 48 Stunden per E-Mail mit Rückfragen oder einem Angebot.
            Deine Referenz: <strong>{status.ref}</strong>
          </p>
          {DEMO && <p className="muted small">(Vorschau-Modus: Es wurde nichts übertragen.)</p>}
          <button className="btn btn-burgundy" onClick={() => setStatus({ kind: 'idle' })}>Neue Anfrage</button>
        </div>
      </section>
    );
  }

  return (
    <section className="section inquiry" id="anfrage" aria-labelledby="inq-title">
      <div className="wrap inquiry-grid">
        <div className="inquiry-intro">
          <p className="chip chip-burgundy">Wunschtorte &amp; Bestellung</p>
          <h2 id="inq-title">Erzähl uns, was du feierst.</h2>
          <p>
            Geburtstagstorte, Hochzeits-Cupcakes oder einfach eine Box Cookies für zwischendurch –
            schreib uns deinen Wunsch und häng gern Referenzbilder an. Du bekommst ein unverbindliches Angebot.
          </p>
          <ol className="steps">
            <li><span><strong>Anfrage senden</strong> – mit Anlass, Termin und Ideen</span></li>
            <li><span><strong>Angebot erhalten</strong> – innerhalb von 48 Stunden</span></li>
            <li><span><strong>Bestätigen</strong> – erst dann wird’s verbindlich</span></li>
          </ol>
        </div>

        <form ref={formRef} className="form" onSubmit={onSubmit} noValidate aria-describedby={`${uid}-req`}>
          <p id={`${uid}-req`} className="muted small">Pflichtfelder sind mit * markiert.</p>

          {lines.length > 0 && (
            <fieldset className="cart-summary">
              <legend>Deine Box</legend>
              <ul>
                {lines.map((l) => (
                  <li key={l.productId}>
                    {l.quantity} × {l.name} <span>{formatPrice(l.quantity * l.priceCents)}</span>
                  </li>
                ))}
              </ul>
              <p className="total">Zwischensumme <strong>{formatPrice(totalCents)}</strong></p>
            </fieldset>
          )}

          <fieldset>
            <legend>Was dürfen wir backen?</legend>
            <div className="chips-select" role="radiogroup" aria-label="Produktwunsch">
              {WISHES.map((w) => (
                <label key={w} className={wish === w ? 'pill active' : 'pill'}>
                  <input type="radio" name="productWish" value={w} checked={wish === w} onChange={() => setWish(w)} />
                  {w}
                </label>
              ))}
            </div>
            <div className="row">
              <div className="field">
                <label htmlFor={f('occasion')}>Anlass *</label>
                <select id={f('occasion')} name="occasion" defaultValue="GEBURTSTAG" required>
                  {OCCASIONS.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor={f('servings')}>Personen / Stückzahl</label>
                <input id={f('servings')} name="servings" type="number" min={1} max={500} inputMode="numeric" />
              </div>
            </div>
            <div className="row">
              <div className="field">
                <label htmlFor={f('desiredDate')}>Wunschtermin *</label>
                <input id={f('desiredDate')} name="desiredDate" type="date" min={earliest} required {...errProps('desiredDate')} />
                <Err name="desiredDate" />
              </div>
              <div className="field">
                <span className="label" id={f('fulfil')}>Abholung oder Lieferung</span>
                <div className="radio-row" role="radiogroup" aria-labelledby={f('fulfil')}>
                  <label><input type="radio" name="fulfilment" value="ABHOLUNG" defaultChecked /> Abholung</label>
                  <label><input type="radio" name="fulfilment" value="LIEFERUNG" /> Lieferung</label>
                </div>
              </div>
            </div>
            <div className="field">
              <label htmlFor={f('budget')}>Budget (optional)</label>
              <input id={f('budget')} name="budget" maxLength={40} placeholder="z. B. 60–80 €" />
            </div>
            <div className="field">
              <label htmlFor={f('message')}>Deine Idee *</label>
              <textarea
                id={f('message')} name="message" rows={5} maxLength={3000} required
                placeholder="Farben, Motiv, Geschmack, Schriftzug, Allergien …" {...errProps('message')}
              />
              <Err name="message" />
            </div>
          </fieldset>

          <fieldset>
            <legend>Referenzbilder (optional)</legend>
            <p className="muted small" id={f('files-hint')}>
              Bis zu {SITE.maxUploadFiles} Bilder als JPG, PNG oder WebP, je max. {SITE.maxUploadMb} MB.
              Wir entfernen Metadaten (z. B. Standort) automatisch. Bitte lade nur Bilder hoch, an denen du die Rechte hast,
              und keine Fotos, auf denen Personen erkennbar sind.
            </p>
            <div className="dropzone">
              <input
                ref={fileInput}
                id={f('files')}
                type="file"
                accept={ACCEPTED_MIME.join(',')}
                multiple
                aria-describedby={f('files-hint')}
                disabled={files.length >= SITE.maxUploadFiles}
                onChange={(e) => onFiles(e.target.files)}
              />
              <label htmlFor={f('files')}>
                <strong>Bilder auswählen</strong> oder hierher ziehen
              </label>
            </div>
            {fileErrors.length > 0 && (
              <ul className="field-err" role="alert">{fileErrors.map((e) => <li key={e}>{e}</li>)}</ul>
            )}
            {files.length > 0 && (
              <ul className="thumbs">
                {files.map((a, i) => (
                  <li key={a.url}>
                    <img src={a.url} alt={`Vorschau Referenzbild ${i + 1}`} />
                    <button type="button" onClick={() => removeFile(i)} aria-label={`Referenzbild ${i + 1} entfernen`}>✕</button>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>

          <fieldset>
            <legend>Wie erreichen wir dich?</legend>
            <div className="row">
              <div className="field">
                <label htmlFor={f('name')}>Name *</label>
                <input id={f('name')} name="name" autoComplete="name" maxLength={100} required {...errProps('name')} />
                <Err name="name" />
              </div>
              <div className="field">
                <label htmlFor={f('email')}>E-Mail *</label>
                <input id={f('email')} name="email" type="email" autoComplete="email" maxLength={254} required {...errProps('email')} />
                <Err name="email" />
              </div>
            </div>
            <div className="field">
              <label htmlFor={f('phone')}>Telefon (optional, für Rückfragen)</label>
              <input id={f('phone')} name="phone" type="tel" autoComplete="tel" maxLength={30} />
            </div>
            {/* Honeypot gegen Spam-Bots – für Menschen unsichtbar */}
            <div className="hp" aria-hidden="true">
              <label htmlFor={f('website')}>Website</label>
              <input id={f('website')} name="website" tabIndex={-1} autoComplete="off" />
            </div>
          </fieldset>

          <div className="consent">
            <input id={f('privacyConsent')} type="checkbox" name="privacyConsent" required {...errProps('privacyConsent')} />
            <label htmlFor={f('privacyConsent')}>
              Ich habe die <a href="#/datenschutz" target="_blank" rel="noopener">Datenschutzhinweise</a> gelesen. Meine Angaben
              und Bilder werden nur zur Bearbeitung dieser Anfrage verwendet und spätestens {SITE.retentionDays} Tage nach
              Abschluss gelöscht. *
            </label>
          </div>
          <Err name="privacyConsent" />

          {status.kind === 'error' && <p className="alert" role="alert">{status.msg}</p>}

          <button className="btn btn-burgundy btn-lg" type="submit" disabled={status.kind === 'sending'}>
            {status.kind === 'sending' ? 'Wird gesendet …' : 'Unverbindlich anfragen'}
          </button>
          <p className="muted small">
            Mit dem Absenden entsteht noch kein Kaufvertrag. Verbindlich wird es erst, wenn du unser Angebot bestätigst.
          </p>
        </form>
      </div>
    </section>
  );
}
