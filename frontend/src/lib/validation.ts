/**
 * Eingaberegeln – identisch mit dem Backend (de.bakedclub.web.validation.InputRules).
 *
 * Wichtig: Die Prüfung im Browser ist nur Komfort. Verbindlich prüft das Backend, weil sich
 * alles im Browser umgehen lässt. Schutz vor Code-Injection entsteht nicht durch „Filtern“
 * von Text, sondern durch kontextgerechte Ausgabe: React escapt alles, die Mail an die
 * Bäckerei ist reiner Text, die Datenbank nutzt ausschließlich Parameter (JPA).
 */

export const LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  message: 2000,
  messageMin: 10,
  budgetMax: 99_999,
  street: 100,
  zip: 5,
  city: 60,
  note: 300,
} as const;

/** Buchstaben (inkl. Umlaute/Akzente), Leerzeichen, Punkt, Apostroph, Bindestrich. */
export const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'\-]{1,99}$/u;
/** Bewusst strenger als RFC 5322: keine Anführungszeichen, keine Kommentare, keine Zeilenumbrüche. */
export const EMAIL_RE = /^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9\-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9\-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$/;
export const PHONE_RE = /^\+?[0-9 ()/\-]{6,30}$/;
export const PHONE_ALLOWED = /[^0-9 ()/+\-]/g;
export const ZIP_RE = /^[0-9]{5}$/;
/** Straße + Hausnummer: Buchstaben, Ziffern, Leerzeichen, . - / , ' */
export const STREET_RE = /^[\p{L}\p{M}0-9][\p{L}\p{M}0-9 .,'/\-]{2,99}$/u;
export const CITY_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'\-()]{1,59}$/u;

/**
 * Unsichtbare und steuernde Zeichen, die in Freitext nichts verloren haben:
 * - C0/C1-Steuerzeichen (außer Zeilenumbruch/Tab in mehrzeiligen Feldern), u. a. NUL-Bytes
 * - Bidi-Overrides/-Isolates (CVE-2021-42574 „Trojan Source“: Text sieht anders aus, als er ist)
 * - Zero-Width-Space/-Non-Joiner, LRM/RLM, Zeilen-/Absatztrenner, BOM
 * (U+200D Zero-Width-Joiner bleibt erlaubt – nötig für zusammengesetzte Emojis.)
 */
const FORBIDDEN_SINGLE = /[\u0000-\u001F\u007F-\u009F\u200B\u200C\u200E\u200F\u202A-\u202E\u2028\u2029\u2066-\u2069\uFEFF]/;
const FORBIDDEN_MULTI = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B\u200C\u200E\u200F\u202A-\u202E\u2028\u2029\u2066-\u2069\uFEFF]/;

export function hasForbiddenChars(text: string, multiline = false): boolean {
  return (multiline ? FORBIDDEN_MULTI : FORBIDDEN_SINGLE).test(text);
}

/** Einheitliche Form: Unicode NFC, Zeilenenden \n, keine Leerzeichen am Rand. */
export function normalizeText(text: string): string {
  return text.normalize('NFC').replace(/\r\n?/g, '\n').trim();
}

/** Zählt sichtbare Zeichen so wie das Backend (Unicode-Codepoints statt UTF-16-Einheiten). */
export function charCount(text: string): number {
  return Array.from(text).length;
}

export type FieldCheck = string | null;

export function checkName(v: string): FieldCheck {
  if (!v) return 'Bitte gib deinen Namen an.';
  if (hasForbiddenChars(v) || !NAME_RE.test(v)) return 'Bitte nur Buchstaben, Leerzeichen, Punkt, Apostroph oder Bindestrich.';
  return null;
}

export function checkEmail(v: string): FieldCheck {
  if (!v) return 'Bitte gib deine E-Mail-Adresse an.';
  if (v.length > LIMITS.email || !EMAIL_RE.test(v)) return 'Bitte gib eine gültige E-Mail-Adresse an.';
  return null;
}

export function checkPhone(v: string, required = false): FieldCheck {
  if (!v) return required ? 'Bitte gib eine Telefonnummer für Rückfragen an.' : null;
  if (!PHONE_RE.test(v)) return 'Bitte nur Ziffern, Leerzeichen und + ( ) / - (6–30 Zeichen).';
  return null;
}

export function checkMessage(v: string): FieldCheck {
  const n = charCount(v);
  if (n < LIMITS.messageMin) return `Beschreib uns kurz deinen Wunsch (mind. ${LIMITS.messageMin} Zeichen).`;
  if (n > LIMITS.message) return `Bitte höchstens ${LIMITS.message} Zeichen.`;
  if (hasForbiddenChars(v, true)) return 'Der Text enthält unsichtbare Steuerzeichen. Bitte tippe ihn neu, statt ihn einzufügen.';
  return null;
}

export function checkBudget(v: string): FieldCheck {
  if (!v) return null;
  if (!/^[0-9]{1,5}$/.test(v)) return 'Bitte nur eine ganze Zahl in Euro angeben.';
  return null;
}
