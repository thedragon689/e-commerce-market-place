import React from 'react';

interface DashboardProps {
  userEmail: string;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ userEmail, onLogout }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50">
      {/* Header con logout */}
      <div className="bg-white/90 backdrop-blur-md border-b border-purple-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">
                ArtistHub Dashboard
              </h1>
              <span className="text-sm text-gray-600">
                Benvenuto, {userEmail}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="px-6 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-lg text-sm font-semibold transition-all shadow-md hover:shadow-lg transform hover:scale-105"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* E-commerce Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Dashboard ArtistHub
          </h2>
          <p className="text-gray-600 text-lg">
            Gestisci il tuo account e i tuoi ordini
          </p>
        </div>

        {/* Placeholder per contenuto dashboard */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-purple-100 hover:border-purple-300 transition-all">
            <h3 className="text-xl font-bold text-gray-900 mb-2">I Tuoi Ordini</h3>
            <p className="text-gray-600">Visualizza e gestisci i tuoi ordini</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-purple-100 hover:border-purple-300 transition-all">
            <h3 className="text-xl font-bold text-gray-900 mb-2">I Tuoi Prodotti</h3>
            <p className="text-gray-600">Gestisci il tuo inventario</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-purple-100 hover:border-purple-300 transition-all">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Statistiche</h3>
            <p className="text-gray-600">Visualizza le tue statistiche di vendita</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;






