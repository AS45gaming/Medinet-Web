import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Joyride, { Step } from "react-joyride";
import voiceService, { RealTimeMessage, EmotionAnalysis, AIResponse } from "../services/voiceService";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../ui/card";
import { Button } from "../../../ui/button";
import { Badge } from "../../../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../../../ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../ui/select";
import { Slider } from "../../../ui/slider";
import { Label } from "../../../ui/label";
import { Switch } from "../../../ui/switch";
import {
  Mic,
  MicOff,
  Play,
  Pause,
  Settings,
  Heart,
  Brain,
  Waves,
  AlertTriangle,
  Repeat,
  Music,
  HelpCircle,
  PauseCircle,
  PlayCircle,
  Sun,
  Moon,
  Smile,
  Frown,
  Meh,
  TrendingUp,
  TrendingDown,
  Activity,
  Radio,
  Volume2,
  Loader2,
  Target,
  Book,
  Lightbulb,
  ChevronRight,
  TrendingDown as TrendDown,
} from "lucide-react";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyBMDqlFlkMwHfPTzx4dfIZ5ZqX5ffkZP_E";
const PYTHON_VOICE_API = "http://localhost:5001";

// Interfaces
interface VoiceSettings {
  gender: "male" | "female" | "neutral";
  voice: string;
  style: "calm" | "energetic" | "nurturing" | "professional";
  speed: number;
  volume: number;
  relaxationMode: boolean;
  backgroundSound: "none" | "rain" | "white-noise" | "soft-music";
}

interface SessionData {
  mood: string;
  emotion: string;
  emotionScore: number;
  topics: string[];
  timestamp: string;
  userMessage: string;
  aiResponse: string;
}

interface TherapeuticResponse {
  message: string;
  technique: string;
  followUp: string[];
  resources: string[];
}

// Voice Options (female by default for nurturing feel)
const voiceOptions = {
  female: ["Emma", "Sarah", "Luna", "Aria"],
  male: ["Alex", "David", "Marcus", "Oliver"],
  neutral: ["Jordan", "Taylor", "Casey", "Riley"],
};

// Tour Steps (enhanced for professional guidance)
const tourSteps: Step[] = [
  {
    target: ".start-button",
    content: "Initiate a professional AI session here for voice-based interaction.",
    disableBeacon: true,
  },
  {
    target: ".voice-controls",
    content: "Manage audio input and output controls for seamless communication.",
  },
  {
    target: ".settings-card",
    content: "Customize voice parameters to suit your emotional state.",
  },
  {
    target: ".quick-actions",
    content: "Access predefined professional interventions for stress and depression management.",
  },
];

