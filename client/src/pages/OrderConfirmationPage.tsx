import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useOrderStore, Order } from '../store/order';
import { useTrackingStore } from '../store/tracking';

export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { getOrderById } = useOrderStore();
  const { createTracking } = useTrackingStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const foundOrder = getOrderById(id);
      setOrder(foundOrder || null);
      
      // Create tracking for the order if it doesn't exist
      if (foundOrder && foundOrder.trackingNumber) {
        createTracking(foundOrder.id, foundOrder.trackingNumber, 'Nexsite Express');
      }
      
      setIsLoading(false);
    }
  }, [id, getOrderById, createTracking]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Caricamento ordine...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <svg className="mx-auto h-24 w-24 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <h2 className="mt-4 text-2xl font-bold text-gray-900">Ordine non trovato</h2>
          <p className="mt-2 text-gray-600">L'ordine richiesto non esiste o è stato rimosso.</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            Torna alla Home
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('it-IT', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: Order['status']) => {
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

  const getStatusText = (status: Order['status']) => {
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Ordine Confermato!</h1>
          <p className="text-lg text-gray-600">
            Grazie per il tuo acquisto. Ti abbiamo inviato una email di conferma.
          </p>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          
          {/* Order Header */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Ordine #{order.orderNumber}
                </h2>
                <p className="text-gray-600">Creato il {formatDate(order.createdAt)}</p>
              </div>
              <div className="mt-2 sm:mt-0">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {getStatusText(order.status)}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Order Items */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Prodotti Ordinati</h3>
                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <p className="text-sm text-gray-500">SKU: {item.sku}</p>
                        <p className="text-sm text-gray-500">Quantità: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          €{(item.price * item.quantity).toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-500">
                          €{item.price.toFixed(2)} cadauno
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Riepilogo Ordine</h3>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotale</span>
                    <span className="font-medium">€{order.subtotal.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Spedizione</span>
                    <span className="font-medium">
                      {order.shippingCost > 0 ? `€${order.shippingCost.toFixed(2)}` : 'Gratuita'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">IVA (22%)</span>
                    <span className="font-medium">€{order.tax.toFixed(2)}</span>
                  </div>
                  
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Totale</span>
                      <span>€{order.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-2">Indirizzo di Spedizione</h4>
                  <div className="text-sm text-gray-600">
                    <p>{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                    <p>{order.shippingAddress.address}</p>
                    <p>{order.shippingAddress.postalCode} {order.shippingAddress.city}</p>
                    <p>{order.shippingAddress.country}</p>
                    <p className="mt-2">Email: {order.shippingAddress.email}</p>
                    <p>Telefono: {order.shippingAddress.phone}</p>
                  </div>
                </div>

                {/* Payment Info */}
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-2">Metodo di Pagamento</h4>
                  <div className="text-sm text-gray-600">
                    {order.paymentInfo.method === 'electronic' ? (
                      <div>
                        <p className="font-medium">Pagamento Elettronico</p>
                        {order.paymentInfo.cardNumber && (
                          <p>Carta: **** **** **** {order.paymentInfo.cardNumber.slice(-4)}</p>
                        )}
                        {order.paymentInfo.iban && (
                          <p>IBAN: **** {order.paymentInfo.iban.slice(-4)}</p>
                        )}
                      </div>
                    ) : (
                      <div>
                        <p className="font-medium">Contante alla Consegna</p>
                        <p className="text-green-600">Pagherai €{order.total.toFixed(2)} al momento della consegna</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">Informazioni Consegna</h4>
                  <div className="text-sm text-blue-800">
                    <p>Consegna stimata: {formatDate(order.estimatedDelivery)}</p>
                    <p className="mt-1">Riceverai un SMS quando il pacco sarà in consegna</p>
                    {order.trackingNumber && (
                      <div className="mt-2">
                        <p>Codice tracking: <span className="font-mono">{order.trackingNumber}</span></p>
                        <Link
                          to="/profile/orders"
                          className="inline-flex items-center mt-2 text-blue-600 hover:text-blue-800 font-medium"
                        >
                          📦 Traccia il tuo pacco
                          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/profile/orders"
            className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            I Miei Ordini
          </Link>
          
          <Link
            to="/products"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            Continua lo Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
