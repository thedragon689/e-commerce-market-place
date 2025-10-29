import React, { useState, useEffect } from 'react';
import { ShoppingBag, Filter, Search, Star, TrendingUp, Award } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  original_price?: number;
  discounted_price?: number | null;
  discount_amount?: number;
  discount_percentage?: number | null;
  discount_info?: {
    discount_type: string;
    discount_value: number;
    is_black_friday: boolean;
    campaign_name?: string;
  };
  description?: string;
  short_description?: string;
  image_urls?: string[];
  category_name?: string;
  seller_name?: string;
  seller_city?: string;
  stock_quantity?: number;
  status?: string;
  created_at?: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

const MarketplaceHome: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, selectedCategory, sortBy, sortOrder, page]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/public/categories');
      const data = await response.json();
      if (data.success) {
        setCategories(data.data.categories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '24',
        sort_by: sortBy,
        sort_order: sortOrder,
      });

      if (selectedCategory) params.append('category', selectedCategory);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`/api/public/products?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setProducts(data.data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <ShoppingBag className="w-8 h-8 text-purple-600" />
              <h1 className="text-2xl font-bold text-gray-900">ARTIST HUB</h1>
            </div>
            
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-8">
              <div className="flex rounded-lg overflow-hidden border border-gray-300">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cerca prodotti artigianali..."
                  className="flex-1 px-4 py-2 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-purple-600 text-white px-6 py-2 hover:bg-purple-700 transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar Filtri */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Filtri
              </h2>

              {/* Categorie */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-700 mb-3">Categorie</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`block w-full text-left px-3 py-2 rounded ${
                      selectedCategory === '' 
                        ? 'bg-purple-100 text-purple-700' 
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Tutti
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`block w-full text-left px-3 py-2 rounded ${
                        selectedCategory === cat.id 
                          ? 'bg-purple-100 text-purple-700' 
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ordinamento */}
              <div>
                <h3 className="font-medium text-gray-700 mb-3">Ordina per</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="created_at">Più recenti</option>
                  <option value="price">Prezzo</option>
                  <option value="name">Nome</option>
                </select>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => setSortOrder('desc')}
                    className={`flex-1 px-3 py-1 rounded text-sm ${
                      sortOrder === 'desc' ? 'bg-purple-600 text-white' : 'bg-gray-100'
                    }`}
                  >
                    ↓ Decr
                  </button>
                  <button
                    onClick={() => setSortOrder('asc')}
                    className={`flex-1 px-3 py-1 rounded text-sm ${
                      sortOrder === 'asc' ? 'bg-purple-600 text-white' : 'bg-gray-100'
                    }`}
                  >
                    ↑ Cresc
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Prodotti Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Nessun prodotto trovato</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Paginazione */}
                <div className="mt-8 flex justify-center">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 border rounded disabled:opacity-50"
                    >
                      ← Precedente
                    </button>
                    <span className="px-4 py-2">Pagina {page}</span>
                    <button
                      onClick={() => setPage(p => p + 1)}
                      className="px-4 py-2 border rounded"
                    >
                      Successivo →
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente Product Card con sconti
const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const hasDiscount = product.discount_percentage && product.discount_amount! > 0;
  const displayPrice = hasDiscount ? product.discounted_price! : product.price;
  const originalPrice = hasDiscount ? product.original_price : null;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer group">
      {/* Immagine */}
      <div className="relative aspect-square bg-gray-200 overflow-hidden">
        {product.image_urls && product.image_urls.length > 0 ? (
          <img
            src={product.image_urls[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <ShoppingBag className="w-16 h-16" />
          </div>
        )}

        {/* Badge Sconto */}
        {hasDiscount && (
          <div className="absolute top-2 left-2">
            <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              -{product.discount_percentage}%
            </div>
          </div>
        )}

        {/* Badge Black Friday */}
        {product.discount_info?.is_black_friday && (
          <div className="absolute top-2 right-2">
            <div className="bg-purple-900 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
              <Award className="w-3 h-3" />
              BLACK FRIDAY
            </div>
          </div>
        )}

        {/* Badge Campagna */}
        {product.discount_info?.campaign_name && !product.discount_info?.is_black_friday && (
          <div className="absolute top-2 right-2">
            <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
              {product.discount_info.campaign_name}
            </div>
          </div>
        )}
      </div>

      {/* Info Prodotto */}
      <div className="p-4">
        {/* Categoria */}
        {product.category_name && (
          <p className="text-xs text-gray-500 mb-1">{product.category_name}</p>
        )}

        {/* Nome */}
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 min-h-[3rem]">
          {product.name}
        </h3>

        {/* Descrizione */}
        {product.short_description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {product.short_description}
          </p>
        )}

        {/* Venditore */}
        {product.seller_name && (
          <p className="text-xs text-gray-500 mb-3">
            🏪 {product.seller_name}
            {product.seller_city && ` - ${product.seller_city}`}
          </p>
        )}

        {/* Prezzo */}
        <div className="flex items-end justify-between mt-4">
          <div>
            {hasDiscount && originalPrice && (
              <p className="text-xs text-gray-400 line-through">
                {formatPrice(originalPrice)}
              </p>
            )}
            <p className={`text-2xl font-bold ${hasDiscount ? 'text-red-600' : 'text-gray-900'}`}>
              {formatPrice(displayPrice)}
            </p>
            {hasDiscount && (
              <p className="text-xs text-green-600 font-semibold">
                Risparmi {formatPrice(product.discount_amount!)}
              </p>
            )}
          </div>
        </div>

        {/* Azioni */}
        <button className="w-full mt-4 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium">
          Vedi Dettagli
        </button>
      </div>
    </div>
  );
};

export default MarketplaceHome;

