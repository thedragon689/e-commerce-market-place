import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FileText, AlertTriangle } from 'lucide-react';

export default function TermsOfServicePage() {
  const router = useRouter();
  const isItaliano = router.locale === 'it' || !router.locale;

  return (
    <>
      <Head>
        <title>Termini di Uso - ArtistHub</title>
        <meta name="description" content="Termini e Condizioni di ArtistHub" />
      </Head>

      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8 md:p-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-8">
              {isItaliano ? 'Termini e Condizioni' : 'Terms of Service'}
            </h1>

            <div className="prose max-w-none text-gray-700 space-y-6">
              <p className="text-sm text-gray-500">
                {isItaliano 
                  ? 'Ultima modifica: 27 Ottobre 2024'
                  : 'Last updated: October 27, 2024'
                }
              </p>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-purple-600" />
                  {isItaliano ? '1. Accettazione' : '1. Acceptance'}
                </h2>
                <p>
                  {isItaliano ? (
                    <>
                      Utilizzando ArtistHub, accetti questi termini. Se non accetti,
                      non utilizzare la piattaforma.
                    </>
                  ) : (
                    <>
                      By using ArtistHub, you accept these terms. If you don't accept,
                      don't use the platform.
                    </>
                  )}
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-yellow-600" />
                  {isItaliano ? '2. Utilizzo' : '2. Usage'}
                </h2>
                <p>
                  {isItaliano ? (
                    <>
                      Ti è vietato utilizzare ArtistHub per scopi illeciti. I venditori
                      sono responsabili della veridicità delle informazioni sui prodotti.
                    </>
                  ) : (
                    <>
                      You are prohibited from using ArtistHub for illegal purposes.
                      Sellers are responsible for the accuracy of product information.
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

