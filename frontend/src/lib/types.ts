export type AllergenCode =
  | 'gluten' | 'crustaceans' | 'eggs' | 'fish' | 'peanuts' | 'soy' | 'milk'
  | 'nuts' | 'celery' | 'mustard' | 'sesame' | 'sulphites' | 'lupin' | 'molluscs';

export type Illustration =
  | 'cookie' | 'cookie-green' | 'cookie-red' | 'cookie-box'
  | 'brownie' | 'brownie-caramel' | 'brownie-dough' | 'brownie-box'
  | 'cupcake' | 'cake' | 'torte';

export interface Category {
  id: string;
  label: string;
}

export interface Product {
  id: string;
  category: string;
  name: string;
  description: string;
  priceCents: number;
  unit: string;
  /** "ab"-Preis: Endpreis hängt von Größe/Motiv ab */
  fromPrice: boolean;
  /** false = nur auf Anfrage (individuelle Anfertigung) */
  orderable: boolean;
  badge?: string;
  illustration: Illustration;
  /** Freigestelltes Produktfoto (Beispielmotiv) für die Sortimentskarte */
  photo?: string;
  image?: string;
  allergens: AllergenCode[];
  /** Zutatenverzeichnis, Allergene mit **...** markiert (LMIV Art. 21) */
  ingredients: string;
}

export interface Catalog {
  categories: Category[];
  products: Product[];
}

export interface CartLine {
  productId: string;
  name: string;
  unit: string;
  priceCents: number;
  quantity: number;
}

export type Occasion =
  | 'GEBURTSTAG' | 'HOCHZEIT' | 'TAUFE_KOMMUNION' | 'FIRMENFEIER'
  | 'JUBILAEUM' | 'EINFACH_SO' | 'SONSTIGES';

export type InquiryType = 'SORTIMENT_BESTELLUNG' | 'INDIVIDUELLE_ANFRAGE';
export type Fulfilment = 'ABHOLUNG' | 'LIEFERUNG';

export interface InquiryPayload {
  type: InquiryType;
  occasion: Occasion;
  productWish: string;
  servings: number | null;
  desiredDate: string;
  fulfilment: Fulfilment;
  budget: string;
  message: string;
  name: string;
  email: string;
  phone: string;
  cart: { productId: string; quantity: number }[];
  privacyConsent: boolean;
  /** Honeypot – muss leer bleiben */
  website: string;
}

export interface OrderPayload {
  items: { productId: string; quantity: number }[];
  fulfilment: Fulfilment;
  desiredDate: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  zip: string;
  city: string;
  note: string;
  acceptTerms: boolean;
  website: string;
}
