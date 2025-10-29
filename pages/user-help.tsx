import React, { useState } from 'react';
import { FAQ, HelpCenter } from '../components/FAQ';
import { HelpCircle, MessageCircle, ArrowLeft } from 'lucide-react';

const UserHelpPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'help' | 'faq'>('help');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-700 to-purple-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.history.back()}
                className="flex items-center text-white/80 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Indietro
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <HelpCircle className="w-7 h-7 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-white">Centro Assistenza</h1>
              </div>
            </div>
            
            {/* Section Toggle */}
            <div className="flex bg-white/20 backdrop-blur-sm rounded-xl p-1">
              <button
                onClick={() => setActiveSection('help')}
                className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all ${
                  activeSection === 'help'
                    ? 'bg-white text-purple-600 shadow-lg'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                <MessageCircle className="w-4 h-4 mr-2 inline" />
                Assistenza
              </button>
              <button
                onClick={() => setActiveSection('faq')}
                className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all ${
                  activeSection === 'faq'
                    ? 'bg-white text-purple-600 shadow-lg'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                <HelpCircle className="w-4 h-4 mr-2 inline" />
                FAQ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-12 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeSection === 'help' ? <HelpCenter /> : <FAQ />}
        </div>
      </div>

      {/* Quick Contact Footer */}
      <div className="bg-gradient-to-br from-purple-50 via-indigo-50 to-purple-100 border-t border-purple-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Non hai trovato quello che cercavi?
            </h3>
            <p className="text-gray-700 mb-8">
              Il nostro team di supporto è sempre pronto ad aiutarti
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:scale-105">
                Contatta Supporto
              </button>
              <button className="px-8 py-4 bg-white border-2 border-purple-600 text-purple-600 rounded-xl hover:bg-purple-50 transition-all font-semibold shadow-md hover:shadow-lg">
                Invia Feedback
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserHelpPage;


