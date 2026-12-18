// Übernommen und erweitert aus tests/shop.test.mjs des ZIP-Entwurfs.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import catalog from '@catalog';
import { formatPrice } from '@/lib/site';
import { MAX_QTY, reducer } from '@/lib/cart';
import { checkUpload, readDimensions } from '@/lib/uploads';
import type { Catalog, Product } from '@/lib/types';
import { GALLERY } from '@/components/Gallery';

const cat = catalog as unknown as Catalog;
const byId = (id: string) => cat.products.find((p) => p.id === id) as Product;
const pub = (rel: string) => fileURLToPath(new URL(`../../public/${rel}`, import.meta.url));
const nbsp = (s: string) => s.replace(/\s/g, ' ');

describe('Preise', () => {
  it('rechnet Cent genau einmal in Euro um', () => {
    expect(nbsp(formatPrice(350))).toBe('3,50 €');
    expect(nbsp(formatPrice(3400))).toBe('34,00 €');
  });
});

describe('Warenkorb', () => {
  it('addiert Mengen und Summen', () => {
    let s = reducer([], { type: 'add', product: byId('melt-classic'), quantity: 2 });
    s = reducer(s, { type: 'add', product: byId('fudge-classic') });
    expect(s.map((l) => l.quantity)).toEqual([2, 1]);
    expect(s.reduce((n, l) => n + l.quantity * l.priceCents, 0)).toBe(2 * 350 + 320);
  });
  it('begrenzt die Menge pro Sorte und entfernt bei 0', () => {
    let s = reducer([], { type: 'add', product: byId('melt-classic'), quantity: 999 });
    expect(s[0].quantity).toBe(MAX_QTY);
    s = reducer(s, { type: 'set', productId: 'melt-classic', quantity: 0 });
    expect(s).toEqual([]);
  });
});

describe('Bilder', () => {
  it('Produktfotos und Galerie-Originale sind vorhanden', () => {
    for (const p of cat.products) if (p.photo) expect(existsSync(pub(`img/${p.photo}`))).toBe(true);
    for (const g of GALLERY) expect(existsSync(pub(`img/galerie/${g.file}.webp`))).toBe(true);
  });
});

describe('Uploads', () => {
  it('weist falsche Formate ab', async () => {
    const svg = new File(['<svg/>'], 'x.svg', { type: 'image/svg+xml' });
    expect((await checkUpload(svg, 5)).ok).toBe(false);
    expect((await checkUpload(new File([new Uint8Array(6 * 1024 * 1024)], 'x.png'), 5)).ok).toBe(false);
  });
  it('erkennt zu große Abmessungen vor dem Dekodieren', async () => {
    // PNG-Kopf mit 20480 × 20480 Pixeln
    const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 80, 0, 0, 0, 80, 0]);
    expect(readDimensions(png, 'png')).toEqual([20480, 20480]);
    const res = await checkUpload(new File([png], 'gross.png', { type: 'image/png' }), 5);
    expect(res.ok).toBe(false);
  });
  it('liest Abmessungen aus JPEG-Kopf', () => {
    // SOI, SOF0 mit Höhe 300, Breite 400
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0x2c, 0x01, 0x90, 0x03, 0, 0, 0, 0, 0, 0, 0]);
    expect(readDimensions(jpg, 'jpeg')).toEqual([400, 300]);
  });
  it('liest Abmessungen aus echten WebP-Dateien', async () => {
    const { readFileSync } = await import('node:fs');
    const bytes = new Uint8Array(readFileSync(pub('img/galerie/galerie-6.webp')));
    expect(readDimensions(bytes, 'webp')).toEqual([936, 1231]);
  });
});
