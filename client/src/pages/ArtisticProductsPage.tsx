import React, { useState, useEffect } from 'react';
import { ArtisticProductCard } from '../components/ArtisticProductCard';
import { PlaceholderImage } from '../components/PlaceholderImage';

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

export default function ArtisticProductsPage() {
  const [products, setProducts] = useState<ArtisticProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ArtisticProduct[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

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

  const handleAddToCart = (product: ArtisticProduct) => {
    console.log('Adding to cart:', product);
    // In a real app, this would add the product to the cart
    alert(`Aggiunto al carrello: ${product.name}`);
  };

  const categories = [
    { id: 'all', name: 'Tutti', slug: 'all' },
    { id: 'A1', name: 'Arte', slug: 'art' },
    { id: 'P1', name: 'Ceramica', slug: 'pottery' },
    { id: 'C1', name: 'Artigianato', slug: 'craft' },
    { id: 'K1', name: 'Cucina', slug: 'kitchen' },
    { id: 'T1', name: 'Tecnologia', slug: 'technology' },
    { id: 'F1', name: 'Moda', slug: 'fashion' },
    { id: 'H1', name: 'Casa & Giardino', slug: 'home-garden' },
    { id: 'S1', name: 'Sport & Outdoor', slug: 'sports-outdoors' },
    { id: 'B1', name: 'Libri & Media', slug: 'books-media' },
    { id: 'H2', name: 'Salute & Bellezza', slug: 'health-beauty' },
    { id: 'A2', name: 'Automotive', slug: 'automotive' },
    { id: 'T2', name: 'Giochi & Giocattoli', slug: 'toys-games' }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Caricamento prodotti...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Prodotti Artistici</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Scopri opere d'arte uniche e oggetti artigianali realizzati da artisti e artigiani italiani
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            
            {/* Search */}
            <div className="w-full lg:w-1/3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cerca prodotti, artisti, materiali..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.slug)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category.slug
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            {filteredProducts.length} prodotti trovati
            {selectedCategory !== 'all' && ` in ${categories.find(c => c.slug === selectedCategory)?.name}`}
            {searchTerm && ` per "${searchTerm}"`}
          </p>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <PlaceholderImage width={200} height={200} text="Nessun prodotto trovato" category="product" />
            <h3 className="mt-4 text-xl font-semibold text-gray-900">Nessun prodotto trovato</h3>
            <p className="mt-2 text-gray-600">Prova a modificare i filtri di ricerca</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <ArtisticProductCard
                key={product.id}
                product={product}
                onAddToCart={() => handleAddToCart(product)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
