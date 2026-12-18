import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { CartLine, Product } from './types';

type Action =
  | { type: 'add'; product: Product }
  | { type: 'set'; productId: string; quantity: number }
  | { type: 'clear' };

const MAX_QTY = 50;
// sessionStorage = technisch notwendige Speicherung zur Bereitstellung des
// vom Nutzer gewünschten Dienstes (§ 25 Abs. 2 Nr. 2 TDDDG) – kein Consent nötig.
const KEY = 'bakedclub.cart.v1';

function reducer(state: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case 'add': {
      const p = action.product;
      const hit = state.find((l) => l.productId === p.id);
      if (hit) {
        return state.map((l) =>
          l.productId === p.id ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + 1) } : l,
        );
      }
      return [...state, { productId: p.id, name: p.name, unit: p.unit, priceCents: p.priceCents, quantity: 1 }];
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
  add: (p: Product) => void;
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
      add: (product) => dispatch({ type: 'add', product }),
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
