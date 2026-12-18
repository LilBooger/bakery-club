import { describe, expect, it } from 'vitest';
import { charCount, checkBudget, checkEmail, checkMessage, checkName, checkPhone, hasForbiddenChars, normalizeText } from '@/lib/validation';
import { checkUpload } from '@/lib/uploads';

describe('Eingaberegeln (gleich wie im Backend)', () => {
  it('Namen: echte Namen ja, Code nein', () => {
    for (const ok of ['Mia', 'Jörg Müller-Lüdenscheidt', "Anne-Marie O'Neil", 'Dr. Ana Núñez']) expect(checkName(ok)).toBeNull();
    for (const bad of ['<script>alert(1)</script>', "Robert'); DROP TABLE x;--", '${jndi:ldap://x}', '{{7*7}}', 'a', 'Mia\nBcc: x@y.de']) {
      expect(checkName(bad)).not.toBeNull();
    }
  });
  it('E-Mail: keine Header-Injection', () => {
    expect(checkEmail('mia.mueller+torte@example.com')).toBeNull();
    for (const bad of ['a@b', 'a@b.de\r\nBcc: x@y.de', '"x"@y.de', '<a@b.de>', 'a@b.de,c@d.de']) expect(checkEmail(bad)).not.toBeNull();
  });
  it('Telefon und Budget streng', () => {
    expect(checkPhone('+49 2131 / 123-45')).toBeNull();
    expect(checkPhone('')).toBeNull();
    expect(checkPhone('', true)).not.toBeNull();
    expect(checkPhone('ruf an')).not.toBeNull();
    expect(checkBudget('80')).toBeNull();
    for (const bad of ['80€', '-5', '1e5', '60-80', '123456']) expect(checkBudget(bad)).not.toBeNull();
  });
  it('Freitext: Länge in Zeichen und keine unsichtbaren Steuerzeichen', () => {
    expect(checkMessage('kurz')).not.toBeNull();
    expect(checkMessage('a'.repeat(2001))).not.toBeNull();
    expect(checkMessage('Torte mit <3 und 🎂, bitte!')).toBeNull();
    expect(hasForbiddenChars('Torte \u202Eetrot', true)).toBe(true); // Trojan Source
    expect(hasForbiddenChars('NUL\u0000', true)).toBe(true);
    expect(hasForbiddenChars('Zeile\nZeile', true)).toBe(false);
    expect(hasForbiddenChars('Zeile\nZeile', false)).toBe(true);
    expect(charCount('🎂🎂')).toBe(2);
    expect(normalizeText('  Mu\u0308ller\r\n ')).toBe('Müller');
  });
  it('Uploads: WebP wird abgelehnt, nur JPG/PNG', async () => {
    const webp = new Uint8Array(32);
    webp.set([0x52, 0x49, 0x46, 0x46], 0);
    webp.set([0x57, 0x45, 0x42, 0x50], 8);
    expect((await checkUpload(new File([webp], 'x.webp', { type: 'image/webp' }), 5)).ok).toBe(false);
  });
});
