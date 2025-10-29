import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useLocale } from '../../contexts/LocaleContext';
import ArtisanBundles from '../../components/ArtisanBundles';
import { Search, Heart, ShoppingCart, Star, Award, Shield, Truck, Clock, Users, TrendingUp, Zap, ArrowLeft } from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  artist: string;
}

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

export default function ProductDetailPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const { id } = router.query;
  const [product, setProduct] = useState<ArtisticProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const mockProducts: ArtisticProduct[] = [
    {
      id: '001',
      name: 'Vaso Raku "Nebbia"',
      slug: 'vaso-raku-nebbia',
      shortDescription: 'Vaso in ceramica Raku con smalto opaco',
      longDescription: 'Un vaso unico realizzato con la tecnica Raku tradizionale giapponese. Questo esemplare presenta uno smalto opaco di colore grigio nebbia che ricorda i paesaggi montani. Ogni pezzo è unico e irripetibile, realizzato con argilla refrattaria di alta qualità e decorato con smalto Raku che crea effetti unici e irripetibili durante la cottura.',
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
      longDescription: 'Un\'opera d\'arte che cattura l\'essenza del movimento attraverso linee fluide e contrasti netti. Realizzato completamente in bianco e nero, utilizza solo inchiostro di qualità superiore su carta Hahnemühle. Ogni pezzo è firmato e certificato dall\'artista.',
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
      longDescription: 'Un bracciale unico che combina la morbidezza del lino naturale con la lucentezza del rame, intrecciato manualmente secondo tecniche tradizionali. Ogni pezzo è unico e presenta variazioni naturali che lo rendono irripetibile.',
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
      longDescription: 'Una ciotola che celebra i colori caldi della campagna toscana, realizzata in terracotta e decorata con smalto che richiama le tonalità del paesaggio senese. Perfetta per uso quotidiano.',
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
      longDescription: 'Un mobiletto unico realizzato interamente in legno di recupero, con intagli floreali che decorano le ante. Ogni pezzo presenta motivi unici ispirati alla natura, realizzati completamente a mano. Ecosostenibile e artistico.',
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
      longDescription: 'Una scultura moderna che esplora il concetto di equilibrio attraverso forme geometriche fuse in bronzo. Tecnologia di fusione a cera persa per dettagli perfetti. Edizione limitata.',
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
      longDescription: 'Un smartphone che unisce tecnologia avanzata e design artigianale italiano. Retro in cuoio italiano trattato, vetro zafira superiore. Edizione limitata e numerata.',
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
      longDescription: 'Un set completo di coltelli professionali realizzati in acciaio inox giapponese. Manici in legno di olivo italiano, bilanciatura perfetta. Made in Italy.',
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
      longDescription: 'Una maglietta realizzata in cotone organico certificato GOTS. Stampa serigrafica ecologica con inchiostri a base d\'acqua. 100% sostenibile e cruelty-free.',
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
      longDescription: 'Una lampada da tavolo che combina design moderno e tecnologia LED avanzata. Vetro soffiato a mano con riflessi aurora. Dimmer integrato per controllare intensità e calore della luce.',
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
      longDescription: 'Un smartwatch progettato per atleti e sportivi che richiedono prestazioni estreme. GPS integrato, monitoraggio biometrico avanzato, batteria da 7 giorni. Resistente a 100m di profondità.',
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
      longDescription: 'Un libro unico che racconta le storie segrete di Firenze attraverso illustrazioni originali realizzate manualmente. Rilegatura a mano in pelle italiana con dorature artigianali.',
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
      longDescription: 'Un set completo per la cura del viso realizzato con ingredienti 100% naturali e biologici. 3 prodotti: detergente, tonico e crema. Adatto a tutti i tipi di pelle.',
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
      longDescription: 'Un volante sportivo realizzato in pelle italiana di alta qualità e inserti in carbonio. Cucitura a mano, inserti in alcantara. Personalizzazione nome possibile.',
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
      longDescription: 'Un gioco da tavolo strategico che ripercorre le vicende dell\'Italia rinascimentale. Componenti in legno massello con intagli a mano, carte illustrate originali.',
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
    const savedCart = localStorage.getItem('shoppingCart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error loading cart:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (id) {
      // Find product by id or slug
      const foundProduct = mockProducts.find(p => p.id === String(id) || p.slug === String(id));
      if (foundProduct) {
        setProduct(foundProduct);
      }
      setIsLoading(false);
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.stockQuantity === 0) {
      alert('Prodotto esaurito!');
      return;
    }

    const updatedCart = [...cart];
    const existingItem = updatedCart.find(item => item.id === product.id);

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > product.stockQuantity) {
        alert(`Quantità massima disponibile: ${product.stockQuantity}`);
        return;
      }
      existingItem.quantity = newQuantity;
    } else {
      updatedCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image: `/images/products/${product.slug}.jpg`,
        artist: product.artist.name
      });
    }

    setCart(updatedCart);
    localStorage.setItem('shoppingCart', JSON.stringify(updatedCart));
    alert('Prodotto aggiunto al carrello!');
  };

  const getProductImage = (product: ArtisticProduct): string => {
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
    return imageMap[product.slug] || '/images/products/vaso-raku-nebbia.jpg';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white border-t-transparent"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-3xl font-bold mb-4">Prodotto non trovato</h1>
          <button
            onClick={() => router.push('/shop')}
            className="px-6 py-3 bg-purple-600 rounded-xl hover:bg-purple-700 transition"
          >
            Torna al negozio
          </button>
        </div>
      </div>
    );
  }

  const productImage = getProductImage(product);
  const discountPercentage = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.push('/shop')}
          className="mb-6 flex items-center text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Torna al negozio
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Image Gallery */}
          <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 sm:p-6">
            <div className="aspect-square overflow-hidden rounded-xl mb-4 relative">
              <img
                src={productImage}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                loading="lazy"
              />
              {discountPercentage > 0 && (
                <div className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-orange-500 text-white px-3 py-1.5 rounded-full font-bold text-sm shadow-lg">
                  -{discountPercentage}%
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Product Info */}
          <div className="space-y-6">
            {/* Category & Artist */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-white/60">{product.category.name}</span>
              <span className="text-white/40">•</span>
              <span className="text-white/60">by {product.artist.name}</span>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white">{product.name}</h1>

            {/* SKU */}
            <p className="text-white/60 text-xs sm:text-sm">SKU: {product.sku}</p>

            {/* Price */}
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <span className="text-3xl sm:text-4xl font-black text-purple-300">€{product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-lg sm:text-xl text-white/40 line-through">€{product.originalPrice.toFixed(2)}</span>
              )}
            </div>

            {/* Stock & Badges */}
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              {product.stockQuantity > 0 ? (
                <span className="text-green-400 flex items-center gap-2 text-sm sm:text-base">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  {product.stockQuantity} disponibili
                </span>
              ) : (
                <span className="text-red-400 text-sm sm:text-base">Esaurito</span>
              )}
              {product.isFeatured && (
                <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 rounded-full text-xs font-semibold">
                  In Evidenza
                </span>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Descrizione</h3>
              <p className="text-white/70 text-sm sm:text-base">{product.longDescription || product.shortDescription}</p>
            </div>

            {/* Details */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-bold text-white mb-4">Dettagli</h3>
              <div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
                <div className="flex justify-between gap-2">
                  <span className="text-white/60">Materiale:</span>
                  <span className="text-white text-right">{product.material}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-white/60">Tecnica:</span>
                  <span className="text-white text-right">{product.technique}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-white/60">Artista:</span>
                  <span className="text-white text-right">{product.artist.name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-white/60">Località:</span>
                  <span className="text-white text-right">{product.artist.location}</span>
                </div>
              </div>
            </div>

            {/* Quantity Selector */}
            <div>
              <label className="text-white font-semibold mb-2 block">Quantità:</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white hover:bg-white/20 transition"
                  disabled={quantity === 1}
                >
                  -
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(product.stockQuantity, parseInt(e.target.value) || 1)))}
                  className="w-20 text-center px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white"
                  min="1"
                  max={product.stockQuantity}
                />
                <button
                  onClick={() => setQuantity(Math.min(product.stockQuantity, quantity + 1))}
                  className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white hover:bg-white/20 transition"
                  disabled={quantity === product.stockQuantity}
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 sm:gap-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stockQuantity === 0}
                className={`flex-1 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold transition-all duration-300 text-sm sm:text-base ${
                  product.stockQuantity === 0
                    ? 'bg-white/10 text-white/40 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500 hover:shadow-lg hover:shadow-purple-500/30 active:scale-95'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden sm:inline">{product.stockQuantity === 0 ? 'Esaurito' : 'Aggiungi al Carrello'}</span>
                  <span className="sm:hidden">{product.stockQuantity === 0 ? 'Esaurito' : 'Aggiungi'}</span>
                </div>
              </button>
              <button className="p-3 sm:p-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl sm:rounded-2xl transition-all duration-300 active:scale-95">
                <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-white/80" />
              </button>
            </div>

            {/* Security Badges */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <div className="bg-white/5 border border-white/10 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center">
                <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-[10px] sm:text-xs text-white/60">Sicuro 100%</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center">
                <Truck className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-[10px] sm:text-xs text-white/60 break-words">Sped. Gratuita</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center">
                <Award className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-[10px] sm:text-xs text-white/60">Artigianale</p>
              </div>
            </div>
          </div>
        </div>

        {/* Artisan Bundles Section */}
        <div className="mt-16 max-w-7xl mx-auto px-4">
          <ArtisanBundles currentProduct={product} locale={locale} />
        </div>
      </div>
    </div>
  );
}

