import React, { useState } from 'react';
import { 
  CreditCard, 
  Banknote, 
  Shield, 
  CheckCircle, 
  AlertCircle,
  User,
  Building,
  MapPin,
  Phone,
  Mail,
  Euro,
  Calendar,
  Package,
  Truck,
  Clock
} from 'lucide-react';

interface PaymentData {
  sellerId: string;
  sellerName: string;
  sellerType: 'company' | 'casual_seller';
  sellerEmail: string;
  sellerAddress: string;
  sellerCity: string;
  sellerPhone: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  totalAmount: number;
  buyerName: string;
  buyerEmail: string;
  buyerAddress: string;
  buyerCity: string;
  buyerPhone: string;
  paymentMethod: 'card' | 'bank_transfer' | 'paypal';
  shippingAddress: string;
  notes?: string;
}

interface DirectPaymentProps {
  paymentData: PaymentData;
  onPaymentComplete: (success: boolean, transactionId?: string) => void;
  onCancel: () => void;
}

const DirectPayment: React.FC<DirectPaymentProps> = ({ 
  paymentData, 
  onPaymentComplete, 
  onCancel 
}) => {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    bankAccount: '',
    paypalEmail: ''
  });

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simula elaborazione pagamento
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Genera ID transazione
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Salva transazione nel localStorage
    const transaction = {
      id: transactionId,
      ...paymentData,
      paymentDetails: paymentDetails,
      status: 'completed',
      timestamp: new Date().toISOString(),
      sellerPaymentStatus: 'pending' // Il venditore deve ancora ricevere il pagamento
    };
    
    const existingTransactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    existingTransactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(existingTransactions));
    
    // Notifica il venditore (simulazione)
    notifySeller(transaction);
    
    setIsProcessing(false);
    onPaymentComplete(true, transactionId);
  };

  const notifySeller = (transaction: any) => {
    // Simula notifica al venditore
    const sellerNotifications = JSON.parse(localStorage.getItem('seller-notifications') || '[]');
    sellerNotifications.push({
      id: Date.now(),
      type: 'payment_received',
      sellerId: transaction.sellerId,
      sellerType: transaction.sellerType,
      message: `Nuovo pagamento ricevuto per ${transaction.productName}`,
      amount: transaction.totalAmount,
      transactionId: transaction.id,
      timestamp: new Date().toISOString(),
      read: false
    });
    localStorage.setItem('seller-notifications', JSON.stringify(sellerNotifications));
  };

  const renderPaymentMethod = () => {
    switch (paymentData.paymentMethod) {
      case 'card':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-white font-medium mb-2">Numero Carta</label>
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                value={paymentDetails.cardNumber}
                onChange={(e) => setPaymentDetails(prev => ({ ...prev, cardNumber: e.target.value }))}
                className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-white font-medium mb-2">Scadenza</label>
                <input
                  type="text"
                  placeholder="MM/AA"
                  value={paymentDetails.expiryDate}
                  onChange={(e) => setPaymentDetails(prev => ({ ...prev, expiryDate: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-white font-medium mb-2">CVV</label>
                <input
                  type="text"
                  placeholder="123"
                  value={paymentDetails.cvv}
                  onChange={(e) => setPaymentDetails(prev => ({ ...prev, cvv: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-white font-medium mb-2">Nome Intestatario</label>
              <input
                type="text"
                placeholder="Mario Rossi"
                value={paymentDetails.cardholderName}
                onChange={(e) => setPaymentDetails(prev => ({ ...prev, cardholderName: e.target.value }))}
                className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
              />
            </div>
          </div>
        );
      
      case 'bank_transfer':
        return (
          <div className="space-y-4">
            <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-2">Dati per Bonifico Bancario</h3>
              <div className="space-y-2 text-sm text-white/80">
                <p><strong>Beneficiario:</strong> {paymentData.sellerName}</p>
                <p><strong>IBAN:</strong> IT60 X054 2811 1010 0000 0123 456</p>
                <p><strong>Causale:</strong> Pagamento prodotto {paymentData.productName}</p>
                <p><strong>Importo:</strong> €{paymentData.totalAmount.toFixed(2)}</p>
              </div>
            </div>
            <div>
              <label className="block text-white font-medium mb-2">Conferma Bonifico</label>
              <input
                type="text"
                placeholder="Inserisci il numero di riferimento del bonifico"
                value={paymentDetails.bankAccount}
                onChange={(e) => setPaymentDetails(prev => ({ ...prev, bankAccount: e.target.value }))}
                className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
              />
            </div>
          </div>
        );
      
      case 'paypal':
        return (
          <div className="space-y-4">
            <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-2">Pagamento PayPal</h3>
              <p className="text-white/80 text-sm">Sarai reindirizzato a PayPal per completare il pagamento</p>
            </div>
            <div>
              <label className="block text-white font-medium mb-2">Email PayPal</label>
              <input
                type="email"
                placeholder="tua@email.com"
                value={paymentDetails.paypalEmail}
                onChange={(e) => setPaymentDetails(prev => ({ ...prev, paypalEmail: e.target.value }))}
                className="w-full px-4 py-3 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
              />
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-white/20">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Pagamento Diretto</h2>
            <button
              onClick={onCancel}
              className="text-white/60 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
          <p className="text-white/70 mt-2">
            Pagamento diretto al venditore - {paymentData.sellerName}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b border-white/20">
          <div className="flex items-center justify-between">
            <div className={`flex items-center ${step >= 1 ? 'text-purple-400' : 'text-white/40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 1 ? 'bg-purple-500' : 'bg-white/20'
              }`}>
                <CheckCircle className="w-5 h-5" />
              </div>
              <span className="ml-2 font-medium">Riepilogo</span>
            </div>
            <div className={`flex items-center ${step >= 2 ? 'text-purple-400' : 'text-white/40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 2 ? 'bg-purple-500' : 'bg-white/20'
              }`}>
                <CreditCard className="w-5 h-5" />
              </div>
              <span className="ml-2 font-medium">Pagamento</span>
            </div>
            <div className={`flex items-center ${step >= 3 ? 'text-purple-400' : 'text-white/40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 3 ? 'bg-purple-500' : 'bg-white/20'
              }`}>
                <CheckCircle className="w-5 h-5" />
              </div>
              <span className="ml-2 font-medium">Conferma</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 1 && (
            <div className="space-y-6">
              {/* Seller Info */}
              <div className="bg-white/10 border border-white/20 rounded-lg p-4">
                <h3 className="text-white font-semibold mb-4 flex items-center">
                  {paymentData.sellerType === 'company' ? <Building className="w-5 h-5 mr-2" /> : <User className="w-5 h-5 mr-2" />}
                  Informazioni Venditore
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-white/60">Nome</p>
                    <p className="text-white font-medium">{paymentData.sellerName}</p>
                  </div>
                  <div>
                    <p className="text-white/60">Email</p>
                    <p className="text-white font-medium">{paymentData.sellerEmail}</p>
                  </div>
                  <div>
                    <p className="text-white/60">Telefono</p>
                    <p className="text-white font-medium">{paymentData.sellerPhone}</p>
                  </div>
                  <div>
                    <p className="text-white/60">Città</p>
                    <p className="text-white font-medium">{paymentData.sellerCity}</p>
                  </div>
                </div>
              </div>

              {/* Product Info */}
              <div className="bg-white/10 border border-white/20 rounded-lg p-4">
                <h3 className="text-white font-semibold mb-4 flex items-center">
                  <Package className="w-5 h-5 mr-2" />
                  Prodotto
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">{paymentData.productName}</p>
                    <p className="text-white/60 text-sm">Quantità: {paymentData.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold text-lg">€{paymentData.totalAmount.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="bg-white/10 border border-white/20 rounded-lg p-4">
                <h3 className="text-white font-semibold mb-4">Metodo di Pagamento</h3>
                <div className="grid grid-cols-3 gap-4">
                  <button
                    onClick={() => setPaymentDetails(prev => ({ ...prev, paymentMethod: 'card' }))}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                      paymentData.paymentMethod === 'card'
                        ? 'border-purple-500 bg-purple-500/20 text-white'
                        : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                    }`}
                  >
                    <CreditCard className="w-8 h-8 mx-auto mb-2" />
                    <div className="font-medium">Carta</div>
                  </button>
                  <button
                    onClick={() => setPaymentDetails(prev => ({ ...prev, paymentMethod: 'bank_transfer' }))}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                      paymentData.paymentMethod === 'bank_transfer'
                        ? 'border-purple-500 bg-purple-500/20 text-white'
                        : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                    }`}
                  >
                    <Banknote className="w-8 h-8 mx-auto mb-2" />
                    <div className="font-medium">Bonifico</div>
                  </button>
                  <button
                    onClick={() => setPaymentDetails(prev => ({ ...prev, paymentMethod: 'paypal' }))}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                      paymentData.paymentMethod === 'paypal'
                        ? 'border-purple-500 bg-purple-500/20 text-white'
                        : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                    }`}
                  >
                    <Shield className="w-8 h-8 mx-auto mb-2" />
                    <div className="font-medium">PayPal</div>
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
                >
                  Continua
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white">Dettagli Pagamento</h3>
              {renderPaymentMethod()}
              
              <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-yellow-400 mr-3 mt-0.5" />
                  <div>
                    <h4 className="text-white font-semibold mb-1">Pagamento Diretto</h4>
                    <p className="text-white/80 text-sm">
                      Il pagamento verrà inviato direttamente al venditore. 
                      ArtistHub non trattiene commissioni per questo tipo di transazione.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-3 bg-white/10 text-white border border-white/30 rounded-lg hover:bg-white/20 transition-colors duration-200"
                >
                  Indietro
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
                >
                  Procedi al Pagamento
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Conferma Pagamento</h3>
                <p className="text-white/70">
                  Stai per effettuare un pagamento di <span className="font-bold text-purple-400">€{paymentData.totalAmount.toFixed(2)}</span> 
                  direttamente a <span className="font-bold">{paymentData.sellerName}</span>
                </p>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-lg p-4">
                <h4 className="text-white font-semibold mb-3">Riepilogo Transazione</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-white/60">Prodotto:</span>
                    <span className="text-white">{paymentData.productName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Quantità:</span>
                    <span className="text-white">{paymentData.quantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Prezzo unitario:</span>
                    <span className="text-white">€{paymentData.productPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Metodo pagamento:</span>
                    <span className="text-white capitalize">{paymentData.paymentMethod.replace('_', ' ')}</span>
                  </div>
                  <div className="border-t border-white/20 pt-2 mt-2">
                    <div className="flex justify-between font-semibold">
                      <span className="text-white">Totale:</span>
                      <span className="text-purple-400">€{paymentData.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-white/10 text-white border border-white/30 rounded-lg hover:bg-white/20 transition-colors duration-200"
                >
                  Indietro
                </button>
                <button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Elaborazione...
                    </div>
                  ) : (
                    'Conferma Pagamento'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DirectPayment;

