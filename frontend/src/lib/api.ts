import type { Catalog, InquiryPayload, OrderPayload } from './types';
import localCatalog from '@catalog';

const API_BASE = import.meta.env.VITE_API_BASE ?? '/api';
export const DEMO = import.meta.env.VITE_DEMO === 'true';

export async function fetchCatalog(signal?: AbortSignal): Promise<Catalog> {
  if (DEMO) return localCatalog as Catalog;
  const res = await fetch(`${API_BASE}/products`, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Sortiment konnte nicht geladen werden (${res.status}).`);
  return (await res.json()) as Catalog;
}

export interface InquiryResult {
  reference: string;
}

/** Problem Details (RFC 9457) vom Backend in eine lesbare Meldung übersetzen. */
async function readProblem(res: Response): Promise<string> {
  try {
    const p = await res.json();
    if (Array.isArray(p.errors) && p.errors.length) return p.errors.join(' ');
    if (typeof p.detail === 'string') return p.detail;
  } catch {
    /* kein JSON */
  }
  if (res.status === 413) return 'Die Anhänge sind zu groß.';
  if (res.status === 429) return 'Zu viele Anfragen in kurzer Zeit. Bitte versuche es später erneut.';
  return 'Die Anfrage konnte nicht gesendet werden. Bitte versuche es später erneut.';
}

export async function sendInquiry(payload: InquiryPayload, files: File[]): Promise<InquiryResult> {
  if (DEMO) {
    await new Promise((r) => setTimeout(r, 900));
    return { reference: 'DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase() };
  }
  const form = new FormData();
  form.append('inquiry', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  files.forEach((f) => form.append('files', f, f.name));
  const res = await fetch(`${API_BASE}/inquiries`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(await readProblem(res));
  return (await res.json()) as InquiryResult;
}

export interface OrderResult {
  reference: string;
  checkoutUrl: string;
}

/**
 * Legt die Bestellung an und liefert die Stripe-Bezahlseite. Preise rechnet allein das Backend.
 * Die Weiterleitung erfolgt nur zu checkout.stripe.com oder zur eigenen Dankeseite.
 */
export async function createOrder(payload: OrderPayload): Promise<OrderResult> {
  if (DEMO) {
    await new Promise((r) => setTimeout(r, 900));
    const reference = 'BO-DEMO' + Math.random().toString(36).slice(2, 6).toUpperCase();
    return { reference, checkoutUrl: `#/bestellung/danke?ref=${reference}&demo=1` };
  }
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await readProblem(res));
  const data = (await res.json()) as OrderResult;
  if (!isSafeRedirect(data.checkoutUrl)) throw new Error('Unerwartete Antwort vom Server.');
  return data;
}

/** Schutz vor Open Redirect: nur Stripe-Checkout oder eigene Seite. */
export function isSafeRedirect(url: string): boolean {
  if (url.startsWith('#/')) return true;
  try {
    const u = new URL(url, window.location.origin);
    return (u.protocol === 'https:' && u.hostname === 'checkout.stripe.com') || u.origin === window.location.origin;
  } catch {
    return false;
  }
}
