import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Catalog, Product } from './lib/types';
import { fetchCatalog } from './lib/api';
import { useRoute } from './lib/route';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Shop } from './components/Shop';
import { Gallery } from './components/Gallery';
import { About } from './components/About';
import { InquiryForm } from './components/InquiryForm';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { MobileCartBar } from './components/MobileCartBar';
import { LegalPage } from './pages/Legal';

const HIGHLIGHTS = ['melt-classic', 'fudge-classic', 'cupcakes-perlen', 'motivtorte'];

export default function App() {
  const { page, anchor } = useRoute();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [prefill, setPrefill] = useState<string | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    fetchCatalog(ac.signal)
      .then(setCatalog)
      .catch((e: unknown) => {
        if (!ac.signal.aborted) setError(e instanceof Error ? e.message : 'Fehler beim Laden.');
      });
    return () => ac.abort();
  }, []);

  // Sprungmarken (#sortiment etc.) und Seitenwechsel
  useEffect(() => {
    if (page !== 'home') {
      window.scrollTo({ top: 0 });
      return;
    }
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [page, anchor, catalog]);

  const highlights = useMemo(
    () => (catalog ? HIGHLIGHTS.map((id) => catalog.products.find((p) => p.id === id)).filter((p): p is Product => !!p) : []),
    [catalog],
  );

  const inquire = useCallback((p: Product) => {
    setPrefill(p.id === 'vintage-herztorte' ? 'Vintage-Herztorte' : 'Motivtorte');
    document.getElementById('anfrage')?.scrollIntoView({ behavior: 'smooth' });
  }, []);
  const clearPrefill = useCallback(() => setPrefill(null), []);

  return (
    <>
      <Header onOpenCart={() => setCartOpen(true)} />
      <main id="main" tabIndex={-1}>
        {page === 'home' ? (
          <>
            <Hero highlights={highlights} />
            <Shop catalog={catalog} error={error} onInquire={inquire} />
            <Gallery />
            <InquiryForm prefillWish={prefill} onPrefillUsed={clearPrefill} />
            <About />
          </>
        ) : (
          <LegalPage page={page} catalog={catalog} />
        )}
      </main>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      {!cartOpen && <MobileCartBar onOpenCart={() => setCartOpen(true)} />}
    </>
  );
}
