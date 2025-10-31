import React, { useState, useEffect } from 'react';
import Head from 'next/head';

// Settori artigianali italiani
const SETTORI_ARTIGIANALI = [
  { id: 'ceramica', name: 'Ceramica', icon: '🏺' },
  { id: 'legno', name: 'Falegnameria & Ebanisteria', icon: '🪵' },
  { id: 'tessile', name: 'Tessile & Sarta', icon: '🧵' },
  { id: 'metallo', name: 'Metallurgia & Orafa', icon: '⚒️' },
  { id: 'vetro', name: 'Vetreria', icon: '🔮' },
  { id: 'cuoio', name: 'Pelletteria & Calzaturificio', icon: '👢' },
  { id: 'carta', name: 'Cartapesta & Libri', icon: '📜' },
  { id: 'pietra', name: 'Scultura & Lapidaria', icon: '🗿' },
  { id: 'alimentare', name: 'Gastronomia Artigianale', icon: '🍝' },
  { id: 'carta-carta', name: 'Carta e Carta', icon: '📄' },
  { id: 'gesso', name: 'Gesso & Stucco', icon: '🪶' },
  { id: 'altro', name: 'Altro', icon: '🎨' },
];

interface Azienda {
  id: string;
  nome: string;
  settore: string;
  regione: string;
  descrizione: string;
  rating: number;
  prodotti: number;
  logo?: string;
}

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSettore, setSelectedSettore] = useState<string | null>(null);
  const [aziende, setAziende] = useState<Azienda[]>([]);
  const [filteredAziende, setFilteredAziende] = useState<Azienda[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Dati di esempio (in produzione verranno da un'API)
  useEffect(() => {
    // Simulazione dati aziende artigianali italiane
    const mockAziende: Azienda[] = [
      {
        id: '1',
        nome: 'Ceramiche Artistiche Toscane',
        settore: 'ceramica',
        regione: 'Toscana',
        descrizione: 'Creazioni in ceramica tradizionale toscana. Ogni pezzo è unico e realizzato a mano.',
        rating: 4.8,
        prodotti: 45,
      },
      {
        id: '2',
        nome: 'Ebanisteria Veneta',
        settore: 'legno',
        regione: 'Veneto',
        descrizione: 'Mobili e complementi d\'arredo realizzati con legni pregiati del territorio veneto.',
        rating: 4.9,
        prodotti: 32,
      },
      {
        id: '3',
        nome: 'Tessuti d\'Autore',
        settore: 'tessile',
        regione: 'Lombardia',
        descrizione: 'Tessuti artigianali e abbigliamento su misura. Tradizione sartoriale italiana.',
        rating: 4.7,
        prodotti: 28,
      },
      {
        id: '4',
        nome: 'Oro & Argento Firenze',
        settore: 'metallo',
        regione: 'Toscana',
        descrizione: 'Gioielli unici in oro e argento, realizzati secondo le antiche tecniche fiorentine.',
        rating: 5.0,
        prodotti: 67,
      },
      {
        id: '5',
        nome: 'Vetreria Murano',
        settore: 'vetro',
        regione: 'Veneto',
        descrizione: 'Arte del vetro soffiato secondo la tradizione muranese. Opere uniche e personalizzate.',
        rating: 4.9,
        prodotti: 52,
      },
      {
        id: '6',
        nome: 'Pelletteria Artigiana',
        settore: 'cuoio',
        regione: 'Toscana',
        descrizione: 'Borse, valigie e accessori in cuoio lavorato a mano. Qualità italiana garantita.',
        rating: 4.8,
        prodotti: 38,
      },
    ];
    setAziende(mockAziende);
    setFilteredAziende(mockAziende);
  }, []);

  // Filtra le aziende in base a ricerca e settore
  useEffect(() => {
    let filtered = [...aziende];

    // Filtro per settore
    if (selectedSettore) {
      filtered = filtered.filter(a => a.settore === selectedSettore);
    }

    // Filtro per ricerca testuale
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(a =>
        a.nome.toLowerCase().includes(query) ||
        a.descrizione.toLowerCase().includes(query) ||
        a.regione.toLowerCase().includes(query)
      );
    }

    setFilteredAziende(filtered);
  }, [searchQuery, selectedSettore, aziende]);

  const handleSettoreClick = (settoreId: string) => {
    setSelectedSettore(selectedSettore === settoreId ? null : settoreId);
  };

  return (
    <>
      <Head>
        <title>ArtistHub - Il Motore di Ricerca per Aziende Artigianali Italiane</title>
        <meta
          name="description"
          content="Scopri migliaia di aziende artigianali italiane. Cerca per settore, regione o nome. Il marketplace dedicato all'artigianato italiano."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-blue-100">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-blue-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <img
                    src="/logo.png"
                    alt="ArtistHub Logo"
                    className="w-12 h-12 object-contain"
                  />
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      ArtistHub
                    </h1>
                    <p className="text-xs text-gray-500 -mt-1">La tua idea, il tuo spazio</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              Trova le migliori
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {' '}Aziende Artigianali Italiane
              </span>
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Scopri centinaia di artigiani e piccole imprese in tutta Italia. 
              Ogni creazione racconta una storia di tradizione e passione.
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto mb-8">
              <div className="flex items-center bg-white rounded-xl shadow-lg overflow-hidden border-2 border-blue-200 focus-within:border-purple-500 transition-colors">
                <svg
                  className="w-6 h-6 text-gray-400 ml-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Cerca per nome, regione o descrizione..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-4 py-4 text-lg border-0 focus:outline-none focus:ring-0"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mr-4 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Settori */}
          <div className="max-w-6xl mx-auto mt-12">
            <h3 className="text-2xl font-semibold text-gray-800 text-center mb-6">
              Cerca per Settore
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {SETTORI_ARTIGIANALI.map((settore) => (
                <button
                  key={settore.id}
                  onClick={() => handleSettoreClick(settore.id)}
                  className={`
                    p-4 rounded-xl border-2 transition-all duration-200
                    transform hover:scale-105 hover:shadow-lg
                    ${
                      selectedSettore === settore.id
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white border-transparent shadow-lg'
                        : 'bg-white text-gray-700 border-blue-200 hover:border-purple-400'
                    }
                  `}
                >
                  <div className="text-3xl mb-2">{settore.icon}</div>
                  <div className="text-sm font-medium text-center">{settore.name}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Results Section */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white/50">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                {filteredAziende.length > 0
                  ? `${filteredAziende.length} Aziende Trovate`
                  : 'Nessun Risultato'}
              </h3>
              {(selectedSettore || searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedSettore(null);
                    setSearchQuery('');
                  }}
                  className="text-sm text-purple-600 hover:text-purple-800 font-medium"
                >
                  Rimuovi filtri
                </button>
              )}
            </div>

            {filteredAziende.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAziende.map((azienda) => (
                  <div
                    key={azienda.id}
                    className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group"
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors mb-1">
                            {azienda.nome}
                          </h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span>{azienda.regione}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1 bg-yellow-50 px-2 py-1 rounded-lg">
                          <svg className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                            <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                          </svg>
                          <span className="text-sm font-semibold text-gray-700">{azienda.rating}</span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <span className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-blue-100 to-purple-100 text-purple-700 rounded-full">
                          {
                            SETTORI_ARTIGIANALI.find((s) => s.id === azienda.settore)?.name ||
                            azienda.settore
                          }
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{azienda.descrizione}</p>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="text-sm text-gray-500">
                          <span className="font-medium">{azienda.prodotti}</span> prodotti
                        </div>
                        <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all transform hover:scale-105">
                          Vedi Dettagli
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <svg
                  className="w-24 h-24 text-gray-300 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <h4 className="text-xl font-semibold text-gray-700 mb-2">
                  Nessuna azienda trovata
                </h4>
                <p className="text-gray-500">
                  Prova a modificare i filtri o la ricerca per trovare altre aziende artigianali.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8 mt-16">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <div className="flex items-center space-x-3 mb-4">
                  <img src="/logo.png" alt="ArtistHub" className="w-10 h-10 object-contain" />
                  <h3 className="text-xl font-bold">ArtistHub</h3>
                </div>
                <p className="text-gray-400 text-sm">
                  Il marketplace dedicato all'artigianato italiano. 
                  Ogni creazione racconta una storia.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Risorse</h4>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      Diventa Artigiano
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      Guida per Aziende
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      Community
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Contatti</h4>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li>Email: info@arthub.it</li>
                  <li>Supporto: support@arthub.it</li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
              <p>&copy; {new Date().getFullYear()} ArtistHub. Tutti i diritti riservati.</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
