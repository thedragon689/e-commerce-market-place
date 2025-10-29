import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Package, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  TrendingUp, 
  Users, 
  DollarSign,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  BarChart3,
  Settings,
  Upload,
  Image as ImageIcon,
  Video,
  FileText,
  Star,
  Heart,
  ShoppingCart,
  Filter,
  Search,
  Download,
  RefreshCw
} from 'lucide-react';

interface CasualSellerProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  video?: string;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CasualSellerStats {
  totalProducts: number;
  activeProducts: number;
  totalSales: number;
  monthlySales: number;
  monthlyLimit: number;
  itemsSoldThisMonth: number;
  remainingItems: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

const CasualSellerAdmin: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const location = useLocation();
  const navigate = useNavigate();
  const [products, setProducts] = useState<CasualSellerProduct[]>([]);
  const [stats, setStats] = useState<CasualSellerStats>({
    totalProducts: 0,
    activeProducts: 0,
    totalSales: 0,
    monthlySales: 0,
    monthlyLimit: 40,
    itemsSoldThisMonth: 0,
    remainingItems: 40,
    totalRevenue: 0,
    monthlyRevenue: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CasualSellerProduct | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    images: [] as File[],
    video: null as File | null,
    isActive: true,
    isFeatured: false
  });

  // Determina la tab attiva basata sulla route
  useEffect(() => {
    const path = location.pathname;
    if (path === '/casual-seller') {
      setActiveTab('overview');
    } else if (path === '/casual-seller/products') {
      setActiveTab('products');
    } else if (path === '/casual-seller/orders') {
      setActiveTab('orders');
    } else if (path === '/casual-seller/analytics') {
      setActiveTab('analytics');
    } else if (path === '/casual-seller/settings') {
      setActiveTab('settings');
    }
  }, [location.pathname]);

