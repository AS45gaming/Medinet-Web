import axios, { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Use environment variable with fallback to localhost backend
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const API_URL = BASE_URL.includes('/api/patients')
  ? BASE_URL.replace(/\/+$/, '')
  : `${BASE_URL.replace(/\/+$/, '')}${BASE_URL.includes('/api') ? '' : '/api'}/patients`;

// Define proper error interface
interface ApiError {
  message: string;
  error?: string;
  statusCode?: number;
}

// Define proper error response interface
interface AxiosErrorResponse {
  data?: ApiError;
  status?: number;
  statusText?: string;
}

// Attach token to every request
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axios.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/refresh-token`, {
            refreshToken,
          });

          const { token, refreshToken: newRefreshToken } = response.data;
          localStorage.setItem('token', token);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axios(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Interfaces
interface VerifyPayload {
  identifier: string;
  otp: string;
}

interface ResendVerificationPayload {
  email?: string;
  phone?: string;
}

interface RegisterPayload {
  fullName: string;
  email?: string;
  phone?: string;
  password: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Non-binary' | 'Other' | 'Prefer not to say';
}

interface LoginPayload {
  identifier: string;
  password: string;
}

interface OAuthPayload {
  email?: string;
  name: string;
  googleId?: string;
  facebookId?: string;
  profileImage?: string;
}

interface ForgotPasswordPayload {
  email: string;
}

interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

interface AuthResponse {
  token?: string;
  refreshToken?: string;
  patient?: {
    id: string;
    isVerified?: boolean;
    verificationChannel?: 'email' | 'phone';
    maskedValue?: string;
  };
  message?: string;
  verificationChannel?: 'email' | 'phone';
  maskedValue?: string;
  requireVerification?: boolean;
  masked?: string;
}

interface ProfileResponse {
  _id: string;
  fullName: string;
  email?: string;
  phone?: string;
  dateOfBirth: Date;
  gender: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Enhanced error handler with proper typing
const handleApiError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiError>;
    if (axiosError.response) {
      const message =
        axiosError.response.data?.message ||
        axiosError.response.data?.error ||
        `Request failed with status ${axiosError.response.status}`;
      throw new Error(message);
    } else if (axiosError.request) {
      throw new Error('No response from server. Please check your connection.');
    }
  }

  if (error instanceof Error) {
    throw new Error(error.message);
  }

  throw new Error('An unexpected error occurred');
};

// API functions
export const register = async (payload: RegisterPayload): Promise<AxiosResponse<AuthResponse>> => {
  try {
    console.log("Register payload:", payload);
    console.log("API URL:", `${API_URL}/register`);
    const { fullName, email, phone, password, dateOfBirth, gender } = payload;
    console.log("fullname:", fullName);
    return await axios.post(`${API_URL}/register`, {
      fullName,
      email,
      phone,
      password,
      dateOfBirth,
      gender,
    });
  } catch (error) {
    return handleApiError(error);
  }
};

export const verify = async (payload: VerifyPayload): Promise<AxiosResponse<AuthResponse>> => {
  try {
    console.log("Verifying OTP:", payload.otp);
    console.log("Identifier:", payload.identifier);
    console.log("API URL for verify:", `${API_URL}/verify-otp`);
    console.log("Request payload:", payload);

    const response = await axios.post(`${API_URL}/verify-otp`, payload);
    console.log("Verify API response:", response);
    console.log("Response data:", response.data);

    return response;
  } catch (error) {
    console.error("Verify API error:", error);
    return handleApiError(error);
  }
};

export const resendVerification = async (
  payload: ResendVerificationPayload
): Promise<AxiosResponse<{ message: string }>> => {
  try {
    return await axios.post(`${API_URL}/resend-otp`, payload);
  } catch (error) {
    return handleApiError(error);
  }
};

export const login = async (payload: LoginPayload): Promise<AxiosResponse<AuthResponse>> => {
  try {
    const response = await axios.post(`${API_URL}/login`, payload);
    return response;
  } catch (error: unknown) {
    const axiosError = error as AxiosError<ApiError>;
    console.error("Login error:", axiosError.response?.data || (error as Error).message);
    throw error;
  }
};

export const googleLogin = async (payload: OAuthPayload): Promise<AxiosResponse<AuthResponse>> => {
  try {
    return await axios.post(`${API_URL}/google-login`, payload);
  } catch (error) {
    return handleApiError(error);
  }
};

export const facebookLogin = async (payload: OAuthPayload): Promise<AxiosResponse<AuthResponse>> => {
  try {
    return await axios.post(`${API_URL}/facebook-login`, payload);
  } catch (error) {
    return handleApiError(error);
  }
};

export const forgotPassword = async (
  payload: ForgotPasswordPayload
): Promise<AxiosResponse<{ message: string }>> => {
  try {
    return await axios.post(`${API_URL}/forgot-password`, payload);
  } catch (error) {
    return handleApiError(error);
  }
};

export const resetPassword = async (
  token: string,
  newPassword: string
): Promise<AxiosResponse<{ message: string }>> => {
  try {
    return await axios.post(`${API_URL}/reset-password`, { token, newPassword });
  } catch (error) {
    return handleApiError(error);
  }
};

export const getProfile = async (): Promise<AxiosResponse<ProfileResponse>> => {
  try {
    return await axios.get(`${API_URL}/profile`);
  } catch (error) {
    return handleApiError(error);
  }
};

export const refreshToken = async (
  refreshToken: string
): Promise<AxiosResponse<{ token: string; refreshToken: string }>> => {
  try {
    return await axios.post(`${API_URL}/refresh-token`, { refreshToken });
  } catch (error) {
    return handleApiError(error);
  }
};

export const logout = async (): Promise<AxiosResponse<{ message: string }>> => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');

    if (!refreshToken) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      delete axios.defaults.headers.common['Authorization'];

      return {
        data: { message: 'Logged out successfully (no refresh token found)' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      };
    }

    const response = await axios.post(`${API_URL}/logout`, { refreshToken });

    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    delete axios.defaults.headers.common['Authorization'];

    return response;
  } catch (error: unknown) {
    console.error('Logout API error:', error);

    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    delete axios.defaults.headers.common['Authorization'];

    return {
      data: { message: 'Logged out successfully (client-side cleanup completed)' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as any
    };
  }
};