import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { Catalog, Product } from './lib/types';
import { fetchCatalog } from './lib/api';
import { useRoute } from './lib/route';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Shop } from './components/Shop';
import { Gallery, type GalleryItem } from './components/Gallery';
import { About } from './components/About';
import type { Prefill } from './components/InquiryForm';

// Das Formular (HeroUI/React Aria, ~120 kB gzip) liegt unterhalb des ersten Bildschirms:
// erst nachladen, damit Hero und Sortiment schneller erscheinen.
const loadForm = () => import('./components/InquiryForm');
const InquiryForm = lazy(() => loadForm().then((m) => ({ default: m.InquiryForm })));
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { MobileCartBar } from './components/MobileCartBar';
import { LegalPage } from './pages/Legal';
import { CheckoutPage } from './pages/Checkout';
import { OrderThanksPage } from './pages/OrderThanks';

export default function App() {
  const { page, anchor, params } = useRoute();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [prefill, setPrefill] = useState<Prefill | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    fetchCatalog(ac.signal)
      .then(setCatalog)
      .catch((e: unknown) => {
        if (!ac.signal.aborted) setError(e instanceof Error ? e.message : 'Fehler beim Laden.');
      });
    return () => ac.abort();
  }, []);

  // Formular im Leerlauf vorladen, damit es beim Scrollen schon bereitsteht
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    idle(() => void loadForm());
  }, []);

  // Sprungmarken (#sortiment etc.) und Seitenwechsel
  useEffect(() => {
    if (page !== 'home') {
      window.scrollTo({ top: 0 });
      return;
    }
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [page, anchor, catalog]);

  const toForm = () => requestAnimationFrame(() => document.getElementById('anfrage')?.scrollIntoView({ behavior: 'smooth' }));

  const inquire = useCallback((p: Product) => {
    setPrefill({ wish: p.id === 'vintage-herztorte' ? 'Vintage-Herztorte' : 'Motivtorte' });
    toForm();
  }, []);
  const useTemplate = useCallback((item: GalleryItem) => {
    setPrefill({ wish: item.wish, template: item });
    toForm();
  }, []);
  const clearPrefill = useCallback(() => setPrefill(null), []);
  const openCart = useCallback(() => setCartOpen(true), []);

  return (
    <>
      <Header onOpenCart={openCart} />
      <main id="main" tabIndex={-1}>
        {page === 'home' ? (
          <>
            <Hero />
            <Shop catalog={catalog} error={error} onInquire={inquire} onOpenCart={openCart} />
            <Suspense fallback={<section id="anfrage" aria-busy="true" className="min-h-[70rem] bg-pink-soft" />}>
              <InquiryForm prefill={prefill} onPrefillUsed={clearPrefill} />
            </Suspense>
            <Gallery onUseAsTemplate={useTemplate} />
            <About />
          </>
        ) : page === 'kasse' ? (
          <CheckoutPage catalog={catalog} cancelled={params.get('abgebrochen') === '1'} />
        ) : page === 'danke' ? (
          <OrderThanksPage reference={params.get('ref')} demo={params.get('demo') === '1'} />
        ) : (
          <LegalPage page={page} catalog={catalog} />
        )}
      </main>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} catalog={catalog} />
      {!cartOpen && page === 'home' && <MobileCartBar onOpenCart={openCart} />}
    </>
  );
}
