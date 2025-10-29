import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface LocaleContextType {
  locale: string;
  currency: string;
  setLocale: (locale: string) => void;
  setCurrency: (currency: string) => void;
  t: (key: string) => string;
  formatPrice: (price: number) => string;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

// Translations
const translations: Record<string, Record<string, string>> = {
  it: {
    // Header
    'header.search': 'Cerca prodotti...',
    'header.cart': 'Carrello',
    'header.account': 'Account',
    
    // Products
    'products.title': 'I Nostri Prodotti',
    'products.filter': 'Filtra',
    'products.sort': 'Ordina',
    'products.addToCart': 'Aggiungi al Carrello',
    'products.outOfStock': 'Esaurito',
    'products.details': 'Dettagli',
    
    // Footer
    'footer.backToTop': 'Torna all\'inizio',
    'footer.knowUs': 'Conosci ArtistHub',
    'footer.earnWithUs': 'Guadagna con Noi',
    'footer.categories': 'Categorie',
    'footer.payments': 'Pagamenti',
    'footer.assistance': 'Assistenza',
    'footer.aboutUs': 'Chi siamo',
    'footer.careers': 'Carriere',
    'footer.press': 'Comunicati stampa',
    'footer.guarantees': 'Garanzie',
    'footer.sellers': 'Venditori',
    'footer.becomeSeller': 'Diventa venditore',
    'footer.shipWithUs': 'Spedisci con noi',
    'footer.affiliates': 'Programma affiliazioni',
    'footer.publishProducts': 'Pubblica prodotti',
    'footer.creditCard': 'Carte di credito',
    'footer.bankTransfer': 'Bonifico bancario',
    'footer.cod': 'Contrassegno',
    'footer.easyReturn': 'Reso facile',
    'footer.vatIncluded': 'IVA inclusa',
    'footer.supportCenter': 'Centro Assistenza',
    'footer.freeShipping': 'Spedizione gratuita',
    'footer.returns': 'Reso & Rimborsi',
    'footer.contact': 'Contattaci',
    'footer.productGuarantee': 'Garanzia prodotti',
    'footer.security': 'Sicurezza',
    'footer.qualityGuaranteed': 'Qualità Garantita',
    'footer.support247': 'Supporto 24/7',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Termini di Uso',
    'footer.cookies': 'Cookie Policy',
    'footer.saleTerms': 'Condizioni di Vendita',
    'footer.language': 'Lingua',
    'footer.currency': 'Valuta',
    
    // Login
    'login.signIn': 'Accedi',
    'login.createAccount': 'Crea account',
    'login.forgotPassword': 'Password dimenticata?',
    
    // Vendors
    'vendors.title': 'Venditori e Aziende',
    'vendors.subtitle': 'Scopri i nostri artigiani verificati',
    
    // Product detail
    'product.details': 'Dettagli',
    'product.material': 'Materiale',
    'product.technique': 'Tecnica',
    'product.artist': 'Artista',
    'product.location': 'Località',
    'product.quantity': 'Quantità',
    
    // Common
    'common.loading': 'Caricamento...',
    'common.error': 'Errore',
    'common.success': 'Successo',
  },
  en: {
    // Header
    'header.search': 'Search products...',
    'header.cart': 'Cart',
    'header.account': 'Account',
    
    // Products
    'products.title': 'Our Products',
    'products.filter': 'Filter',
    'products.sort': 'Sort',
    'products.addToCart': 'Add to Cart',
    'products.outOfStock': 'Out of Stock',
    'products.details': 'Details',
    
    // Footer
    'footer.backToTop': 'Back to top',
    'footer.knowUs': 'Get to Know ArtistHub',
    'footer.earnWithUs': 'Make Money with Us',
    'footer.categories': 'Categories',
    'footer.payments': 'Payments',
    'footer.assistance': 'Help',
    'footer.aboutUs': 'About Us',
    'footer.careers': 'Careers',
    'footer.press': 'Press Releases',
    'footer.guarantees': 'Guarantees',
    'footer.sellers': 'Sellers',
    'footer.becomeSeller': 'Become a Seller',
    'footer.shipWithUs': 'Ship with Us',
    'footer.affiliates': 'Affiliate Program',
    'footer.publishProducts': 'Publish Products',
    'footer.creditCard': 'Credit Cards',
    'footer.bankTransfer': 'Bank Transfer',
    'footer.cod': 'Cash on Delivery',
    'footer.easyReturn': 'Easy Returns',
    'footer.vatIncluded': 'VAT Included',
    'footer.supportCenter': 'Support Center',
    'footer.freeShipping': 'Free Shipping',
    'footer.returns': 'Returns & Refunds',
    'footer.contact': 'Contact Us',
    'footer.productGuarantee': 'Product Guarantee',
    'footer.security': 'Security',
    'footer.qualityGuaranteed': 'Quality Guaranteed',
    'footer.support247': 'Support 24/7',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Use',
    'footer.cookies': 'Cookie Policy',
    'footer.saleTerms': 'Sale Terms',
    'footer.language': 'Language',
    'footer.currency': 'Currency',
    
    // Login
    'login.signIn': 'Sign In',
    'login.createAccount': 'Create Account',
    'login.forgotPassword': 'Forgot Password?',
    
    // Vendors
    'vendors.title': 'Sellers & Companies',
    'vendors.subtitle': 'Discover our verified artisans',
    
    // Product detail
    'product.details': 'Details',
    'product.material': 'Material',
    'product.technique': 'Technique',
    'product.artist': 'Artist',
    'product.location': 'Location',
    'product.quantity': 'Quantity',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
  },
};

// Currency conversion rates (example)
const currencyRates: Record<string, number> = {
  EUR: 1,
  USD: 1.1,
  GBP: 0.85,
};

// Currency symbols
const currencySymbols: Record<string, string> = {
  EUR: '€',
  USD: '$',
  GBP: '£',
};

interface LocaleProviderProps {
  children: ReactNode;
}

export function LocaleProvider({ children }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<string>('it');
  const [currency, setCurrencyState] = useState<string>('EUR');

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLocale = localStorage.getItem('locale') || 'it';
      const savedCurrency = localStorage.getItem('currency') || 'EUR';
      setLocaleState(savedLocale);
      setCurrencyState(savedCurrency);
      document.documentElement.lang = savedLocale;
    }
  }, []);

  // Save to localStorage on change
  const setLocale = (newLocale: string) => {
    setLocaleState(newLocale);
    localStorage.setItem('locale', newLocale);
    // Also update document lang attribute
    if (typeof document !== 'undefined') {
      document.documentElement.lang = newLocale;
    }
  };

  const setCurrency = (newCurrency: string) => {
    setCurrencyState(newCurrency);
    localStorage.setItem('currency', newCurrency);
  };

  // Translation function
  const t = (key: string): string => {
    return translations[locale]?.[key] || key;
  };

  // Format price with currency conversion
  const formatPrice = (priceInEur: number): string => {
    const rate = currencyRates[currency] || 1;
    const convertedPrice = priceInEur * rate;
    const symbol = currencySymbols[currency] || '€';
    return `${symbol}${convertedPrice.toFixed(2)}`;
  };

  return (
    <LocaleContext.Provider value={{ locale, currency, setLocale, setCurrency, t, formatPrice }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}

