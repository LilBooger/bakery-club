/**
 * Clientseitige Vorprüfung von Referenzbildern.
 *
 * WICHTIG: Das ist nur Komfort (schnelles Feedback). Die verbindliche Prüfung
 * passiert im Backend (Magic Bytes, Dekodierung, Neu-Encoding, Virenscan),
 * weil sich alles im Browser umgehen lässt.
 */
export const ACCEPTED_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const;

export type UploadCheck = { ok: true; kind: 'jpeg' | 'png' | 'webp' } | { ok: false; reason: string };

export function sniffImage(bytes: Uint8Array): 'jpeg' | 'png' | 'webp' | null {
  const b = bytes;
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (
    b.length >= 8 &&
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
    b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a
  ) return 'png';
  if (
    b.length >= 12 &&
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && // RIFF
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 // WEBP
  ) return 'webp';
  return null;
}

export async function checkUpload(file: File, maxMb: number): Promise<UploadCheck> {
  if (file.size === 0) return { ok: false, reason: 'Die Datei ist leer.' };
  if (file.size > maxMb * 1024 * 1024) {
    return { ok: false, reason: `Die Datei ist größer als ${maxMb} MB.` };
  }
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const kind = sniffImage(head);
  if (!kind) {
    return { ok: false, reason: 'Nur echte JPG-, PNG- oder WebP-Bilder sind erlaubt.' };
  }
  return { ok: true, kind };
}
