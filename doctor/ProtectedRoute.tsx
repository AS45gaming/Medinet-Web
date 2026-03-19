import { Navigate, Outlet, useLocation } from "react-router-dom";

/**
 * ProtectedRoute - JWT-based authentication guard
 * Checks for doctorToken in localStorage before allowing access to protected routes
 */
export const ProtectedRoute = () => {
  const location = useLocation();
  const token = localStorage.getItem('doctorToken');

  console.log('[ProtectedRoute] Current path:', location.pathname);
  console.log('[ProtectedRoute] Token check:', token ? `Token exists (${token.substring(0, 20)}...)` : 'NO TOKEN');

  // If no token exists, redirect to login page
  // Preserve the attempted location so we can redirect back after login
  if (!token) {
    console.log('[ProtectedRoute] No token, redirecting to /doctor/login');
    return <Navigate to="/doctor/login" state={{ from: location }} replace />;
  }

  console.log('[ProtectedRoute] Token valid, rendering protected content');
  // Token exists, render the protected content
  return <Outlet />;
};

/**
 * Hook to check if doctor is authenticated
 */
export const useIsAuthenticated = () => {
  const token = localStorage.getItem('doctorToken');
  return !!token;
};

export default ProtectedRoute;


