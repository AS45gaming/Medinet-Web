
const NODE_API_BASE_URL = 'http://localhost:4000/api';
const CHAT_API_BASE_URL = 'http://localhost:5001/api';
const CHAT_ROOT_URL = 'http://localhost:5001';

// Types for area alerts
export interface AreaAlert {
  _id: string;
  area: string;
  city: string;
  region: string;
  district: string;
  primarySymptoms: string[];
  possibleDiseases: Array<{
    disease: string;
    confidence: number;
    matchingSymptoms: number;
    totalSymptoms: number;
  }>;
  reportCount: number;
  userCount: number;
  alertLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  spikeLevel: 'NO_SPIKE' | 'LOW_SPIKE' | 'MEDIUM_SPIKE' | 'HIGH_SPIKE';
  status: 'active' | 'resolved' | 'archived';
  firstReported: string;
  lastReported: string;
  resolvedAt?: string;
  similarityScore: number;
}

export interface AreaStats {
  area: string;
  city: string;
  region: string;
  totalReports: number;
  uniqueUserCount: number;
  spikeLevel: string;
}

export interface AreaAlertStats {
  active_area_alerts: number;
  total_conversations: number;
  area_stats: AreaStats[];
  alerts: AreaAlert[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errorType?: string;
}

// Enhanced fetch wrapper with timeout and retry logic
const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  timeout: number = 45000, // Increased to 45s for medical AI
  retries: number = 2
): Promise<Response> => {
  let lastError: any;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.warn(`Request to ${url} timed out after ${timeout}ms. Attempt: ${attempt + 1}/${retries + 1}`);
      controller.abort();
    }, timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle server-side errors that don't throw in fetch
      if (!response.ok && attempt < retries && response.status >= 500) {
        console.warn(`Server error ${response.status} on attempt ${attempt + 1}. Retrying...`);
        continue;
      }

      return response;
    } catch (error: any) {
      clearTimeout(timeoutId);
      lastError = error;

      const isTimeout = error.name === 'AbortError';
      const isNetworkError = error instanceof TypeError;

      if ((isTimeout || isNetworkError) && attempt < retries) {
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`Fetch attempt ${attempt + 1} failed. Retrying in ${delay}ms...`);
        await new Promise(r => setTimeout(r, delay));
        continue;
      }

      break;
    }
  }
  throw lastError;
};

// Generic API error handler
const handleApiError = (error: any, defaultMessage: string) => {
  console.error('API Error:', error);

  if (error.name === 'AbortError') {
    return {
      success: false,
      message: 'Request timeout. Please try again.',
      errorType: 'TIMEOUT_ERROR'
    };
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    return {
      success: false,
      message: 'Cannot connect to medical server.',
      errorType: 'CONNECTION_ERROR'
    };
  }

  return {
    success: false,
    message: defaultMessage,
    errorType: 'NETWORK_ERROR'
  };
};

