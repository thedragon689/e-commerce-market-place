import React from 'react';
import { Order, ORDER_STATUS_CONFIG } from '../store/order';
import { Package, MessageCircle, RotateCcw, Eye, Calendar, MapPin, CreditCard } from 'lucide-react';

interface OrderCardProps {
  order: Order;
  onTrackPackage?: (orderId: string) => void;
  onContactSeller?: (orderId: string) => void;
  onRequestReturn?: (orderId: string) => void;
  onViewDetails?: (orderId: string) => void;
  showActions?: boolean;
  compact?: boolean;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  onTrackPackage,
  onContactSeller,
  onRequestReturn,
  onViewDetails,
  showActions = true,
  compact = false
}) => {
  const statusConfig = ORDER_STATUS_CONFIG[order.status];
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('it-IT', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return `€${amount.toFixed(2)}`;
  };

  const canTrack = order.status === 'shipped' || order.status === 'delivered';
  const canReturn = order.status === 'delivered';
  const canCancel = order.status === 'pending' || order.status === 'confirmed';

  if (compact) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">#{order.orderNumber.split('-')[1]}</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Ordine {order.orderNumber}</h3>
                <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                <span className="mr-1">{statusConfig.icon}</span>
                {statusConfig.label}
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {order.items.length} {order.items.length === 1 ? 'prodotto' : 'prodotti'} • {formatCurrency(order.total)}
            </div>
            {showActions && (
              <div className="flex space-x-2">
                {onViewDetails && (
                  <button
                    onClick={() => onViewDetails(order.id)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Visualizza dettagli"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                )}
                {canTrack && onTrackPackage && (
                  <button
                    onClick={() => onTrackPackage(order.id)}
                    className="p-2 text-blue-400 hover:text-blue-600 transition-colors"
                    title="Traccia pacco"
                  >
                    <Package className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">#{order.orderNumber.split('-')[1]}</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Ordine {order.orderNumber}
              </h3>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(order.createdAt)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{order.shippingAddress.city}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3 sm:mt-0 flex items-center space-x-3">
            <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold ${statusConfig.color}`}>
              <span className="mr-2">{statusConfig.icon}</span>
              {statusConfig.label}
            </span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Order Items */}
          <div className="lg:col-span-2">
            <h4 className="font-bold text-gray-900 mb-4 flex items-center">
              <Package className="w-5 h-5 mr-2" />
              Prodotti ({order.items.length})
            </h4>
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `data:image/svg+xml;base64,${btoa(`
                        <svg width="64" height="64" xmlns="http://www.w3.org/2000/svg">
                          <rect width="64" height="64" fill="#f3f4f6"/>
                          <text x="32" y="32" text-anchor="middle" fill="#6b7280" font-size="12" font-family="Arial">
                            ${item.name.substring(0, 8)}
                          </text>
                        </svg>
                      `)}`;
                    }}
                  />
                  <div className="flex-1">
                    <h5 className="font-semibold text-gray-900">{item.name}</h5>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>SKU: {item.sku}</span>
                      <span>Qty: {item.quantity}</span>
                      {item.artist && (
                        <span>Artista: {item.artist.name}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 text-lg">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatCurrency(item.price)} cad.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary & Actions */}
          <div>
            <h4 className="font-bold text-gray-900 mb-4 flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Riepilogo
            </h4>
            
            <div className="space-y-3 text-sm mb-6 p-4 bg-gray-50 rounded-xl">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotale:</span>
                <span className="font-semibold">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Spedizione:</span>
                <span className="font-semibold">
                  {order.shippingCost > 0 ? formatCurrency(order.shippingCost) : 'Gratuita'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">IVA:</span>
                <span className="font-semibold">{formatCurrency(order.tax)}</span>
              </div>
              <div className="border-t border-gray-300 pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span>Totale:</span>
                  <span className="text-purple-600">{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            {showActions && (
              <div className="space-y-3">
                {onViewDetails && (
                  <button
                    onClick={() => onViewDetails(order.id)}
                    className="w-full bg-gray-600 text-white py-3 px-4 rounded-xl hover:bg-gray-700 transition-colors font-semibold flex items-center justify-center space-x-2"
                  >
                    <Eye className="w-5 h-5" />
                    <span>Visualizza Dettagli</span>
                  </button>
                )}
                
                {canTrack && onTrackPackage && (
                  <button
                    onClick={() => onTrackPackage(order.id)}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors font-semibold flex items-center justify-center space-x-2"
                  >
                    <Package className="w-5 h-5" />
                    <span>Traccia Pacco</span>
                  </button>
                )}
                
                {onContactSeller && (
                  <button
                    onClick={() => onContactSeller(order.id)}
                    className="w-full bg-green-600 text-white py-3 px-4 rounded-xl hover:bg-green-700 transition-colors font-semibold flex items-center justify-center space-x-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Contatta Venditore</span>
                  </button>
                )}
                
                {canReturn && onRequestReturn && (
                  <button
                    onClick={() => onRequestReturn(order.id)}
                    className="w-full bg-orange-600 text-white py-3 px-4 rounded-xl hover:bg-orange-700 transition-colors font-semibold flex items-center justify-center space-x-2"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span>Richiedi Reso</span>
                  </button>
                )}
              </div>
            )}

            {/* Tracking Info */}
            {order.trackingNumber && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <div className="text-sm">
                  <p className="font-semibold text-blue-900 mb-2">Tracking</p>
                  <p className="text-blue-800 font-mono text-lg">{order.trackingNumber}</p>
                  <p className="text-blue-700 text-xs mt-2">
                    Consegna stimata: {formatDate(order.estimatedDelivery)}
                  </p>
                </div>
              </div>
            )}

            {/* Notes */}
            {order.notes && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                <p className="text-sm text-yellow-800">
                  <span className="font-semibold">Note:</span> {order.notes}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

