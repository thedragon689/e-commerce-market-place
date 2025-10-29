import React, { useState, useEffect } from 'react';
import { useTrackingStore, PackageTracking } from '../store/tracking';
import { useOrderStore } from '../store/order';

interface PackageTrackingProps {
  orderId: string;
  onClose?: () => void;
}

export const PackageTrackingComponent: React.FC<PackageTrackingProps> = ({
  orderId,
  onClose
}) => {
  const { getTrackingByOrderId, simulateTrackingUpdate } = useTrackingStore();
  const { getOrderById } = useOrderStore();
  const [tracking, setTracking] = useState<PackageTracking | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const trackingData = getTrackingByOrderId(orderId);
    setTracking(trackingData || null);
  }, [orderId, getTrackingByOrderId]);

  const handleRefresh = async () => {
    if (!tracking) return;
    
    setIsRefreshing(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate tracking update
    simulateTrackingUpdate(tracking.trackingNumber);
    
    // Update local state
    const updatedTracking = getTrackingByOrderId(orderId);
    setTracking(updatedTracking || null);
    
    setIsRefreshing(false);
  };

  const getStatusColor = (status: PackageTracking['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'picked_up': return 'bg-blue-100 text-blue-800';
      case 'in_transit': return 'bg-purple-100 text-purple-800';
      case 'out_for_delivery': return 'bg-orange-100 text-orange-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'exception': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: PackageTracking['status']) => {
    switch (status) {
      case 'pending': return 'In Elaborazione';
      case 'picked_up': return 'Ritirato';
      case 'in_transit': return 'In Transito';
      case 'out_for_delivery': return 'In Consegna';
      case 'delivered': return 'Consegnato';
      case 'exception': return 'Problema';
      default: return status;
    }
  };

  const getStatusIcon = (status: PackageTracking['status']) => {
    switch (status) {
      case 'pending':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'picked_up':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        );
      case 'in_transit':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      case 'out_for_delivery':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      case 'delivered':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'exception':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      default:
        return null;
    }
  };

  if (!tracking) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Tracking non disponibile</h3>
          <p className="text-gray-600">Il tracking per questo ordine non è ancora disponibile.</p>
        </div>
      </div>
    );
  }

  const order = getOrderById(orderId);

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Tracking Pacco</h3>
            <p className="text-sm text-gray-600">Ordine #{order?.orderNumber}</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(tracking.status)}`}>
              {getStatusIcon(tracking.status)}
              <span className="ml-2">{getStatusText(tracking.status)}</span>
            </span>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2 text-gray-600 hover:text-blue-600 transition-colors disabled:opacity-50"
            >
              <svg className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Tracking Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Informazioni Tracking</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Numero Tracking:</span>
                <span className="font-mono font-medium">{tracking.trackingNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Corriere:</span>
                <span className="font-medium">{tracking.carrier}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Ultimo aggiornamento:</span>
                <span className="font-medium">
                  {new Date(tracking.lastUpdated).toLocaleString('it-IT')}
                </span>
              </div>
              {tracking.currentLocation && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Posizione attuale:</span>
                  <span className="font-medium">{tracking.currentLocation}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-2">Consegna</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Consegna stimata:</span>
                <span className="font-medium">
                  {new Date(tracking.estimatedDelivery).toLocaleDateString('it-IT')}
                </span>
              </div>
              {tracking.actualDelivery && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Consegna effettiva:</span>
                  <span className="font-medium text-green-600">
                    {new Date(tracking.actualDelivery).toLocaleDateString('it-IT')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tracking Timeline */}
        <div>
          <h4 className="font-medium text-gray-900 mb-4">Cronologia Tracking</h4>
          <div className="space-y-4">
            {tracking.events.map((event, index) => (
              <div key={event.id} className="flex items-start space-x-4">
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  event.isCompleted ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  <span className="text-sm font-medium">{index + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className={`text-sm font-medium ${
                      event.isCompleted ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {event.description}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(event.timestamp).toLocaleString('it-IT')}
                    </p>
                  </div>
                  {event.location && (
                    <p className="text-sm text-gray-600 mt-1">
                      📍 {event.location}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isRefreshing ? 'Aggiornamento...' : 'Aggiorna Tracking'}
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
            >
              Chiudi
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
