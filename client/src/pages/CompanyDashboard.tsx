import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import CompanyProductsManager from '../components/CompanyProductsManager';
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
  RefreshCw,
  Building2,
  UserCheck,
  Award,
  Target,
  PieChart,
  Activity
} from 'lucide-react';

interface CompanyStats {
  totalProducts: number;
  activeProducts: number;
  totalSales: number;
  monthlySales: number;
  totalRevenue: number;
  monthlyRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  averageOrderValue: number;
  customerCount: number;
  newCustomersThisMonth: number;
  conversionRate: number;
  returnRate: number;
}

interface CompanyProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  sales: number;
  views: number;
  createdAt: string;
  updatedAt: string;
}

interface CompanyOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: number;
  createdAt: string;
  shippingAddress: string;
}

const CompanyDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const router = useRouter();

  // Determina la tab attiva basata sulla route
  useEffect(() => {
    const path = router.pathname;
    if (path === '/company-dashboard') {
      setActiveTab('overview');
    } else if (path === '/company-dashboard/products') {
      setActiveTab('products');
    } else if (path === '/company-dashboard/orders') {
      setActiveTab('orders');
    } else if (path === '/company-dashboard/analytics') {
      setActiveTab('analytics');
    } else if (path === '/company-dashboard/customers') {
      setActiveTab('customers');
    } else if (path === '/company-dashboard/settings') {
      setActiveTab('settings');
    }
  }, [router.pathname]);

  // Gestisce il cambio di tab e navigazione
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === 'overview') {
      router.push('/company-dashboard');
    } else {
      router.push(`/company-dashboard/${tabId}`);
    }
  };
  const [stats, setStats] = useState<CompanyStats>({
    totalProducts: 0,
    activeProducts: 0,
    totalSales: 0,
    monthlySales: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    averageOrderValue: 0,
    customerCount: 0,
    newCustomersThisMonth: 0,
    conversionRate: 0,
    returnRate: 0
  });

  // Carica dati dal database
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const statsResponse = await fetch('http://localhost:3003/api/dashboard/company/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const statsData = await statsResponse.json();
        if (statsData.success) {
          setStats(statsData.data.stats);
        }

        const productsResponse = await fetch('http://localhost:3003/api/dashboard/company/products', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const productsData = await productsResponse.json();
        if (productsData.success) {
          setProducts(productsData.data.products);
        }

        const ordersResponse = await fetch('http://localhost:3003/api/dashboard/company/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const ordersData = await ordersResponse.json();
        if (ordersData.success) {
          setOrders(ordersData.data.orders);
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      }
    };

    loadDashboardData();
  }, []);

  const [products, setProducts] = useState<CompanyProduct[]>([
    {
      id: '1',
      name: 'Vaso Raku "Nebbia"',
      description: 'Ceramica raku unica con effetti di fumo',
      price: 45.00,
      category: 'Ceramica',
      images: ['/images/products/vaso-raku-nebbia.jpg'],
      stock: 3,
      isActive: true,
      isFeatured: true,
      sales: 12,
      views: 156,
      createdAt: '2024-01-15',
      updatedAt: '2024-01-20'
    },
    {
      id: '2',
      name: 'Quadro "Sussurri d\'Inchiostro"',
      description: 'Opera d\'arte originale su tela',
      price: 120.00,
      category: 'Arte',
      images: ['/images/products/sussurro-d-inchiostro.webp'],
      stock: 1,
      isActive: true,
      isFeatured: false,
      sales: 8,
      views: 89,
      createdAt: '2024-01-10',
      updatedAt: '2024-01-18'
    }
  ]);

  const [orders, setOrders] = useState<CompanyOrder[]>([
    {
      id: 'ORD-001',
      customerName: 'Mario Rossi',
      customerEmail: 'mario.rossi@email.com',
      total: 165.00,
      status: 'pending',
      items: 2,
      createdAt: '2024-01-20',
      shippingAddress: 'Via Roma 123, Milano'
    },
    {
      id: 'ORD-002',
      customerName: 'Giulia Bianchi',
      customerEmail: 'giulia.bianchi@email.com',
      total: 89.50,
      status: 'confirmed',
      items: 1,
      createdAt: '2024-01-19',
      shippingAddress: 'Corso Italia 456, Firenze'
    }
  ]);

  const tabs = [
    { id: 'overview', name: 'Panoramica', icon: BarChart3 },
    { id: 'products', name: 'Prodotti', icon: Package },
    { id: 'orders', name: 'Ordini', icon: ShoppingCart },
    { id: 'analytics', name: 'Analytics', icon: TrendingUp },
    { id: 'customers', name: 'Clienti', icon: Users },
    { id: 'settings', name: 'Impostazioni', icon: Settings }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'In Attesa';
      case 'confirmed': return 'Confermato';
      case 'processing': return 'In Elaborazione';
      case 'shipped': return 'Spedito';
      case 'delivered': return 'Consegnato';
      case 'cancelled': return 'Annullato';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Dashboard Azienda</h1>
                <p className="text-sm text-gray-600">Gestisci i tuoi prodotti e ordini</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Ricavi questo mese</p>
                <p className="text-lg font-semibold text-green-600">€{stats.monthlyRevenue.toFixed(2)}</p>
              </div>
              <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                <Plus className="w-4 h-4 mr-2 inline" />
                Nuovo Prodotto
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Prodotti Attivi</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.activeProducts}</p>
                    <p className="text-xs text-gray-500">di {stats.totalProducts} totali</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Ricavi Mensili</p>
                    <p className="text-2xl font-semibold text-gray-900">€{stats.monthlyRevenue.toFixed(2)}</p>
                    <p className="text-xs text-green-600">+12% dal mese scorso</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <ShoppingCart className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Ordini Pendenti</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.pendingOrders}</p>
                    <p className="text-xs text-gray-500">di {stats.totalOrders} totali</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Users className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Nuovi Clienti</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.newCustomersThisMonth}</p>
                    <p className="text-xs text-gray-500">questo mese</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Ordini Recenti</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ordine
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cliente
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Totale
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stato
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Data
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Azioni
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {order.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>
                            <div className="font-medium">{order.customerName}</div>
                            <div className="text-gray-500">{order.customerEmail}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          €{order.total.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString('it-IT')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-purple-600 hover:text-purple-900 mr-3">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="text-gray-600 hover:text-gray-900">
                            <Edit className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <CompanyProductsManager companyId="company-001" />
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Gestione Ordini</h2>
            {/* Orders management content */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <p className="text-gray-600">Gestione completa degli ordini in arrivo...</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Analytics e Report</h2>
            {/* Analytics content */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <p className="text-gray-600">Grafici e statistiche dettagliate...</p>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Gestione Clienti</h2>
            {/* Customers content */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <p className="text-gray-600">Lista clienti e loro statistiche...</p>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Impostazioni Azienda</h2>
            {/* Settings content */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <p className="text-gray-600">Configurazioni azienda e preferenze...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDashboard;
