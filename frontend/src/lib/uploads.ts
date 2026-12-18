/**
 * Clientseitige Vorprüfung von Referenzbildern.
 *
 * WICHTIG: Das ist nur Komfort (schnelles Feedback). Die verbindliche Prüfung
 * passiert im Backend (Magic Bytes, Dekodierung, Neu-Encoding, Virenscan),
 * weil sich alles im Browser umgehen lässt.
 */
/** Nur JPG und PNG – WebP-Decoder hatten kritische Lücken (z. B. CVE-2023-4863), Angriffsfläche klein halten. */
export const ACCEPTED_MIME = ['image/jpeg', 'image/png', '.jpg', '.jpeg', '.png'] as const;

export type UploadCheck = { ok: true; kind: 'jpeg' | 'png' } | { ok: false; reason: string };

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

/** Gleiche Grenzen wie im Backend (bakedclub.uploads.max-side-px / max-pixels). */
export const MAX_SIDE_PX = 6000;
export const MAX_PIXELS = 16_000_000;

/**
 * Liest Breite/Höhe aus dem Dateikopf, ohne das Bild zu dekodieren (aus dem ZIP-Entwurf, um WebP ergänzt).
 * Liefert null, wenn die Angabe nicht gefunden wird – dann entscheidet das Backend.
 */
export function readDimensions(bytes: Uint8Array, kind: 'jpeg' | 'png' | 'webp'): [number, number] | null {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const len = bytes.byteLength;
  if (kind === 'png') {
    if (len >= 24 && d.getUint32(12) === 0x49484452) return [d.getUint32(16), d.getUint32(20)];
    return null;
  }
  if (kind === 'jpeg') {
    let pos = 2;
    while (pos + 9 < len && d.getUint8(pos) === 0xff) {
      while (pos < len && d.getUint8(pos) === 0xff) pos++;
      const marker = d.getUint8(pos++);
      if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (pos + 2 > len) break;
      const size = d.getUint16(pos);
      if (size < 2 || marker === 0xda || marker === 0xd9) break;
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        if (pos + 7 > len) break;
        return [d.getUint16(pos + 5), d.getUint16(pos + 3)];
      }
      pos += size;
    }
    return null;
  }
  // WebP: RIFF....WEBP + Chunk „VP8 “, „VP8L“ oder „VP8X“
  if (len < 30) return null;
  const chunk = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
  if (chunk === 'VP8X') return [1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16)), 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16))];
  if (chunk === 'VP8L') {
    const b = d.getUint32(21, true);
    return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)];
  }
  if (chunk === 'VP8 ') return [d.getUint16(26, true) & 0x3fff, d.getUint16(28, true) & 0x3fff];
  return null;
}

export async function checkUpload(file: File, maxMb: number): Promise<UploadCheck> {
  if (file.size === 0) return { ok: false, reason: 'Die Datei ist leer.' };
  if (file.size > maxMb * 1024 * 1024) {
    return { ok: false, reason: `Die Datei ist größer als ${maxMb} MB.` };
  }
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const kind = sniffImage(head);
  if (!kind || kind === 'webp') {
    return { ok: false, reason: 'Nur echte JPG- oder PNG-Bilder sind erlaubt.' };
  }
  const dims = readDimensions(new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer()), kind);
  if (dims && (dims[0] < 1 || dims[1] < 1 || dims[0] > MAX_SIDE_PX || dims[1] > MAX_SIDE_PX || dims[0] * dims[1] > MAX_PIXELS)) {
    return { ok: false, reason: 'Das Bild ist zu groß – bitte höchstens 16 Megapixel und 6.000 Pixel je Seite.' };
  }
  return { ok: true, kind };
}
