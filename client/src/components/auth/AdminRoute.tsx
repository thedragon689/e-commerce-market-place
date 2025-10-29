import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';

interface AdminRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Se non sono specificati ruoli permessi, usa i ruoli di default
  const defaultAllowedRoles = ['admin', 'company', 'casual_seller'];
  const roles = allowedRoles || defaultAllowedRoles;

  // Controlla se l'utente ha un ruolo permesso
  const hasAllowedRole = roles.includes(user?.role || '') || 
                       roles.includes(user?.userType || '');

  if (!hasAllowedRole) {
    // Redirect basato sul ruolo dell'utente
    if (user?.role === 'admin' || user?.userType === 'admin') {
      return <Navigate to="/admin" replace />;
    } else if (user?.role === 'company' || user?.userType === 'company') {
      return <Navigate to="/company" replace />;
    } else if (user?.role === 'casual_seller' || user?.userType === 'casual_seller') {
      return <Navigate to="/casual-seller" replace />;
    } else {
      return <Navigate to="/" replace />;
    }
  }

  // Controlla se l'utente sta accedendo alla route corretta per il suo ruolo
  const currentPath = location.pathname;
  
  if (user?.role === 'company' || user?.userType === 'company') {
    if (!currentPath.startsWith('/company') && !currentPath.startsWith('/admin')) {
      return <Navigate to="/company" replace />;
    }
  } else if (user?.role === 'casual_seller' || user?.userType === 'casual_seller') {
    if (!currentPath.startsWith('/casual-seller') && !currentPath.startsWith('/admin')) {
      return <Navigate to="/casual-seller" replace />;
    }
  }

  return <>{children}</>;
};

export default AdminRoute;