  // Gestisce il cambio di tab e navigazione
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === 'overview') {
      navigate('/casual-seller');
    } else {
      navigate(`/casual-seller/${tabId}`);
    }
  };

  // Carica dati dal database
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Carica statistiche
        const statsResponse = await fetch('http://localhost:3003/api/dashboard/seller/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const statsData = await statsResponse.json();
        if (statsData.success) {
          setStats(statsData.data.stats);
        }

        // Carica prodotti
        const productsResponse = await fetch('http://localhost:3003/api/dashboard/seller/products', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const productsData = await productsResponse.json();
        if (productsData.success) {
          setProducts(productsData.data.products);
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        loadProducts(); // Fallback
        calculateStats();
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const loadProducts = () => {
    // Carica prodotti dal localStorage
    const savedProducts = localStorage.getItem('casual-seller-products');
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    }
    setIsLoading(false);
  };

  const calculateStats = () => {
    const savedProducts = localStorage.getItem('casual-seller-products');
    const products = savedProducts ? JSON.parse(savedProducts) : [];
    
    const totalProducts = products.length;
    const activeProducts = products.filter((p: CasualSellerProduct) => p.isActive).length;
    const totalSales = products.reduce((sum: number, p: CasualSellerProduct) => sum + (p.stock === 0 ? 1 : 0), 0);
    const monthlySales = Math.min(totalSales, 40); // Limite mensile
    const itemsSoldThisMonth = monthlySales;
    const remainingItems = Math.max(0, 40 - itemsSoldThisMonth);
    const totalRevenue = products.reduce((sum: number, p: CasualSellerProduct) => sum + (p.price * (p.stock === 0 ? 1 : 0)), 0);
    const monthlyRevenue = products.slice(0, monthlySales).reduce((sum: number, p: CasualSellerProduct) => sum + p.price, 0);

    setStats({
      totalProducts,
      activeProducts,
      totalSales,
      monthlySales,
      monthlyLimit: 40,
      itemsSoldThisMonth,
      remainingItems,
      totalRevenue,
      monthlyRevenue
    });
  };

  const saveProducts = (newProducts: CasualSellerProduct[]) => {
    localStorage.setItem('casual-seller-products', JSON.stringify(newProducts));
    setProducts(newProducts);
    calculateStats();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData(prev => ({ ...prev, images: [...prev.images, ...files] }));
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, video: file }));
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (stats.remainingItems <= 0) {
      alert('Hai raggiunto il limite mensile di 40 articoli!');
      return;
    }

    const newProduct: CasualSellerProduct = {
      id: editingProduct?.id || Date.now().toString(),
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      category: formData.category,
      images: formData.images.map(file => URL.createObjectURL(file)),
      video: formData.video ? URL.createObjectURL(formData.video) : undefined,
      stock: parseInt(formData.stock),
      isActive: formData.isActive,
      isFeatured: formData.isFeatured,
      createdAt: editingProduct?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let updatedProducts;
    if (editingProduct) {
      updatedProducts = products.map(p => p.id === editingProduct.id ? newProduct : p);
    } else {
      updatedProducts = [...products, newProduct];
    }

    saveProducts(updatedProducts);
    setShowProductForm(false);
    setEditingProduct(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
      images: [],
      video: null,
      isActive: true,
      isFeatured: false
    });
  };

  const editProduct = (product: CasualSellerProduct) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      images: [],
      video: null,
      isActive: product.isActive,
      isFeatured: product.isFeatured
    });
    setShowProductForm(true);
  };

  const deleteProduct = (productId: string) => {
    if (confirm('Sei sicuro di voler eliminare questo prodotto?')) {
      const updatedProducts = products.filter(p => p.id !== productId);
      saveProducts(updatedProducts);
    }
  };

  const toggleProductStatus = (productId: string) => {
    const updatedProducts = products.map(p => 
      p.id === productId ? { ...p, isActive: !p.isActive } : p
    );
    saveProducts(updatedProducts);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && product.isActive) ||
                         (statusFilter === 'inactive' && !product.isActive);
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-xl">Caricamento...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Dashboard Venditore Occasionale</h1>
              <p className="text-white/70 mt-1">Gestisci i tuoi prodotti artistici</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowProductForm(true)}
                disabled={stats.remainingItems <= 0}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  stats.remainingItems <= 0
                    ? 'bg-gray-500 text-gray-300 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 shadow-lg hover:shadow-xl'
                }`}
              >
                <Plus className="w-5 h-5 inline mr-2" />
                Aggiungi Prodotto
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">Prodotti Totali</p>
                <p className="text-2xl font-bold text-white">{stats.totalProducts}</p>
              </div>
              <Package className="w-8 h-8 text-purple-400" />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">Vendite Mensili</p>
                <p className="text-2xl font-bold text-white">{stats.itemsSoldThisMonth}/40</p>
                <p className="text-xs text-white/60">Limite mensile</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">Articoli Rimanenti</p>
                <p className="text-2xl font-bold text-white">{stats.remainingItems}</p>
                <p className="text-xs text-white/60">Questo mese</p>
              </div>
              <AlertCircle className={`w-8 h-8 ${stats.remainingItems <= 5 ? 'text-red-400' : 'text-yellow-400'}`} />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">Ricavi Mensili</p>
                <p className="text-2xl font-bold text-white">€{stats.monthlyRevenue.toFixed(2)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-400" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
              <input
                type="text"
                placeholder="Cerca prodotti..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
              />
            </div>
            
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-3 bg-white/10 border border-white/30 text-white focus:border-white/50 focus:ring-white/20 rounded-lg"
            >
              <option value="all">Tutte le categorie</option>
              <option value="ceramica">Ceramica</option>
              <option value="pittura">Pittura</option>
              <option value="scultura">Scultura</option>
              <option value="gioielli">Gioielli</option>
              <option value="tessile">Tessile</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 bg-white/10 border border-white/30 text-white focus:border-white/50 focus:ring-white/20 rounded-lg"
            >
              <option value="all">Tutti gli stati</option>
              <option value="active">Attivi</option>
              <option value="inactive">Inattivi</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl overflow-hidden group hover:border-white/40 transition-all duration-300">
              {product.images.length > 0 && (
                <div className="aspect-square relative overflow-hidden">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute top-4 right-4 flex space-x-2">
                    {product.isFeatured && (
                      <span className="bg-yellow-500 text-black px-2 py-1 rounded-full text-xs font-bold">
                        Featured
                      </span>
                    )}
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      product.isActive ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                      {product.isActive ? 'Attivo' : 'Inattivo'}
                    </span>
                  </div>
                </div>
              )}
              
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">{product.name}</h3>
                <p className="text-white/70 text-sm mb-4 line-clamp-2">{product.description}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-purple-400">€{product.price}</span>
                  <span className="text-white/60 text-sm">Stock: {product.stock}</span>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => editProduct(product)}
                    className="flex-1 px-4 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-lg hover:bg-purple-500/30 transition-colors duration-200"
                  >
                    <Edit className="w-4 h-4 inline mr-2" />
                    Modifica
                  </button>
                  <button
                    onClick={() => toggleProductStatus(product.id)}
                    className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                      product.isActive
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                        : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                    }`}
                  >
                    {product.isActive ? 'Disattiva' : 'Attiva'}
                  </button>
                  <button
                    onClick={() => deleteProduct(product.id)}
                    className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-colors duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-white/40 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Nessun prodotto trovato</h3>
            <p className="text-white/60">Prova a modificare i filtri o aggiungi il tuo primo prodotto.</p>
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/20">
              <h2 className="text-2xl font-bold text-white">
                {editingProduct ? 'Modifica Prodotto' : 'Aggiungi Nuovo Prodotto'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-medium mb-2">Nome Prodotto *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-white font-medium mb-2">Prezzo (€) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-medium mb-2">Descrizione *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-medium mb-2">Categoria *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white focus:border-white/50 focus:ring-white/20 rounded-lg"
                    required
                  >
                    <option value="">Seleziona categoria</option>
                    <option value="ceramica">Ceramica</option>
                    <option value="pittura">Pittura</option>
                    <option value="scultura">Scultura</option>
                    <option value="gioielli">Gioielli</option>
                    <option value="tessile">Tessile</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white font-medium mb-2">Stock *</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-medium mb-2">Immagini</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white rounded-lg"
                />
                {formData.images.length > 0 && (
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {formData.images.map((file, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index}`}
                          className="w-full h-20 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-white font-medium mb-2">Video (opzionale)</label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white rounded-lg"
                />
              </div>

              <div className="flex items-center space-x-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="mr-2"
                  />
                  <span className="text-white">Prodotto attivo</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                    className="mr-2"
                  />
                  <span className="text-white">Prodotto in evidenza</span>
                </label>
              </div>

              <div className="flex justify-end space-x-4 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowProductForm(false);
                    setEditingProduct(null);
                    resetForm();
                  }}
                  className="px-6 py-3 bg-white/10 text-white border border-white/30 rounded-lg hover:bg-white/20 transition-colors duration-200"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
                >
                  {editingProduct ? 'Aggiorna Prodotto' : 'Aggiungi Prodotto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CasualSellerAdmin;

