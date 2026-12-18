import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { CartLine, Product } from './types';

type Action =
  | { type: 'add'; product: Product; quantity?: number }
  | { type: 'set'; productId: string; quantity: number }
  | { type: 'clear' };

export const MAX_QTY = 50;
// sessionStorage = technisch notwendige Speicherung zur Bereitstellung des
// vom Nutzer gewünschten Dienstes (§ 25 Abs. 2 Nr. 2 TDDDG) – kein Consent nötig.
const KEY = 'bakedclub.cart.v1';

export function reducer(state: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case 'add': {
      const p = action.product;
      const n = Math.max(1, Math.floor(action.quantity ?? 1));
      const hit = state.find((l) => l.productId === p.id);
      if (hit) {
        return state.map((l) =>
          l.productId === p.id ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + n) } : l,
        );
      }
      return [...state, { productId: p.id, name: p.name, unit: p.unit, priceCents: p.priceCents, quantity: Math.min(MAX_QTY, n) }];
    }
    case 'set':
      return state
        .map((l) => (l.productId === action.productId ? { ...l, quantity: Math.min(MAX_QTY, action.quantity) } : l))
        .filter((l) => l.quantity > 0);
    case 'clear':
      return [];
  }
}

function load(): CartLine[] {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

interface CartCtx {
  lines: CartLine[];
  count: number;
  totalCents: number;
  add: (p: Product, quantity?: number) => void;
  quantityOf: (id: string) => number;
  setQty: (id: string, q: number) => void;
  clear: () => void;
}

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* Speicher nicht verfügbar – Warenkorb lebt dann nur im Speicher */
    }
  }, [lines]);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      totalCents: lines.reduce((n, l) => n + l.quantity * l.priceCents, 0),
      add: (product, quantity) => dispatch({ type: 'add', product, quantity }),
      quantityOf: (id) => lines.find((l) => l.productId === id)?.quantity ?? 0,
      setQty: (productId, quantity) => dispatch({ type: 'set', productId, quantity }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [lines],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart außerhalb von CartProvider');
  return c;
}
