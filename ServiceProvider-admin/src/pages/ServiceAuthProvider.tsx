
// ServiceAuthProvider.tsx — Upgraded Auth Context
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

export interface ServiceProvider {
  id: string;
  organizationName: string;
  organizationType: string;
  workRole: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  isVerified?: boolean;
  createdAt: string;
  token: string;
}

export interface ServiceAuthContextType {
  provider: ServiceProvider | null;
  login: (
    email: string,
    password: string,
    uniqueToken: string
  ) => Promise<{ success: boolean; data?: any; error?: string }>;
  logout: () => void;
  isLoading: boolean;
  fetchProfile: () => Promise<void>;
}

export const ServiceAuthContext = createContext<ServiceAuthContextType | null>(null);

// Organization type → dashboard route mapping
export const DASHBOARD_ROUTES: Record<string, string> = {
  hospital: '/Hospital-dashboard',
  clinic: '/Clinic-admin',
  nursing: '/Nursing-Admin',
  pharmacy: '/Pharamacy-admin',
  lab: '/LAB-admin',
};

export const getDashboardRoute = (organizationType: string): string => {
  return DASHBOARD_ROUTES[organizationType] || '/service-provider-dashboard';
};

export const ServiceAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_REACT_APP_API_URL || `http://${window.location.hostname}:4000`;

  const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
  });

  // Attach token to every request
  axiosInstance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('sp_token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Handle 401 responses globally
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token expired or invalid — auto-logout
        console.warn('🔐 Token expired or invalid, logging out...');
        logout();
      }
      return Promise.reject(error);
    }
  );

  // ─────────────────────────────────────────────────────
  // Initialize: Restore session from localStorage
  // ─────────────────────────────────────────────────────
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('sp_token');
      const storedProvider = localStorage.getItem('sp_provider');
      const loginTime = localStorage.getItem('sp_loginTime');

      if (token && storedProvider && loginTime) {
        const currentTime = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;

        if (currentTime - parseInt(loginTime) < twentyFourHours) {
          // Session is still valid
          const providerData = JSON.parse(storedProvider);
          setProvider(providerData);

          // Optionally re-fetch from backend to get fresh data
          try {
            const response = await axiosInstance.get('/api/services/profile');
            if (response.data?.success && response.data?.data) {
              const freshData = response.data.data;
              const updatedProvider: ServiceProvider = {
                ...providerData,
                organizationName: freshData.organizationName,
                organizationType: freshData.organizationType,
                workRole: freshData.workRole,
                email: freshData.email,
                phone: freshData.phone,
                address: freshData.address || '',
                city: freshData.city || '',
                state: freshData.state || '',
                country: freshData.country || '',
                isVerified: freshData.isVerified,
              };
              setProvider(updatedProvider);
              localStorage.setItem('sp_provider', JSON.stringify(updatedProvider));

              // Keep organizationType in sync
              localStorage.setItem('sp_organizationType', freshData.organizationType);
              localStorage.setItem('sp_organizationName', freshData.organizationName);
              localStorage.setItem('sp_email', freshData.email);
            }
          } catch (error) {
            console.warn('Failed to refresh profile, using cached data');
          }
        } else {
          // Session expired
          logout();
        }
      }

      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  // ─────────────────────────────────────────────────────
  // Login
  // ─────────────────────────────────────────────────────
  const login = async (email: string, password: string, uniqueToken: string) => {
    setIsLoading(true);
    try {
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedToken = uniqueToken.trim();

      const response = await axiosInstance.post('/api/services/login', {
        email: trimmedEmail,
        password,
        uniqueToken: trimmedToken || undefined,
      });

      const result = response.data;

      if (response.status === 200 && result.success) {
        const token = result.data?.token || result.token;
        const data = result.data;

        // ── Store in localStorage ──
        localStorage.setItem('sp_token', token);
        localStorage.setItem('sp_loginTime', Date.now().toString());
        localStorage.setItem('sp_organizationType', data.organizationType);
        localStorage.setItem('sp_organizationName', data.organizationName);
        localStorage.setItem('sp_email', data.email);

        // Legacy keys for backward compatibility
        localStorage.setItem('authToken', token);
        localStorage.setItem('loginTime', Date.now().toString());

        // Build provider data
        const providerData: ServiceProvider = {
          id: data.providerId || data.id,
          organizationName: data.organizationName,
          organizationType: data.organizationType,
          workRole: data.workRole || 'Admin',
          email: data.email,
          phone: data.phone || '',
          address: data.address || '',
          city: data.city || '',
          state: data.state || '',
          country: data.country || '',
          isVerified: data.isVerified,
          createdAt: new Date().toISOString(),
          token,
        };

        setProvider(providerData);
        localStorage.setItem('sp_provider', JSON.stringify(providerData));

        // Legacy key
        localStorage.setItem('service_provider', JSON.stringify(providerData));

        return {
          success: true,
          data: {
            organizationType: data.organizationType,
            organizationName: data.organizationName,
            email: data.email,
          },
        };
      }

      return { success: false, error: result.message || 'Invalid credentials' };
    } catch (error) {
      let errorMessage = 'An error occurred';
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || errorMessage;
      }
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────
  // Fetch fresh profile from backend
  // ─────────────────────────────────────────────────────
  const fetchProfile = async () => {
    try {
      const response = await axiosInstance.get('/api/services/profile');
      if (response.data?.success && response.data?.data) {
        const freshData = response.data.data;
        const token = localStorage.getItem('sp_token') || '';

        const updatedProvider: ServiceProvider = {
          id: freshData.providerId || provider?.id || '',
          organizationName: freshData.organizationName,
          organizationType: freshData.organizationType,
          workRole: freshData.workRole,
          email: freshData.email,
          phone: freshData.phone || '',
          address: freshData.address || '',
          city: freshData.city || '',
          state: freshData.state || '',
          country: freshData.country || '',
          isVerified: freshData.isVerified,
          createdAt: freshData.createdAt || new Date().toISOString(),
          token,
        };

        setProvider(updatedProvider);
        localStorage.setItem('sp_provider', JSON.stringify(updatedProvider));
        localStorage.setItem('sp_organizationType', freshData.organizationType);
        localStorage.setItem('sp_organizationName', freshData.organizationName);
        localStorage.setItem('sp_email', freshData.email);
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  // ─────────────────────────────────────────────────────
  // Logout
  // ─────────────────────────────────────────────────────
  const logout = () => {
    setProvider(null);

    // Clear all auth-related localStorage keys
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_provider');
    localStorage.removeItem('sp_loginTime');
    localStorage.removeItem('sp_organizationType');
    localStorage.removeItem('sp_organizationName');
    localStorage.removeItem('sp_email');

    // Legacy keys
    localStorage.removeItem('service_provider');
    localStorage.removeItem('authToken');
    localStorage.removeItem('loginTime');
  };

  return (
    <ServiceAuthContext.Provider value={{ provider, login, logout, isLoading, fetchProfile }}>
      {children}
    </ServiceAuthContext.Provider>
  );
};

export const useServiceAuth = () => {
  const context = useContext(ServiceAuthContext);
  if (!context) throw new Error('useServiceAuth must be used within ServiceAuthProvider');
  return context;
};