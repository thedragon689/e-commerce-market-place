import React, { useState, useEffect } from 'react';
import { useOrderStore, Order } from '../store/order';
import { useTrackingStore } from '../store/tracking';
import { useMessagingStore } from '../store/messaging';
import { OrderCard } from '../components/OrderCard';
import { PackageTrackingComponent } from '../components/PackageTrackingComponent';
import { ContactSellerComponent } from '../components/ContactSellerComponent';
import { 
  ShoppingBag, 
  Filter, 
  Search, 
  Calendar, 
  TrendingUp,
  Package,
  MessageCircle,
  RotateCcw,
  Eye,
  Download,
  RefreshCw
} from 'lucide-react';

export default function UserOrders() {
  const { getUserOrders, getOrdersByStatus, getTotalOrders, exportOrders } = useOrderStore();
  const { createTracking } = useTrackingStore();
  const { getMessagesByOrderId } = useMessagingStore();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [showTracking, setShowTracking] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { getTrackingByOrderId } = useTrackingStore();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const userOrders = getUserOrders();
        setOrders(userOrders);
        setFilteredOrders(userOrders);
        
        // Create tracking for orders that don't have it yet
        userOrders.forEach(order => {
          if (order.status !== 'cancelled' && !getTrackingByOrderId(order.id)) {
            const trackingNumber = `TRK${order.orderNumber.replace('ORD-', '')}`;
            createTracking(order.id, trackingNumber, 'Nexsite Express');
          }
        });
      } catch (error) {
        console.error('Errore nel caricamento degli ordini:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [getUserOrders, createTracking]);

  // Filter orders based on status and search term
  useEffect(() => {
    let filtered = orders;

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = getOrdersByStatus(statusFilter as Order['status']);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.items.some(item => 
          item.name.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        order.shippingAddress.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  }, [orders, statusFilter, searchTerm, getOrdersByStatus]);

  const handleTrackPackage = (orderId: string) => {
    setSelectedOrder(orderId);
    setShowTracking(true);
  };

  const handleContactSeller = (orderId: string) => {
    setSelectedOrder(orderId);
    setShowContact(true);
  };

  const handleRequestReturn = async (orderId: string) => {
    if (window.confirm('Sei sicuro di voler richiedere il reso per questo ordine?')) {
      try {
        const response = await fetch(`/api/returns`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ orderId })
        });

        if (response.ok) {
          alert('Richiesta di reso inviata con successo!');
        } else {
          throw new Error('Errore nella richiesta di reso');
        }
      } catch (error) {
        console.error('Errore nella richiesta di reso:', error);
        alert('Errore nella richiesta di reso. Riprova.');
      }
    }
  };

  const handleViewDetails = (orderId: string) => {
    setSelectedOrder(orderId);
    setShowDetails(true);
  };

  const handleExportOrders = () => {
    const data = exportOrders();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ordini-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const refreshOrders = () => {
    setIsLoading(true);
    const userOrders = getUserOrders();
    setOrders(userOrders);
    setFilteredOrders(userOrders);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-purple-400 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <p className="mt-6 text-white/80 text-lg font-medium">Caricamento ordini...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-black text-white mb-4 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent">
                I Miei Ordini
              </h1>
              <p className="text-xl text-white/80 font-light">
                Gestisci i tuoi ordini e traccia le spedizioni
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={refreshOrders}
                className="p-3 bg-white/15 backdrop-blur-xl border border-white/30 rounded-xl hover:bg-white/25 transition-all duration-300"
                title="Aggiorna ordini"
              >
                <RefreshCw className="w-6 h-6 text-white" />
              </button>
              <button
                onClick={handleExportOrders}
                className="p-3 bg-white/15 backdrop-blur-xl border border-white/30 rounded-xl hover:bg-white/25 transition-all duration-300"
                title="Esporta ordini"
              >
                <Download className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 text-center">
            <ShoppingBag className="w-8 h-8 text-purple-300 mx-auto mb-3" />
            <div className="text-3xl font-bold text-white">{getTotalOrders()}</div>
            <div className="text-sm text-white/70">Totale Ordini</div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 text-center">
            <Package className="w-8 h-8 text-blue-300 mx-auto mb-3" />
            <div className="text-3xl font-bold text-white">{getOrdersByStatus('shipped').length}</div>
            <div className="text-sm text-white/70">In Spedizione</div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 text-center">
            <TrendingUp className="w-8 h-8 text-green-300 mx-auto mb-3" />
            <div className="text-3xl font-bold text-white">{getOrdersByStatus('delivered').length}</div>
            <div className="text-sm text-white/70">Consegnati</div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 text-center">
            <MessageCircle className="w-8 h-8 text-pink-300 mx-auto mb-3" />
            <div className="text-3xl font-bold text-white">
              {orders.reduce((acc, order) => acc + getMessagesByOrderId(order.id).length, 0)}
            </div>
            <div className="text-sm text-white/70">Messaggi</div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-12">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            {/* Search */}
            <div className="w-full lg:w-2/5">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative bg-white/15 backdrop-blur-xl border border-white/30 rounded-2xl overflow-hidden shadow-2xl">
                  <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                    <Search className="h-6 w-6 text-white/70" />
                  </div>
                  <input
                    type="text"
                    placeholder="Cerca per numero ordine, prodotto o città..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-16 pr-6 py-5 bg-transparent text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all duration-300 text-lg font-light"
                  />
                </div>
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex flex-wrap gap-4">
              {[
                { value: 'all', label: 'Tutti', icon: ShoppingBag },
                { value: 'pending', label: 'In Attesa', icon: Calendar },
                { value: 'shipped', label: 'Spediti', icon: Package },
                { value: 'delivered', label: 'Consegnati', icon: TrendingUp }
              ].map(filter => {
                const IconComponent = filter.icon;
                return (
                  <button
                    key={filter.value}
                    onClick={() => setStatusFilter(filter.value)}
                    className={`group relative px-6 py-3 rounded-2xl font-semibold transition-all duration-500 transform hover:scale-105 ${
                      statusFilter === filter.value
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-2xl shadow-purple-500/30'
                        : 'bg-white/15 backdrop-blur-xl text-white/90 hover:text-white hover:bg-white/25 border border-white/30'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <IconComponent className="w-5 h-5" />
                      <span>{filter.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-24">
            <div className="relative">
              <div className="w-40 h-40 mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl flex items-center justify-center mb-10 shadow-2xl">
                <ShoppingBag className="w-20 h-20 text-white/50" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-3xl blur-2xl"></div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-6">
              {searchTerm || statusFilter !== 'all' ? 'Nessun ordine trovato' : 'Nessun ordine trovato'}
            </h3>
            <p className="text-white/70 text-xl max-w-md mx-auto">
              {searchTerm || statusFilter !== 'all' 
                ? 'Prova a modificare i filtri di ricerca per trovare i tuoi ordini'
                : 'Non hai ancora effettuato nessun ordine.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onTrackPackage={handleTrackPackage}
                onContactSeller={handleContactSeller}
                onRequestReturn={handleRequestReturn}
                onViewDetails={handleViewDetails}
                showActions={true}
                compact={false}
              />
            ))}
          </div>
        )}

        {/* Modals */}
        {showTracking && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <PackageTrackingComponent
                orderId={selectedOrder}
                onClose={() => {
                  setShowTracking(false);
                  setSelectedOrder(null);
                }}
              />
            </div>
          </div>
        )}

        {showContact && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <ContactSellerComponent
                orderId={selectedOrder}
                onClose={() => {
                  setShowContact(false);
                  setSelectedOrder(null);
                }}
                onSuccess={() => {
                  refreshOrders();
                }}
              />
            </div>
          </div>
        )}

        {showDetails && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Dettagli Ordine</h2>
                  <button
                    onClick={() => {
                      setShowDetails(false);
                      setSelectedOrder(null);
                    }}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Eye className="w-6 h-6" />
                  </button>
                </div>
                <OrderCard
                  order={orders.find(o => o.id === selectedOrder)!}
                  showActions={false}
                  compact={false}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
