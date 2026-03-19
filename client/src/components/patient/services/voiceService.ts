/**
 * Enhanced Voice Service with Real-Time WebSocket Support
 * Supports streaming voice conversations with AI
 */

const VITE_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
// PYTHON_API_URL points to the Node.js proxy layer at /api/voice
const PYTHON_API_URL = `${VITE_API_URL}/api/voice`;
// WebSocket connects through the Node.js server which proxies to Python FastAPI
const WS_BASE = VITE_API_URL.replace(/^http/, 'ws');
const WEBSOCKET_URL = `${WS_BASE}/ws/voice`;

export interface VoiceTranscription {
  success: boolean;
  original_text: string;
  detected_language: string;
  language_name: string;
  english_translation: string;
}

export interface VoiceResponse {
  success: boolean;
  audio_url?: string;
  error?: string;
}

export interface SupportedLanguages {
  [key: string]: string;
}

export interface EmotionAnalysis {
  primary_emotion: string;
  emotions: {
    anxiety: number;
    depression: number;
    stress: number;
    sadness: number;
    anger: number;
    joy: number;
    neutral: number;
  };
  severity: "low" | "moderate" | "high" | "critical";
  risk_level: number;
  recommendations: string[];
}

export interface AIResponse {
  text: string;
  technique: string;
  follow_up: string[];
  resources: string[];
  is_crisis: boolean;
  emotion: EmotionAnalysis;
  audio_base64?: string;
}

export interface RealTimeMessage {
  type: string;
  [key: string]: any;
}

export type MessageCallback = (message: RealTimeMessage) => void;
export type StatusCallback = (status: 'connected' | 'disconnected' | 'error' | 'processing') => void;

