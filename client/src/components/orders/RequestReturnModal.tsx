import React, { useState } from 'react';
import { Card } from '../ui/card';

interface RequestReturnModalProps {
  orderItem: {
    id: string;
    productName: string;
    price: number;
    quantity: number;
    image: string;
  };
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ReturnRequestData) => Promise<void>;
}

export interface ReturnRequestData {
  reason: 'defective' | 'not_as_described' | 'wrong_item' | 'changed_mind' | 'other';
  reasonDetails?: string;
  quantity: number;
}

const RETURN_REASONS = {
  defective: 'Prodotto danneggiato o difettoso',
  not_as_described: 'Non conforme alla descrizione',
  wrong_item: 'Articolo errato',
  changed_mind: 'Cambio idea o non mi serve più',
  other: 'Altro motivo'
};

export const RequestReturnModal: React.FC<RequestReturnModalProps> = ({
  orderItem,
  isOpen,
  onClose,
  onSubmit
}) => {
  const [reason, setReason] = useState<ReturnRequestData['reason']>('changed_mind');
  const [reasonDetails, setReasonDetails] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const maxQuantity = orderItem.quantity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({
        reason,
        reasonDetails: reason !== 'other' ? undefined : reasonDetails,
        quantity
      });
      onClose();
    } catch (error) {
      console.error('Error submitting return request:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Richiedi Reso</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Product Info */}
          <div className="flex items-start gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <img 
              src={orderItem.image} 
              alt={orderItem.productName}
              className="w-20 h-20 object-cover rounded"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{orderItem.productName}</h3>
              <p className="text-sm text-gray-600">Prezzo: €{orderItem.price.toFixed(2)}</p>
              <p className="text-sm text-gray-600">Quantità acquistata: {orderItem.quantity}</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Seleziona Quantità */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantità da restituire
              </label>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {Array.from({ length: maxQuantity }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </div>

            {/* Motivo Reso */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Motivo del reso
              </label>
              <div className="space-y-2">
                {Object.entries(RETURN_REASONS).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <input
                      type="radio"
                      name="reason"
                      value={key}
                      checked={reason === key}
                      onChange={(e) => setReason(e.target.value as any)}
                      className="mr-3"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Dettagli Aggiuntivi (per "Altro") */}
            {reason === 'other' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrivi il motivo del reso
                </label>
                <textarea
                  value={reasonDetails}
                  onChange={(e) => setReasonDetails(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Spiega il motivo del reso..."
                />
              </div>
            )}

            {/* Info Reso Gratuito */}
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-semibold text-green-900">Reso Gratuito</p>
                  <p className="text-sm text-green-700">
                    Il reso è completamente gratuito. Riceverai un'etichetta di spedizione precompilata via email.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Annulla
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Invio in corso...' : 'Invia Richiesta'}
              </button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
};