// Area Alert API Functions
export const areaAlertAPI = {
  // Get area-wise alert statistics
  getAreaAlertStats: async (): Promise<ApiResponse<AreaAlertStats>> => {
    try {
      console.log('API: Fetching area alert stats...');

      const response = await fetchWithTimeout(`${NODE_API_BASE_URL}/chat/alerts`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API: Area alert stats response:', data);

      if (data.success) {
        return { success: true, data: data.data };
      } else {
        return {
          success: false,
          error: data.error || 'Failed to fetch area alert stats',
          message: data.message
        };
      }
    } catch (error) {
      console.error('API: Area alert stats error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error fetching area alerts',
        message: 'Failed to fetch area alert statistics'
      };
    }
  },

  // Get all area alerts with optional status filter
  getAreaAlerts: async (status?: string): Promise<ApiResponse<AreaAlert[]>> => {
    try {
      console.log('API: Fetching area alerts...');

      let url = `${NODE_API_BASE_URL}/area-alerts`;
      if (status) {
        url += `?status=${status}`;
      }

      const response = await fetchWithTimeout(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API: Area alerts response:', data);

      if (data.success) {
        return { success: true, data: data.data };
      } else {
        return {
          success: false,
          error: data.error || 'Failed to fetch area alerts',
          message: data.message
        };
      }
    } catch (error) {
      console.error('API: Area alerts error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error fetching area alerts',
        message: 'Failed to fetch area alerts'
      };
    }
  },

  resolveAreaAlert: async (alertId: string): Promise<ApiResponse<AreaAlert>> => {
    try {
      console.log('API: Resolving area alert:', alertId);

      const response = await fetchWithTimeout(`${NODE_API_BASE_URL}/area-alerts/${alertId}/resolve`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API: Resolve alert response:', data);

      if (data.success) {
        return { success: true, data: data.data };
      } else {
        return {
          success: false,
          error: data.error || 'Failed to resolve alert',
          message: data.message
        };
      }
    } catch (error) {
      console.error('API: Resolve alert error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error resolving alert',
        message: 'Failed to resolve area alert'
      };
    }
  },

  getAreaConversations: async (area?: string, limit: number = 50): Promise<ApiResponse<any[]>> => {
    try {
      let url = `${NODE_API_BASE_URL}/chat/conversations?limit=${limit}`;
      if (area) {
        url += `&area=${encodeURIComponent(area)}`;
      }

      console.log('API: Fetching area conversations:', url);

      const response = await fetchWithTimeout(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API: Area conversations response:', data);

      if (data.success) {
        return { success: true, data: data.data };
      } else {
        return {
          success: false,
          error: data.error || 'Failed to fetch conversations',
          message: data.message
        };
      }
    } catch (error) {
      console.error('API: Area conversations error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error fetching conversations',
        message: 'Failed to fetch area conversations'
      };
    }
  },

  getDiseaseStats: async (): Promise<ApiResponse<any>> => {
    try {
      console.log('API: Fetching disease stats...');

      const response = await fetchWithTimeout(`${NODE_API_BASE_URL}/chat/alerts`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API: Disease stats response:', data);

      if (data.success) {
        return { success: true, data: data.data };
      } else {
        return {
          success: false,
          error: data.error || 'Failed to fetch disease stats',
          message: data.message
        };
      }
    } catch (error) {
      console.error('API: Disease stats error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error fetching disease stats',
        message: 'Failed to fetch disease statistics'
      };
    }
  }
};

export const chatAPI = {
  // Send message to chatbot
  sendMessage: async (question: string, userLocation?: any): Promise<ApiResponse> => {
    try {
      console.log('API: Sending chat message...');

      const response = await fetchWithTimeout(`${NODE_API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          userLocation,
          userId: localStorage.getItem('userId') || 'guest',
          language: localStorage.getItem('userLanguage') || 'en'
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API: Chat response:', data);

      return { success: true, data, message: data.answer };
    } catch (error) {
      console.error('API: Chat error:', error);
      return handleApiError(error, 'Failed to send chat message');
    }
  },


  enhancedChat: async (question: string, userLocation?: any): Promise<ApiResponse> => {
    try {
      console.log('API: Sending enhanced chat message...');

      const response = await fetchWithTimeout(`${NODE_API_BASE_URL}/chat/enhanced-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          userLocation,
          userId: localStorage.getItem('userId') || 'guest'
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data, message: data.answer };
    } catch (error) {
      console.error('API: Enhanced chat error:', error);
      return handleApiError(error, 'Failed to process medical analysis');
    }
  },

  analyzeVision: async (imageData: string, isSkinAnalysis: boolean = true): Promise<ApiResponse> => {
    try {
      console.log('API: Sending vision analysis request...');

      const endpoint = isSkinAnalysis ? '/api/chat/vision' : '/api/prescription/analyze';
      const response = await fetchWithTimeout(`${CHAT_ROOT_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_data: imageData,
          userId: localStorage.getItem('userId') || 'guest'
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data, message: data.answer || data.analysis || data.explanation };
    } catch (error) {
      console.error('API: Vision analysis error:', error);
      return handleApiError(error, 'Failed to analyze medical image');
    }
  },


  uploadPDF: async (file: File): Promise<ApiResponse> => {
    try {
      console.log('API: Uploading PDF...');

      const formData = new FormData();
      formData.append('file', file); // Python backend expects 'file'

      const response = await fetch(`${CHAT_ROOT_URL}/api/chat/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API: PDF upload response:', data);

      return { success: true, data, message: data.message };
    } catch (error) {
      console.error('API: PDF upload error:', error);
      return handleApiError(error, 'Failed to upload PDF file');
    }
  },


  healthCheck: async (): Promise<ApiResponse> => {
    try {
      console.log('API: Checking chatbot health...');

      const response = await fetchWithTimeout(`${NODE_API_BASE_URL}/chat/health`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API: Health check response:', data);

      return { success: true, data };
    } catch (error) {
      console.error('API: Health check error:', error);
      return handleApiError(error, 'Failed to check chatbot health');
    }
  },

  pathologyAnalyzeFile: async (file: File, userId?: string): Promise<ApiResponse> => {
    try {
      console.log('🔬 API: Uploading pathology report for tumor detection:', file.name);

      const formData = new FormData();
      formData.append('file', file);
      if (userId) formData.append('userId', userId);

      const response = await fetch(`${CHAT_ROOT_URL}/api/pathology/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('🔬 API: Pathology analysis response:', data);
      return { success: data.success !== false, data, message: data.verdict_label };
    } catch (error) {
      console.error('API: Pathology file analysis error:', error);
      return handleApiError(error, 'Failed to analyze pathology report');
    }
  },


  pathologyAnalyzeText: async (reportText: string, userId?: string): Promise<ApiResponse> => {
    try {
      console.log('🔬 API: Sending pathology report text for analysis...');

      const response = await fetchWithTimeout(`${CHAT_ROOT_URL}/api/pathology/analyze-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_text: reportText, userId }),
      }, 30000);
      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('🔬 API: Pathology text analysis response:', data);
      return { success: data.success !== false, data, message: data.verdict_label };
    } catch (error) {
      console.error('API: Pathology text analysis error:', error);
      return handleApiError(error, 'Failed to analyze pathology report text');
    }
  },


  pathologyModelInfo: async (): Promise<ApiResponse> => {
    try {
      const response = await fetchWithTimeout(`${CHAT_ROOT_URL}/api/pathology/info`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('API: Pathology model info error:', error);
      return handleApiError(error, 'Failed to get pathology model info');
    }
  },
};

export default {
  areaAlerts: areaAlertAPI,
  chat: chatAPI
};