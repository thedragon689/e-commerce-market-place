import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, MessageCircle, Phone, Mail, Clock, Search, User, Package, CreditCard, Truck, RotateCcw } from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'account' | 'orders' | 'payments' | 'shipping' | 'returns' | 'general';
}

interface HelpTopic {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  category: 'getting-started' | 'account' | 'orders' | 'payments' | 'shipping' | 'returns';
}

const FAQ: React.FC = () => {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Carica FAQ dal database
  useEffect(() => {
    const loadFaqs = async () => {
      try {
        const response = await fetch('http://localhost:3003/api/faq');
        const data = await response.json();
        if (data.success && data.data) {
          setFaqs(data.data);
        } else {
          // Fallback ai dati mock
          setFaqs(faqData);
        }
      } catch (error) {
        console.error('Error loading FAQs:', error);
        setFaqs(faqData);
      } finally {
        setLoading(false);
      }
    };

    loadFaqs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dati mock di fallback
  const faqData: FAQItem[] = [
    {
      id: '1',
      question: 'Come posso creare un account?',
      answer: 'Clicca su "Registrati" nella homepage, inserisci la tua email e password, e conferma la registrazione tramite email. Il processo è completamente gratuito.',
      category: 'account'
    },
    {
      id: '2',
      question: 'Come posso modificare i miei dati personali?',
      answer: 'Vai nella sezione "Profilo" del tuo account e clicca su "Modifica". Puoi aggiornare nome, cognome, indirizzo email e informazioni di contatto.',
      category: 'account'
    },
    {
      id: '3',
      question: 'Come posso recuperare la mia password?',
      answer: 'Clicca su "Password dimenticata?" nella pagina di login, inserisci la tua email e segui le istruzioni che riceverai via email.',
      category: 'account'
    },
    {
      id: '4',
      question: 'Come posso tracciare il mio ordine?',
      answer: 'Vai nella sezione "I Miei Ordini" del tuo account. Troverai lo stato dell\'ordine e il numero di tracciamento per seguire la spedizione.',
      category: 'orders'
    },
    {
      id: '5',
      question: 'Quanto tempo ci vuole per ricevere il mio ordine?',
      answer: 'I tempi di consegna variano da 2-5 giorni lavorativi per prodotti standard e 7-14 giorni per prodotti personalizzati. Riceverai una notifica quando l\'ordine viene spedito.',
      category: 'shipping'
    },
    {
      id: '6',
      question: 'Quali metodi di pagamento accettate?',
      answer: 'Accettiamo carte di credito (Visa, Mastercard, American Express), PayPal, bonifico bancario e pagamento alla consegna per ordini superiori a €50.',
      category: 'payments'
    },
    {
      id: '7',
      question: 'Posso annullare il mio ordine?',
      answer: 'Sì, puoi annullare l\'ordine entro 24 ore dalla conferma. Vai nella sezione "I Miei Ordini" e clicca su "Annulla Ordine".',
      category: 'orders'
    },
    {
      id: '8',
      question: 'Come funziona la politica di reso?',
      answer: 'Hai 14 giorni per restituire prodotti non personalizzati. Il prodotto deve essere in condizioni originali. Il rimborso avviene entro 5-7 giorni lavorativi.',
      category: 'returns'
    },
    {
      id: '9',
      question: 'Offrite spedizioni gratuite?',
      answer: 'Sì, offriamo spedizione gratuita per ordini superiori a €75. Per ordini inferiori, la spedizione costa €4.90.',
      category: 'shipping'
    },
    {
      id: '10',
      question: 'Come posso contattare il supporto clienti?',
      answer: 'Puoi contattarci via email a support@artistichub.com, tramite chat live (disponibile 9-18), o chiamando il numero verde 800-123-456.',
      category: 'general'
    }
  ];

  // Use faqs from API or fallback to mock data
  const dataToUse = faqs.length > 0 ? faqs : faqData;

  const categories = [
    { id: 'all', name: 'Tutte', count: dataToUse.length },
    { id: 'account', name: 'Account', count: dataToUse.filter(f => f.category === 'account').length },
    { id: 'orders', name: 'Ordini', count: dataToUse.filter(f => f.category === 'orders').length },
    { id: 'payments', name: 'Pagamenti', count: dataToUse.filter(f => f.category === 'payments').length },
    { id: 'shipping', name: 'Spedizioni', count: dataToUse.filter(f => f.category === 'shipping').length },
    { id: 'returns', name: 'Resi', count: dataToUse.filter(f => f.category === 'returns').length },
    { id: 'general', name: 'Generale', count: dataToUse.filter(f => f.category === 'general').length }
  ];

  const filteredFAQs = dataToUse.filter(faq => {
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleItem = (id: string) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Domande Frequenti
        </h1>
        <p className="text-gray-700 text-xl font-medium">
          Trova risposte rapide alle domande più comuni
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Cerca nelle FAQ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-6 py-3 rounded-full text-sm font-semibold transition-all transform hover:scale-105 ${
                selectedCategory === category.id
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-purple-50 border border-gray-200 hover:border-purple-300'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Items */}
      <div className="space-y-4">
        {filteredFAQs.map(faq => (
          <div key={faq.id} className="bg-white border-2 border-purple-100 rounded-xl shadow-md hover:shadow-lg transition-all">
            <button
              onClick={() => toggleItem(faq.id)}
              className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-gradient-to-r hover:from-purple-50 hover:to-indigo-50 transition-all rounded-t-xl"
            >
              <span className="font-semibold text-gray-900 text-lg">{faq.question}</span>
              {openItems.has(faq.id) ? (
                <ChevronUp className="w-6 h-6 text-purple-600" />
              ) : (
                <ChevronDown className="w-6 h-6 text-purple-600" />
              )}
            </button>
            {openItems.has(faq.id) && (
              <div className="px-6 pb-5 border-t border-purple-100">
                <p className="text-gray-700 leading-relaxed pt-4 text-base">{faq.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredFAQs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Nessuna FAQ trovata per i criteri selezionati.</p>
        </div>
      )}
    </div>
  );
};

const HelpCenter: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const helpTopics: HelpTopic[] = [
    {
      id: 'getting-started',
      title: 'Inizia qui',
      description: 'Tutto quello che devi sapere per iniziare a usare ArtisticHub',
      icon: HelpCircle,
      category: 'getting-started'
    },
    {
      id: 'account',
      title: 'Gestione Account',
      description: 'Come gestire il tuo profilo e le impostazioni',
      icon: User,
      category: 'account'
    },
    {
      id: 'orders',
      title: 'Ordini e Tracciamento',
      description: 'Come effettuare ordini e seguirne lo stato',
      icon: Package,
      category: 'orders'
    },
    {
      id: 'payments',
      title: 'Pagamenti Sicuri',
      description: 'Metodi di pagamento e sicurezza delle transazioni',
      icon: CreditCard,
      category: 'payments'
    },
    {
      id: 'shipping',
      title: 'Spedizioni e Consegne',
      description: 'Informazioni su tempi e costi di spedizione',
      icon: Truck,
      category: 'shipping'
    },
    {
      id: 'returns',
      title: 'Resi e Rimborsi',
      description: 'Come restituire prodotti e ottenere rimborsi',
      icon: RotateCcw,
      category: 'returns'
    }
  ];

  const contactMethods = [
    {
      icon: MessageCircle,
      title: 'Chat Live',
      description: 'Disponibile 9:00-18:00',
      action: 'Inizia Chat',
      available: true
    },
    {
      icon: Mail,
      title: 'Email',
      description: 'support@artistichub.com',
      action: 'Invia Email',
      available: true
    },
    {
      icon: Phone,
      title: 'Telefono',
      description: '800-123-456',
      action: 'Chiama Ora',
      available: true
    }
  ];

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Centro Assistenza
        </h1>
        <p className="text-gray-700 text-xl font-medium">Siamo qui per aiutarti con qualsiasi domanda</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Help Topics */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Guide e Tutorial</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {helpTopics.map(topic => {
              const Icon = topic.icon;
              return (
                <div
                  key={topic.id}
                  onClick={() => setSelectedTopic(topic.id)}
                  className="p-6 bg-white border-2 border-purple-100 rounded-xl shadow-sm hover:shadow-xl transition-all cursor-pointer hover:border-purple-300 group"
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-lg flex items-center justify-center group-hover:from-purple-200 group-hover:to-indigo-200 transition-all">
                        <Icon className="w-6 h-6 text-purple-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">{topic.title}</h3>
                      <p className="text-gray-600 text-sm">{topic.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Methods */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Contattaci</h2>
          <div className="space-y-4">
            {contactMethods.map((method, index) => {
              const Icon = method.icon;
              return (
                <div
                  key={index}
                  className="p-5 bg-gradient-to-br from-white to-purple-50 border-2 border-purple-100 rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-6 h-6 text-purple-600" />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{method.title}</h3>
                      <p className="text-gray-600 text-sm">{method.description}</p>
                    </div>
                  </div>
                    <button className="mt-4 w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all font-semibold shadow-md hover:shadow-lg transform hover:scale-105 text-sm">
                    {method.action}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Quick Stats */}
          <div className="mt-8 p-6 bg-gradient-to-br from-purple-50 via-indigo-50 to-purple-50 rounded-xl border-2 border-purple-100 shadow-md">
            <h3 className="font-medium text-gray-900 mb-3">Statistiche Supporto</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Tempo risposta medio:</span>
                <span className="font-medium">2 ore</span>
              </div>
              <div className="flex justify-between">
                <span>Soddisfazione clienti:</span>
                <span className="font-medium">98%</span>
              </div>
              <div className="flex justify-between">
                <span>Problemi risolti:</span>
                <span className="font-medium">95%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { FAQ, HelpCenter };
