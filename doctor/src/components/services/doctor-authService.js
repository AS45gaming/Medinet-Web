import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Add request interceptor to include token in headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('doctorToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const registerDoctor = async (doctorData) => {
  try {
    const response = await api.post('/api/doctors/register', doctorData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Registration failed' };
  }
};

export const loginDoctor = async (email, password) => {
  try {
    const response = await api.post('/api/doctors/login', { email, password });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Login failed' };
  }
};

export const verifyEmail = async (token) => {
  try {
    const response = await api.post('/api/doctors/verify-email', { token });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Email verification failed' };
  }
};

export const forgotPassword = async (email) => {
  try {
    const response = await api.post('/api/doctors/forgot-password', { email });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Password reset request failed' };
  }
};

export const resetPassword = async (token, password) => {
  try {
    const response = await api.post('/api/doctors/reset-password', { token, password });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Password reset failed' };
  }
};

export const getCurrentDoctor = async () => {
  try {
    const response = await api.get('/api/doctors/me');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch doctor profile' };
  }
};