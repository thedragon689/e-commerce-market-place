import React, { useState } from 'react';
import { FAQ, HelpCenter } from '../components/FAQ';
import { HelpCircle, MessageCircle, ArrowLeft } from 'lucide-react';

const UserHelpPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'help' | 'faq'>('help');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.history.back()}
                className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Indietro
              </button>
              <div className="flex items-center space-x-2">
                <HelpCircle className="w-8 h-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-900">Centro Assistenza</h1>
              </div>
            </div>
            
            {/* Section Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setActiveSection('help')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'help'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <MessageCircle className="w-4 h-4 mr-2 inline" />
                Assistenza
              </button>
              <button
                onClick={() => setActiveSection('faq')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === 'faq'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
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
      <div className="py-8">
        {activeSection === 'help' ? <HelpCenter /> : <FAQ />}
      </div>

      {/* Quick Contact Footer */}
      <div className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Non hai trovato quello che cercavi?
            </h3>
            <p className="text-gray-600 mb-6">
              Il nostro team di supporto è sempre pronto ad aiutarti
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium">
                Contatta Supporto
              </button>
              <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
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



