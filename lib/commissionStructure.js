"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryCommissions = exports.sellerTiers = void 0;
exports.calculateCommission = calculateCommission;
exports.getNextTier = getNextTier;
exports.checkTierEligibility = checkTierEligibility;
exports.getCommissionSummary = getCommissionSummary;
exports.sellerTiers = [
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
exports.categoryCommissions = [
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
function calculateCommission(vendorTier, productCategory, productPrice) {
    const vendorTierData = exports.sellerTiers.find(t => t.id === vendorTier) || exports.sellerTiers[0];
    const categoryFee = exports.categoryCommissions.find(c => c.categoryId === productCategory);
    const categoryFeePercent = categoryFee?.suggestedFee || vendorTierData.baseFee;
    const finalCommission = Math.max(vendorTierData.baseFee, categoryFeePercent);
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
function getNextTier(currentTier) {
    const tierIndex = exports.sellerTiers.findIndex(t => t.id === currentTier);
    if (tierIndex === -1 || tierIndex === exports.sellerTiers.length - 1) {
        return null;
    }
    return exports.sellerTiers[tierIndex + 1];
}
function checkTierEligibility(vendorId, currentTier) {
    const nextTier = getNextTier(currentTier);
    if (!nextTier) {
        return {
            eligible: false,
            requirements: [],
            progress: 100,
            nextTier: null
        };
    }
    const requirements = {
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
        eligible: false,
        requirements: requirements[currentTier] || [],
        progress: 0,
        nextTier
    };
}
function getCommissionSummary(vendorTier) {
    const tier = exports.sellerTiers.find(t => t.id === vendorTier) || exports.sellerTiers[0];
    const categories = exports.categoryCommissions.map(c => ({
        ...c,
        effectiveFee: Math.max(tier.baseFee, c.suggestedFee)
    }));
    return {
        vendorTier: tier,
        categoryCommissions: categories,
        averageFee: Math.round(categories.reduce((sum, c) => sum + c.effectiveFee, 0) / categories.length)
    };
}
//# sourceMappingURL=commissionStructure.js.map