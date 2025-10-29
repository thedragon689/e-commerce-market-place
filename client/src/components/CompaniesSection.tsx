import React, { useState, useEffect } from 'react';
import { 
  Building, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Star, 
  TrendingUp,
  Package,
  ShoppingCart,
  Heart,
  Eye,
  Filter,
  Search,
  Crown,
  Shield
} from 'lucide-react';

interface Company {
  id: string;
  company_name: string;
  email: string;
  contact_person: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
  website?: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  subscription_plan: 'basic' | 'premium' | 'enterprise';
  created_at: string;
  products_count?: number;
  rating?: number;
  verified?: boolean;
}

interface CasualSeller {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
  description?: string;
  status: 'active' | 'inactive' | 'suspended';
  monthly_limit: number;
  items_sold_this_month: number;
  created_at: string;
  products_count?: number;
  rating?: number;
}

interface CompaniesSectionProps {
  onCompanySelect?: (company: Company | CasualSeller) => void;
}

const CompaniesSection: React.FC<CompaniesSectionProps> = ({ onCompanySelect }) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [casualSellers, setCasualSellers] = useState<CasualSeller[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'companies' | 'casual_sellers'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'verified' | 'premium'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'rating' | 'products' | 'newest'>('name');

  useEffect(() => {
    loadCompaniesAndSellers();
  }, []);

  const loadCompaniesAndSellers = async () => {
    setIsLoading(true);
    
    try {
      // Carica aziende dal database (simulazione)
      const companiesData: Company[] = [
        {
          id: '1',
          company_name: 'Arte Italiana SRL',
          email: 'info@arteitaliana.com',
          contact_person: 'Marco Verdi',
          phone: '+39 123 456 7890',
          address: 'Via Roma 123',
          city: 'Milano',
          postal_code: '20100',
          country: 'Italia',
          website: 'https://arteitaliana.com',
          description: 'Azienda specializzata in ceramiche artistiche e sculture tradizionali italiane.',
          status: 'approved',
          subscription_plan: 'premium',
          created_at: '2024-01-15T10:00:00Z',
          products_count: 45,
          rating: 4.8,
          verified: true
        },
        {
          id: '2',
          company_name: 'Ceramiche Artistiche Firenze',
          email: 'contatti@ceramichefirenze.it',
          contact_person: 'Giulia Bianchi',
          phone: '+39 055 123 4567',
          address: 'Via del Duomo 45',
          city: 'Firenze',
          postal_code: '50100',
          country: 'Italia',
          website: 'https://ceramichefirenze.it',
          description: 'Laboratorio di ceramiche artistiche nel cuore di Firenze.',
          status: 'approved',
          subscription_plan: 'basic',
          created_at: '2024-02-20T14:30:00Z',
          products_count: 23,
          rating: 4.6,
          verified: true
        },
        {
          id: '3',
          company_name: 'Sculture Moderne Roma',
          email: 'info@sculturemoderne.it',
          contact_person: 'Alessandro Rossi',
          phone: '+39 06 987 6543',
          address: 'Via Appia Antica 78',
          city: 'Roma',
          postal_code: '00179',
          country: 'Italia',
          description: 'Sculture contemporanee e opere d\'arte moderna.',
          status: 'approved',
          subscription_plan: 'enterprise',
          created_at: '2024-03-10T09:15:00Z',
          products_count: 67,
          rating: 4.9,
          verified: true
        }
      ];

      // Carica venditori occasionali dal database (simulazione)
      const casualSellersData: CasualSeller[] = [
        {
          id: '1',
          first_name: 'Giulia',
          last_name: 'Bianchi',
          email: 'artista@email.com',
          phone: '+39 098 765 4321',
          address: 'Via Firenze 456',
          city: 'Firenze',
          postal_code: '50100',
          country: 'Italia',
          description: 'Artista specializzata in ceramiche artistiche e gioielli fatti a mano.',
          status: 'active',
          monthly_limit: 40,
          items_sold_this_month: 12,
          created_at: '2024-01-25T16:45:00Z',
          products_count: 8,
          rating: 4.7,
          verified: false
        },
        {
          id: '2',
          first_name: 'Marco',
          last_name: 'Ferrari',
          email: 'marco.ferrari@artista.it',
          phone: '+39 333 123 4567',
          address: 'Via Milano 789',
          city: 'Milano',
          postal_code: '20100',
          country: 'Italia',
          description: 'Pittore e scultore emergente con focus su arte contemporanea.',
          status: 'active',
          monthly_limit: 40,
          items_sold_this_month: 5,
          created_at: '2024-02-15T11:20:00Z',
          products_count: 15,
          rating: 4.5,
          verified: false
        }
      ];

      setCompanies(companiesData);
      setCasualSellers(casualSellersData);
    } catch (error) {
      console.error('Errore nel caricamento delle aziende:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         company.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         company.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || filterType === 'companies';
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'verified' && company.verified) ||
                         (filterStatus === 'premium' && company.subscription_plan === 'premium');
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const filteredCasualSellers = casualSellers.filter(seller => {
    const matchesSearch = `${seller.first_name} ${seller.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         seller.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         seller.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || filterType === 'casual_sellers';
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'verified' && seller.verified) ||
                         (filterStatus === 'premium' && false); // I venditori occasionali non hanno piani premium
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.company_name.localeCompare(b.company_name);
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'products':
        return (b.products_count || 0) - (a.products_count || 0);
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      default:
        return 0;
    }
  });

  const sortedCasualSellers = [...filteredCasualSellers].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`);
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'products':
        return (b.products_count || 0) - (a.products_count || 0);
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      default:
        return 0;
    }
  });

  const renderCompanyCard = (company: Company) => (
    <div 
      key={company.id} 
      className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl overflow-hidden group hover:border-white/40 transition-all duration-300 cursor-pointer"
      onClick={() => onCompanySelect?.(company)}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Building className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{company.company_name}</h3>
              <p className="text-white/60 text-sm">{company.contact_person}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {company.verified && (
              <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-bold flex items-center">
                <Shield className="w-3 h-3 mr-1" />
                Verificata
              </span>
            )}
            <span className={`px-2 py-1 rounded-full text-xs font-bold ${
              company.subscription_plan === 'premium' ? 'bg-purple-500/20 text-purple-400' :
              company.subscription_plan === 'enterprise' ? 'bg-gold-500/20 text-gold-400' :
              'bg-blue-500/20 text-blue-400'
            }`}>
              {company.subscription_plan.toUpperCase()}
            </span>
          </div>
        </div>

        <p className="text-white/70 text-sm mb-4 line-clamp-2">{company.description}</p>

        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div className="flex items-center text-white/60">
            <MapPin className="w-4 h-4 mr-2" />
            <span>{company.city}, {company.country}</span>
          </div>
          <div className="flex items-center text-white/60">
            <Phone className="w-4 h-4 mr-2" />
            <span>{company.phone}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center text-white/60">
              <Package className="w-4 h-4 mr-1" />
              <span>{company.products_count} prodotti</span>
            </div>
            <div className="flex items-center text-white/60">
              <Star className="w-4 h-4 mr-1 text-yellow-400" />
              <span>{company.rating?.toFixed(1)}</span>
            </div>
          </div>
          <button className="px-4 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-lg hover:bg-purple-500/30 transition-colors duration-200">
            <Eye className="w-4 h-4 inline mr-2" />
            Visualizza
          </button>
        </div>
      </div>
    </div>
  );

  const renderCasualSellerCard = (seller: CasualSeller) => (
    <div 
      key={seller.id} 
      className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl overflow-hidden group hover:border-white/40 transition-all duration-300 cursor-pointer"
      onClick={() => onCompanySelect?.(seller)}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{seller.first_name} {seller.last_name}</h3>
              <p className="text-white/60 text-sm">Venditore Occasionale</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full text-xs font-bold">
              Occasionale
            </span>
            <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full text-xs font-bold">
              {seller.items_sold_this_month}/{seller.monthly_limit}
            </span>
          </div>
        </div>

        <p className="text-white/70 text-sm mb-4 line-clamp-2">{seller.description}</p>

        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div className="flex items-center text-white/60">
            <MapPin className="w-4 h-4 mr-2" />
            <span>{seller.city}, {seller.country}</span>
          </div>
          <div className="flex items-center text-white/60">
            <Phone className="w-4 h-4 mr-2" />
            <span>{seller.phone}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center text-white/60">
              <Package className="w-4 h-4 mr-1" />
              <span>{seller.products_count} prodotti</span>
            </div>
            <div className="flex items-center text-white/60">
              <Star className="w-4 h-4 mr-1 text-yellow-400" />
              <span>{seller.rating?.toFixed(1)}</span>
            </div>
          </div>
          <button className="px-4 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-lg hover:bg-purple-500/30 transition-colors duration-200">
            <Eye className="w-4 h-4 inline mr-2" />
            Visualizza
          </button>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-xl">Caricamento aziende...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full mb-6">
              <Building className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-black text-white mb-4">
              Aziende e Venditori
            </h1>
            <p className="text-white/80 text-xl mb-2">
              Scopri gli artisti e le aziende che vendono su ArtistHub
            </p>
            <p className="text-white/60 text-lg">
              Pagamenti diretti • Nessuna commissione • Supporto completo
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 text-center">
            <Building className="w-8 h-8 text-purple-400 mx-auto mb-3" />
            <h3 className="text-2xl font-bold text-white">{companies.length}</h3>
            <p className="text-white/70">Aziende Verificate</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 text-center">
            <Crown className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
            <h3 className="text-2xl font-bold text-white">{casualSellers.length}</h3>
            <p className="text-white/70">Venditori Occasionali</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 text-center">
            <Package className="w-8 h-8 text-green-400 mx-auto mb-3" />
            <h3 className="text-2xl font-bold text-white">
              {(companies.reduce((sum, c) => sum + (c.products_count || 0), 0) + 
                casualSellers.reduce((sum, s) => sum + (s.products_count || 0), 0))}
            </h3>
            <p className="text-white/70">Prodotti Totali</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
              <input
                type="text"
                placeholder="Cerca aziende o venditori..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
              />
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-4 py-3 bg-white/10 border border-white/30 text-white focus:border-white/50 focus:ring-white/20 rounded-lg"
            >
              <option value="all">Tutti</option>
              <option value="companies">Solo Aziende</option>
              <option value="casual_sellers">Solo Venditori</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-3 bg-white/10 border border-white/30 text-white focus:border-white/50 focus:ring-white/20 rounded-lg"
            >
              <option value="all">Tutti gli stati</option>
              <option value="verified">Solo Verificati</option>
              <option value="premium">Solo Premium</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-3 bg-white/10 border border-white/30 text-white focus:border-white/50 focus:ring-white/20 rounded-lg"
            >
              <option value="name">Nome</option>
              <option value="rating">Valutazione</option>
              <option value="products">Prodotti</option>
              <option value="newest">Più Recenti</option>
            </select>
          </div>
        </div>

        {/* Companies Grid */}
        <div className="space-y-8">
          {filterType === 'all' || filterType === 'companies' ? (
            <>
              <div>
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                  <Building className="w-6 h-6 mr-3" />
                  Aziende Verificate ({sortedCompanies.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sortedCompanies.map(renderCompanyCard)}
                </div>
              </div>
            </>
          ) : null}

          {filterType === 'all' || filterType === 'casual_sellers' ? (
            <>
              <div>
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                  <Crown className="w-6 h-6 mr-3" />
                  Venditori Occasionali ({sortedCasualSellers.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sortedCasualSellers.map(renderCasualSellerCard)}
                </div>
              </div>
            </>
          ) : null}
        </div>

        {(sortedCompanies.length === 0 && sortedCasualSellers.length === 0) && (
          <div className="text-center py-12">
            <Building className="w-16 h-16 text-white/40 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Nessun risultato trovato</h3>
            <p className="text-white/60">Prova a modificare i filtri di ricerca.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompaniesSection;

