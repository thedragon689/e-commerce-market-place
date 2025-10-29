import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Toast from '../components/Toast';
import { useLocale } from '../contexts/LocaleContext';
import SmartSearch from '../components/SmartSearch';
import DynamicFilters from '../components/DynamicFilters';
import { Search, Filter, Sparkles, Star, Heart, ShoppingCart as CartIcon, Eye, Award, Shield, Truck, Clock, Users, TrendingUp, Zap, X, Building, HelpCircle } from 'lucide-react';

interface ArtisticProduct {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  price: number;
  originalPrice?: number;
  sku: string;
  stockQuantity: number;
  material: string;
  technique: string;
  artist: {
    id: string;
    name: string;
    type: string;
    location: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  isActive: boolean;
  isFeatured: boolean;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  artist: string;
}

export default function ProductsPage() {
  const router = useRouter();
  const { locale, currency, setLocale, setCurrency, t, formatPrice } = useLocale();
  const [products, setProducts] = useState<ArtisticProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ArtisticProduct[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Mock data - in a real app this would come from an API
  const mockProducts: ArtisticProduct[] = [
    {
      id: '001',
      name: 'Vaso Raku "Nebbia"',
      slug: 'vaso-raku-nebbia',
      shortDescription: 'Vaso in ceramica Raku con smalto opaco',
      longDescription: 'Un vaso unico realizzato con la tecnica Raku tradizionale giapponese...',
      price: 45.00,
      originalPrice: 50.00,
      sku: 'VRK-NEB-001',
      stockQuantity: 8,
      material: 'Ceramica Raku',
      technique: 'Cottura Raku',
      artist: {
        id: 'AR1',
        name: 'Atelier TerraViva',
        type: 'collettivo',
        location: 'Firenze'
      },
      category: {
        id: 'P1',
        name: 'Pottery',
        slug: 'pottery'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '002',
      name: 'Quadro "Sussurri d\'Inchiostro"',
      slug: 'quadro-sussurri-inchiostro',
      shortDescription: 'Illustrazione astratta in bianco e nero',
      longDescription: 'Un\'opera d\'arte che cattura l\'essenza del movimento...',
      price: 120.00,
      originalPrice: 150.00,
      sku: 'QSI-002',
      stockQuantity: 3,
      material: 'Carta, Inchiostro',
      technique: 'Disegno a mano',
      artist: {
        id: 'AR2',
        name: 'Studio Inkspire',
        type: 'individuale',
        location: 'Milano'
      },
      category: {
        id: 'A1',
        name: 'Art',
        slug: 'art'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '003',
      name: 'Bracciale in lino e rame',
      slug: 'bracciale-lino-rame',
      shortDescription: 'Bracciale artigianale con filo di rame intrecciato',
      longDescription: 'Un bracciale unico che combina la morbidezza del lino...',
      price: 28.00,
      originalPrice: 35.00,
      sku: 'BLR-003',
      stockQuantity: 12,
      material: 'Lino, Rame',
      technique: 'Tessitura manuale',
      artist: {
        id: 'AR3',
        name: 'Officina Nomade',
        type: 'collettivo',
        location: 'Bologna'
      },
      category: {
        id: 'C1',
        name: 'Craft',
        slug: 'craft'
      },
      isActive: true,
      isFeatured: false
    },
    {
      id: '004',
      name: 'Ciotola "Terra di Siena"',
      slug: 'ciotola-terra-siena',
      shortDescription: 'Ciotola smaltata con motivi ispirati alla Toscana',
      longDescription: 'Una ciotola che celebra i colori caldi della campagna toscana...',
      price: 32.00,
      originalPrice: 40.00,
      sku: 'CTS-004',
      stockQuantity: 0,
      material: 'Terracotta',
      technique: 'Tornio + smalto',
      artist: {
        id: 'AR4',
        name: 'Ceramiche Milli',
        type: 'individuale',
        location: 'Prato'
      },
      category: {
        id: 'P1',
        name: 'Pottery',
        slug: 'pottery'
      },
      isActive: true,
      isFeatured: false
    },
    {
      id: '005',
      name: 'Mobiletto intagliato "Radici"',
      slug: 'mobiletto-radici',
      shortDescription: 'Mobiletto in legno di recupero con intagli floreali',
      longDescription: 'Un mobiletto unico realizzato interamente in legno di recupero...',
      price: 250.00,
      originalPrice: 300.00,
      sku: 'MIR-005',
      stockQuantity: 2,
      material: 'Legno riciclato',
      technique: 'Intaglio a mano',
      artist: {
        id: 'AR5',
        name: 'Nexsite Design Lab',
        type: 'studio',
        location: 'Prato'
      },
      category: {
        id: 'C1',
        name: 'Craft',
        slug: 'craft'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '006',
      name: 'Scultura "Equilibrio"',
      slug: 'scultura-equilibrio',
      shortDescription: 'Scultura in bronzo che rappresenta l\'equilibrio tra forme',
      longDescription: 'Una scultura moderna che esplora il concetto di equilibrio attraverso forme geometriche...',
      price: 180.00,
      originalPrice: 220.00,
      sku: 'SCE-006',
      stockQuantity: 1,
      material: 'Bronzo',
      technique: 'Fusione a cera persa',
      artist: {
        id: 'AR6',
        name: 'Atelier Equilibrio',
        type: 'studio',
        location: 'Roma'
      },
      category: {
        id: 'A1',
        name: 'Art',
        slug: 'art'
      },
      isActive: true,
      isFeatured: false
    },
    {
      id: '007',
      name: 'Smartphone Artisan Pro',
      slug: 'smartphone-artisan-pro',
      shortDescription: 'Smartphone premium con design artigianale',
      longDescription: 'Un smartphone che unisce tecnologia avanzata e design artigianale italiano...',
      price: 899.00,
      originalPrice: 999.00,
      sku: 'SAP-007',
      stockQuantity: 15,
      material: 'Vetro, Alluminio, Cuoio',
      technique: 'Assemblaggio artigianale',
      artist: {
        id: 'AR7',
        name: 'TechCraft Italia',
        type: 'studio',
        location: 'Milano'
      },
      category: {
        id: 'T1',
        name: 'Technology',
        slug: 'technology'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '008',
      name: 'Set Coltelli Chef Professional',
      slug: 'set-coltelli-chef-professional',
      shortDescription: 'Set completo di coltelli da chef in acciaio inox',
      longDescription: 'Un set completo di coltelli professionali realizzati in acciaio inox giapponese...',
      price: 189.00,
      originalPrice: 220.00,
      sku: 'SCC-008',
      stockQuantity: 8,
      material: 'Acciaio inox, Legno di olivo',
      technique: 'Forgiatura a mano',
      artist: {
        id: 'AR8',
        name: 'Cucina Moderna',
        type: 'collettivo',
        location: 'Torino'
      },
      category: {
        id: 'K1',
        name: 'Kitchen',
        slug: 'kitchen'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '009',
      name: 'Maglietta Sostenibile "Earth"',
      slug: 'maglietta-sostenibile-earth',
      shortDescription: 'Maglietta in cotone organico con stampa artistica',
      longDescription: 'Una maglietta realizzata in cotone organico certificato...',
      price: 45.00,
      originalPrice: 55.00,
      sku: 'MSE-009',
      stockQuantity: 25,
      material: 'Cotone organico',
      technique: 'Serigrafia ecologica',
      artist: {
        id: 'AR9',
        name: 'Fashion Forward',
        type: 'studio',
        location: 'Roma'
      },
      category: {
        id: 'F1',
        name: 'Fashion',
        slug: 'fashion'
      },
      isActive: true,
      isFeatured: false
    },
    {
      id: '010',
      name: 'Lampada Design "Aurora"',
      slug: 'lampada-design-aurora',
      shortDescription: 'Lampada da tavolo con effetti di luce dinamici',
      longDescription: 'Una lampada da tavolo che combina design moderno e tecnologia LED avanzata...',
      price: 125.00,
      originalPrice: 150.00,
      sku: 'LDA-010',
      stockQuantity: 12,
      material: 'Vetro soffiato, Metallo',
      technique: 'Soffiatura del vetro',
      artist: {
        id: 'AR10',
        name: 'Home Design Studio',
        type: 'collettivo',
        location: 'Firenze'
      },
      category: {
        id: 'H1',
        name: 'Home & Garden',
        slug: 'home-garden'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '011',
      name: 'Smartwatch Sport "Endurance"',
      slug: 'smartwatch-sport-endurance',
      shortDescription: 'Smartwatch per sportivi con GPS e monitoraggio avanzato',
      longDescription: 'Un smartwatch progettato per atleti e sportivi che richiedono prestazioni estreme...',
      price: 299.00,
      originalPrice: 349.00,
      sku: 'SSE-011',
      stockQuantity: 20,
      material: 'Alluminio, Vetro zaffiro',
      technique: 'Assemblaggio precisione',
      artist: {
        id: 'AR11',
        name: 'SportTech Solutions',
        type: 'studio',
        location: 'Bologna'
      },
      category: {
        id: 'S1',
        name: 'Sports & Outdoors',
        slug: 'sports-outdoors'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '012',
      name: 'Libro Artigianale "Storie di Firenze"',
      slug: 'libro-artigianale-storie-firenze',
      shortDescription: 'Libro rilegato a mano con illustrazioni originali',
      longDescription: 'Un libro unico che racconta le storie segrete di Firenze...',
      price: 89.00,
      originalPrice: 110.00,
      sku: 'LAS-012',
      stockQuantity: 5,
      material: 'Carta Fedrigoni, Pelle naturale',
      technique: 'Rilegatura a mano',
      artist: {
        id: 'AR12',
        name: 'BookCraft Editions',
        type: 'individuale',
        location: 'Venezia'
      },
      category: {
        id: 'B1',
        name: 'Books & Media',
        slug: 'books-media'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '013',
      name: 'Set Cura Viso Naturale',
      slug: 'set-cura-viso-naturale',
      shortDescription: 'Set completo per la cura del viso con ingredienti naturali',
      longDescription: 'Un set completo per la cura del viso realizzato con ingredienti 100% naturali...',
      price: 65.00,
      originalPrice: 80.00,
      sku: 'SCV-013',
      stockQuantity: 18,
      material: 'Ingredienti naturali',
      technique: 'Formulazione artigianale',
      artist: {
        id: 'AR13',
        name: 'Beauty Artisan',
        type: 'collettivo',
        location: 'Napoli'
      },
      category: {
        id: 'H2',
        name: 'Health & Beauty',
        slug: 'health-beauty'
      },
      isActive: true,
      isFeatured: false
    },
    {
      id: '014',
      name: 'Volante Sportivo Personalizzato',
      slug: 'volante-sportivo-personalizzato',
      shortDescription: 'Volante sportivo in pelle e carbonio con personalizzazione',
      longDescription: 'Un volante sportivo realizzato in pelle italiana di alta qualità...',
      price: 450.00,
      originalPrice: 520.00,
      sku: 'VSP-014',
      stockQuantity: 6,
      material: 'Pelle italiana, Carbonio',
      technique: 'Cucitura a mano',
      artist: {
        id: 'AR14',
        name: 'AutoStyle Italia',
        type: 'studio',
        location: 'Modena'
      },
      category: {
        id: 'A2',
        name: 'Automotive',
        slug: 'automotive'
      },
      isActive: true,
      isFeatured: true
    },
    {
      id: '015',
      name: 'Gioco da Tavolo "Strategia Italiana"',
      slug: 'gioco-tavolo-strategia-italiana',
      shortDescription: 'Gioco strategico ambientato nell\'Italia rinascimentale',
      longDescription: 'Un gioco da tavolo strategico che ripercorre le vicende dell\'Italia rinascimentale...',
      price: 79.00,
      originalPrice: 95.00,
      sku: 'GTS-015',
      stockQuantity: 10,
      material: 'Legno massello, Carta',
      technique: 'Intaglio e pittura a mano',
      artist: {
        id: 'AR15',
        name: 'GameCraft Studios',
        type: 'collettivo',
        location: 'Milano'
      },
      category: {
        id: 'T2',
        name: 'Toys & Games',
        slug: 'toys-games'
      },
      isActive: true,
      isFeatured: true
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setProducts(mockProducts);
      setFilteredProducts(mockProducts);
      setIsLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let filtered = products;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category.slug === selectedCategory);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.artist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.material.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  }, [products, selectedCategory, searchTerm]);

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('shoppingCart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem('shoppingCart', JSON.stringify(cart));
    } else {
      localStorage.removeItem('shoppingCart');
    }
  }, [cart]);

  // Handle add to cart
  const handleAddToCart = (product: ArtisticProduct) => {
    if (product.stockQuantity === 0) {
      setToast({ message: 'Prodotto esaurito!', type: 'error' });
      return;
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      
      if (existingItem) {
        // Se il prodotto è già nel carrello, aumenta la quantità
        setToast({ message: 'Quantità aggiornata nel carrello', type: 'info' });
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // Se il prodotto non è nel carrello, aggiungilo
        const imagePath = getProductImage(product);
        setToast({ message: `${product.name} aggiunto al carrello!`, type: 'success' });
        return [
          ...prevCart,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: imagePath,
            artist: product.artist.name
          }
        ];
      }
    });
  };

  // Funzione per ottenere immagini reali o generare placeholder SVG
  const getProductImage = (product: ArtisticProduct): string => {
    // Mappa delle immagini esistenti in /public/images/products/
    const imageMap: { [key: string]: string } = {
      'vaso-raku-nebbia': '/images/products/vaso-raku-nebbia.jpg',
      'quadro-sussurri-inchiostro': '/images/products/sussurro-d\'inchiostro.webp',
      'bracciale-lino-rame': '/images/products/bracciale-lino-e-rame.jpg',
      'ciotola-terra-siena': '/images/products/ciotola-terra-di-siena.jpeg',
      'mobiletto-radici': '/images/products/mobiletto-intagliato-radici.jpg',
      'scultura-equilibrio': '/images/products/scultura-equilibrio.webp',
      'smartphone-artisan-pro': '/images/products/smartphone-artisan.jpeg',
      'set-coltelli-chef-professional': '/images/products/set-coltelli-chef.jpg',
      'maglietta-sostenibile-earth': '/images/products/maglietta-earth.jpg',
      'lampada-design-aurora': '/images/products/lampada-aurora.jpg',
      'smartwatch-sport-endurance': '/images/products/smartwatch-enduro.jpg',
      'libro-artigianale-storie-firenze': '/images/products/libro-firenze.jpg',
      'set-cura-viso-naturale': '/images/products/set-cura-viso.jpg',
      'volante-sportivo-personalizzato': '/images/products/volante-personalizzato.jpg',
      'gioco-tavolo-strategia-italiana': '/images/products/gioco-da-tavolo.jpeg'
    };
    
    const imagePath = imageMap[product.slug];
    if (imagePath) {
      return imagePath;
    }
    
    // Altrimenti genera un placeholder SVG colorato
    const colors = [
      ['8B5CF6', 'EC4899'],
      ['3B82F6', '10B981'],
      ['F59E0B', 'EF4444'],
      ['8B5CF6', '6366F1'],
      ['EC4899', 'F59E0B'],
      ['10B981', '3B82F6'],
      ['6366F1', '8B5CF6'],
      ['F59E0B', 'EC4899'],
      ['3B82F6', 'EC4899'],
      ['10B981', '8B5CF6']
    ];
    const colorIndex = parseInt(product.id) % colors.length;
    const [color1, color2] = colors[colorIndex];
    const shortName = product.name.split(' ')[0].substring(0, 12);
    
    const svg = `
      <svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="grad${product.id}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#${color1};stop-opacity:1" />
            <stop offset="100%" style="stop-color:#${color2};stop-opacity:1" />
          </linearGradient>
        </defs>
        <rect width="400" height="400" fill="url(#grad${product.id})"/>
        <text x="200" y="180" text-anchor="middle" fill="white" font-size="32" font-family="Arial, sans-serif" font-weight="bold">
          ${shortName}
        </text>
        <text x="200" y="230" text-anchor="middle" fill="rgba(255,255,255,0.9)" font-size="16" font-family="Arial, sans-serif">
          ${product.category.name}
        </text>
      </svg>
    `;
    
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  };

  const categories = [
    { id: 'all', name: 'Tutti', slug: 'all', icon: Sparkles },
    { id: 'A1', name: 'Arte', slug: 'art', icon: Star },
    { id: 'P1', name: 'Ceramica', slug: 'pottery', icon: Heart },
    { id: 'C1', name: 'Artigianato', slug: 'craft', icon: CartIcon },
    { id: 'K1', name: 'Cucina', slug: 'kitchen', icon: Award },
    { id: 'T1', name: 'Tecnologia', slug: 'technology', icon: Zap },
    { id: 'F1', name: 'Moda', slug: 'fashion', icon: Users },
    { id: 'H1', name: 'Casa & Giardino', slug: 'home-garden', icon: Building },
    { id: 'S1', name: 'Sport & Outdoor', slug: 'sports-outdoors', icon: TrendingUp },
    { id: 'B1', name: 'Libri & Media', slug: 'books-media', icon: Shield },
    { id: 'H2', name: 'Salute & Bellezza', slug: 'health-beauty', icon: Clock },
    { id: 'A2', name: 'Automotive', slug: 'automotive', icon: Truck },
    { id: 'T2', name: 'Giochi & Giocattoli', slug: 'toys-games', icon: Eye }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 animate-pulse"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.1%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
        
        <div className="relative z-10 text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-purple-400 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <p className="mt-6 text-white/80 text-lg font-medium">Caricamento opere d'arte...</p>
          <div className="mt-2 flex justify-center space-x-1">
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-x-hidden">
      {/* Enhanced animated background elements */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/8 via-pink-500/8 to-blue-500/8 animate-pulse"></div>
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.05%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%221.5%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30"></div>
      
      {/* Refined floating orbs */}
      <div className="absolute top-20 left-20 w-40 h-40 bg-gradient-to-r from-purple-500/15 to-pink-500/15 rounded-full blur-2xl animate-float"></div>
      <div className="absolute top-40 right-32 w-32 h-32 bg-gradient-to-r from-blue-500/15 to-cyan-500/15 rounded-full blur-2xl animate-float" style={{ animationDelay: '3s' }}></div>
      <div className="absolute bottom-32 left-1/3 w-48 h-48 bg-gradient-to-r from-pink-500/15 to-purple-500/15 rounded-full blur-2xl animate-float" style={{ animationDelay: '6s' }}></div>

      {/* Top Bar with Language & Currency */}
      <div className="relative z-20 bg-slate-900/50 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center justify-between">
            <div className="text-xs text-white/60">
              {locale === 'it' ? 'Lingua: Italiano' : 'Language: English'} | {currency === 'EUR' ? '€ EUR' : currency === 'USD' ? '$ USD' : '£ GBP'}
          </div>
            <div className="flex items-center gap-4 text-xs">
              <select 
                value={locale}
                onChange={(e) => {
                  setLocale(e.target.value);
                  console.log('Changed locale to:', e.target.value);
                }}
                className="bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all cursor-pointer"
              >
                <option value="it" className="bg-slate-900">IT</option>
                <option value="en" className="bg-slate-900">EN</option>
              </select>
              <span className="text-white/30">|</span>
              <select 
                value={currency}
                onChange={(e) => {
                  setCurrency(e.target.value);
                  console.log('Changed currency to:', e.target.value);
                }}
                className="bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all cursor-pointer"
              >
                <option value="EUR" className="bg-slate-900">€ EUR</option>
                <option value="USD" className="bg-slate-900">$ USD</option>
                <option value="GBP" className="bg-slate-900">£ GBP</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Clean Header with Enhanced Logo */}
        <div className="text-center mb-12 lg:mb-16">
          <div className="inline-flex items-center justify-center mb-6">
            <img 
              src="/logo.png" 
              alt="ArtistHub Logo" 
              className="w-32 h-32 sm:w-40 sm:h-40 object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300"
            />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent">
            {locale === 'it' ? 'Galleria d\'Arte' : 'Art Gallery'}
          </h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            {locale === 'it' ? 'Collezione esclusiva di opere artistiche e prodotti artigianali' : 'Exclusive collection of artworks and artisan products'}
          </p>
          
          {/* Stats - Responsive */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-center">
              <Users className="w-6 h-6 text-purple-300 mx-auto mb-2" />
              <div className="text-xl font-bold text-white">50+</div>
              <div className="text-xs text-white/70">{locale === 'it' ? 'Artisti' : 'Artists'}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-center">
              <Award className="w-6 h-6 text-pink-300 mx-auto mb-2" />
              <div className="text-xl font-bold text-white">100%</div>
              <div className="text-xs text-white/70">{locale === 'it' ? 'Autentici' : 'Authentic'}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-center">
              <Truck className="w-6 h-6 text-blue-300 mx-auto mb-2" />
              <div className="text-xl font-bold text-white">24h</div>
              <div className="text-xs text-white/70">{locale === 'it' ? 'Spedizione' : 'Shipping'}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-center">
              <Shield className="w-6 h-6 text-green-300 mx-auto mb-2" />
              <div className="text-xl font-bold text-white">30d</div>
              <div className="text-xs text-white/70">{locale === 'it' ? 'Garanzia' : 'Warranty'}</div>
            </div>
          </div>
        </div>

        {/* Companies Button */}
        <div className="text-center mb-16">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => router.push('/vendors')}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600/20 to-pink-600/20 hover:from-purple-600/30 hover:to-pink-600/30 border border-purple-500/30 hover:border-purple-500/50 text-white/90 hover:text-white rounded-2xl transition-all duration-300 group shadow-2xl"
            >
              <Building className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
              <span className="text-lg font-semibold">
                {locale === 'it' ? 'Mostra Aziende e Venditori' : 'View Companies & Sellers'}
              </span>
              <Building className="w-6 h-6 ml-3 group-hover:scale-110 transition-transform" />
            </button>
            
            {/* FAQ Button */}
            <button
              onClick={() => router.push('/user-help')}
              className="inline-flex items-center px-6 py-4 bg-gradient-to-r from-green-600/20 to-emerald-600/20 hover:from-green-600/30 hover:to-emerald-600/30 border border-green-500/30 hover:border-green-500/50 text-white/90 hover:text-white rounded-2xl transition-all duration-300 group shadow-2xl animate-pulse hover:animate-none"
            >
              <HelpCircle className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform" />
              <span className="text-lg font-semibold">
                {locale === 'it' ? 'Centro FAQ & Assistenza' : 'FAQ & Help Center'}
              </span>
            </button>
          </div>
          <div className="mt-3">
            <p className="text-white/60 text-sm">
              {locale === 'it' ? 'Scopri le aziende e i venditori che vendono su ArtistHub' : 'Discover the companies and sellers on ArtistHub'}
            </p>
            <p className="text-green-300/80 text-sm mt-1">
              {locale === 'it' ? '💡 Hai domande? Visita il nostro Centro Assistenza' : '💡 Have questions? Visit our Help Center'}
            </p>
          </div>
        </div>
        <div className="mb-10">
          {/* Search Bar - Clean & Modern */}
          <div className="mb-8 w-full">
            <div className="flex items-center w-full">
              {/* Left spacer */}
              <div className="flex-grow"></div>
              
              {/* Smart Search - Centered */}
              <div className="relative max-w-2xl w-full">
                <SmartSearch 
                  onSearch={(query) => {
                    // Check if query is a category filter
                    if (query.startsWith('category:')) {
                      const slug = query.replace('category:', '');
                      setSelectedCategory(slug);
                      setSearchTerm(''); // Clear search term
                    } else {
                      setSearchTerm(query);
                    }
                  }}
                  placeholder={locale === 'it' ? 'Cerca prodotti, artisti, materiali...' : 'Search products, artists, materials...'}
                  categories={categories}
                />
              </div>
              
              {/* Right spacer with icon */}
              <div className="flex-grow flex justify-end pr-8">
                {/* Checkout Icon */}
                    <button
                  onClick={() => router.push('/checkout')}
                  className="flex-shrink-0 relative transition-all duration-300 transform hover:scale-110 drop-shadow-2xl"
                  title="Vai al Checkout"
                >
                  <img 
                    src="/images/checkout.png" 
                    alt="Checkout" 
                    className="w-32 h-32 object-contain"
                  />
                  {/* Cart Badge */}
                  {cart.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center border-3 border-white shadow-lg">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </button>
                </div>
              </div>
            </div>

          {/* Dynamic Filters - Contextual & Smart */}
          <DynamicFilters 
            category={selectedCategory}
            onFilterChange={(filterId, value) => {
              // Handle filter logic here
              console.log('Filter changed:', filterId, value);
            }}
            locale={locale}
          />

          {/* Category Filters - Responsive */}
          <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
              {categories.map(category => {
                const IconComponent = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.slug)}
                  className={`px-4 py-2.5 rounded-xl font-medium text-sm sm:text-base transition-all duration-300 ${
                      selectedCategory === category.slug
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                      : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white border border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <IconComponent className="w-4 h-4" />
                    <span>{category.name}</span>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Results Count - Clean */}
        <div className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 text-white">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <span className="text-lg font-semibold">{filteredProducts.length}</span>
              <span className="text-white/70">prodotti</span>
              {selectedCategory !== 'all' && categories.find(c => c.slug === selectedCategory) && (
                <span className="text-white/60">in {categories.find(c => c.slug === selectedCategory)?.name}</span>
              )}
            </div>
                  {searchTerm && (
              <span className="text-white/60 text-sm">Ricerca: "{searchTerm}"</span>
            )}
          </div>
        </div>

        {/* Modern Products Grid - Responsive & Elegant */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-24">
            <div className="relative">
              <div className="w-40 h-40 mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl flex items-center justify-center mb-10 shadow-2xl">
                <Eye className="w-20 h-20 text-white/50" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-6">Nessuna opera trovata</h3>
            <p className="text-white/70 text-xl max-w-md mx-auto">Prova a modificare i filtri di ricerca per scoprire nuove opere d'arte</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 lg:gap-8">
            {filteredProducts.map((product, index) => (
              <div
                key={product.id}
                className="group relative cursor-pointer"
                onMouseEnter={() => setHoveredCard(product.id)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={() => router.push(`/product/${product.id}`)}
              >
                {/* Card glow effect */}
                <div className={`absolute -inset-0.5 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl blur-lg transition-all duration-500 ${
                  hoveredCard === product.id ? 'opacity-100' : 'opacity-0'
                }`}></div>
                
                {/* Main card - Modern & Clean */}
                <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/40 hover:shadow-xl hover:-translate-y-1">
                  {/* Product Image - Modern Layout */}
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-white/10 to-white/5">
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    
                    {/* Quick View Overlay - Amazon Style */}
                    <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 ${hoveredCard === product.id ? '' : 'hidden'}`}>
                      <div className="text-center px-4">
                        <Eye className="w-8 h-8 text-white mx-auto mb-2" />
                        <p className="text-white font-semibold text-sm">Visualizza Dettagli</p>
                        <p className="text-white/70 text-xs mt-1">Click per vedere tutto</p>
                      </div>
                    </div>
                    
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0"></div>
                    
                    {/* Badges Container - Top Right */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                    {product.isFeatured && (
                        <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                          ⭐ Bestseller
                        </span>
                      )}
                      {product.originalPrice && product.price < product.originalPrice && (
                        <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                          {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
                        </span>
                      )}
                      {/* Fast Delivery Badge */}
                      {product.stockQuantity > 5 && (
                        <span className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Sped. 24h
                        </span>
                      )}
                      {/* New Badge */}
                      {index < 3 && !product.isFeatured && (
                        <span className="bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                          Nuovo
                        </span>
                      )}
                    </div>

                    {/* Stock Badge - Top Left */}
                    <div className={`absolute top-3 left-3 z-10 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md ${
                      product.stockQuantity > 0 
                        ? 'bg-green-500/90 text-white border border-green-400/50' 
                        : 'bg-red-500/90 text-white border border-red-400/50'
                    }`}>
                      {product.stockQuantity > 0 ? (
                        product.stockQuantity < 10 ? (
                          `Solo ${product.stockQuantity} rimasti!`
                        ) : (
                          'In Stock'
                        )
                      ) : (
                        'Out of Stock'
                      )}
                    </div>

                    {/* Artist Info - Bottom */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center shadow-lg">
                          <Users className="w-3.5 h-3.5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-white font-semibold text-sm truncate">{product.artist.name}</span>
                            {product.isFeatured && (
                              <Shield className="w-3 h-3 text-green-400" title="Artista Verificato" />
                            )}
                          </div>
                          <div className="text-white/70 text-xs truncate">{product.artist.location}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Content - Clean & Modern */}
                  <div className="p-5">
                    {/* Title & Description */}
                    <div className="mb-3">
                      <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-purple-200 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-white/70 text-sm leading-relaxed line-clamp-2">
                        {product.shortDescription}
                      </p>
                    </div>

                    {/* Rating Section - Amazon Style */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-4 h-4 ${i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-white/30'}`}
                          />
                        ))}
                        </div>
                      <span className="text-white/60 text-sm font-semibold">
                        {product.isFeatured ? '4.0' : '4.' + (3 + Math.floor(Math.random() * 3))}
                          </span>
                      <span className="text-white/40 text-xs">(12{Math.floor(Math.random() * 90) + 10})</span>
                      </div>
                      
                    {/* Price Section */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-white">{formatPrice(product.price)}</span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="text-base text-white/50 line-through">{formatPrice(product.originalPrice)}</span>
                        )}
                      </div>
                      {product.material && (
                        <span className="bg-white/10 text-white/70 px-2.5 py-1 rounded-lg text-xs font-medium truncate max-w-[120px]">
                          {product.material}
                        </span>
                      )}
                      </div>

                    {/* Fast Delivery Info */}
                    {product.stockQuantity > 5 && (
                      <div className="mb-4 flex items-center gap-2 text-xs">
                        <Truck className="w-4 h-4 text-cyan-400" />
                        <span className="text-cyan-300 font-semibold">Spedizione gratuita</span>
                    </div>
                    )}

                    {/* Action Buttons - Modern */}
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(product);
                        }}
                        disabled={product.stockQuantity === 0}
                        className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${
                          product.stockQuantity === 0
                            ? 'bg-white/10 text-white/40 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500 hover:shadow-lg hover:shadow-purple-500/30 active:scale-95'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-2">
                          <CartIcon className="w-4 h-4" />
                          <span className="text-sm">{product.stockQuantity === 0 ? (locale === 'it' ? 'Esaurito' : 'Out of Stock') : (locale === 'it' ? 'Aggiungi' : 'Add')}</span>
                        </div>
                      </button>
                      
                      <button 
                        className="p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all duration-300 active:scale-95"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Favorite functionality
                        }}
                      >
                        <Heart className="w-5 h-5 text-white/80" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>


      {/* Amazon-Style Footer */}
      <footer className="relative z-10 mt-32 bg-gradient-to-b from-transparent via-slate-900 to-slate-950 border-t border-white/10">
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Back to Top Button */}
          <div className="text-center mb-8">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-white/70 hover:text-white text-sm transition-colors"
            >
              Torna all'inizio
            </button>
        </div>

          {/* Footer Grid - Amazon Style */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12 mb-12">
            {/* Conosci ArtistHub */}
            <div>
              <h4 className="text-white font-bold text-sm mb-3">Conosci ArtistHub</h4>
              <ul className="space-y-2">
                <li><a href="/about" className="text-white/60 hover:text-white text-sm transition-colors block">Chi siamo</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Carriere</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Comunicati stampa</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Garanzie</a></li>
                <li><a href="/vendors" className="text-white/60 hover:text-white text-sm transition-colors block">Venditori</a></li>
              </ul>
                </div>

            {/* Guadagna con Noi */}
                <div>
              <h4 className="text-white font-bold text-sm mb-3">Guadagna con Noi</h4>
              <ul className="space-y-2">
                <li><a href="/become-seller" className="text-white/60 hover:text-white text-sm transition-colors block">Diventa venditore</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Spedisci con noi</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Programma affiliazioni</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Pubblica prodotti</a></li>
              </ul>
            </div>

            {/* Categorie */}
            <div>
              <h4 className="text-white font-bold text-sm mb-3">Categorie</h4>
              <ul className="space-y-2">
                {categories.slice(0, 5).map(category => (
                  <li key={category.id}>
                    <a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">
                    {category.name}
                    </a>
                  </li>
                ))}
              </ul>
              </div>

            {/* Pagamenti e Fatturazione */}
            <div>
              <h4 className="text-white font-bold text-sm mb-3">Pagamenti</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Carte di credito</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Bonifico bancario</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Contrassegno</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Reso facile</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">IVA inclusa</a></li>
              </ul>
            </div>

            {/* Assistenza */}
            <div>
              <h4 className="text-white font-bold text-sm mb-3">Assistenza</h4>
              <ul className="space-y-2">
                <li>
                  <a 
                    href="/user-help" 
                    className="text-green-300 hover:text-green-100 text-sm transition-colors block font-semibold flex items-center gap-1"
                  >
                    🆘 Centro FAQ & Assistenza
                  </a>
                </li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Spedizione gratuita</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Reso & Rimborsi</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Contattaci</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition-colors block">Garanzia prodotti</a></li>
              </ul>
                </div>
                </div>

          {/* Trust Badges */}
          <div className="border-t border-white/10 pt-8 mb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center justify-center gap-2 text-white/60">
                <Shield className="w-5 h-5 text-green-400" />
                <span className="text-xs">Sicurezza</span>
                </div>
              <div className="flex items-center justify-center gap-2 text-white/60">
                <Truck className="w-5 h-5 text-blue-400" />
                <span className="text-xs">Spedizione Gratuita</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-white/60">
                <Award className="w-5 h-5 text-yellow-400" />
                <span className="text-xs">Qualità Garantita</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-white/60">
                <Clock className="w-5 h-5 text-purple-400" />
                <span className="text-xs">Supporto 24/7</span>
              </div>
            </div>
            </div>
          </div>
          
        {/* Bottom Bar */}
        <div className="border-t border-white/10 bg-slate-950/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Copyright */}
              <div className="text-white/50 text-xs text-center md:text-left">
                <p>© 2024 ArtistHub. Tutti i diritti riservati.</p>
                <p className="mt-1">Realizzato per artisti e artigiani italiani</p>
              </div>

              {/* Legal Links */}
              <div className="flex flex-wrap justify-center gap-4 text-xs">
                <a href="/legal/privacy-policy" className="text-white/60 hover:text-white transition-colors">Privacy Policy</a>
                <span className="text-white/30">|</span>
                <a href="/legal/terms-of-service" className="text-white/60 hover:text-white transition-colors">Termini di Uso</a>
                <span className="text-white/30">|</span>
                <a href="/legal/cookie-policy" className="text-white/60 hover:text-white transition-colors">Cookie Policy</a>
                <span className="text-white/30">|</span>
                <a href="/legal/terms-of-sale" className="text-white/60 hover:text-white transition-colors">Condizioni di Vendita</a>
              </div>
            </div>

            {/* Language & Currency Selector */}
            <div className="mt-6 flex flex-wrap justify-center gap-6 text-xs text-white/60">
              <div className="flex items-center gap-2">
                <span>{locale === 'it' ? 'Lingua:' : 'Language:'}</span>
                <select 
                  value={locale}
                  onChange={(e) => setLocale(e.target.value)}
                  className="bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all"
                >
                  <option value="it" className="bg-slate-900">Italiano</option>
                  <option value="en" className="bg-slate-900">English</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span>{locale === 'it' ? 'Valuta:' : 'Currency:'}</span>
                <select 
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all"
                >
                  <option value="EUR" className="bg-slate-900">EUR (€)</option>
                  <option value="USD" className="bg-slate-900">USD ($)</option>
                  <option value="GBP" className="bg-slate-900">GBP (£)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Enhanced Custom animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          25% { transform: translateY(-15px) rotate(0.5deg) scale(1.02); }
          50% { transform: translateY(-25px) rotate(0deg) scale(1.05); }
          75% { transform: translateY(-15px) rotate(-0.5deg) scale(1.02); }
        }
        .animate-float {
          animation: float 8s ease-in-out infinite;
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
        }
        
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
    
    {/* Toast Notification */}
    {toast && (
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast(null)}
      />
    )}
  </>
  );
}