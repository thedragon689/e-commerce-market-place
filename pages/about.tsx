import React from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { Building, Users, Heart, Target, Award } from 'lucide-react';

export default function AboutPage() {
  const router = useRouter();
  const { locale } = router;

  const isItaliano = locale === 'it' || !locale;

  return (
    <>
      <Head>
        <title>Chi Siamo - ArtistHub</title>
        <meta name="description" content="Scopri la missione di ArtistHub, il marketplace per artisti e artigiani italiani" />
      </Head>

      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center">
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                {isItaliano ? 'Chi Siamo' : 'About Us'}
              </h1>
              <p className="text-xl md:text-2xl text-purple-200 max-w-3xl mx-auto">
                {isItaliano 
                  ? 'La missione di ArtistHub è connettere artisti e artigiani con amanti dell\'arte in tutto il mondo'
                  : 'ArtistHub\'s mission is to connect artists and artisans with art lovers worldwide'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          
          {/* Mission */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-8 h-8 text-purple-600" />
              <h2 className="text-3xl font-bold text-gray-900">
                {isItaliano ? 'La Nostra Missione' : 'Our Mission'}
              </h2>
            </div>
            <p className="text-lg text-gray-700 leading-relaxed">
              {isItaliano ? (
                <>
                  ArtistHub nasce dalla passione per l'artigianato italiano di qualità. 
                  Vogliamo dare agli artisti e agli artigiani una piattaforma dove poter 
                  vendere i propri prodotti artigianali, raggiungendo clienti in tutto il mondo.
                  <br /><br />
                  La nostra missione è preservare e promuovere le tradizioni artigianali italiane,
                  garantendo agli acquirenti prodotti autentici, fatti a mano con amore e dedizione.
                </>
              ) : (
                <>
                  ArtistHub was born from a passion for quality Italian craftsmanship.
                  We want to give artists and artisans a platform to sell their handmade products,
                  reaching customers worldwide.
                  <br /><br />
                  Our mission is to preserve and promote Italian artisan traditions,
                  ensuring buyers authentic products, handmade with love and dedication.
                </>
              )}
            </p>
          </div>

          {/* Values */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <Heart className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">
                {isItaliano ? 'Passione' : 'Passion'}
              </h3>
              <p className="text-gray-600">
                {isItaliano 
                  ? 'Amiamo l\'artigianato e supportiamo chi crea con passione'
                  : 'We love craftsmanship and support passionate creators'
                }
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">
                {isItaliano ? 'Community' : 'Community'}
              </h3>
              <p className="text-gray-600">
                {isItaliano 
                  ? 'Costruiamo una comunità di artisti e acquirenti appassionati'
                  : 'We build a community of passionate artists and buyers'
                }
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Award className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">
                {isItaliano ? 'Qualità' : 'Quality'}
              </h3>
              <p className="text-gray-600">
                {isItaliano 
                  ? 'Garantiamo prodotti artigianali autentici e di alta qualità'
                  : 'We guarantee authentic, high-quality artisan products'
                }
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-12 rounded-2xl">
            <h2 className="text-3xl font-bold text-center mb-8">
              {isItaliano ? 'ArtistHub in Numeri' : 'ArtistHub by the Numbers'}
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-5xl font-bold text-purple-600 mb-2">50+</div>
                <div className="text-gray-700 font-medium">
                  {isItaliano ? 'Artisti Attivi' : 'Active Artists'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold text-indigo-600 mb-2">500+</div>
                <div className="text-gray-700 font-medium">
                  {isItaliano ? 'Prodotti Unici' : 'Unique Products'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold text-pink-600 mb-2">100%</div>
                <div className="text-gray-700 font-medium">
                  {isItaliano ? 'Autentici' : 'Authentic'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            {isItaliano ? '← Torna Indietro' : '← Go Back'}
          </button>
        </div>
      </div>
    </>
  );
}

