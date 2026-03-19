// API Configuration for ServiceProvider-admin
// Centralized configuration for all API and Socket connections

// Main API URL - deployed backend
export const API_URL = import.meta.env.VITE_API_URL || 'https://medinet-website-1.onrender.com';

// Socket URL - same as API URL
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://medinet-website-1.onrender.com';

// Legacy admin API (if different)
export const ADMIN_API_URL = import.meta.env.VITE_ADMIN_API_URL || 'https://medinet-website-1.onrender.com';

// Helper function to get full API endpoint
export const getApiEndpoint = (path: string): string => {
    const baseUrl = API_URL.endsWith('/') ? API_URL.slice(0, -1) : API_URL;
    const endpoint = path.startsWith('/') ? path : `/${path}`;
    return `${baseUrl}${endpoint}`;
};

// Export for backward compatibility
export default {
    API_URL,
    SOCKET_URL,
    ADMIN_API_URL,
    getApiEndpoint,
};