export default function VoiceAgent() {
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const [audioLevel, setAudioLevel] = useState(0);
  const [mood, setMood] = useState<string>("neutral");
  const [emotionData, setEmotionData] = useState<EmotionAnalysis | null>(null);
  const [currentResponse, setCurrentResponse] = useState<TherapeuticResponse | null>(null);
  const [sessionHistory, setSessionHistory] = useState<SessionData[]>(() => {
    const saved = localStorage.getItem("mentalHealthSessions");
    return saved ? JSON.parse(saved) : [];
  });
  const [lastAdvice, setLastAdvice] = useState<string>("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [runTour, setRunTour] = useState(false);
  const [conversationContext, setConversationContext] = useState<string[]>([]);
  const [isAgentActive, setIsAgentActive] = useState(true);

  // Real-time WebSocket states
  const [isWebSocketConnected, setIsWebSocketConnected] = useState(false);
  const [realTimeTranscript, setRealTimeTranscript] = useState("");
  const [conversation, setConversation] = useState<Array<{ role: string, content: string, emotion?: EmotionAnalysis }>>([]);
  const webSocketUnsubscribeRef = useRef<(() => void) | null>(null);
  const statusUnsubscribeRef = useRef<(() => void) | null>(null);
  const [isRealTimeMode, setIsRealTimeMode] = useState(true);
  const [waveData, setWaveData] = useState<number[]>(Array(40).fill(0));
  const latestTranscriptRef = useRef("");

  // WebSocket Message Handler - Updated for new Python backend protocol
  const handleWebSocketMessage = useCallback((message: RealTimeMessage) => {
    switch (message.type) {
      case 'welcome':
        console.log('🌐 Real-time voice session connected:', message.session);
        setIsWebSocketConnected(true);
        setIsConnected(true);
        break;

      case 'transcription':
        setRealTimeTranscript(message.text);
        latestTranscriptRef.current = message.text;
        setTranscript(message.text);
        setConversation(prev => [...prev, { role: 'user', content: message.text }]);
        break;

      case 'emotion':
        // New emotion format from backend with full scores
        const data = message.data;
        const emotionData: EmotionAnalysis = {
          primary_emotion: data.primary,
          emotions: {
            anxiety: data.scores?.anxiety || 0.1,
            depression: data.scores?.depression || data.scores?.sadness || 0.1,
            stress: data.scores?.stress || 0.1,
            sadness: data.scores?.sadness || 0.1,
            anger: data.scores?.anger || 0.1,
            joy: data.scores?.joy || 0.1,
            neutral: data.scores?.neutral || 0.1,
          },
          severity: (data.risk_level?.toLowerCase() as any) || 'low',
          risk_level: data.risk_score || 0,
          recommendations: []
        };
        setEmotionData(emotionData);
        setMood(emotionData.primary_emotion);

        // Check for crisis escalation
        if (data.risk_level === 'CRITICAL' || data.risk_score >= 9) {
          setError('CRITICAL: Crisis protocol activated. Please seek immediate support.');
        }
        break;

      case 'response':
        // New response format from backend
        const aiResponse: AIResponse = {
          text: message.text,
          technique: message.technique || 'Supportive Presence',
          follow_up: message.follow_up || [],
          resources: message.tip ? [message.tip] : [],
          is_crisis: message.is_crisis || false,
          emotion: message.emotion,
          audio_base64: message.audio
        };

        setCurrentMessage(aiResponse.text);
        setCurrentResponse({
          message: aiResponse.text,
          technique: aiResponse.technique,
          followUp: aiResponse.follow_up,
          resources: aiResponse.resources
        });

        const aiResponseEmotion: EmotionAnalysis | undefined = message.emotion ? {
          primary_emotion: message.emotion,
          emotions: {
            anxiety: message.emotion === 'anxiety' ? 0.8 : 0.2,
            depression: message.emotion === 'sadness' ? 0.8 : 0.2,
            stress: message.emotion === 'stress' ? 0.8 : 0.2,
            sadness: message.emotion === 'sadness' ? 0.8 : 0.2,
            anger: message.emotion === 'anger' ? 0.8 : 0.2,
            joy: message.emotion === 'joy' ? 0.8 : 0.2,
            neutral: message.emotion === 'neutral' ? 0.8 : 0.2,
          },
          severity: 'low',
          risk_level: 0,
          recommendations: []
        } : undefined;

        setConversation(prev => [...prev, {
          role: 'assistant',
          content: aiResponse.text,
          emotion: aiResponseEmotion
        }]);

        // Play audio response
        if (aiResponse.audio_base64) {
          setIsSpeaking(true);
          voiceService.playAudioFromBase64(aiResponse.audio_base64)
            .then(() => setIsSpeaking(false))
            .catch(() => setIsSpeaking(false));
        }

        // Save to session history using ref for latest transcript
        setSessionHistory(prev => {
          const newHistory = [...prev, {
            mood: aiResponseEmotion?.primary_emotion || "neutral",
            emotion: aiResponseEmotion?.primary_emotion || "neutral",
            emotionScore: aiResponseEmotion?.risk_level || 0,
            topics: aiResponse.follow_up,
            timestamp: new Date().toISOString(),
            userMessage: latestTranscriptRef.current || "User message",
            aiResponse: aiResponse.text,
          }];
          if (newHistory.length > 50) return newHistory.slice(-50);
          return newHistory;
        });

        setIsProcessing(false);
        break;

      case 'status':
        // Handle processing stages
        if (message.stage === 'transcribing' || message.stage === 'emotion' ||
          message.stage === 'thinking' || message.stage === 'synthesizing') {
          setIsProcessing(true);
        } else if (message.stage === 'interrupted') {
          setIsProcessing(false);
          setIsSpeaking(false);
          voiceService.stopAudio(); // Assuming this exists or using window.speechSynthesis.cancel()
          window.speechSynthesis.cancel();
        }
        break;

      case 'ack':
        // Audio chunk acknowledgment - optional logging
        console.log('🎤 Audio chunk acknowledged, buffer size:', message.size);
        break;

      case 'info':
        // Info messages (e.g., "Speak a bit longer please")
        console.log('ℹ️ Info:', message.msg);
        break;

      case 'error':
        setError(message.msg || message.message || 'An error occurred');
        setIsProcessing(false);
        break;

      case 'pong':
        // Heartbeat response
        break;
    }
  }, []); // Empty deps since we use refs for mutable values

  // WebSocket Status Handler
  const handleWebSocketStatus = useCallback((status: 'connected' | 'disconnected' | 'error' | 'processing') => {
    setIsWebSocketConnected(status === 'connected');
    setIsConnected(status === 'connected');

    if (status === 'error') {
      setError('Connection error. Falling back to standard mode.');
      setIsRealTimeMode(false);
    }
  }, []);

  // Connect WebSocket on mount
  useEffect(() => {
    if (isRealTimeMode) {
      // Subscribe to WebSocket messages
      webSocketUnsubscribeRef.current = voiceService.onMessage(handleWebSocketMessage);
      statusUnsubscribeRef.current = voiceService.onStatusChange(handleWebSocketStatus);

      // Connect to WebSocket
      voiceService.connectWebSocket().catch(() => {
        console.log('WebSocket connection failed, using standard mode');
        setIsRealTimeMode(false);
      });
    }

    return () => {
      webSocketUnsubscribeRef.current?.();
      statusUnsubscribeRef.current?.();
      voiceService.disconnectWebSocket();
    };
  }, [isRealTimeMode, handleWebSocketMessage, handleWebSocketStatus]);

  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => {
    const saved = localStorage.getItem("voiceSettings");
    return saved
      ? JSON.parse(saved)
      : {
        gender: "female", // Default to female for empathetic tone
        voice: "Emma",
        style: "professional", // Upgraded to professional as default
        speed: 1.0,
        volume: 0.8,
        relaxationMode: true, // Enabled by default for stress/depression focus
        backgroundSound: "none",
      };
  });

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const backgroundAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasUserInteracted = useRef(false);

  const stylePitchMap = {
    calm: 0.8,
    energetic: 1.2,
    nurturing: 1.0,
    professional: 1.0,
  };

  const backgroundSounds = {
    rain: "/sounds/rain.mp3",
    "white-noise": "/sounds/white-noise.mp3",
    "soft-music": "/sounds/soft-music.mp3",
  };

  // Save settings and history to localStorage
  useEffect(() => {
    localStorage.setItem("voiceSettings", JSON.stringify(voiceSettings));
    // Only play background sound if user has interacted with the document
    if (voiceSettings.backgroundSound !== "none" && voiceSettings.relaxationMode && hasUserInteracted.current) {
      playBackgroundSound();
    }
  }, [voiceSettings]);

  useEffect(() => {
    localStorage.setItem("mentalHealthSessions", JSON.stringify(sessionHistory));
  }, [sessionHistory]);

  // Theme toggle effect
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // Gemini API: Analyze emotions from speech (Fallback)
  const analyzeEmotionFromText = async (text: string): Promise<EmotionAnalysis | null> => {
    if (!GEMINI_API_KEY) {
      setError("Gemini API key missing");
      return null;
    }

    try {
      const prompt = `You are a professional mental health AI assistant. Analyze the following text for emotions and mental health indicators.
      
      User Text: "${text}"
      
      Provide a JSON response with:
      1. primary_emotion: Dominant emotion (anxiety, depression, stress, sadness, anger, joy, neutral)
      2. emotions: Score 0-1 for (anxiety, depression, stress, sadness, anger, joy, neutral)
      3. severity: "low", "moderate", "high", or "critical"
      4. risk_level: Overall risk score 0-10
      5. recommendations: Array of 2-3 therapeutic interventions
      
      Respond ONLY with valid JSON.`;

      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        }),
      });

      if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);

      const data = await response.json();
      const responseText = data.candidates[0].content.parts[0].text;
      const emotionAnalysis: EmotionAnalysis = JSON.parse(responseText);

      console.log("✨ Gemini Emotion Analysis:", emotionAnalysis);
      setEmotionData(emotionAnalysis);
      return emotionAnalysis;
    } catch (error) {
      console.error("❌ Gemini emotion analysis failed:", error);
      return null;
    }
  };

  // Gemini API: Generate therapeutic response (Fallback)
  const generateTherapeuticResponse = async (
    userMessage: string,
    emotionAnalysis: EmotionAnalysis | null
  ): Promise<TherapeuticResponse | null> => {
    if (!GEMINI_API_KEY) {
      setError("Gemini API key missing");
      return null;
    }

    try {
      const prompt = `You are an empathetic, professional mental health AI assistant.
      
      User Message: "${userMessage}"
      ${emotionAnalysis ? `Detected: ${emotionAnalysis.primary_emotion} (Risk: ${emotionAnalysis.risk_level}/10)` : ''}
      
      Provide a JSON response:
      1. message: Warm, empathetic, therapeutic response (2-4 sentences)
      2. technique: Therapeutic technique used
      3. followUp: Array of 2-3 follow-up questions
      4. resources: Array of 2-3 coping strategies
      
      Respond ONLY with valid JSON.`;

      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        }),
      });

      if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);

      const data = await response.json();
      const responseText = data.candidates[0].content.parts[0].text;
      const therapeuticResponse: TherapeuticResponse = JSON.parse(responseText);

      console.log("💚 Gemini Therapeutic Response:", therapeuticResponse);
      setCurrentResponse(therapeuticResponse);
      return therapeuticResponse;
    } catch (error) {
      console.error("❌ Gemini response failed:", error);
      return null;
    }
  };

  // Initialize Web Speech API and greet on mount with professional tone
  useEffect(() => {
    if (typeof window !== "undefined") {
      console.log("🧠 MentalHealth AI: Gemini key present?", Boolean(GEMINI_API_KEY));
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        if (recognitionRef.current) {
          recognitionRef.current.continuous = true;
          recognitionRef.current.interimResults = true;
          recognitionRef.current.lang = "en-US";

          recognitionRef.current.onresult = (event: any) => {
            const transcript = Array.from(event.results)
              .map((result: any) => result[0].transcript)
              .join("");
            setTranscript(transcript);
            if (event.results[event.results.length - 1].isFinal) {
              setCurrentMessage(transcript);
              processUserMessage(transcript);
            }
          };

          recognitionRef.current.onerror = (event: any) => {
            console.error("Speech recognition error:", event.error);
            setError(`Speech recognition error: ${event.error}`);
            setIsListening(false);
            setIsConnected(false);
          };

          recognitionRef.current.onend = () => {
            if (isListening && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch (err) {
                console.error("Failed to restart speech recognition:", err);
              }
            }
          };
        }
      } else {
        console.warn("Speech recognition not supported in this browser");
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      stopAudioAnalysis();
      stopBackgroundSound();
    };
  }, [isListening]);

  // Setup audio level visualization
  const setupAudioAnalysis = async () => {
    // Mark user as interacted
    hasUserInteracted.current = true;
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      const updateAudioLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        // Update waveform data for visualization
        const wave = Array.from(dataArray).slice(0, 40);
        setWaveData(wave);

        const avg = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length;
        setAudioLevel(avg / 255);

        // Dynamic mood detection based on audio characteristics
        if (avg > 150) setMood("energetic");
        else if (avg < 30 && avg > 5) setMood("calm");

        if (isListening || isRecording) requestAnimationFrame(updateAudioLevel);
      };
      updateAudioLevel();
    } catch (err) {
      setError("Failed to access microphone or start visualizer");
    }
  };

  const stopAudioAnalysis = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  // Auto-adapt voice settings based on mood (suitable for depression/stress)
  const adaptVoiceToMood = (detectedMood: string) => {
    setVoiceSettings((prev) => {
      let newSettings = { ...prev };
      if (["sad", "depressed", "anxious", "stressed"].includes(detectedMood)) {
        newSettings.style = "nurturing"; // Suitable for depression/stress
        newSettings.speed = 0.9; // Slower for calming
        newSettings.relaxationMode = true;
        newSettings.backgroundSound = "soft-music"; // Gentle background
      } else if (detectedMood === "energetic") {
        newSettings.style = "professional";
        newSettings.speed = 1.1;
        newSettings.relaxationMode = false;
      } else {
        newSettings.style = "professional"; // Default professional
        newSettings.speed = 1.0;
        newSettings.relaxationMode = false;
      }
      return newSettings;
    });
  };

  // Enhanced voice recording with Python backend
  const startVoiceRecording = async () => {
    try {
      setIsRecording(true);
      setIsListening(true);
      setIsConnected(true);
      setError(null);
      setTranscript("Listening...");

      if (isRealTimeMode && voiceService.isWebSocketConnected()) {
        // Start streaming recording for real-time mode
        await voiceService.startStreamingRecording(
          (chunk) => {
            // Send audio chunk to WebSocket
            voiceService.sendAudioChunk(chunk);
          },
          { timeslice: 100 } // 100ms chunks
        );
        console.log("🎤 Real-time streaming recording started");
      } else {
        // Legacy mode
        await voiceService.startRecording();
      }

      setupAudioAnalysis();

      if (voiceSettings.relaxationMode && voiceSettings.backgroundSound !== "none") {
        playBackgroundSound();
      }

      console.log("🎤 Voice recording started");
    } catch (error: any) {
      setError(error.message || "Failed to start recording");
      setIsRecording(false);
      setIsListening(false);
      setIsConnected(false);
    }
  };

  const stopVoiceRecording = async () => {
    try {
      if (!isRecording) return;

      if (isRealTimeMode && voiceService.isWebSocketConnected()) {
        // Send audio end signal for real-time mode
        voiceService.sendAudioEnd();
        setIsProcessing(true);
        setTranscript("Processing your voice...");

        // Cancel the streaming recording
        voiceService.cancelRecording();
      } else {
        // Legacy mode
        setIsProcessing(true);
        setTranscript("Processing your voice...");

        // Stop recording and get audio blob
        const audioBlob = await voiceService.stopRecording();
        console.log("🎤 Recording stopped, processing...");

        // Transcribe with Python backend
        const transcription = await voiceService.transcribeAudio(audioBlob, 'en');

        if (transcription.success) {
          const userText = transcription.english_translation || transcription.original_text;
          setTranscript(userText);

          // Add to conversation context
          setConversationContext(prev => [...prev, userText].slice(-10));

          // Analyze emotions with OpenAI/OpenRouter
          const emotions = await analyzeEmotionFromText(userText);

          // Generate therapeutic response
          const response = await generateTherapeuticResponse(userText, emotions);

          if (response) {
            setCurrentMessage(response.message);

            // Speak the response
            await speakTherapeuticResponse(response.message, emotions);

            // Save to session history
            setSessionHistory(prev => [...prev, {
              mood: emotions?.primary_emotion || "neutral",
              emotion: emotions?.primary_emotion || "neutral",
              emotionScore: emotions?.risk_level || 0,
              topics: response.followUp,
              timestamp: new Date().toISOString(),
              userMessage: userText,
              aiResponse: response.message,
            }]);
          }
        } else {
          setError("Could not understand speech. Please try again.");
        }
      }
    } catch (error: any) {
      console.error("❌ Voice processing error:", error);
      setError(error.message || "Failed to process voice");
    } finally {
      setIsRecording(false);
      setIsListening(false);
      stopAudioAnalysis();
      stopBackgroundSound();
    }
  };

  // Fallback to browser speech recognition
  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      setIsConnected(true);
      setError(null);
      recognitionRef.current.start();
      setupAudioAnalysis();
      if (voiceSettings.relaxationMode && voiceSettings.backgroundSound !== "none") {
        playBackgroundSound();
      }
    } else {
      setError("Speech recognition not available");
    }
  };

  const stopListening = () => {
    setIsListening(false);
    setIsConnected(false);
    recognitionRef.current?.stop();
    stopAudioAnalysis();
    stopBackgroundSound();
  };

  const playBackgroundSound = async () => {
    if (backgroundAudioRef.current) {
      backgroundAudioRef.current.pause();
    }
    if (voiceSettings.backgroundSound !== "none") {
      try {
        backgroundAudioRef.current = new Audio(backgroundSounds[voiceSettings.backgroundSound]);
        backgroundAudioRef.current.loop = true;
        backgroundAudioRef.current.volume = 0.3;
        await backgroundAudioRef.current.play();
      } catch (e) {
        // Audio autoplay blocked or other error - silently ignore
        console.log('Background audio autoplay blocked - waiting for user interaction');
      }
    }
  };

  const stopBackgroundSound = () => {
    if (backgroundAudioRef.current) {
      backgroundAudioRef.current.pause();
      backgroundAudioRef.current = null;
    }
  };

  // Adaptive voice synthesis based on emotion
  const speakTherapeuticResponse = async (text: string, emotions: EmotionAnalysis | null) => {
    if (!isAgentActive) return; // Don't speak when agent is inactive
    try {
      setIsSpeaking(true);

      // Adapt voice settings based on emotion
      let adaptedSpeed = voiceSettings.speed;
      let adaptedPitch = stylePitchMap[voiceSettings.style];

      if (emotions) {
        // For high anxiety/stress: slower, calmer
        if (emotions.emotions.anxiety > 0.6 || emotions.emotions.stress > 0.6) {
          adaptedSpeed = Math.max(0.8, voiceSettings.speed - 0.2);
          adaptedPitch = 0.9;
        }
        // For depression/sadness: warm, gentle
        else if (emotions.emotions.depression > 0.6 || emotions.emotions.sadness > 0.6) {
          adaptedSpeed = Math.max(0.85, voiceSettings.speed - 0.15);
          adaptedPitch = 0.95;
        }
        // For anger: calm, steady
        else if (emotions.emotions.anger > 0.5) {
          adaptedSpeed = 0.9;
          adaptedPitch = 0.85;
        }
      }

      // Use Python backend for high-quality TTS
      try {
        const response = await voiceService.textToSpeech(text, 'en');
        if (response.success && response.audio_url) {
          await voiceService.playAudio(response.audio_url);
          setLastAdvice(text);
          setIsSpeaking(false);
          return;
        }
      } catch (err) {
        console.log("Python TTS unavailable, using browser TTS");
      }

      // Fallback to browser TTS with emotion adaptation
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = adaptedSpeed;
      utterance.volume = voiceSettings.volume;
      utterance.pitch = adaptedPitch;

      const voices = window.speechSynthesis.getVoices();
      const selectedVoice = voices.find((v) =>
        v.name.toLowerCase().includes(voiceSettings.voice.toLowerCase()) ||
        (voiceSettings.gender === 'female' && v.name.toLowerCase().includes('female')) ||
        (voiceSettings.gender === 'male' && v.name.toLowerCase().includes('male'))
      ) || voices[0];

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
      setLastAdvice(text);
    } catch (error) {
      console.error("Speech synthesis error:", error);
      setIsSpeaking(false);
    }
  };

  // Simple speak for system messages
  const speak = async (text: string) => {
    if (!isAgentActive) return; // Don't speak when agent is inactive
    try {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = voiceSettings.speed;
      utterance.volume = voiceSettings.volume;
      utterance.pitch = stylePitchMap[voiceSettings.style];

      const voices = window.speechSynthesis.getVoices();
      const selectedVoice = voices.find((v) => v.name.toLowerCase().includes(voiceSettings.voice.toLowerCase())) || voices[0];
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setLastAdvice(text);
    } catch (error) {
      setIsSpeaking(false);
    }
  };

  // Process voice commands with Gemini
  const processUserMessage = async (text: string) => {
    if (!isAgentActive) {
      setError("AI Agent is currently inactive. Please activate the agent to start the conversation.");
      return;
    }
    try {
      setIsProcessing(true);

      // Add to conversation context
      setConversationContext(prev => [...prev, text].slice(-10));

      // Analyze emotions
      const emotions = await analyzeEmotionFromText(text);

      // Update mood
      if (emotions) {
        setMood(emotions.primary_emotion);
        adaptVoiceToMood(emotions.primary_emotion);

        // Check for crisis
        if (emotions.severity === "critical" || emotions.risk_level >= 8) {
          const crisisMessage = "I'm concerned about what you're sharing. Your safety is the priority. Please contact a crisis helpline: 988 (Suicide & Crisis Lifeline) or 911 for immediate help. I'm here to support you, but professional help is crucial right now.";
          await speakTherapeuticResponse(crisisMessage, emotions);
          setCurrentMessage(crisisMessage);
          return;
        }
      }

      // Generate therapeutic response
      const response = await generateTherapeuticResponse(text, emotions);

      if (response) {
        setCurrentMessage(response.message);
        await speakTherapeuticResponse(response.message, emotions);

        // Save to session history
        setSessionHistory(prev => [...prev, {
          mood: emotions?.primary_emotion || "neutral",
          emotion: emotions?.primary_emotion || "neutral",
          emotionScore: emotions?.risk_level || 0,
          topics: response.followUp,
          timestamp: new Date().toISOString(),
          userMessage: text,
          aiResponse: response.message,
        }]);
      }
    } catch (error) {
      console.error("Error processing message:", error);
      setError("Failed to process your message. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const processVoiceCommand = (command: string) => {
    if (!isAgentActive) return; // Don't process commands when inactive
    const lowerCommand = command.toLowerCase();
    let response = "";
    let topics: string[] = [];

    if (lowerCommand.includes("emergency help") || lowerCommand.includes("suicide") || lowerCommand.includes("crisis")) {
      response = "This is an emergency. Please contact professional help immediately, such as calling 988 for crisis support.";
      speak(response);
    } else if (lowerCommand.includes("how am i feeling") || lowerCommand.includes("mood check")) {
      response = "Let's conduct a professional mood assessment. On a scale of 1-10, how would you rate your current stress level?";
      speak(response);
      topics = ["mood", "stress"];
    } else if (lowerCommand.includes("breathing exercise")) {
      response = "Initiating a guided breathing exercise for stress relief. Inhale deeply for 4 counts, hold for 4, exhale for 6. Begin now.";
      speak(response);
      topics = ["breathing", "relaxation"];
    } else if (lowerCommand.includes("help with anxiety") || lowerCommand.includes("help with stress") || lowerCommand.includes("help with depression")) {
      response = "For managing anxiety, stress, or depression, try evidence-based grounding: Identify 5 things you see, 4 you touch, 3 you hear. Shall we proceed?";
      speak(response);
      topics = ["anxiety", "stress", "depression"];
    } else if (lowerCommand.includes("reflect on my day")) {
      response = "Let's reflect professionally. What was a challenging moment today, and how did you handle it?";
      speak(response);
      topics = ["reflection", "depression"];
    } else if (lowerCommand.includes("pause session")) {
      stopListening();
      response = "Session paused professionally.";
      speak(response);
    } else if (lowerCommand.includes("resume session")) {
      startListening();
      response = "Resuming session.";
      speak(response);
    } else if (lowerCommand.includes("repeat last advice")) {
      if (lastAdvice) {
        speak(lastAdvice);
      } else {
        response = "No previous advice available.";
        speak(response);
      }
    } else if (lowerCommand.includes("summarize session")) {
      const summary = sessionHistory
        .map((s) => `On ${new Date(s.timestamp).toLocaleDateString()}, mood was ${s.mood}, topics: ${s.topics.join(", ")}`)
        .join(". ");
      response = `Professional session summary: ${summary || "No history available."}`;
      speak(response);
    } else if (lowerCommand.includes("play calming music")) {
      setVoiceSettings((prev) => ({ ...prev, backgroundSound: "soft-music" }));
      playBackgroundSound();
      response = "Playing soft music to aid relaxation.";
      speak(response);
    } else if (lowerCommand.includes("stop music")) {
      stopBackgroundSound();
      response = "Background sound stopped.";
      speak(response);
    } else {
      if (sessionHistory.length > 0) {
        const lastSession = sessionHistory[sessionHistory.length - 1];
        if (lastSession.topics.some(t => ["stress", "depression"].includes(t)) && lowerCommand.includes("stress") || lowerCommand.includes("depressed")) {
          response = `From prior sessions, stress or depression was noted. How is that progressing? You mentioned: ${command}`;
        } else {
          response = `Noted: ${command}. As a professional agent, how can I support your mental well-being further?`;
        }
      } else {
        response = `Noted: ${command}. As a professional agent, how can I support your mental well-being further?`;
      }
      speak(response);
      topics = ["general", "mental health"];
    }

    setCurrentMessage(response || `Input received: ${command}`);
    setSessionHistory((prev) => [...prev, {
      mood,
      emotion: mood,
      emotionScore: 0,
      topics,
      timestamp: new Date().toISOString(),
      userMessage: command,
      aiResponse: response
    }]);
  };

  const toggleSpeaking = () => {
    if (isSpeaking) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      speak(currentMessage || "Welcome. I am here to provide professional support for stress and depression management.");
    }
  };

  const handleVoiceSettingChange = (key: keyof VoiceSettings, value: any) => {
    setVoiceSettings((prev) => ({ ...prev, [key]: value }));
    // Preview with professional tone
    if (["gender", "voice", "style"].includes(key)) {
      speak(`Voice parameter updated to ${key}: ${value}. This is a professional preview.`);
    }
  };

  const deleteSessionData = () => {
    setSessionHistory([]);
    setConversationContext([]);
    setEmotionData(null);
    setCurrentResponse(null);
    localStorage.removeItem("mentalHealthSessions");
    speak("All session data has been securely deleted for your privacy. You can start fresh whenever you're ready.");
  };

  const startAIConversation = () => {
    if (!isAgentActive) {
      setError("AI Agent is currently inactive. Please activate the agent to start the conversation.");
      return;
    }
    const welcomeMessage = "I'm here for you. This is a safe space to express yourself. How are you feeling today?";
    speak(welcomeMessage);
    setCurrentMessage(welcomeMessage);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 min-h-screen">
      <Joyride
        steps={tourSteps}
        run={runTour}
        continuous
        showSkipButton
        styles={{
          options: {
            primaryColor: theme === "light" ? "#2563eb" : "#60a5fa",
            backgroundColor: theme === "light" ? "#ffffff" : "#1f2937",
            textColor: theme === "light" ? "#1f2937" : "#f3f4f6",
          },
        }}
        callback={(data) => {
          if (data.status === "finished" || data.status === "skipped") {
            setRunTour(false);
          }
        }}
      />

      <div className="space-y-2 flex justify-between items-start">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3 mb-2">
            <div className="relative">
              <Brain className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              {isConnected && (
                <div className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-pulse border-2 border-white dark:border-gray-900"></div>
              )}
            </div>
            MentalHealth AI Companion
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-3">
            Empathetic voice assistant for anxiety, depression, and stress support
          </p>

          {/* Status Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={`${isAgentActive ? 'bg-green-500' : 'bg-gray-400'}`}>
              {isAgentActive ? '🟢 AI Active' : '⚫ AI Inactive'}
            </Badge>

            <Badge className={`${isConnected ? 'bg-blue-500' : 'bg-gray-400'}`}>
              {isConnected ? '🎙️ Listening' : '🔇 Not Listening'}
            </Badge>

            {emotionData && (
              <Badge className={`
                ${emotionData.severity === 'critical' ? 'bg-red-500' : ''}
                ${emotionData.severity === 'high' ? 'bg-orange-500' : ''}
                ${emotionData.severity === 'moderate' ? 'bg-yellow-500' : ''}
                ${emotionData.severity === 'low' ? 'bg-green-500' : ''}
              `}>
                {emotionData.primary_emotion} • {emotionData.severity}
              </Badge>
            )}

            {sessionHistory.length > 0 && (
              <Badge variant="outline" className="bg-white/50 dark:bg-gray-800/50">
                {sessionHistory.length} sessions completed
              </Badge>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant={isAgentActive ? "default" : "outline"}
            onClick={() => setIsAgentActive(!isAgentActive)}
            className={`rounded-full ${isAgentActive ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-200 dark:bg-gray-700'} ${!isAgentActive && 'text-gray-600 dark:text-gray-300'}`}
            aria-label={isAgentActive ? "Deactivate AI Agent" : "Activate AI Agent"}
          >
            {isAgentActive ? (
              <>
                <Radio className="h-5 w-5 mr-2 animate-pulse" />
                Active
              </>
            ) : (
              <>
                <Radio className="h-5 w-5 mr-2" />
                Inactive
              </>
            )}
          </Button>

          <Button
            variant="outline"
            onClick={toggleTheme}
            className="rounded-full bg-white/70 dark:bg-gray-800/70"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>

          <Button
            variant="outline"
            onClick={() => setRunTour(true)}
            className="rounded-full bg-white/70 dark:bg-gray-800/70"
            aria-label="Start tour"
          >
            <HelpCircle className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-md bg-red-500/30 border border-red-500 rounded-lg p-4"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Voice Interface */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-800/70 border border-gray-200/50 dark:border-gray-700/50 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-gray-900 dark:text-gray-100">
                Professional Voice Interaction
                <Badge variant={isConnected ? "default" : "secondary"} className="bg-blue-600 dark:bg-blue-400">
                  {isConnected ? "Active" : "Inactive"}
                </Badge>
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Engage in therapeutic voice sessions for mental health support
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <motion.div
                className="flex flex-col items-center space-y-6"
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="relative">
                  {/* Avatar with emotion-based color */}
                  <div className={`p-1 rounded-full ${mood === 'joy' ? 'bg-gradient-to-r from-green-400 to-emerald-500' :
                    mood === 'anxiety' || mood === 'stress' ? 'bg-gradient-to-r from-orange-400 to-red-500' :
                      mood === 'depression' || mood === 'sadness' ? 'bg-gradient-to-r from-blue-400 to-indigo-500' :
                        'bg-gradient-to-r from-purple-400 to-pink-500'
                    }`}>
                    <Avatar className="h-32 w-32 border-4 border-white dark:border-gray-800">
                      <AvatarImage
                        src={`/placeholder.svg?height=128&width=128&query=professional ${voiceSettings.gender} AI assistant`}
                      />
                      <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 text-blue-900 dark:text-blue-100">
                        {voiceSettings.voice[0]}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  {/* Animated rings */}
                  <AnimatePresence>
                    {isRecording && (
                      <motion.div key="recording-rings" className="contents">
                        <motion.div
                          className="absolute -inset-4 rounded-full border-4 border-red-500"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{
                            scale: [1, 1.1, 1],
                            opacity: [0.7, 0.3, 0.7]
                          }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{
                            repeat: Infinity,
                            duration: 1.5
                          }}
                        />
                        <motion.div
                          className="absolute -inset-8 rounded-full border-2 border-red-400"
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.5, 0.2, 0.5]
                          }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          transition={{
                            repeat: Infinity,
                            duration: 2,
                            delay: 0.3
                          }}
                        />
                      </motion.div>
                    )}
                    {isSpeaking && (
                      <motion.div
                        key="speaking-ring"
                        className="absolute -inset-4 rounded-full border-4 border-green-500"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{
                          scale: [1, 1.15, 1],
                          opacity: [0.6, 0.2, 0.6]
                        }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.2
                        }}
                      />
                    )}
                    {isProcessing && (
                      <motion.div
                        key="processing-ring"
                        className="absolute -inset-4 rounded-full border-4 border-blue-500"
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 2,
                          ease: "linear"
                        }}
                      />
                    )}
                  </AnimatePresence>
                </div>

                <div className="text-center space-y-3">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{voiceSettings.voice}</h3>
                    <p className="text-gray-600 dark:text-gray-300 capitalize text-sm">
                      {voiceSettings.gender} voice • {voiceSettings.style} tone
                    </p>
                  </div>

                  {/* Live Waveform Visualization */}
                  <div className="flex justify-center items-center gap-0.5 h-10 my-2 px-4 overflow-hidden">
                    {waveData.map((v, i) => (
                      <motion.div
                        key={i}
                        className={`w-1 rounded-full ${isRecording ? 'bg-red-500' : isSpeaking ? 'bg-green-500' : 'bg-blue-400'}`}
                        animate={{
                          height: (isRecording || isSpeaking) ? `${Math.max(4, (v / 255) * 40)}px` : "4px",
                          opacity: (isRecording || isSpeaking) ? 1 : 0.3
                        }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      />
                    ))}
                  </div>

                  {/* Interrupt Button */}
                  {isSpeaking && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-center"
                    >
                      <Button
                        onClick={() => voiceService.sendInterrupt()}
                        variant="destructive"
                        size="sm"
                        className="rounded-full shadow-lg h-8 px-4"
                      >
                        <PauseCircle className="mr-2 h-4 w-4" /> Stop AI Speaking
                      </Button>
                    </motion.div>
                  )}


                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {voiceSettings.relaxationMode && (
                      <Badge variant="outline" className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700">
                        <Waves className="h-3 w-3 mr-1" />
                        Therapeutic Mode
                      </Badge>
                    )}

                    <Badge variant="outline" className={`${mood === 'joy' ? 'bg-green-100 text-green-800 border-green-300' :
                      mood === 'anxiety' || mood === 'stress' ? 'bg-orange-100 text-orange-800 border-orange-300' :
                        mood === 'depression' || mood === 'sadness' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                          'bg-gray-100 text-gray-800 border-gray-300'
                      } dark:opacity-90`}>
                      <Heart className="h-3 w-3 mr-1" />
                      {mood.charAt(0).toUpperCase() + mood.slice(1)}
                    </Badge>

                    {emotionData && (
                      <Badge className={`${emotionData.severity === 'critical' ? 'bg-red-600' :
                        emotionData.severity === 'high' ? 'bg-orange-600' :
                          emotionData.severity === 'moderate' ? 'bg-yellow-600' :
                            'bg-green-600'
                        }`}>
                        Risk: {emotionData.risk_level}/10
                      </Badge>
                    )}
                  </div>
                </div>
              </motion.div>

              <AnimatePresence>
                {transcript && (
                  <motion.div
                    key="transcript-view"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="p-4 bg-blue-50 dark:bg-blue-900/50 rounded-lg"
                  >
                    <p className="text-sm text-blue-900 dark:text-blue-200">Live Transcript: {transcript}</p>
                  </motion.div>
                )}
                {currentMessage && (
                  <motion.div
                    key="message-view"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="p-4 bg-green-50 dark:bg-green-900/50 rounded-lg"
                  >
                    <p className="text-sm text-green-900 dark:text-green-200">Professional Response: {currentMessage}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Emotion Display */}
              {emotionData && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 rounded-xl border border-purple-200 dark:border-purple-700"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      <span className="font-semibold text-purple-900 dark:text-purple-100">Emotion Analysis</span>
                    </div>
                    <Badge className={`
                      ${emotionData.severity === 'critical' ? 'bg-red-500' : ''}
                      ${emotionData.severity === 'high' ? 'bg-orange-500' : ''}
                      ${emotionData.severity === 'moderate' ? 'bg-yellow-500' : ''}
                      ${emotionData.severity === 'low' ? 'bg-green-500' : ''}
                    `}>
                      {emotionData.severity}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {Object.entries(emotionData.emotions).map(([emotion, value]) => (
                      <div key={emotion} className="flex flex-col">
                        <span className="text-gray-600 dark:text-gray-300 capitalize">{emotion}</span>
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${emotion === 'anxiety' || emotion === 'depression' || emotion === 'stress' ? 'bg-red-500' :
                              emotion === 'sadness' || emotion === 'anger' ? 'bg-orange-500' :
                                'bg-green-500'
                              }`}
                            style={{ width: `${value * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {emotionData.risk_level > 5 && (
                    <div className="mt-3 p-2 bg-red-100 dark:bg-red-900/50 rounded-lg">
                      <p className="text-xs text-red-800 dark:text-red-200 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Risk Level: {emotionData.risk_level}/10
                      </p>
                    </div>
                  )}
                </motion.div>
              )}

              <div className="voice-controls flex justify-center gap-4 items-center">
                <Button
                  size="lg"
                  variant="default"
                  onClick={startVoiceRecording}
                  className="start-button rounded-full h-20 w-20 bg-gradient-to-r from-blue-500 to-indigo-500 dark:from-blue-400 dark:to-indigo-400 hover:from-blue-600 hover:to-indigo-600 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!!error || isProcessing || !isAgentActive || isRecording}
                  aria-label="Start voice recording"
                >
                  {isProcessing ? (
                    <Loader2 className="h-8 w-8 animate-spin" />
                  ) : (
                    <Mic className="h-8 w-8" />
                  )}
                </Button>

                {isRecording && (
                  <Button
                    size="lg"
                    variant="destructive"
                    onClick={stopVoiceRecording}
                    className="rounded-full h-16 w-16 bg-red-500 hover:bg-red-600 shadow-lg animate-pulse"
                    aria-label="Stop recording"
                  >
                    <MicOff className="h-8 w-8" />
                  </Button>
                )}

                {isSpeaking && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/50 rounded-full"
                  >
                    <Volume2 className="h-5 w-5 text-green-600 dark:text-green-400 animate-pulse" />
                    <span className="text-sm font-medium text-green-800 dark:text-green-200">Speaking...</span>
                  </motion.div>
                )}
              </div>

              <div className="text-center text-sm text-gray-600 dark:text-gray-300">
                {!isAgentActive ? (
                  <div className="flex items-center justify-center gap-2 text-orange-600 dark:text-orange-400">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="font-semibold">AI Agent is inactive. Click "Active" button to start.</span>
                  </div>
                ) : isRecording ? (
                  <div className="flex items-center justify-center gap-2">
                    <Radio className="h-4 w-4 text-red-500 animate-pulse" />
                    <span className="font-semibold">Recording... Click again to stop and process</span>
                  </div>
                ) : isProcessing ? (
                  "🧠 Analyzing emotions and generating response..."
                ) : (
                  "Click the microphone to share your thoughts. I'm here to listen and support you."
                )}
              </div>
            </CardContent>
          </Card>

          {/* Therapeutic Response Details */}
          {currentResponse && (
            <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-800/70 border border-gray-200/50 dark:border-gray-700/50 shadow-lg">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Target className="h-5 w-5 text-green-600 dark:text-green-400" />
                  Current Therapeutic Approach
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  {currentResponse.technique}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Follow-up Suggestions */}
                {currentResponse.followUp && currentResponse.followUp.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">Next Steps</h4>
                    </div>
                    <ul className="space-y-2">
                      {currentResponse.followUp.map((item, idx) => (
                        <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                          <ChevronRight className="h-4 w-4 mt-0.5 flex-shrink-0 text-green-600 dark:text-green-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Resources */}
                {currentResponse.resources && currentResponse.resources.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Book className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">Coping Strategies</h4>
                    </div>
                    <ul className="space-y-2">
                      {currentResponse.resources.map((resource, idx) => (
                        <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                          {resource}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card className="quick-actions backdrop-blur-md bg-white/70 dark:bg-gray-800/70 border border-gray-200/50 dark:border-gray-700/50 shadow-lg">
            <CardHeader>
              <CardTitle className={`text-gray-900 dark:text-gray-100 ${!isAgentActive && 'opacity-50'}`}>Quick Interventions</CardTitle>
              <CardDescription className={`text-gray-600 dark:text-gray-300 ${!isAgentActive && 'opacity-50'}`}>
                {isAgentActive ? "Evidence-based therapeutic exercises" : "Activate AI Agent to use interventions"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { icon: Waves, label: "Guided Breathing", text: "4-4-6 breathing for calm", command: "I need help with breathing exercises" },
                  { icon: Brain, label: "Grounding Technique", text: "5-4-3-2-1 sensory grounding", command: "I feel anxious and need grounding" },
                  { icon: Heart, label: "Self-Compassion", text: "Loving-kindness meditation", command: "I'm being too hard on myself" },
                  { icon: Music, label: "Calming Sounds", text: "Therapeutic audio", command: "play calming music" },
                ].map(({ icon: Icon, label, text, command }) => (
                  <motion.div
                    key={label}
                    whileHover={{ scale: isAgentActive ? 1.05 : 1 }}
                    whileTap={{ scale: isAgentActive ? 0.95 : 1 }}
                  >
                    <Button
                      variant="outline"
                      className={`h-auto p-4 flex flex-col items-start bg-transparent border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed ${!isAgentActive && 'opacity-50'}`}
                      onClick={() => processUserMessage(command)}
                      disabled={!isAgentActive}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        <span className="font-medium text-gray-900 dark:text-gray-100">{label}</span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 text-left">{text}</p>
                    </Button>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Settings Sidebar */}
        <div className="space-y-6">
          <Card className="settings-card backdrop-blur-md bg-white/70 dark:bg-gray-800/70 border border-gray-200/50 dark:border-gray-700/50 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                <Settings className="h-5 w-5" />
                Voice Customization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-gray-900 dark:text-gray-100">Voice Gender (Adaptive)</Label>
                <Select
                  value={voiceSettings.gender}
                  onValueChange={(value: "male" | "female" | "neutral") => handleVoiceSettingChange("gender", value)}
                >
                  <SelectTrigger className="bg-white dark:bg-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">Female (Empathetic)</SelectItem>
                    <SelectItem value="male">Male (Authoritative)</SelectItem>
                    <SelectItem value="neutral">Neutral (Balanced)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-900 dark:text-gray-100">Voice Type</Label>
                <Select value={voiceSettings.voice} onValueChange={(value) => handleVoiceSettingChange("voice", value)}>
                  <SelectTrigger className="bg-white dark:bg-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {voiceOptions[voiceSettings.gender].map((voice) => (
                      <SelectItem key={voice} value={voice}>
                        {voice}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-900 dark:text-gray-100">Voice Style (Mood-Adaptive)</Label>
                <Select
                  value={voiceSettings.style}
                  onValueChange={(value: "calm" | "energetic" | "nurturing" | "professional") =>
                    handleVoiceSettingChange("style", value)
                  }
                >
                  <SelectTrigger className="bg-white dark:bg-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="calm">Calm (For Stress)</SelectItem>
                    <SelectItem value="energetic">Energetic</SelectItem>
                    <SelectItem value="nurturing">Nurturing (For Depression)</SelectItem>
                    <SelectItem value="professional">Professional (Default)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-900 dark:text-gray-100">Speaking Speed: {voiceSettings.speed.toFixed(1)}x</Label>
                <Slider
                  value={[voiceSettings.speed]}
                  onValueChange={(value) => handleVoiceSettingChange("speed", value[0])}
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  className="w-full"
                  aria-label="Speaking speed"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-900 dark:text-gray-100">Volume: {Math.round(voiceSettings.volume * 100)}%</Label>
                <Slider
                  value={[voiceSettings.volume]}
                  onValueChange={(value) => handleVoiceSettingChange("volume", value[0])}
                  min={0}
                  max={1}
                  step={0.1}
                  className="w-full"
                  aria-label="Volume"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-gray-900 dark:text-gray-100">Therapeutic Mode</Label>
                  <p className="text-xs text-gray-600 dark:text-gray-300">Adjusted for depression/stress support</p>
                </div>
                <Switch
                  checked={voiceSettings.relaxationMode}
                  onCheckedChange={(checked) => handleVoiceSettingChange("relaxationMode", checked)}
                  aria-label="Toggle therapeutic mode"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-900 dark:text-gray-100">Background Sound</Label>
                <Select
                  value={voiceSettings.backgroundSound}
                  onValueChange={(value: "none" | "rain" | "white-noise" | "soft-music") =>
                    handleVoiceSettingChange("backgroundSound", value)
                  }
                >
                  <SelectTrigger className="bg-white dark:bg-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="rain">Rain (Calming)</SelectItem>
                    <SelectItem value="white-noise">White Noise (Focus)</SelectItem>
                    <SelectItem value="soft-music">Soft Music (Therapeutic)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-md bg-white/70 dark:bg-gray-800/70 border border-gray-200/50 dark:border-gray-700/50 shadow-lg">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Session Insights
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Track your emotional wellness journey
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Current Mood */}
              <motion.div
                className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl border border-blue-200 dark:border-blue-700"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {mood === "joy" ? <Smile className="h-5 w-5 text-green-600" /> :
                      mood === "neutral" ? <Meh className="h-5 w-5 text-gray-600" /> :
                        <Frown className="h-5 w-5 text-orange-600" />}
                    <span className="font-semibold text-blue-900 dark:text-blue-100">Current Mood</span>
                  </div>
                  <Badge className="capitalize bg-blue-600 dark:bg-blue-500">
                    {mood}
                  </Badge>
                </div>
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  Voice adapted: {voiceSettings.style} style, {voiceSettings.speed.toFixed(1)}x speed
                </p>
              </motion.div>

              {/* Session Statistics */}
              <motion.div
                className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 rounded-xl border border-green-200 dark:border-green-700"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-green-900 dark:text-green-100">Session Stats</span>
                  <Badge className="bg-green-600 dark:bg-green-500">
                    {sessionHistory.length} sessions
                  </Badge>
                </div>
                {sessionHistory.length > 0 ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-green-700 dark:text-green-300">Last session:</span>
                      <span className="font-medium text-green-900 dark:text-green-100">
                        {new Date(sessionHistory[sessionHistory.length - 1].timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-green-700 dark:text-green-300">Average risk:</span>
                      <span className="font-medium text-green-900 dark:text-green-100">
                        {(sessionHistory.reduce((acc, s) => acc + s.emotionScore, 0) / sessionHistory.length).toFixed(1)}/10
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-green-700 dark:text-green-300">
                    Start your first session to track progress
                  </p>
                )}
              </motion.div>

              {/* Emotion Trend */}
              {sessionHistory.length >= 3 && (
                <motion.div
                  className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 rounded-xl border border-purple-200 dark:border-purple-700"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {(() => {
                      const recentScores = sessionHistory.slice(-3).map(s => s.emotionScore);
                      const trend = recentScores[2] - recentScores[0];
                      return trend < 0 ? (
                        <>
                          <TrendDown className="h-5 w-5 text-green-600 dark:text-green-400" />
                          <span className="font-semibold text-green-900 dark:text-green-100">Improving Trend</span>
                        </>
                      ) : trend > 0 ? (
                        <>
                          <TrendingUp className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                          <span className="font-semibold text-orange-900 dark:text-orange-100">Needs Attention</span>
                        </>
                      ) : (
                        <>
                          <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          <span className="font-semibold text-blue-900 dark:text-blue-100">Stable</span>
                        </>
                      );
                    })()}
                  </div>
                  <p className="text-xs text-purple-700 dark:text-purple-300">
                    Based on last 3 sessions
                  </p>
                </motion.div>
              )}

              {/* Crisis Warning */}
              {emotionData && emotionData.risk_level >= 7 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-red-100 dark:bg-red-900/50 rounded-xl border-2 border-red-500"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400 flex-shrink-0 animate-pulse" />
                    <div>
                      <h4 className="font-bold text-red-900 dark:text-red-100 mb-1">High Risk Detected</h4>
                      <p className="text-xs text-red-800 dark:text-red-200 mb-2">
                        Please consider reaching out to a crisis helpline:
                      </p>
                      <ul className="text-xs text-red-700 dark:text-red-300 space-y-1">
                        <li>📞 988 - Suicide & Crisis Lifeline</li>
                        <li>💬 Text HOME to 741741 - Crisis Text Line</li>
                        <li>🚨 911 for immediate emergency</li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              <Button
                variant="destructive"
                onClick={deleteSessionData}
                className="w-full bg-gradient-to-r from-red-500 to-pink-500 dark:from-red-400 dark:to-pink-400 hover:from-red-600 hover:to-pink-600"
              >
                Clear Session Data
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}