class VoiceService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;

  // WebSocket for real-time communication
  private websocket: WebSocket | null = null;
  private messageCallbacks: MessageCallback[] = [];
  private statusCallbacks: StatusCallback[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  /**
   * Check if WebSocket is connected
   */
  isWebSocketConnected(): boolean {
    return this.websocket !== null && this.websocket.readyState === WebSocket.OPEN;
  }

  /**
   * Connect to real-time WebSocket
   */
  async connectWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isWebSocketConnected()) {
        resolve();
        return;
      }

      try {
        const token = localStorage.getItem('token');
        const urlWithAuth = `${WEBSOCKET_URL}?token=${token || ''}`;
        this.websocket = new WebSocket(urlWithAuth);

        this.websocket.onopen = () => {
          console.log('🌐 WebSocket connected for real-time voice');
          this.reconnectAttempts = 0;
          this.notifyStatusChange('connected');
          resolve();
        };

        this.websocket.onmessage = async (event) => {
          try {
            let data = event.data;
            if (data instanceof Blob) {
              data = await data.text();
            }
            const message = JSON.parse(data);
            this.notifyMessageReceived(message);
          } catch (e) {
            console.error('Failed to parse WebSocket message:', e);
          }
        };

        this.websocket.onclose = () => {
          console.log('🔌 WebSocket disconnected');
          this.notifyStatusChange('disconnected');
          this.attemptReconnect();
        };

        this.websocket.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.notifyStatusChange('error');
          reject(error);
        };

      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Disconnect WebSocket
   */
  disconnectWebSocket(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }
  }

  /**
   * Send interrupt signal to stop AI speaking/processing
   */
  sendInterrupt(): void {
    if (this.isWebSocketConnected() && this.websocket) {
      this.websocket.send(JSON.stringify({ type: 'interrupt' }));
    }
  }

  /**
   * Attempt to reconnect WebSocket
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

    this.reconnectTimeout = setTimeout(() => {
      this.connectWebSocket().catch(() => {
        // Reconnection failed, will try again if attempts remain
      });
    }, 2000 * this.reconnectAttempts);
  }

  /**
   * Subscribe to WebSocket messages
   */
  onMessage(callback: MessageCallback): () => void {
    this.messageCallbacks.push(callback);
    return () => {
      this.messageCallbacks = this.messageCallbacks.filter(cb => cb !== callback);
    };
  }

  /**
   * Subscribe to WebSocket status changes
   */
  onStatusChange(callback: StatusCallback): () => void {
    this.statusCallbacks.push(callback);
    return () => {
      this.statusCallbacks = this.statusCallbacks.filter(cb => cb !== callback);
    };
  }

  /**
   * Notify message subscribers
   */
  private notifyMessageReceived(message: RealTimeMessage): void {
    this.messageCallbacks.forEach(callback => {
      try {
        callback(message);
      } catch (e) {
        console.error('Message callback error:', e);
      }
    });
  }

  /**
   * Notify status subscribers
   */
  private notifyStatusChange(status: 'connected' | 'disconnected' | 'error' | 'processing'): void {
    this.statusCallbacks.forEach(callback => {
      try {
        callback(status);
      } catch (e) {
        console.error('Status callback error:', e);
      }
    });
  }

  /**
   * Send message through WebSocket
   */
  sendWebSocketMessage(message: RealTimeMessage): void {
    if (this.isWebSocketConnected()) {
      this.websocket!.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, message not sent:', message);
    }
  }

  /**
   * Start streaming audio recording for real-time voice
   */
  async startStreamingRecording(
    onAudioChunk: (chunk: Blob) => void,
    options?: {
      mimeType?: string;
      timeslice?: number;
    }
  ): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      // Try to use audio/webm or audio/wav
      const mimeTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/wav'
      ];

      let selectedMimeType = options?.mimeType || '';
      if (!selectedMimeType) {
        for (const mimeType of mimeTypes) {
          if (MediaRecorder.isTypeSupported(mimeType)) {
            selectedMimeType = mimeType;
            console.log(`🎤 Using MIME type: ${mimeType}`);
            break;
          }
        }
      }

      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: selectedMimeType || undefined
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          onAudioChunk(event.data);
        }
      };

      // Start recording with timeslice for streaming (100ms chunks)
      this.mediaRecorder.start(options?.timeslice || 100);
      console.log('🎤 Streaming recording started...');

    } catch (error) {
      console.error('Failed to start streaming recording:', error);
      throw new Error('Microphone access denied or unavailable');
    }
  }

  /**
   * Send audio chunk to WebSocket
   */
  sendAudioChunk(blob: Blob): void {
    if (!this.isWebSocketConnected()) return;

    // Convert blob to base64 and send
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Audio = (reader.result as string).split(',')[1];
      this.sendWebSocketMessage({
        type: 'audio',
        data: base64Audio,
        timestamp: Date.now()
      });
    };
    reader.readAsDataURL(blob);
  }

  /**
   * Signal end of audio stream
   */
  sendAudioEnd(): void {
    this.sendWebSocketMessage({
      type: 'audio_done',
      timestamp: Date.now()
    });
  }

  /**
   * Send text message through WebSocket
   */
  sendTextMessage(text: string): void {
    this.sendWebSocketMessage({
      type: 'text',
      text: text,
      timestamp: Date.now()
    });
  }

  /**
   * Start recording audio from microphone (legacy method)
   */
  async startRecording(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,  // Mono
          sampleRate: 16000  // 16kHz for speech
        }
      });

      // Try to use audio/webm or audio/wav
      const options: MediaRecorderOptions = {};
      const mimeTypes = [
        'audio/webm',
        'audio/webm;codecs=opus',
        'audio/ogg;codecs=opus',
        'audio/wav'
      ];

      for (const mimeType of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mimeType)) {
          options.mimeType = mimeType;
          console.log(`🎤 Using MIME type: ${mimeType}`);
          break;
        }
      }

      this.mediaRecorder = new MediaRecorder(this.stream, options);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start();
      console.log('🎤 Recording started...');
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw new Error('Microphone access denied or unavailable');
    }
  }

  /**
   * Stop recording and get audio blob
   */
  async stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No active recording'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        // Use the recorded MIME type
        const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
        const audioBlob = new Blob(this.audioChunks, { type: mimeType });

        console.log('🎤 Recording stopped');
        console.log('   Size:', audioBlob.size, 'bytes');
        console.log('   Type:', audioBlob.type);

        // Stop all tracks
        if (this.stream) {
          this.stream.getTracks().forEach(track => track.stop());
        }

        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  /**
   * Transcribe audio to text with language detection
   */
  async transcribeAudio(audioBlob: Blob, language?: string): Promise<VoiceTranscription> {
    try {
      // Determine file extension from MIME type
      let filename = 'recording.webm';
      if (audioBlob.type.includes('wav')) {
        filename = 'recording.wav';
      } else if (audioBlob.type.includes('ogg')) {
        filename = 'recording.ogg';
      } else if (audioBlob.type.includes('mp3')) {
        filename = 'recording.mp3';
      }

      console.log(`📤 Uploading audio: ${filename} (${audioBlob.size} bytes)`);

      const formData = new FormData();
      formData.append('audio', audioBlob, filename);
      if (language) {
        formData.append('language', language);
      }

      const response = await fetch(`${PYTHON_API_URL}/transcribe`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Transcription failed');
      }

      const result = await response.json();
      console.log('✅ Transcription result:', result);
      return result;
    } catch (error: any) {
      console.error('❌ Transcription error:', error);
      throw error;
    }
  }

  /**
   * Convert text to speech
   */
  async textToSpeech(text: string, language: string = 'en'): Promise<VoiceResponse> {
    try {
      const response = await fetch(`${PYTHON_API_URL}/synthesize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, language }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Speech synthesis failed');
      }

      const result = await response.json();
      console.log('🔊 Speech generated for language:', language);
      return result;
    } catch (error: any) {
      console.error('TTS error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get supported languages
   */
  async getSupportedLanguages(): Promise<SupportedLanguages> {
    try {
      const response = await fetch(`${PYTHON_API_URL}/languages`, {
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      const data = await response.json();

      if (data.success) {
        return data.languages;
      }
      return {};
    } catch (error) {
      // Silently handle the error - return empty languages object
      // This prevents console errors when the voice server is not running
      return {};
    }
  }

  /**
   * Complete voice chat flow
   */
  async voiceChat(audioBlob: Blob, userId?: string, language?: string): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      if (language) {
        formData.append('language', language);
      }
      if (userId) {
        formData.append('userId', userId);
      }

      const response = await fetch(`${PYTHON_API_URL}/chat`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Voice chat failed');
      }

      const result = await response.json();
      console.log('✅ Voice chat result:', result);
      return result;
    } catch (error: any) {
      console.error('Voice chat error:', error);
      throw error;
    }
  }

  private currentAudio: HTMLAudioElement | null = null;

  /**
   * Stop any currently playing audio
   */
  stopAudio(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  /**
   * Play audio from URL
   */
  playAudio(audioUrl: string): Promise<void> {
    this.stopAudio();
    return new Promise((resolve, reject) => {
      this.currentAudio = new Audio(audioUrl);
      this.currentAudio.onended = () => {
        this.currentAudio = null;
        resolve();
      };
      this.currentAudio.onerror = (error) => {
        this.currentAudio = null;
        reject(error);
      };
      this.currentAudio.play();
    });
  }

  /**
   * Play audio from base64
   */
  playAudioFromBase64(base64Audio: string): Promise<void> {
    this.stopAudio();
    return new Promise((resolve, reject) => {
      try {
        this.currentAudio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
        this.currentAudio.onended = () => {
          this.currentAudio = null;
          resolve();
        };
        this.currentAudio.onerror = (error) => {
          this.currentAudio = null;
          reject(error);
        };
        this.currentAudio.play();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Check if recording is active
   */
  isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording';
  }

  /**
   * Cancel recording
   */
  cancelRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
    this.audioChunks = [];
  }
}

export const voiceService = new VoiceService();
export default voiceService;

