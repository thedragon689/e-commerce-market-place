import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Cookie, Settings } from 'lucide-react';

export default function CookiePolicyPage() {
  const router = useRouter();
  const isItaliano = router.locale === 'it' || !router.locale;

  return (
    <>
      <Head>
        <title>Cookie Policy - ArtistHub</title>
        <meta name="description" content="Cookie Policy di ArtistHub" />
      </Head>

      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8 md:p-12">
            <div className="flex items-center gap-3 mb-8">
              <Cookie className="w-10 h-10 text-orange-500" />
              <h1 className="text-4xl font-bold text-gray-900">
                {isItaliano ? 'Cookie Policy' : 'Cookie Policy'}
              </h1>
            </div>

            <div className="prose max-w-none text-gray-700 space-y-6">
              <p className="text-sm text-gray-500">
                {isItaliano 
                  ? 'Ultima modifica: 27 Ottobre 2024'
                  : 'Last updated: October 27, 2024'
                }
              </p>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
                  {isItaliano ? '1. Cosa sono i Cookie?' : '1. What are Cookies?'}
                </h2>
                <p>
                  {isItaliano ? (
                    <>
                      I cookie sono piccoli file di testo memorizzati sul tuo dispositivo
                      quando visiti il nostro sito web.
                    </>
                  ) : (
                    <>
                      Cookies are small text files stored on your device when you visit
                      our website.
                    </>
                  )}
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <Settings className="w-6 h-6 text-blue-600" />
                  {isItaliano ? '2. Come Gestire i Cookie' : '2. How to Manage Cookies'}
                </h2>
                <p>
                  {isItaliano ? (
                    <>
                      Puoi gestire i cookie tramite le impostazioni del tuo browser.
                      Tuttavia, alcuni servizi potrebbero non funzionare correttamente
                      se disabiliti i cookie essenziali.
                    </>
                  ) : (
                    <>
                      You can manage cookies through your browser settings.
                      However, some services may not work correctly if you disable
                      essential cookies.
                    </>
                  )}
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

