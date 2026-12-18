/**
 * Zentrale Stammdaten für Impressum, Datenschutz und Footer.
 * ALLE Platzhalter in [eckigen Klammern] vor dem Livegang ersetzen.
 */
export const SITE = {
  brand: 'baked club',
  formerName: 'Sisters & Dough',
  legalName: '[Vorname Nachname] und [Vorname Nachname] GbR',
  owners: ['[Vorname Nachname]', '[Vorname Nachname]'],
  street: '[Straße Hausnummer]',
  zipCity: '[PLZ Ort]',
  email: '[hallo@bakedclub.de]',
  phone: '[Telefonnummer]',
  instagram: 'https://www.instagram.com/bakedclub___/',
  /** USt-IdNr. nach § 27a UStG – falls vorhanden, sonst null */
  vatId: null as string | null,
  /** true = Kleinunternehmer nach § 19 UStG, ändert den Preis-Hinweis */
  smallBusiness: false,
  /** Zuständige Lebensmittelüberwachung (Registrierung nach Art. 6 VO (EG) 852/2004) */
  foodAuthority: '[Kreis/Stadt], Veterinär- und Lebensmittelüberwachungsamt',
  /** Mindestvorlauf für Anfragen in Tagen */
  leadTimeDays: 3,
  maxUploadFiles: 3,
  maxUploadMb: 5,
  retentionDays: 90,
  /** Muss zu bakedclub.checkout in application.yml passen (Backend rechnet verbindlich). */
  deliveryFeeCents: 500,
  deliveryZipPrefixes: ['414'] as readonly string[],
} as const;

export const priceNote = SITE.smallBusiness
  ? 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.'
  : 'Alle Preise inkl. MwSt.';

const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
export const formatPrice = (cents: number) => eur.format(cents / 100);
