// API Configuration

// Normalize base URL to avoid accidental double prefixes like /api/patients/api/...
const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const API_BASE_URL = rawApiUrl
  .replace(/\/+$/, '')                  // remove trailing slash
  .replace(/\/api\/patients$/, '')      // strip hardcoded patient prefix if present
  .replace(/\/api$/, '');               // strip trailing /api if present

export const API_ENDPOINTS = {
  // Pharmacy endpoints
  pharmacy: {
    createRazorpayOrder: `${API_BASE_URL}/api/pharmacy/create-razorpay-order`,
    verifyPayment: `${API_BASE_URL}/api/pharmacy/verify-payment`,
    createOrder: `${API_BASE_URL}/api/pharmacy/orders`,
    getOrders: `${API_BASE_URL}/api/pharmacy/orders`,
    getOrderById: (orderId: string) => `${API_BASE_URL}/api/pharmacy/orders/${orderId}`,
    getOrderStatus: (orderId: string) => `${API_BASE_URL}/api/pharmacy/orders/${orderId}`,
  },
  
  // Patient endpoints
  patient: {
    register: `${API_BASE_URL}/api/patients/register`,
    login: `${API_BASE_URL}/api/patients/login`,
    profile: `${API_BASE_URL}/api/patients/profile`,
  },

  // Doctor endpoints
  doctor: {
    list: `${API_BASE_URL}/api/doctors`,
    details: (doctorId: string) => `${API_BASE_URL}/api/doctors/${doctorId}`,
  },

  // Appointment endpoints
  appointment: {
    book: `${API_BASE_URL}/api/appointments/book`,
    list: `${API_BASE_URL}/api/appointments`,
  },

  // Blood bank endpoints
  bloodBank: {
    request: `${API_BASE_URL}/api/blood-bank/request`,
    available: `${API_BASE_URL}/api/blood-bank/available`,
  },
};

export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_ID';

export default {
  API_BASE_URL,
  API_ENDPOINTS,
  RAZORPAY_KEY_ID,
};

