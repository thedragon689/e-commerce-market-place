import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useLocale } from '../contexts/LocaleContext';
import CommissionInfo from '../components/CommissionInfo';
import { Building, Star, MapPin, TrendingUp, Award, Shield, Users, ShoppingBag, ArrowLeft } from 'lucide-react';

interface Vendor {
  id: string;
  name: string;
  type: 'azienda' | 'collettivo' | 'studio' | 'individuale';
  location: string;
  rating: number;
  reviews: number;
  verified: boolean;
  since: number;
  productsCount: number;
  totalSales: number;
  categories: string[];
  image?: string;
  description: string;
}

export default function VendorsPage() {
  const router = useRouter();
  const { locale, currency, setLocale, setCurrency, formatPrice } = useLocale();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('rating');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  const vendors: Vendor[] = [
    {
      id: 'V01',
      name: 'Atelier TerraViva',
      type: 'collettivo',
      location: 'Firenze',
      rating: 4.8,
      reviews: 234,
      verified: true,
      since: 2015,
      productsCount: 45,
      totalSales: 1234,
      categories: ['Pottery', 'Art'],
      description: 'Workshop di ceramica specializzato in tecniche tradizionali e moderne. Ogni pezzo è unico e realizzato a mano con passione e maestria artigianale.',
      image: '/logo.png'
    },
    {
      id: 'V02',
      name: 'Studio Inkspire',
      type: 'individuale',
      location: 'Milano',
      rating: 4.9,
      reviews: 156,
      verified: true,
      since: 2018,
      productsCount: 32,
      totalSales: 892,
      categories: ['Art', 'Design'],
      description: 'Artista specializzato in illustrazioni astratte e disegno artistico con inchiostro tradizionale.',
      image: '/logo.png'
    },
    {
      id: 'V03',
      name: 'Officina Nomade',
      type: 'collettivo',
      location: 'Bologna',
      rating: 4.7,
      reviews: 98,
      verified: true,
      since: 2019,
      productsCount: 28,
      totalSales: 567,
      categories: ['Craft', 'Fashion'],
      description: 'Collettivo di artigiani che crea accessori sostenibili utilizzando tecniche tradizionali.',
      image: '/logo.png'
    },
    {
      id: 'V04',
      name: 'Ceramiche Milli',
      type: 'individuale',
      location: 'Prato',
      rating: 4.6,
      reviews: 67,
      verified: true,
      since: 2016,
      productsCount: 18,
      totalSales: 432,
      categories: ['Pottery'],
      description: 'Ceramista specializzato in oggetti per la tavola con stile toscano tradizionale.',
      image: '/logo.png'
    },
    {
      id: 'V05',
      name: 'Nexsite Design Lab',
      type: 'studio',
      location: 'Prato',
      rating: 4.9,
      reviews: 203,
      verified: true,
      since: 2014,
      productsCount: 52,
      totalSales: 1856,
      categories: ['Craft', 'Home & Garden'],
      description: 'Studio di design specializzato in arredamento e complementi d\'arredo eco-sostenibili.',
      image: '/logo.png'
    },
    {
      id: 'V06',
      name: 'Atelier Equilibrio',
      type: 'studio',
      location: 'Roma',
      rating: 4.8,
      reviews: 145,
      verified: true,
      since: 2017,
      productsCount: 24,
      totalSales: 734,
      categories: ['Art', 'Sculpture'],
      description: 'Studio specializzato in sculture contemporanee in bronzo e altri metalli.',
      image: '/logo.png'
    },
    {
      id: 'V07',
      name: 'TechCraft Italia',
      type: 'studio',
      location: 'Milano',
      rating: 4.9,
      reviews: 312,
      verified: true,
      since: 2020,
      productsCount: 38,
      totalSales: 2145,
      categories: ['Technology'],
      description: 'Fusione tra tecnologia avanzata e design artigianale italiano.',
      image: '/logo.png'
    },
    {
      id: 'V08',
      name: 'Cucina Moderna',
      type: 'collettivo',
      location: 'Torino',
      rating: 4.7,
      reviews: 189,
      verified: true,
      since: 2015,
      productsCount: 41,
      totalSales: 1567,
      categories: ['Kitchen'],
      description: 'Specialisti in utensili da cucina professionali realizzati da artigiani esperti.',
      image: '/logo.png'
    },
    {
      id: 'V09',
      name: 'Fashion Forward',
      type: 'studio',
      location: 'Roma',
      rating: 4.6,
      reviews: 103,
      verified: true,
      since: 2019,
      productsCount: 35,
      totalSales: 678,
      categories: ['Fashion'],
      description: 'Brand moda sostenibile con produzione 100% eco-friendly e cruelty-free.',
      image: '/logo.png'
    },
    {
      id: 'V10',
      name: 'Home Design Studio',
      type: 'collettivo',
      location: 'Firenze',
      rating: 4.8,
      reviews: 267,
      verified: true,
      since: 2013,
      productsCount: 48,
      totalSales: 1923,
      categories: ['Home & Garden', 'Lighting'],
      description: 'Atelier di illuminazione con pezzi unici in vetro soffiato a mano.',
      image: '/logo.png'
    },
    {
      id: 'V11',
      name: 'SportTech Solutions',
      type: 'studio',
      location: 'Bologna',
      rating: 4.7,
      reviews: 178,
      verified: true,
      since: 2018,
      productsCount: 29,
      totalSales: 945,
      categories: ['Sports & Outdoors'],
      description: 'Tecnologie sportive avanzate con design italiano.',
      image: '/logo.png'
    },
    {
      id: 'V12',
      name: 'BookCraft Editions',
      type: 'individuale',
      location: 'Venezia',
      rating: 4.9,
      reviews: 89,
      verified: true,
      since: 2017,
      productsCount: 15,
      totalSales: 423,
      categories: ['Books & Media'],
      description: 'Libri artigianali con rilegatura a mano e illustrazioni originali.',
      image: '/logo.png'
    },
    {
      id: 'V13',
      name: 'Beauty Artisan',
      type: 'collettivo',
      location: 'Napoli',
      rating: 4.6,
      reviews: 134,
      verified: true,
      since: 2020,
      productsCount: 22,
      totalSales: 567,
      categories: ['Health & Beauty'],
      description: 'Cosmesi naturale con formulazioni artigianali 100% italiane.',
      image: '/logo.png'
    },
    {
      id: 'V14',
      name: 'AutoStyle Italia',
      type: 'studio',
      location: 'Modena',
      rating: 4.9,
      reviews: 156,
      verified: true,
      since: 2016,
      productsCount: 31,
      totalSales: 1134,
      categories: ['Automotive'],
      description: 'Accessori auto premium con finiture in pelle italiana di alta qualità.',
      image: '/logo.png'
    },
    {
      id: 'V15',
      name: 'GameCraft Studios',
      type: 'collettivo',
      location: 'Milano',
      rating: 4.8,
      reviews: 112,
      verified: true,
      since: 2019,
      productsCount: 26,
      totalSales: 689,
      categories: ['Toys & Games'],
      description: 'Giochi da tavolo artigianali con componenti in legno intagliato a mano.',
      image: '/logo.png'
    }
  ];

  // Collect all unique categories from vendors
  const allCategories = Array.from(new Set(vendors.flatMap(v => v.categories))).sort();

  const filteredVendors = vendors
    .filter(vendor => {
      const matchesSearch = vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          vendor.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          vendor.categories.some(cat => cat.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesType = filterType === 'all' || vendor.type === filterType;
      const matchesCategory = filterCategory === 'all' || vendor.categories.includes(filterCategory);
      return matchesSearch && matchesType && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'reviews':
          return b.reviews - a.reviews;
        case 'sales':
          return b.totalSales - a.totalSales;
        case 'products':
          return b.productsCount - a.productsCount;
        default:
          return 0;
      }
    });

  const getTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      'azienda': 'Azienda',
      'collettivo': 'Collettivo',
      'studio': 'Studio',
      'individuale': 'Individuale'
    };
    return labels[type] || type;
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating)
            ? 'text-yellow-400 fill-yellow-400'
            : i < rating
            ? 'text-yellow-400 fill-yellow-400 opacity-50'
            : 'text-white/20 fill-white/20'
        }`}
      />
    ));
  };

  return (
    <>
      {/* Top Bar with Language & Currency */}
      <div className="relative z-20 bg-slate-900/50 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center justify-between">
            <div></div>
            <div className="flex items-center gap-4 text-xs">
              <select 
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
                className="bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all"
              >
                <option value="it" className="bg-slate-900">IT</option>
                <option value="en" className="bg-slate-900">EN</option>
              </select>
              <span className="text-white/30">|</span>
              <select 
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all"
              >
                <option value="EUR" className="bg-slate-900">€ EUR</option>
                <option value="USD" className="bg-slate-900">$ USD</option>
                <option value="GBP" className="bg-slate-900">£ GBP</option>
              </select>
            </div>
          </div>
        </div>
      </div>

    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.push('/shop')}
          className="mb-8 flex items-center text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          {locale === 'it' ? 'Torna al negozio' : 'Back to shop'}
        </button>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-white mb-4 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent">
            {locale === 'it' ? 'Venditori e Aziende' : 'Sellers & Companies'}
          </h1>
          <p className="text-white/70 text-lg">
            {locale === 'it' ? 'Scopri i nostri artigiani verificati con rating e recensioni' : 'Discover our verified artisans with ratings and reviews'}
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto">
            <div className="relative bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl overflow-hidden">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Building className="h-5 w-5 text-white/60" />
              </div>
              <input
                type="text"
                placeholder={locale === 'it' ? 'Cerca aziende, venditori, località...' : 'Search companies, sellers, locations...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-10 py-4 bg-transparent text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 justify-center">
            {/* Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-400/50"
            >
              <option value="all">{locale === 'it' ? 'Tutti i Tipi' : 'All Types'}</option>
              <option value="azienda">{locale === 'it' ? 'Aziende' : 'Companies'}</option>
              <option value="collettivo">{locale === 'it' ? 'Collettivi' : 'Collectives'}</option>
              <option value="studio">Studio</option>
              <option value="individuale">{locale === 'it' ? 'Individuali' : 'Individual'}</option>
            </select>

            {/* Category Filter */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-400/50"
            >
              <option value="all">{locale === 'it' ? 'Tutte le Categorie' : 'All Categories'}</option>
              {allCategories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            {/* Sort By */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-400/50"
            >
              <option value="rating">{locale === 'it' ? 'Miglior Rating' : 'Best Rating'}</option>
              <option value="reviews">{locale === 'it' ? 'Più Recensioni' : 'Most Reviews'}</option>
              <option value="sales">{locale === 'it' ? 'Più Vendite' : 'Most Sales'}</option>
              <option value="products">{locale === 'it' ? 'Più Prodotti' : 'Most Products'}</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-8 text-center">
          <span className="text-white/70">
            {filteredVendors.length} {filteredVendors.length === 1 ? (locale === 'it' ? 'venditore trovato' : 'seller found') : (locale === 'it' ? 'venditori trovati' : 'sellers found')}
          </span>
        </div>

        {/* Commission Structure Info */}
        <CommissionInfo locale={locale} />

        <div className="mb-8"></div>

        {/* Vendors Grid - Amazon Style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {filteredVendors.map((vendor) => (
            <div
              key={vendor.id}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/40 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
              onClick={() => router.push(`/shop?vendor=${vendor.id}`)}
            >
              {/* Image Header */}
              <div className="relative h-32 sm:h-40 md:h-48 bg-gradient-to-br from-purple-600/20 to-pink-600/20">
                <img
                  src={vendor.image || '/logo.png'}
                  alt={vendor.name}
                  className="w-full h-full object-cover opacity-50"
                />
                
                {/* Verified Badge */}
                {vendor.verified && (
                  <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-0.5 sm:gap-1 bg-green-500/90 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold">
                    <Shield className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    <span className="hidden sm:inline">Verificato</span>
                    <span className="sm:hidden">✓</span>
                  </div>
                )}

                {/* Type Badge */}
                <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-white/20 backdrop-blur-md text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold">
                  {getTypeLabel(vendor.type)}
                </div>

                {/* Rating Badge - Amazon Style */}
                <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 bg-white/20 backdrop-blur-md rounded-lg px-2 py-1 sm:px-3 sm:py-2">
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <span className="text-white font-bold text-xs sm:text-sm">{vendor.rating}</span>
                    <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 fill-yellow-400" />
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-3 sm:p-4 md:p-6">
                {/* Name */}
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-white mb-1 sm:mb-2 line-clamp-1">
                  {vendor.name}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1 sm:gap-2 text-white/70 text-xs sm:text-sm mb-2 sm:mb-3">
                  <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                  {vendor.location}
                </div>

                {/* Rating - Amazon Style */}
                <div className="mb-2 sm:mb-3 md:mb-4">
                  <div className="flex items-center gap-1 sm:gap-2 mb-1">
                    <div className="flex items-center">
                      {renderStars(vendor.rating)}
                    </div>
                    <span className="text-white font-bold text-xs sm:text-sm">{vendor.rating}</span>
                    <span className="text-white/60 text-[10px] sm:text-xs hidden md:inline">
                      ({vendor.reviews} {vendor.reviews === 1 ? 'recensione' : 'recensioni'})
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-white/70 text-xs sm:text-sm mb-2 sm:mb-3 md:mb-4 line-clamp-2 hidden md:block">
                  {vendor.description}
                </p>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4 pb-3 sm:pb-4 border-b border-white/10">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <ShoppingBag className="w-3 h-3 sm:w-4 sm:h-4 text-purple-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-white/70 text-[10px] sm:text-xs truncate">Prodotti</div>
                      <div className="text-white font-bold text-sm sm:text-base">{vendor.productsCount}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-white/70 text-[10px] sm:text-xs truncate">Vendite</div>
                      <div className="text-white font-bold text-sm sm:text-base">{vendor.totalSales}</div>
                    </div>
                  </div>
                </div>

                {/* Categories */}
                <div className="mb-2 sm:mb-3 md:mb-4">
                  <div className="flex flex-wrap gap-0.5 sm:gap-1">
                    {vendor.categories.slice(0, 3).map((category, index) => (
                      <span
                        key={index}
                        className="px-1.5 py-0.5 sm:px-2 sm:py-1 bg-white/10 text-white/70 text-[10px] sm:text-xs rounded-lg truncate max-w-[30%]"
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-1.5 sm:gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/shop?vendor=${vendor.id}`);
                    }}
                    className="flex-1 py-1.5 sm:py-2 px-2 sm:px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm hover:from-purple-500 hover:to-pink-500 transition-all"
                  >
                    <span className="hidden sm:inline">{locale === 'it' ? 'Vedi Prodotti' : 'View Products'}</span>
                    <span className="sm:hidden">{locale === 'it' ? 'Vedi' : 'View'}</span>
                  </button>
                  <button 
                    onClick={(e) => e.stopPropagation()}
                    className="py-1.5 sm:py-2 px-2 sm:px-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg sm:rounded-xl transition-all flex-shrink-0"
                  >
                    <Star className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </button>
                </div>

                {/* Since */}
                <div className="mt-2 sm:mt-3 text-center text-white/50 text-[10px] sm:text-xs hidden sm:block">
                  {locale === 'it' ? 'Su ArtistHub dal' : 'On ArtistHub since'} {vendor.since}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    </>
  );
}

