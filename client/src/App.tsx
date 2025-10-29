import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import { useUserEvents, useUserTracking, setupUserApiInterceptor } from './utils/userTracking';
import { useAdminEvents, useAdminTracking, setupAdminApiInterceptor } from './utils/adminTracking';
import { useTrackingUpdates } from './hooks/useTrackingUpdates';

// Layouts
import AdminLayout from './components/layouts/AdminLayout';
import AdminRoute from './components/auth/AdminRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PCLaptopPage from './pages/PCLaptopPage';
import SmartphonePage from './pages/SmartphonePage';
import TabletPage from './pages/TabletPage';
import AudioGamingPage from './pages/AudioGamingPage';
import AccessoriPCPage from './pages/AccessoriPCPage';
import ArtisticProductsPage from './pages/ArtisticProductsPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminGlobalDashboard from './pages/AdminGlobalDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminUsers from './pages/AdminUsers';
import AdminProducts from './pages/AdminProducts';
import UserHelpPage from '../pages/UserHelpPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import CasualSellerAdmin from './pages/CasualSellerAdmin';
import CompanyDashboard from './pages/CompanyDashboard';

function App() {
  const { checkAuth } = useAuthStore();

  // Initialize authentication
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Setup user tracking
  useUserEvents();
  useUserTracking();
  setupUserApiInterceptor();

  // Setup admin tracking
  useAdminEvents();
  useAdminTracking();
  setupAdminApiInterceptor();

  // Setup tracking updates
  useTrackingUpdates();

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Product Categories */}
          <Route path="/products" element={<ArtisticProductsPage />} />
          <Route path="/pc-laptop" element={<PCLaptopPage />} />
          <Route path="/smartphone" element={<SmartphonePage />} />
          <Route path="/tablet" element={<TabletPage />} />
          <Route path="/audio-gaming" element={<AudioGamingPage />} />
          <Route path="/accessori-pc" element={<AccessoriPCPage />} />
          
          {/* Cart and Checkout */}
          <Route path="/cart" element={<CartPage />} />
          <Route path="/order-confirmation/:id" element={<OrderConfirmationPage />} />
          
          {/* User Routes */}
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/profile/orders" element={<UserOrders />} />
          <Route path="/profile/notifications" element={<UserNotifications />} />
          <Route path="/help" element={<UserHelpPage />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <AdminRoute allowedRoles={['admin']}>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/global" element={
            <AdminRoute allowedRoles={['admin']}>
              <AdminLayout>
                <AdminGlobalDashboard />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/orders" element={
            <AdminRoute allowedRoles={['admin']}>
              <AdminLayout>
                <AdminOrders />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/users" element={
            <AdminRoute allowedRoles={['admin']}>
              <AdminLayout>
                <AdminUsers />
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/products" element={
            <AdminRoute allowedRoles={['admin']}>
              <AdminLayout>
                <AdminProducts />
              </AdminLayout>
            </AdminRoute>
          } />
          
          {/* Placeholder admin routes */}
          <Route path="/admin/inventory" element={
            <AdminRoute>
              <AdminLayout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900">Gestione Inventario</h1>
                  <p className="text-gray-600 mt-2">Funzionalità in sviluppo...</p>
                </div>
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/discounts" element={
            <AdminRoute>
              <AdminLayout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900">Gestione Sconti</h1>
                  <p className="text-gray-600 mt-2">Funzionalità in sviluppo...</p>
                </div>
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/returns" element={
            <AdminRoute>
              <AdminLayout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900">Gestione Resi</h1>
                  <p className="text-gray-600 mt-2">Funzionalità in sviluppo...</p>
                </div>
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/payments" element={
            <AdminRoute>
              <AdminLayout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900">Gestione Pagamenti</h1>
                  <p className="text-gray-600 mt-2">Funzionalità in sviluppo...</p>
                </div>
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/transactions" element={
            <AdminRoute>
              <AdminLayout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900">Transazioni</h1>
                  <p className="text-gray-600 mt-2">Funzionalità in sviluppo...</p>
                </div>
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/invoices" element={
            <AdminRoute>
              <AdminLayout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900">Fatture</h1>
                  <p className="text-gray-600 mt-2">Funzionalità in sviluppo...</p>
                </div>
              </AdminLayout>
            </AdminRoute>
          } />
          
          <Route path="/admin/settings" element={
            <AdminRoute>
              <AdminLayout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900">Impostazioni</h1>
                  <p className="text-gray-600 mt-2">Funzionalità in sviluppo...</p>
                </div>
              </AdminLayout>
            </AdminRoute>
          } />

          {/* Company Dashboard Routes */}
          <Route path="/company" element={
            <AdminRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </AdminRoute>
          } />
          
          <Route path="/company/products" element={
            <AdminRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </AdminRoute>
          } />
          
          <Route path="/company/orders" element={
            <AdminRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </AdminRoute>
          } />
          
          <Route path="/company/analytics" element={
            <AdminRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </AdminRoute>
          } />
          
          <Route path="/company/customers" element={
            <AdminRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </AdminRoute>
          } />
          
          <Route path="/company/settings" element={
            <AdminRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </AdminRoute>
          } />

          {/* Casual Seller Dashboard Routes */}
          <Route path="/casual-seller" element={
            <AdminRoute allowedRoles={['casual_seller']}>
              <CasualSellerAdmin />
            </AdminRoute>
          } />
          
          <Route path="/casual-seller/products" element={
            <AdminRoute allowedRoles={['casual_seller']}>
              <CasualSellerAdmin />
            </AdminRoute>
          } />
          
          <Route path="/casual-seller/orders" element={
            <AdminRoute allowedRoles={['casual_seller']}>
              <CasualSellerAdmin />
            </AdminRoute>
          } />
          
          <Route path="/casual-seller/analytics" element={
            <AdminRoute allowedRoles={['casual_seller']}>
              <CasualSellerAdmin />
            </AdminRoute>
          } />
          
          <Route path="/casual-seller/settings" element={
            <AdminRoute allowedRoles={['casual_seller']}>
              <CasualSellerAdmin />
            </AdminRoute>
          } />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
