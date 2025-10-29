import React, { useState } from 'react';
import { PaymentInfo } from '../store/order';

interface PaymentMethodSelectorProps {
  paymentInfo: PaymentInfo;
  onPaymentInfoChange: (paymentInfo: PaymentInfo) => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  paymentInfo,
  onPaymentInfoChange
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentInfo['method']>(paymentInfo.method || 'electronic');

  const handleMethodChange = (method: PaymentInfo['method']) => {
    setSelectedMethod(method);
    onPaymentInfoChange({
      ...paymentInfo,
      method,
      // Reset payment fields when changing method
      cardNumber: undefined,
      expiryDate: undefined,
      cvv: undefined,
      cardholderName: undefined,
      iban: undefined,
      bankName: undefined,
      accountHolder: undefined,
    });
  };

  const handleFieldChange = (field: keyof PaymentInfo, value: string) => {
    onPaymentInfoChange({
      ...paymentInfo,
      [field]: value
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Metodo di Pagamento</h3>
        
        <div className="space-y-3">
          {/* Electronic Payment */}
          <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              type="radio"
              name="paymentMethod"
              value="electronic"
              checked={selectedMethod === 'electronic'}
              onChange={() => handleMethodChange('electronic')}
              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
            />
            <div className="ml-3">
              <div className="flex items-center">
                <span className="text-sm font-medium text-gray-900">Pagamento Elettronico</span>
                <div className="ml-2 flex space-x-1">
                  <div className="w-8 h-5 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">V</div>
                  <div className="w-8 h-5 bg-red-600 rounded text-white text-xs flex items-center justify-center font-bold">M</div>
                  <div className="w-8 h-5 bg-yellow-500 rounded text-white text-xs flex items-center justify-center font-bold">A</div>
                </div>
              </div>
              <p className="text-xs text-gray-500">Carta di credito, debito o bonifico bancario</p>
            </div>
          </label>

          {/* Cash on Delivery */}
          <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              type="radio"
              name="paymentMethod"
              value="cash_on_delivery"
              checked={selectedMethod === 'cash_on_delivery'}
              onChange={() => handleMethodChange('cash_on_delivery')}
              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
            />
            <div className="ml-3">
              <div className="flex items-center">
                <span className="text-sm font-medium text-gray-900">Contante alla Consegna</span>
                <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                  +€2.00
                </span>
              </div>
              <p className="text-xs text-gray-500">Paga in contanti quando ricevi il prodotto</p>
            </div>
          </label>
        </div>
      </div>

      {/* Payment Details */}
      {selectedMethod === 'electronic' && (
        <div className="space-y-4">
          <h4 className="text-md font-medium text-gray-900">Dettagli Pagamento</h4>
          
          {/* Payment Type Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo di Pagamento
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                onChange={(e) => {
                  const isCard = e.target.value === 'card';
                  onPaymentInfoChange({
                    ...paymentInfo,
                    method: 'electronic',
                    // Reset fields when switching between card and bank transfer
                    cardNumber: isCard ? paymentInfo.cardNumber : undefined,
                    expiryDate: isCard ? paymentInfo.expiryDate : undefined,
                    cvv: isCard ? paymentInfo.cvv : undefined,
                    cardholderName: isCard ? paymentInfo.cardholderName : undefined,
                    iban: !isCard ? paymentInfo.iban : undefined,
                    bankName: !isCard ? paymentInfo.bankName : undefined,
                    accountHolder: !isCard ? paymentInfo.accountHolder : undefined,
                  });
                }}
              >
                <option value="card">Carta di Credito/Debito</option>
                <option value="bank">Bonifico Bancario</option>
              </select>
            </div>
          </div>

          {/* Credit Card Form */}
          {paymentInfo.cardNumber !== undefined && (
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <h5 className="font-medium text-gray-900">Dati Carta di Credito</h5>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Numero Carta
                  </label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={paymentInfo.cardNumber || ''}
                    onChange={(e) => handleFieldChange('cardNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={19}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Intestatario
                  </label>
                  <input
                    type="text"
                    placeholder="Mario Rossi"
                    value={paymentInfo.cardholderName || ''}
                    onChange={(e) => handleFieldChange('cardholderName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Scadenza (MM/AA)
                  </label>
                  <input
                    type="text"
                    placeholder="12/25"
                    value={paymentInfo.expiryDate || ''}
                    onChange={(e) => handleFieldChange('expiryDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={5}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CVV
                  </label>
                  <input
                    type="text"
                    placeholder="123"
                    value={paymentInfo.cvv || ''}
                    onChange={(e) => handleFieldChange('cvv', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={4}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Bank Transfer Form */}
          {paymentInfo.iban !== undefined && (
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <h5 className="font-medium text-gray-900">Dati Bonifico Bancario</h5>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    IBAN
                  </label>
                  <input
                    type="text"
                    placeholder="IT60 X054 2811 1010 0000 0123 456"
                    value={paymentInfo.iban || ''}
                    onChange={(e) => handleFieldChange('iban', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={34}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nome Banca
                    </label>
                    <input
                      type="text"
                      placeholder="Banca Popolare di Milano"
                      value={paymentInfo.bankName || ''}
                      onChange={(e) => handleFieldChange('bankName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Intestatario Conto
                    </label>
                    <input
                      type="text"
                      placeholder="Mario Rossi"
                      value={paymentInfo.accountHolder || ''}
                      onChange={(e) => handleFieldChange('accountHolder', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cash on Delivery Info */}
      {selectedMethod === 'cash_on_delivery' && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h4 className="text-sm font-medium text-green-800">Pagamento alla Consegna</h4>
              <p className="text-sm text-green-700 mt-1">
                Pagherai in contanti al momento della consegna. È previsto un costo aggiuntivo di €2.00 per questo servizio.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
