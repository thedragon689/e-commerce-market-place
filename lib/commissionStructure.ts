/**
 * ArtistHub Commission Structure
 * Definisce le commissioni per venditori e categorie prodotti
 */

export interface CommissionTier {
  id: string;
  name: string;
  baseFee: number; // Percentuale (es: 8 = 8%)
  benefits: string[];
  badge?: string;
}

export interface ProductCategoryCommission {
  categoryId: string;
  categoryName: string;
  suggestedFee: number; // Percentuale
  notes?: string;
}

// Commissioni per Tipo Venditore
export const sellerTiers: CommissionTier[] = [
  {
    id: 'casual_seller',
    name: 'Venditore Occasionale',
    baseFee: 8,
    benefits: [
      'Profilo base',
      'Gestione ordini',
      'Supporto base',
      'Listing prodotti',
      'Dashboard base'
    ]
  },
  {
    id: 'certified_artisan',
    name: 'Artigiano Certificato',
    baseFee: 10,
    benefits: [
      'Badge "Verificato"',
      'Vetrina personalizzata',
      'Tutte le funzioni venditore occasionale',
      'Storytelling video',
      'Priorità in ricerca',
      'Supporto premium'
    ],
    badge: 'Verificato'
  },
  {
    id: 'partner_company',
    name: 'Azienda Partner',
    baseFee: 12,
    benefits: [
      'Dashboard avanzata',
      'Promozioni gestite',
      'Analytics completi',
      'Tutte le funzioni artigiano',
      'API access',
      'Dedicated account manager'
    ]
  },
  {
    id: 'premium_seller',
    name: 'Premium Seller',
    baseFee: 15,
    benefits: [
      'Priorità SEO',
      'Eventi dedicati',
      'Newsletter personalizzata',
      'Tutte le funzioni partner',
      'White-label options',
      'Priority support 24/7',
      'Exclusive events access'
    ],
    badge: 'Premium'
  }
];

// Commissioni per Categoria Prodotto
export const categoryCommissions: ProductCategoryCommission[] = [
  {
    categoryId: 'art',
    categoryName: 'Arte e Illustrazioni',
    suggestedFee: 10,
    notes: 'Include dipinti, stampe, fotografie originali'
  },
  {
    categoryId: 'pottery',
    categoryName: 'Ceramica e Sculture',
    suggestedFee: 12,
    notes: 'Vasi, sculture, oggetti decorativi in ceramica'
  },
  {
    categoryId: 'craft',
    categoryName: 'Tessuti e Abbigliamento',
    suggestedFee: 12,
    notes: 'Tessuti hand-made, abbigliamento artigianale'
  },
  {
    categoryId: 'jewelry',
    categoryName: 'Bijoux e Gioielli',
    suggestedFee: 15,
    notes: 'Gioielli fatti a mano, accessori preziosi'
  },
  {
    categoryId: 'home-garden',
    categoryName: 'Home & Garden',
    suggestedFee: 10,
    notes: 'Oggetti d\'arredo, decorazioni, lampade'
  },
  {
    categoryId: 'books-media',
    categoryName: 'Libri e Editoria',
    suggestedFee: 8,
    notes: 'Editoria indipendente, libri artigianali'
  },
  {
    categoryId: 'gifts',
    categoryName: 'Regali e Set Personalizzati',
    suggestedFee: 12,
    notes: 'Set regalo, gift box personalizzate'
  }
];

/**
 * Calcola la commissione finale per una vendita
 * La commissione più alta tra vendor tier e category è applicata
 */
export function calculateCommission(
  vendorTier: string,
  productCategory: string,
  productPrice: number
): {
  commissionPercent: number;
  commissionAmount: number;
  netAmount: number;
  appliedTier: CommissionTier;
  appliedCategory: ProductCategoryCommission;
} {
  // Trova il tier del venditore
  const vendorTierData = sellerTiers.find(t => t.id === vendorTier) || sellerTiers[0];
  
  // Trova la commissione della categoria
  const categoryFee = categoryCommissions.find(c => c.categoryId === productCategory);
  const categoryFeePercent = categoryFee?.suggestedFee || vendorTierData.baseFee;
  
  // Applica la commissione più alta (sempre a favore della piattaforma)
  const finalCommission = Math.max(vendorTierData.baseFee, categoryFeePercent);
  
  // Calcola gli importi
  const commissionAmount = (productPrice * finalCommission) / 100;
  const netAmount = productPrice - commissionAmount;
  
  return {
    commissionPercent: finalCommission,
    commissionAmount,
    netAmount,
    appliedTier: vendorTierData,
    appliedCategory: categoryFee || {
      categoryId: productCategory,
      categoryName: 'Default',
      suggestedFee: vendorTierData.baseFee
    }
  };
}

/**
 * Trova il tier successivo per upgrade
 */
export function getNextTier(currentTier: string): CommissionTier | null {
  const tierIndex = sellerTiers.findIndex(t => t.id === currentTier);
  if (tierIndex === -1 || tierIndex === sellerTiers.length - 1) {
    return null;
  }
  return sellerTiers[tierIndex + 1];
}

/**
 * Controlla se un venditore è idoneo per upgrade
 */
export function checkTierEligibility(
  vendorId: string,
  currentTier: string
): {
  eligible: boolean;
  requirements: string[];
  progress: number;
  nextTier: CommissionTier | null;
} {
  const nextTier = getNextTier(currentTier);
  if (!nextTier) {
    return {
      eligible: false,
      requirements: [],
      progress: 100,
      nextTier: null
    };
  }
  
  // Requirements dipendono dal tier
  const requirements: Record<string, string[]> = {
    casual_seller: [
      '10 vendite completate',
      '95% rating positivo',
      'Valutazioni da 10+ clienti',
      'Uptime del 98%'
    ],
    certified_artisan: [
      '50 vendite completate',
      '97% rating positivo',
      'Valutazioni da 50+ clienti',
      'Uptime del 99%',
      'Certificazione professionale'
    ],
    partner_company: [
      '200 vendite completate',
      '98% rating positivo',
      'Uptime del 99.5%',
      'Volume vendite mensile €5000+',
      'Brand registrato'
    ]
  };
  
  return {
    eligible: false, // Da calcolare con dati reali
    requirements: requirements[currentTier] || [],
    progress: 0, // Da calcolare
    nextTier
  };
}

/**
 * Ottieni riepilogo commissioni per dashboard venditore
 */
export function getCommissionSummary(vendorTier: string) {
  const tier = sellerTiers.find(t => t.id === vendorTier) || sellerTiers[0];
  const categories = categoryCommissions.map(c => ({
    ...c,
    effectiveFee: Math.max(tier.baseFee, c.suggestedFee)
  }));
  
  return {
    vendorTier: tier,
    categoryCommissions: categories,
    averageFee: Math.round(
      categories.reduce((sum, c) => sum + c.effectiveFee, 0) / categories.length
    )
  };
}

