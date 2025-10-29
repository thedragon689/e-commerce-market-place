import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { DollarSign, Users, Award, TrendingUp, ArrowRight } from 'lucide-react';

export default function BecomeSellerPage() {
  const router = useRouter();
  const isItaliano = router.locale === 'it' || !router.locale;

  return (
    <>
      <Head>
        <title>Diventa Venditore - ArtistHub</title>
        <meta name="description" content="Unisciti a ArtistHub come venditore" />
      </Head>

      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
        {/* Hero */}
        <div className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-5xl font-bold mb-6">
              {isItaliano ? 'Diventa Venditore su ArtistHub' : 'Become a Seller on ArtistHub'}
            </h1>
            <p className="text-xl text-purple-100 max-w-3xl mx-auto mb-8">
              {isItaliano 
                ? 'Vendi i tuoi prodotti artigianali a migliaia di clienti affezionati'
                : 'Sell your artisan products to thousands of loyal customers'
              }
            </p>
            <button
              onClick={() => router.push('/')}
              className="px-8 py-4 bg-white text-purple-600 rounded-xl font-semibold hover:bg-purple-50 transition-colors inline-flex items-center gap-2"
            >
              {isItaliano ? 'Inizia Subito' : 'Get Started'} <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Benefits */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center mb-12">
            {isItaliano ? 'Perché Diventare Venditore?' : 'Why Become a Seller?'}
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-center mb-3">
                {isItaliano ? 'Guadagna' : 'Earn'}
              </h3>
              <p className="text-gray-600 text-center">
                {isItaliano 
                  ? 'Commissioni competitive dal 8%'
                  : 'Competitive fees from 8%'
                }
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-center mb-3">
                {isItaliano ? 'Reach Globale' : 'Global Reach'}
              </h3>
              <p className="text-gray-600 text-center">
                {isItaliano 
                  ? 'Clienti da tutto il mondo'
                  : 'Customers worldwide'
                }
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Award className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-center mb-3">
                {isItaliano ? 'Supporto' : 'Support'}
              </h3>
              <p className="text-gray-600 text-center">
                {isItaliano 
                  ? 'Dashboard dedicata e analisi'
                  : 'Dedicated dashboard and analytics'
                }
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                <TrendingUp className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-bold text-center mb-3">
                {isItaliano ? 'Crescita' : 'Growth'}
              </h3>
              <p className="text-gray-600 text-center">
                {isItaliano 
                  ? 'Strumenti per crescere'
                  : 'Tools to grow'
                }
              </p>
            </div>
          </div>

          <div className="mt-12 text-center">
            <button
              onClick={() => router.push('/')}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 transition-colors inline-flex items-center gap-2"
            >
              {isItaliano ? 'Registrati Ora' : 'Sign Up Now'} <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

