import React from 'react';
import { Navigate } from 'react-router-dom';
import { useServiceAuth } from '../../pages/ServiceAuthProvider';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { provider, isLoading } = useServiceAuth();

  // Check for token in localStorage as primary verification
  const token = localStorage.getItem('sp_token') || localStorage.getItem('authToken');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-900">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-400 border-t-transparent"></div>
          <p className="text-slate-400 text-sm animate-pulse">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  // If no token exists at all, redirect to login immediately
  if (!token) {
    console.log('ProtectedRoute — No token found, redirecting to login');
    return <Navigate to="/service-provider-login" replace />;
  }

  // If provider context is not yet populated but token exists,
  // show loading (the ServiceAuthProvider useEffect will populate it)
  if (!provider && token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-900">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-400 border-t-transparent"></div>
          <p className="text-slate-400 text-sm animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Authenticated — render children
  return <>{children}</>;
};

export default ProtectedRoute;
