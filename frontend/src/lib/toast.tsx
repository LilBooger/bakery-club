import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckIcon } from 'lucide-react';

interface Toast {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}

const Ctx = createContext<((t: Omit<Toast, 'id'>) => void) | null>(null);

/**
 * Kurze Rückmeldung unten auf dem Bildschirm (aus dem ZIP-Entwurf übernommen).
 * role="status" sorgt dafür, dass Screenreader die Meldung vorlesen.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number>(0);
  const show = useCallback((t: Omit<Toast, 'id'>) => {
    window.clearTimeout(timer.current);
    setToast({ ...t, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <Ctx.Provider value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 sm:bottom-6">
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 rounded-full border-2 border-burgundy bg-paper py-2 pr-2 pl-4 text-ink shadow-sticker-sm animate-in fade-in-0 slide-in-from-bottom-3"
          >
            <span className="grid size-6 place-items-center rounded-full bg-burgundy text-cream">
              <CheckIcon className="size-4" aria-hidden="true" />
            </span>
            <span className="font-semibold">{toast.text}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action!.run();
                  setToast(null);
                }}
                className="min-h-10 rounded-full bg-pink px-4 text-sm font-bold text-burgundy hover:bg-pink-soft"
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useToast außerhalb von ToastProvider');
  return c;
}
