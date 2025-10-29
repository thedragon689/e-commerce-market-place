import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Shield, Lock, Eye, User } from 'lucide-react';

export default function PrivacyPolicyPage() {
  const router = useRouter();
  const isItaliano = router.locale === 'it' || !router.locale;

  return (
    <>
      <Head>
        <title>Privacy Policy - ArtistHub</title>
        <meta name="description" content="Privacy Policy di ArtistHub" />
      </Head>

      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8 md:p-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-8">
              {isItaliano ? 'Informativa sulla Privacy' : 'Privacy Policy'}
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
                  <Shield className="w-6 h-6 text-purple-600" />
                  {isItaliano ? '1. Introduzione' : '1. Introduction'}
                </h2>
                <p>
                  {isItaliano ? (
                    <>
                      ArtistHub rispetta la tua privacy. Questa informativa descrive come 
                      raccogliamo, utilizziamo e proteggiamo i tuoi dati personali in conformità 
                      al GDPR (Regolamento Generale sulla Protezione dei Dati).
                    </>
                  ) : (
                    <>
                      ArtistHub respects your privacy. This policy describes how we collect,
                      use and protect your personal data in accordance with GDPR.
                    </>
                  )}
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <Eye className="w-6 h-6 text-blue-600" />
                  {isItaliano ? '2. Dati Raccolti' : '2. Data Collected'}
                </h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>{isItaliano ? 'Nome e cognome' : 'First and last name'}</li>
                  <li>{isItaliano ? 'Indirizzo email' : 'Email address'}</li>
                  <li>{isItaliano ? 'Indirizzo di spedizione' : 'Shipping address'}</li>
                  <li>{isItaliano ? 'Dati di pagamento (crittografati)' : 'Payment data (encrypted)'}</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <Lock className="w-6 h-6 text-green-600" />
                  {isItaliano ? '3. Sicurezza' : '3. Security'}
                </h2>
                <p>
                  {isItaliano ? (
                    <>
                      Tutti i dati sono protetti con crittografia SSL/TLS e memorizzati 
                      in conformità alle normative GDPR. I pagamenti sono processati da 
                      provider sicuri (Stripe, PayPal).
                    </>
                  ) : (
                    <>
                      All data is protected with SSL/TLS encryption and stored in 
                      GDPR-compliant environments. Payments are processed by secure providers.
                    </>
                  )}
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4 flex items-center gap-2">
                  <User className="w-6 h-6 text-purple-600" />
                  {isItaliano ? '4. I Tuoi Diritti' : '4. Your Rights'}
                </h2>
                <p>
                  {isItaliano ? (
                    <>
                      Hai diritto di accesso, rettifica, cancellazione e portabilità dei tuoi dati.
                      Puoi esercitare questi diritti contattandoci a privacy@artisthub.com
                    </>
                  ) : (
                    <>
                      You have the right to access, rectify, delete and port your data.
                      Contact us at privacy@artisthub.com to exercise these rights.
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

