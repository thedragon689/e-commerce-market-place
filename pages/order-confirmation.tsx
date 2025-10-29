import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Check, Package, Truck, ArrowRight } from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  artist?: string;
}

interface Order {
  id: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: string;
}

export default function OrderConfirmationPage() {
  const router = useRouter();
  const { id } = router.query;
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (id) {
      const orderHistory = localStorage.getItem('orderHistory');
      if (orderHistory) {
        const orders = JSON.parse(orderHistory);
        const foundOrder = orders.find((o: Order) => o.id === id);
        if (foundOrder) {
          setOrder(foundOrder);
        }
      }
    }
  }, [id]);

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-white text-xl">Caricamento...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Success Icon */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-black text-white mb-4">Ordine Confermato!</h1>
          <p className="text-white/70 text-lg">
            Grazie per il tuo acquisto su ArtistHub
          </p>
          <p className="text-purple-300 font-bold text-xl mt-2">
            ID Ordine: {order.id}
          </p>
        </div>

        {/* Order Details */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-white mb-4">Dettagli Ordine</h2>
          
          <div className="space-y-4 mb-6">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between py-3 border-b border-white/10">
                <div className="flex-1">
                  <p className="text-white font-semibold">{item.name}</p>
                  {item.artist && (
                    <p className="text-white/60 text-sm">di {item.artist}</p>
                  )}
                  <p className="text-white/60 text-sm">Quantità: {item.quantity}</p>
                </div>
                <p className="text-purple-300 font-bold">€{(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-4 border-t border-white/20">
            <div className="flex justify-between text-white/80">
              <span>Subtotale</span>
              <span>€{order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-white/80">
              <span>IVA (22%)</span>
              <span>€{order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-white/80">
              <span>Spedizione</span>
              <span>€{order.shipping.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-white text-2xl font-bold pt-3 border-t border-white/20">
              <span>Totale</span>
              <span className="text-purple-300">€{order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Package className="w-8 h-8 text-purple-400" />
            <div>
              <h3 className="text-xl font-bold text-white">Stato Ordine</h3>
              <p className="text-white/60 text-sm">Ordine #{order.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-green-400">
            <Truck className="w-5 h-5" />
            <span className="font-semibold">In elaborazione</span>
          </div>
          <p className="text-white/60 text-sm mt-2">
            Riceverai una notifica via email quando l'ordine verrà spedito.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => router.push('/shop')}
            className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
          >
            Continua lo Shopping
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

