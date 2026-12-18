import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Schriften lokal gebündelt – kein Abruf bei Google Fonts (DSGVO, vgl. LG München I, 3 O 17493/20)
import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource/bagel-fat-one/latin-ext-400.css';
import '@fontsource-variable/dm-sans';
import './styles/global.css';
import App from './App';
import { CartProvider } from './lib/cart';
import { ToastProvider } from './lib/toast';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CartProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </CartProvider>
  </StrictMode>,
);
