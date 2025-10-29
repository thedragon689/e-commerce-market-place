import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  artist?: string;
}

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedCart = localStorage.getItem('shoppingCart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error loading cart:', error);
      }
    }
    setIsLoading(false);
  }, []);

  const updateCart = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    localStorage.setItem('shoppingCart', JSON.stringify(updatedCart));
  };

  const handleQuantityChange = (id: string, newQuantity: number) => {
    const updatedCart = cart.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, newQuantity) };
      }
      return item;
    });
    updateCart(updatedCart);
  };

  const handleRemoveItem = (id: string) => {
    const updatedCart = cart.filter(item => item.id !== id);
    updateCart(updatedCart);
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = 10.00;
  const tax = subtotal * 0.22;
  const total = subtotal + shipping + tax;

  if (isLoading) {
    return (
      <>
        <Head>
          <title>Carrello - ArtistHub</title>
        </Head>
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white border-t-transparent"></div>
        </div>
      </>
    );
  }

  if (cart.length === 0) {
    return (
      <>
        <Head>
          <title>Carrello - ArtistHub</title>
        </Head>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <ShoppingBag className="w-24 h-24 text-white/20 mx-auto mb-6" />
          <h1 className="text-4xl font-black text-white mb-4">Il tuo carrello è vuoto</h1>
          <p className="text-white/70 text-lg mb-8">Aggiungi prodotti per iniziare a fare shopping</p>
          <button
            onClick={() => router.push('/shop')}
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 transform hover:scale-105"
          >
            Vai al Negozio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-white mb-4 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent">
            Carrello
          </h1>
          <p className="text-white/70 text-lg">
            {cart.length} {cart.length === 1 ? 'prodotto' : 'prodotti'} nel carrello
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6"
              >
                <div className="flex gap-4">
                  {/* Product Image */}
                  {item.image && (
                    <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Product Details */}
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-1">{item.name}</h3>
                    {item.artist && (
                      <p className="text-white/60 text-sm mb-3">di {item.artist}</p>
                    )}
                    <p className="text-purple-300 font-bold text-lg">€{item.price.toFixed(2)}</p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex flex-col items-end gap-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        className="p-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all duration-300 active:scale-95"
                      >
                        <Minus className="w-4 h-4 text-white" />
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                        className="w-16 text-center px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white"
                        min="1"
                      />
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="p-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all duration-300 active:scale-95"
                      >
                        <Plus className="w-4 h-4 text-white" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-xl transition-all duration-300 active:scale-95"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>

                    <p className="text-white font-bold text-xl">
                      €{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 sticky top-6">
              <h2 className="text-2xl font-bold text-white mb-6">Riepilogo Ordine</h2>
              
              {/* Totals */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-white/80">
                  <span>Subtotale</span>
                  <span>€{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Spedizione</span>
                  <span>€{shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>IVA (22%)</span>
                  <span>€{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white text-2xl font-bold pt-3 border-t border-white/20">
                  <span>Totale</span>
                  <span className="text-purple-300">€{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={() => router.push('/checkout')}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
              >
                Procedi al Checkout
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => router.push('/shop')}
                className="w-full mt-3 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-white transition-all duration-300"
              >
                Continua lo Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

