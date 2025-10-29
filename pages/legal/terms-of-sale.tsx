import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { ShoppingBag, Package, Truck, ShieldCheck } from 'lucide-react';

export default function TermsOfSalePage() {
  const router = useRouter();
  const isItaliano = router.locale === 'it' || !router.locale;

  return (
    <>
      <Head>
        <title>Condizioni di Vendita - ArtistHub</title>
        <meta name="description" content="Condizioni di Vendita di ArtistHub" />
      </Head>

      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8 md:p-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-8">
              {isItaliano ? 'Condizioni di Vendita' : 'Terms of Sale'}
            </h1>

            <div className="prose max-w-none text-gray-700 space-y-6">
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-6 h-6 text-purple-600" />
                  {isItaliano ? '1. Accettazione Ordini' : '1. Order Acceptance'}
                </h2>
                <p>
                  {isItaliano 
                    ? 'Ogni ordine è soggetto ad accettazione da parte del venditore.'
                    : 'Each order is subject to acceptance by the seller.'
                  }
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <Package className="w-6 h-6 text-blue-600" />
                  {isItaliano ? '2. Prezzi e Pagamento' : '2. Prices and Payment'}
                </h2>
                <p>
                  {isItaliano 
                    ? 'I prezzi includono IVA. Le commissioni di piattaforma sono incluse.'
                    : 'Prices include VAT. Platform fees are included.'
                  }
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <Truck className="w-6 h-6 text-green-600" />
                  {isItaliano ? '3. Spedizione' : '3. Shipping'}
                </h2>
                <p>
                  {isItaliano 
                    ? 'Spedizione gratuita su ordini superiori a €50. Tempi di consegna: 3-7 giorni.'
                    : 'Free shipping on orders over €50. Delivery time: 3-7 days.'
                  }
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-yellow-600" />
                  {isItaliano ? '4. Garanzia' : '4. Warranty'}
                </h2>
                <p>
                  {isItaliano 
                    ? 'Reso gratuito entro 30 giorni dalla consegna. I prodotti devono essere in condizioni originali.'
                    : 'Free return within 30 days of delivery. Products must be in original condition.'
                  }
                </p>
              </section>
            </div>

            <div className="mt-12 pt-8 border-t border-gray-200">
              <button
                onClick={() => router.back()}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                {isItaliano ? '← Torna Indietro' : '← Go Back'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

