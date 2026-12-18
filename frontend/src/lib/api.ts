import type { Catalog, InquiryPayload } from './types';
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
