import React, { useState, useRef, useEffect } from "react";
import { Button } from "../../../ui/button";
import { Input } from "../../../ui/input";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router-dom";
import * as authService from "../services/authService.ts";
import voiceService from "../services/voiceService.ts";
import { chatAPI } from "../services/chatbotapi.ts";
import SkinAnalysisComponent from "./SkinAnalysisComponent.tsx";
import PathologyReportComponent from "./PathologyReportComponent.tsx";
import {
  Send, X, Trash2, Upload, MapPin, Bot, User,
  Stethoscope, Loader2, AlertCircle, FileText,
  Mic, MicOff, Volume2, Shield, Thermometer,
  Brain, Activity, Heart, Sparkles, Clock,
  ChevronRight, AlertTriangle, CheckCircle2,
  Zap, HeartPulse, Pill, ChevronDown, ChevronUp,
  ExternalLink, Info, Phone, Siren, Hospital,
  Ambulance, MessageSquare, Sparkle, Languages,
  Radio, Waves, Image as ImageIcon, Cpu,
  Cctv, Satellite, CpuIcon, Globe, Network,
  ZapIcon, Scan, Wifi, Bluetooth, Settings,
  ShieldAlert, ThermometerSnowflake, Eye,
  CircuitBoard, Microchip, Server, Database,
  Lock, Unlock, ScanEye, Radar,
  ScanSearch, Barcode, QrCode, Binary,
  ActivitySquare, Cpu as CpuIcon2, Braces,
  Zap as ZapIcon2, Play, Pause, Music, Drum,
  TestTube, History, ClipboardCheck
} from "lucide-react";
import { medaiProService, PrescriptionAnalysis, LabAnalysis, RiskAssessment, ClinicalAnalysis } from "../../../services/medaiProService";
import { useProfile } from "../services/ProfileContext";

type Message = {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: Date;
  metadata?: {
    symptoms?: string[];
    conditions?: Array<{
      condition: string;
      confidence: number;
      matchingSymptoms: number;
      totalSymptoms: number;
      urgency?: "low" | "medium" | "high";
    }>;
    location?: string;
    alert?: boolean;
    vision?: {
      age?: number;
      provider?: string;
      visionSummary?: string;
      previewUrl?: string;
      isSkinAnalysis?: boolean;
      possibleConditions?: string[];
    };
    medaiPro?: {
      analysisType: 'prescription' | 'lab' | 'risk' | 'clinical';
      results: any;
      disclaimer?: string;
    };
  };
};

interface ChatResponse {
  answer: string;
  success: boolean;
  relevant_chunks: number;
  symptoms_detected: string[];
  possible_conditions: Array<{
    condition: string;
    confidence: number;
    matchingSymptoms: number;
    totalSymptoms: number;
  }>;
  location: string;
  alert_triggered: boolean;
}

export default function FloatingAIChat() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [initProgress, setInitProgress] = useState(0);
  const [initMessage, setInitMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [cpuLoad, setCpuLoad] = useState(0);
  const [networkSignal, setNetworkSignal] = useState(100);
  const [securityLevel, setSecurityLevel] = useState("CRITICAL");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "**SYSTEM INITIALIZED**\nNeural network online. Diagnostic protocols loaded.\nHow can I assist with your medical analysis?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [profileAddress, setProfileAddress] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [expandedCondition, setExpandedCondition] = useState<number | null>(null);
  const [showSOSPulse, setShowSOSPulse] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('or');
  const [supportedLanguages, setSupportedLanguages] = useState<Record<string, any>>({});
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [age, setAge] = useState<number>(30);
  const [visionProvider, setVisionProvider] = useState<"openai" | "huggingface" | "local">("openai");
  const [hfModel, setHfModel] = useState<string>("google/vit-base-patch16-224");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const initIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [showAnimation, setShowAnimation] = useState(true);
  const [showSkinAnalysis, setShowSkinAnalysis] = useState(false);
  const [showPathologyPanel, setShowPathologyPanel] = useState(false);

  // MedAI Pro Specific States
  const [activeAnalysisMode, setActiveAnalysisMode] = useState<'none' | 'prescription' | 'lab' | 'risk' | 'clinical'>('none');
  const [labResultsInput, setLabResultsInput] = useState<Record<string, string>>({});
  const [prescriptionTextInput, setPrescriptionTextInput] = useState("");
  const [encyclopediaTextInput, setEncyclopediaTextInput] = useState("");
  const [encyclopediaQueryInput, setEncyclopediaQueryInput] = useState("");
  const { profileData } = useProfile();

  // System initialization sequence with dancing stethoscope
  const initializeSystem = () => {
    setIsInitializing(true);
    setInitProgress(0);
    setShowAnimation(true);
    setInitMessage("ACTIVATING NEURAL CORE...");

    const initSteps = [
      { progress: 15, message: "CALIBRATING STETHOSCOPE..." },
      { progress: 30, message: "SYNCING HEARTBEAT RHYTHMS..." },
      { progress: 45, message: "LOADING DIAGNOSTIC DANCE MODULES..." },
      { progress: 60, message: "ESTABLISHING MEDICAL BEAT..." },
      { progress: 75, message: "FINALIZING ROBOTIC GROOVE..." },
      { progress: 90, message: "OPTIMIZING DIAGNOSTIC FLOW..." },
      { progress: 100, message: "SYSTEM READY" },
    ];

    let currentStep = 0;

    initIntervalRef.current = setInterval(() => {
      if (currentStep < initSteps.length) {
        setInitProgress(initSteps[currentStep].progress);
        setInitMessage(initSteps[currentStep].message);
        currentStep++;
      } else {
        if (initIntervalRef.current) {
          clearInterval(initIntervalRef.current);
        }
        // Hide animation and show final state
        setTimeout(() => {
          setShowAnimation(false);
          setTimeout(() => {
            setIsInitializing(false);
            setIsConnected(true);
          }, 300);
        }, 500);
      }
    }, 700); // 5-second total initialization
  };

  useEffect(() => {
    if (isOpen && !isConnected) {
      initializeSystem();
    }

    return () => {
      if (initIntervalRef.current) {
        clearInterval(initIntervalRef.current);
      }
    };
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const fetchProfileAddress = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await authService.getProfile();
        if (response.data) {
          setUserProfile(response.data);
          if ((response.data as any).address) {
            setProfileAddress((response.data as any).address);
          }
        }
      } catch (error) {
        console.warn(
          "⚠️ Failed to load profile address for chat context:",
          error
        );
      }
    };

    fetchProfileAddress();
    loadSupportedLanguages();

    // Simulate system metrics
    const interval = setInterval(() => {
      setCpuLoad(Math.floor(Math.random() * 30) + 10);
      setNetworkSignal(Math.floor(Math.random() * 20) + 80);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const loadSupportedLanguages = async () => {
    try {
      const languages = await voiceService.getSupportedLanguages();
      setSupportedLanguages(languages);
    } catch (error) {
      console.warn('Failed to load languages:', error);
    }
  };

  const requestLocationPermission = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setUserLocation(location);
          setLocationEnabled(true);
        },
        (error) => {
          console.log("📍 Location access denied, using IP-based location");
          setLocationEnabled(false);
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000,
        }
      );
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await chatAPI.uploadPDF(file);

      if (result.success) {
        setMessages(prev => [...prev, {
          role: "user",
          content: `Uploaded document for indexing: ${file.name}`,
          timestamp: new Date()
        }]);

        setMessages(prev => [...prev, {
          role: "assistant",
          content: `**DOCUMENT PROCESSED**\nSuccessfully indexed \`${file.name}\` into medical knowledge base.\nTotal chunks created: ${result.data?.chunks || 'N/A'}`,
          timestamp: new Date(),
        }]);
      } else {
        throw new Error(result.message);
      }
    } catch (error: any) {
      console.error("File upload failed:", error);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: `**UPLOAD ERROR**\n${error.message || "Failed to process document."}`,
        timestamp: new Date(),
      }]);
    } finally {
      setUploading(false);
      if (event.target) event.target.value = "";
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: new Date(),
      metadata: {
        location: userLocation ? `${userLocation.latitude}, ${userLocation.longitude}` : undefined
      }
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setLoading(true);

    try {
      // Use enhanced chat for medical analysis (question only as requested)
      const result = await chatAPI.enhancedChat(currentInput, userLocation);

      if (result.success) {
        const data = result.data;
        const aiResponse: Message = {
          role: "assistant",
          content: data.answer,
          timestamp: new Date(),
          metadata: {
            symptoms: data.symptom_analysis?.symptoms || [],
            conditions: data.symptom_analysis?.conditions?.map((c: any) => ({
              condition: c.condition,
              confidence: c.confidence || 0.8,
              urgency: data.triage_level || 'low'
            })),
            alert: data.emergency_detected
          }
        };
        setMessages(prev => [...prev, aiResponse]);

        // If voice response is available, play it (not implemented in standard enhanced-chat yet, but good for future)
        // if (data.audio_response) voiceService.playAudio(data.audio_response);
      } else {
        throw new Error(result.message);
      }
    } catch (error: any) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: `**SYSTEM ERROR**\nConnection to MediBot Core failed. ${error.message || "Please check if backend is running."}`,
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !loading) {
      e.preventDefault();
      sendMessage();
    }
  };

  const enableLocation = () => {
    requestLocationPermission();
  };

  const toggleChat = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    if (newState) {
      requestLocationPermission();
    } else {
      setIsConnected(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "**SYSTEM RESET**\nNeural cache cleared. Ready for new diagnostic session.",
        timestamp: new Date(),
      },
    ]);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageUploadClick = () => {
    imageInputRef.current?.click();
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageUploading(true);
    try {
      // Create preview 
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);

      // Convert image to Base64 for API
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
      const base64Image = await base64Promise;

      setMessages(prev => [...prev, {
        role: "user",
        content: `Visual analysis request for: ${file.name}`,
        timestamp: new Date(),
        metadata: {
          vision: { previewUrl, isSkinAnalysis: true }
        }
      }]);

      const result = await chatAPI.analyzeVision(base64Image, true);

      if (result.success) {
        const data = result.data;
        setMessages(prev => [...prev, {
          role: "assistant",
          content: data.answer || data.analysis || result.message,
          timestamp: new Date(),
          metadata: {
            vision: {
              previewUrl,
              isSkinAnalysis: true,
              possibleConditions: data.conditions?.map((c: any) => c.label || c) || []
            }
          }
        }]);
      } else {
        throw new Error(result.message);
      }
    } catch (error: any) {
      console.error("Image analysis failed:", error);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: `**ANALYSIS FAILED**\n${error.message || "Could not process image."}`,
        timestamp: new Date(),
      }]);
    } finally {
      setImageUploading(false);
      if (event.target) event.target.value = "";
    }
  };

  const toggleVoiceInput = async () => {
    if (isRecording) {
      setIsRecording(false);
      try {
        const audioBlob = await voiceService.stopRecording();
        setLoading(true);

        // Option 1: Full voice chat flow (transcribe -> query -> translate -> tts)
        const result = await voiceService.voiceChat(audioBlob, userProfile?._id, selectedLanguage);

        if (result.success) {
          // Add transcription to chat
          setMessages(prev => [...prev, {
            role: "user",
            content: result.original_text,
            timestamp: new Date()
          }]);

          // Add response
          setMessages(prev => [...prev, {
            role: "assistant",
            content: result.translated_response || result.english_response,
            timestamp: new Date()
          }]);

          // Note: If result contains base64 audio, we could play it here
        }
      } catch (error: any) {
        console.error("Voice processing failed:", error);
        setMessages(prev => [...prev, {
          role: "assistant",
          content: `**VOICE ERROR**\n${error.message || "Failed to process audio."}`,
          timestamp: new Date(),
        }]);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      await voiceService.startRecording();
      setIsRecording(true);
    } catch (error: any) {
      console.error("Voice recording failed:", error);
      alert(error.message || "Failed to access microphone.");
    }
  };

  const handleSOSClick = () => {
    setShowSOSPulse(true);
    setTimeout(() => {
      navigate('/emergency');
    }, 300);
  };

  const handleMedAIPrescription = async () => {
    if (!prescriptionTextInput.trim()) return;
    setLoading(true);
    try {
      const results = await medaiProService.analyzePrescription(
        prescriptionTextInput,
        profileData?.allergies?.map(a => a.name) || []
      );

      setMessages(prev => [...prev, {
        role: "user",
        content: `Analyzing prescription: ${prescriptionTextInput.substring(0, 50)}...`,
        timestamp: new Date()
      }, {
        role: "assistant",
        content: "I have analyzed your prescription for safety and accuracy. See the clinical findings below:",
        timestamp: new Date(),
        metadata: {
          medaiPro: {
            analysisType: 'prescription',
            results: results,
            disclaimer: medaiProService.getMedicalDisclaimer()
          }
        }
      }]);
      setActiveAnalysisMode('none');
      setPrescriptionTextInput("");
    } catch (error: any) {
      console.error("Prescription analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMedAILab = async () => {
    const numericResults: Record<string, number> = {};
    Object.entries(labResultsInput).forEach(([key, val]) => {
      if (val) numericResults[key] = parseFloat(val);
    });

    if (Object.keys(numericResults).length === 0) return;
    setLoading(true);
    try {
      const results = await medaiProService.analyzeLabResults(numericResults);
      setMessages(prev => [...prev, {
        role: "user",
        content: `Analyzing lab results for: ${Object.keys(numericResults).join(', ')}`,
        timestamp: new Date()
      }, {
        role: "assistant",
        content: "Clinical interpretation for your lab results is ready. Please review the findings and consult your doctor for diagnosis:",
        timestamp: new Date(),
        metadata: {
          medaiPro: {
            analysisType: 'lab',
            results: results,
            disclaimer: medaiProService.getMedicalDisclaimer()
          }
        }
      }]);
      setActiveAnalysisMode('none');
      setLabResultsInput({});
    } catch (error: any) {
      console.error("Lab analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMedAIRisk = async () => {
    setLoading(true);
    try {
      const results = await medaiProService.assessRiskFactors(profileData || {});
      setMessages(prev => [...prev, {
        role: "user",
        content: "Run chronic disease risk assessment based on my medical profile.",
        timestamp: new Date()
      }, {
        role: "assistant",
        content: "Based on your clinical profile, I've generated the following risk assessments. These are proactive measures for better health management:",
        timestamp: new Date(),
        metadata: {
          medaiPro: {
            analysisType: 'risk',
            results: results,
            disclaimer: medaiProService.getMedicalDisclaimer()
          }
        }
      }]);
      setActiveAnalysisMode('none');
    } catch (error: any) {
      console.error("Risk assessment failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMedAIClinical = async () => {
    if (!encyclopediaTextInput.trim() || !encyclopediaQueryInput.trim()) return;
    setLoading(true);
    try {
      const results = await medaiProService.analyzePDFMedicalContent(
        encyclopediaTextInput,
        encyclopediaQueryInput
      );

      setMessages(prev => [...prev, {
        role: "user",
        content: `Analyzing medical content for query: ${encyclopediaQueryInput}`,
        timestamp: new Date()
      }, {
        role: "assistant",
        content: "I've analyzed the medical content you provided. Here is the clinical summary:",
        timestamp: new Date(),
        metadata: {
          medaiPro: {
            analysisType: 'clinical',
            results: results,
            disclaimer: medaiProService.getMedicalDisclaimer()
          }
        }
      }]);
      setActiveAnalysisMode('none');
      setEncyclopediaTextInput("");
      setEncyclopediaQueryInput("");
    } catch (error: any) {
      console.error("Clinical analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getConditionIcon = (condition: string) => {
    const lowerCondition = condition.toLowerCase();
    if (lowerCondition.includes('heart') || lowerCondition.includes('cardiac')) return <Heart className="w-4 h-4" />;
    if (lowerCondition.includes('fever') || lowerCondition.includes('temp') || lowerCondition.includes('flu')) return <Thermometer className="w-4 h-4" />;
    if (lowerCondition.includes('brain') || lowerCondition.includes('neuro') || lowerCondition.includes('headache')) return <Brain className="w-4 h-4" />;
    if (lowerCondition.includes('pain') || lowerCondition.includes('ache')) return <Activity className="w-4 h-4" />;
    if (lowerCondition.includes('respiratory') || lowerCondition.includes('breath')) return <HeartPulse className="w-4 h-4" />;
    if (lowerCondition.includes('infection') || lowerCondition.includes('virus')) return <Pill className="w-4 h-4" />;
    return <Stethoscope className="w-4 h-4" />;
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high": return "bg-rose-500 text-white";
      case "medium": return "bg-amber-500 text-white";
      case "low": return "bg-emerald-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

  const SymptomAnalysisCard = ({ message }: { message: Message }) => {
    if (!message.metadata?.conditions?.length) return null;

    return (
      <div className="mt-4 p-4 bg-gradient-to-r from-gray-900/50 to-black/50 border border-cyan-500/20 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-mono text-cyan-300">SYMPTOM ANALYSIS</h3>
        </div>

        <div className="space-y-3">
          {message.metadata.conditions.map((condition, idx) => (
            <div key={idx} className="p-3 bg-black/30 rounded-lg border border-gray-800">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getConditionIcon(condition.condition)}
                  <span className="font-mono text-sm text-gray-200">
                    {condition.condition}
                  </span>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-mono ${getUrgencyColor(condition.urgency || "low")}`}>
                  {condition.urgency?.toUpperCase() || "LOW"}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Confidence</span>
                  <span className="text-cyan-300 font-mono">
                    {(condition.confidence * 100).toFixed(1)}%
                  </span>
                </div>

                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                    style={{ width: `${condition.confidence * 100}%` }}
                  ></div>
                </div>

                <div className="text-xs text-gray-400">
                  Matching {condition.matchingSymptoms} of {condition.totalSymptoms} symptoms
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const VisionAnalysisCard = ({ message }: { message: Message }) => {
    if (!message.metadata?.vision?.isSkinAnalysis) return null;

    const vision = message.metadata.vision;

    return (
      <div className="mt-4 p-4 bg-gradient-to-r from-gray-900/50 to-black/50 border border-purple-500/20 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <ScanSearch className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-mono text-purple-300">VISUAL ANALYSIS</h3>
        </div>

        <div className="space-y-4">
          {vision.previewUrl && (
            <div className="relative rounded-lg overflow-hidden border border-gray-800">
              <img
                src={vision.previewUrl}
                alt="Analysis preview"
                className="w-full h-48 object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                <div className="text-xs font-mono text-gray-300">SKIN ANALYSIS PREVIEW</div>
              </div>
            </div>
          )}

          {vision.possibleConditions && vision.possibleConditions.length > 0 && (
            <div>
              <h4 className="text-sm font-mono text-gray-300 mb-2">POSSIBLE CONDITIONS:</h4>
              <div className="flex flex-wrap gap-2">
                {vision.possibleConditions.map((condition, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-purple-900/30 border border-purple-500/30 rounded-lg text-xs text-purple-300 font-mono"
                  >
                    {condition}
                  </span>
                ))}
              </div>
            </div>
          )}

          {vision.visionSummary && (
            <div className="p-3 bg-black/30 rounded-lg border border-gray-800">
              <div className="text-xs text-gray-400 mb-1">SUMMARY</div>
              <div className="text-sm text-gray-200">{vision.visionSummary}</div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const MedAIProResultCard = ({ message }: { message: Message }) => {
    if (!message.metadata?.medaiPro) return null;
    const { analysisType, results, disclaimer } = message.metadata.medaiPro;

    return (
      <div className="mt-4 p-4 bg-white border border-cyan-100 rounded-xl shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-cyan-500" />
          <h3 className="text-sm font-bold text-cyan-700 capitalize">
            MEDAI PRO: {analysisType.replace('_', ' ')} ANALYSIS
          </h3>
        </div>

        {analysisType === 'prescription' && (
          <div className="space-y-4">
            {(results as PrescriptionAnalysis).alerts.map((alert, idx) => (
              <div key={idx} className={`p-3 rounded-lg border ${medaiProService.getSeverityColor(alert.severity)}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{medaiProService.getUrgencyIcon(alert.urgency)}</span>
                  <span className="font-bold text-sm">{alert.title}</span>
                </div>
                <p className="text-xs mb-2 opacity-90">{alert.description}</p>
                <div className="text-xs font-semibold">Recommendation: {alert.recommendation}</div>
              </div>
            ))}
            {results.requires_doctor_review && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <span className="text-xs text-red-700 font-bold">PROFESSIONAL REVIEW REQUIRED</span>
              </div>
            )}
          </div>
        )}

        {analysisType === 'lab' && (
          <div className="space-y-3">
            {(results as LabAnalysis[]).map((analysis, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-sm capitalize">{analysis.test_name.replace('_', ' ')}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${medaiProService.getLabStatusColor(analysis.status)}`}>
                    {analysis.status.toUpperCase()}
                  </span>
                </div>
                <div className="text-xs text-gray-600 mb-2">
                  {analysis.patient_value} (Range: {analysis.reference_range[0]}-{analysis.reference_range[1]})
                </div>
                <p className="text-xs italic text-gray-700">{analysis.clinical_significance}</p>
              </div>
            ))}
          </div>
        )}

        {analysisType === 'risk' && (
          <div className="space-y-4">
            {(results as RiskAssessment[]).map((assessment, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-sm capitalize">{assessment.risk_type} RISK</span>
                  <span className={`text-xs ${medaiProService.getRiskLevelColor(assessment.risk_level)}`}>
                    {assessment.risk_level.toUpperCase()}
                  </span>
                </div>
                <div className="relative h-2 bg-gray-200 rounded-full mb-3 overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${assessment.risk_score > 60 ? 'from-orange-500 to-red-500' : 'from-green-500 to-yellow-500'}`}
                    style={{ width: `${assessment.risk_score}%` }}
                  />
                </div>
                <div className="text-[10px] font-medium text-gray-500 mb-2">
                  SCORE: {assessment.risk_score.toFixed(1)}/100 | {medaiProService.getRiskInterpretation(assessment.risk_score)}
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-cyan-600">PREVENTIVE MEASURES:</div>
                  {assessment.preventive_measures.slice(0, 2).map((m, i) => (
                    <div key={i} className="text-[10px] text-gray-600 flex items-start gap-1">
                      <div className="w-1 h-1 bg-cyan-400 rounded-full mt-1" /> {m}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {analysisType === 'clinical' && (
          <div className="space-y-4">
            <div className="bg-cyan-50 p-3 rounded-lg border border-cyan-100">
              <h4 className="text-xs font-bold text-cyan-800 mb-2 uppercase tracking-wide">Summary</h4>
              <p className="text-xs text-gray-700 leading-relaxed">{(results as ClinicalAnalysis).summary}</p>
            </div>

            {(results as ClinicalAnalysis).key_findings.length > 0 && (
              <div>
                <h4 className="text-[10px] font-bold text-cyan-700 mb-1 uppercase tracking-wider">Key Findings</h4>
                <div className="space-y-1">
                  {(results as ClinicalAnalysis).key_findings.map((finding, i) => (
                    <div key={i} className="text-xs text-gray-600 flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full mt-1.5 shrink-0" />
                      <span>{finding}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(results as ClinicalAnalysis).recommendations.length > 0 && (
              <div>
                <h4 className="text-[10px] font-bold text-emerald-700 mb-1 uppercase tracking-wider">Recommendations</h4>
                <div className="space-y-1">
                  {(results as ClinicalAnalysis).recommendations.map((rec, i) => (
                    <div key={i} className="text-xs text-gray-600 flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-1.5 shrink-0" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {disclaimer && (
          <div className="mt-4 pt-3 border-t border-gray-100 text-[10px] text-gray-500 italic">
            {disclaimer}
          </div>
        )}
      </div>
    );
  };

  // Dancing stethoscope animation component
  const DancingStethoscopeAnimation = () => (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      {/* Background pulsating grid */}
      <div className="absolute inset-0 grid-pattern opacity-20"></div>

      {/* Animated music bars */}
      <div className="absolute top-10 flex items-end justify-center gap-1 h-16 w-32">
        {[1, 2, 3, 4, 5, 4, 3, 2].map((height, idx) => (
          <div
            key={idx}
            className="w-2 bg-gradient-to-t from-cyan-500 to-blue-500 rounded-t-lg animate-pulse"
            style={{
              height: `${height * 8}px`,
              animationDelay: `${idx * 0.1}s`,
              animationDuration: '0.8s'
            }}
          />
        ))}
      </div>

      {/* Main dancing stethoscope */}
      <div className="relative z-10 mt-20">
        {/* Stethoscope body */}
        <div className="relative animate-bounce-slow">
          {/* Tube curve */}
          <div className="absolute -top-12 -left-8 w-24 h-12 border-t-4 border-r-4 border-cyan-400 rounded-tr-full transform rotate-45"></div>
          <div className="absolute -top-12 -right-8 w-24 h-12 border-t-4 border-l-4 border-blue-400 rounded-tl-full transform -rotate-45"></div>

          {/* Stethoscope head */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full border-4 border-cyan-500/50 bg-gradient-to-br from-cyan-900/30 to-black/50 animate-pulse"></div>

            {/* Earpieces */}
            <div className="absolute -left-6 top-1/2 -translate-y-1/2">
              <div className="w-4 h-12 bg-gradient-to-b from-cyan-600 to-blue-600 rounded-r-lg transform rotate-12 animate-float"></div>
            </div>
            <div className="absolute -right-6 top-1/2 -translate-y-1/2">
              <div className="w-4 h-12 bg-gradient-to-b from-blue-600 to-cyan-600 rounded-l-lg transform -rotate-12 animate-float-reverse"></div>
            </div>
          </div>

          {/* Dancing motion indicators */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>

        {/* Animated heartbeat waves */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-32 h-32 border-2 border-cyan-500/30 rounded-full animate-ping"></div>
          <div className="w-40 h-40 border-2 border-blue-500/20 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
          <div className="w-48 h-48 border border-purple-500/10 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
        </div>

        {/* Dancing particles */}
        <div className="absolute inset-0">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full animate-float-particles"
              style={{
                left: `${(i % 4) * 25}%`,
                top: `${Math.floor(i / 4) * 25}%`,
                animationDelay: `${i * 0.2}s`,
                animationDuration: '3s'
              }}
            />
          ))}
        </div>
      </div>

      {/* Musical notes */}
      <div className="absolute bottom-20 flex gap-4">
        {['♪', '♫', '♬', '♪'].map((note, i) => (
          <div
            key={i}
            className="text-2xl text-cyan-400 animate-bounce"
            style={{
              animationDelay: `${i * 0.3}s`,
              animationDuration: '1.5s'
            }}
          >
            {note}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Floating AI Core - Cyan & White Theme */}
      <div className="fixed bottom-6 left-6 z-50">
        <button
          onClick={toggleChat}
          className="relative group w-20 h-20 rounded-3xl flex items-center justify-center transition-all duration-700 hover:scale-110 shadow-2xl"
          style={{
            background: `linear-gradient(145deg, #06b6d4, #0891b2)`,
            boxShadow: `
              0 8px 32px rgba(6, 182, 212, 0.4),
              0 4px 12px rgba(0,0,0,0.1),
              inset 0 2px 4px rgba(255,255,255,0.3)
            `,
          }}
        >
          {/* Flowing gradient animation */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden">
            <div
              className="absolute inset-0 bg-gradient-to-r from-cyan-300/40 via-white/30 to-cyan-400/40 animate-gradient-flow"
              style={{
                backgroundSize: '200% 200%',
              }}
            ></div>

            {/* Liquid bubbles */}
            <div className="absolute top-0 left-0 w-16 h-16 bg-white/20 rounded-full animate-bubble" style={{ animationDelay: '0s' }}></div>
            <div className="absolute bottom-0 right-0 w-12 h-12 bg-white/20 rounded-full animate-bubble" style={{ animationDelay: '2s' }}></div>
            <div className="absolute top-1/2 left-1/3 w-8 h-8 bg-white/20 rounded-full animate-bubble" style={{ animationDelay: '4s' }}></div>

            {/* Ripple effect */}
            <div className="absolute inset-0 animate-ripple">
              <div className="absolute inset-0 bg-white/10 rounded-3xl transform scale-0 animate-ripple-wave"></div>
            </div>
          </div>

          {/* Main icon container */}
          <div className="relative z-10">
            <div
              className="absolute inset-0 rounded-full bg-white/30 blur-xl animate-pulse"
              style={{ animationDuration: '3s' }}
            ></div>
            {isOpen ? (
              <div className="relative">
                <X className="w-8 h-8 text-white drop-shadow-lg" />
                <div className="absolute inset-0 bg-white/40 blur-xl rounded-full animate-ping"></div>
              </div>
            ) : (
              <div className="relative">
                <Cpu className="w-8 h-8 text-white drop-shadow-lg animate-pulse" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping"></div>
                <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-cyan-200 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
              </div>
            )}
          </div>

          {/* Status indicator */}
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-full text-xs text-cyan-600 font-semibold tracking-wider bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300">
            {isConnected ? 'ONLINE' : 'STANDBY'}
          </div>

          {/* Highlight reflection */}
          <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-white/40 to-transparent rounded-t-3xl"></div>
        </button>
      </div>

      {/* Chat Interface - Cyan & White Theme */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-cyan-900/20 backdrop-blur-sm animate-fade-in">
          <div
            className="relative w-full max-w-4xl h-[90vh] rounded-3xl flex flex-col overflow-hidden animate-scale-in bg-white shadow-2xl"
            style={{
              boxShadow: `
                0 25px 50px -12px rgba(6, 182, 212, 0.3),
                0 0 0 1px rgba(6, 182, 212, 0.1)
              `,
            }}
          >
            {/* Background decorative elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-0 -left-20 w-72 h-72 bg-cyan-100 rounded-full blur-3xl opacity-30 animate-pulse"></div>
              <div className="absolute bottom-0 -right-20 w-96 h-96 bg-cyan-50 rounded-full blur-3xl opacity-40 animate-pulse" style={{ animationDelay: '2s' }}></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-100/30 rounded-full blur-2xl"></div>

              {/* Floating bubbles */}
              <div className="absolute top-10 left-10 w-20 h-20 bg-cyan-100/40 rounded-full animate-float"></div>
              <div className="absolute bottom-10 right-10 w-16 h-16 bg-cyan-100/40 rounded-full animate-float" style={{ animationDelay: '1s' }}></div>
              <div className="absolute top-1/3 right-1/4 w-12 h-12 bg-cyan-100/40 rounded-full animate-float" style={{ animationDelay: '2s' }}></div>
            </div>

            {/* Initialization with dancing stethoscope */}
            {isInitializing ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 relative z-10">
                {/* Main animation container */}
                <div className="relative w-full h-96 mb-8">
                  {showAnimation ? (
                    <DancingStethoscopeAnimation />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="text-4xl mb-4 animate-pulse">
                          <Stethoscope className="w-16 h-16 text-white mx-auto drop-shadow-lg" />
                        </div>
                        <h2 className="text-2xl font-light text-white mb-2 tracking-wider">
                          READY FOR DIAGNOSIS
                        </h2>
                        <p className="text-white/60 text-sm font-light">Initialization complete</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress Indicator with glass morphism */}
                <div className="w-96 mb-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-white/80 text-sm font-light tracking-wider">MEDICAL AI BOOT SEQUENCE</span>
                    <span className="text-white text-sm font-light">{initProgress}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400/80 via-blue-400/80 to-emerald-400/80 rounded-full transition-all duration-300 relative"
                      style={{ width: `${initProgress}%` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer"></div>
                    </div>
                  </div>
                </div>

                {/* Status Messages */}
                <div className="text-center mb-8">
                  <p className="text-white text-xl mb-2 font-light tracking-wider">{initMessage}</p>
                  <p className="text-white/50 text-sm font-light animate-pulse">
                    {showAnimation ? "SYNCHRONIZING DIAGNOSTIC RHYTHM..." : "LAUNCHING INTERFACE..."}
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Header - Cyan & White Theme */}
                <div className="relative border-b border-cyan-100 p-6 bg-gradient-to-r from-cyan-500 to-cyan-600">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-transparent"></div>

                  <div className="relative flex justify-between items-start z-10">
                    <div className="flex items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white shadow-lg"
                      >
                        <Brain className="w-6 h-6 text-cyan-600" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h1 className="text-2xl font-bold text-white tracking-wide">
                            MEDIBOT
                          </h1>
                          <div className="flex gap-1">
                            <div className="w-1 h-4 bg-white rounded-full animate-pulse"></div>
                            <div className="w-1 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                        <p className="text-sm text-cyan-50 font-medium tracking-wide">
                          ADVANCED DIAGNOSTIC BOT
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={clearChat}
                        className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 transition-all flex items-center justify-center group"
                        title="Clear session"
                      >
                        <Trash2 className="w-4 h-4 text-white group-hover:text-white transition-colors" />
                      </button>
                      <button
                        onClick={() => {
                          setIsOpen(false);
                          setIsConnected(false);
                        }}
                        className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 transition-all flex items-center justify-center group"
                        title="Close"
                      >
                        <X className="w-4 h-4 text-white group-hover:text-white transition-colors" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex overflow-hidden">
                  {/* Left Panel - Chat Messages */}
                  <div className="flex-1 flex flex-col">
                    {/* Messages Container */}
                    <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gradient-to-b from-cyan-50/30 to-white">
                      {messages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slide-in`}
                          style={{ animationDelay: `${idx * 0.1}s` }}
                        >
                          <div
                            className={`relative max-w-[85%] rounded-2xl overflow-hidden shadow-lg ${msg.role === "user"
                              ? "bg-gradient-to-br from-cyan-500 to-cyan-600 border border-cyan-400"
                              : "bg-white border border-cyan-100"
                              }`}
                          >
                            <div className={`px-4 py-3 border-b ${msg.role === "user" ? "border-cyan-400/30" : "border-cyan-100"
                              }`}>
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-xl ${msg.role === "user"
                                  ? "bg-white/20"
                                  : "bg-cyan-50"
                                  }`}>
                                  {msg.role === "user" ? (
                                    <User className="w-4 h-4 text-white" />
                                  ) : (
                                    <Cpu className="w-4 h-4 text-cyan-600" />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-3">
                                    <span className={`text-sm font-semibold ${msg.role === "user" ? "text-white" : "text-cyan-700"
                                      }`}>
                                      {msg.role === "user" ? "USER" : "AI ASSISTANT"}
                                    </span>
                                    {msg.timestamp && (
                                      <span className={`text-xs font-medium ${msg.role === "user" ? "text-cyan-100" : "text-cyan-500"
                                        }`}>
                                        [{formatTime(msg.timestamp)}]
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="p-4">
                              <div className="prose prose-sm max-w-none">
                                <ReactMarkdown
                                  components={{
                                    h1: ({ node, ...props }) => <h1 className={`text-base font-semibold mt-2 mb-2 ${msg.role === "user" ? "text-white" : "text-cyan-900"}`} {...props} />,
                                    h2: ({ node, ...props }) => <h2 className={`text-sm font-semibold mt-2 mb-1.5 ${msg.role === "user" ? "text-cyan-50" : "text-cyan-800"}`} {...props} />,
                                    p: ({ node, ...props }) => <p className={`my-1.5 leading-relaxed ${msg.role === "user" ? "text-white" : "text-gray-700"}`} {...props} />,
                                    strong: ({ node, ...props }) => <strong className={`font-bold ${msg.role === "user" ? "text-white" : "text-cyan-700"}`} {...props} />,
                                    ul: ({ node, ...props }) => <ul className={`ml-4 list-disc space-y-1 my-2 ${msg.role === "user" ? "text-white" : "text-gray-700"}`} {...props} />,
                                    li: ({ node, ...props }) => <li className="py-0.5" {...props} />,
                                  }}
                                >
                                  {msg.content}
                                </ReactMarkdown>
                              </div>

                              {msg.metadata?.conditions && <SymptomAnalysisCard message={msg} />}
                              {msg.metadata?.vision?.isSkinAnalysis && <VisionAnalysisCard message={msg} />}
                              {msg.metadata?.medaiPro && <MedAIProResultCard message={msg} />}
                            </div>
                          </div>
                        </div>
                      ))}

                      {loading && (
                        <div className="flex justify-start animate-pulse">
                          <div className="max-w-[85%] bg-white border border-cyan-200 rounded-2xl p-4 shadow-lg">
                            <div className="flex items-center gap-4">
                              <div className="p-2 rounded-xl bg-cyan-50">
                                <Cpu className="w-5 h-5 text-cyan-600 animate-spin" />
                              </div>
                              <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                  <span className="text-sm font-semibold text-cyan-700">PROCESSING QUERY</span>
                                  <div className="flex space-x-1">
                                    <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                                    <div className="w-1.5 h-1.5 bg-cyan-300 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                                  </div>
                                </div>
                                <div className="text-xs font-medium text-cyan-600">
                                  ANALYZING SYMPTOM PATTERNS...
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area - Cyan & White Theme */}
                    <div className="p-4 border-t border-cyan-100 bg-white">
                      <div className="relative">
                        <div className="absolute left-4 top-4">
                          <div className="flex items-center gap-2">


                          </div>
                        </div>

                        <textarea
                          ref={textareaRef}
                          placeholder="Describe symptoms or ask medical questions..."
                          className="w-full pl-16 pr-24 py-4 rounded-xl bg-cyan-50 border-2 border-cyan-200 text-gray-800 placeholder:text-cyan-400 text-sm focus:outline-none focus:border-cyan-500 transition-all resize-none h-24"
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={handleKeyDown}
                          disabled={loading || uploading}
                          rows={3}
                        />

                        <div className="absolute right-3 bottom-3 flex items-center gap-2">
                          <button
                            onClick={toggleVoiceInput}
                            disabled={loading}
                            className={`w-10 h-10 rounded-xl border-2 transition-all flex items-center justify-center ${isRecording
                              ? 'bg-red-100 border-red-400 animate-pulse'
                              : 'bg-white border-cyan-300 hover:bg-cyan-50'
                              }`}
                          >
                            {isRecording ? (
                              <Radio className="w-5 h-5 text-red-500" />
                            ) : (
                              <Mic className="w-5 h-5 text-cyan-600" />
                            )}
                          </button>

                          <button
                            onClick={sendMessage}
                            disabled={loading || uploading || !input.trim()}
                            className="w-12 h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-lg"
                          >
                            {loading ? (
                              <Loader2 className="w-5 h-5 text-white animate-spin" />
                            ) : (
                              <Send className="w-5 h-5 text-white" />
                            )}
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3 px-2">
                          <span className="text-xs font-medium text-cyan-600">
                            CHAR: {input.length}/500
                          </span>
                          <span className="text-xs font-medium text-cyan-600">
                            PRESS <kbd className="px-2 py-1 bg-cyan-100 rounded text-cyan-700 font-semibold">ENTER</kbd> TO SEND
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Panel - Tools & Status */}
                  <div className="w-64 border-l border-cyan-100 bg-gradient-to-b from-cyan-50/50 to-white">
                    <div className="p-4 border-b border-cyan-100">
                      <h3 className="text-sm font-bold text-cyan-700 mb-3 tracking-wide">DIAGNOSTIC TOOLS</h3>
                      <div className="space-y-2">
                        <button
                          onClick={handleImageUploadClick}
                          disabled={imageUploading}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-white border-2 border-cyan-200 hover:bg-cyan-50 hover:border-cyan-300 transition-all disabled:opacity-50 shadow-sm"
                        >
                          {imageUploading ? (
                            <Loader2 className="w-4 h-4 text-cyan-600 animate-spin" />
                          ) : (
                            <ScanSearch className="w-4 h-4 text-cyan-600" />
                          )}
                          <span className="text-sm font-semibold text-cyan-700">
                            {imageUploading ? "SCANNING..." : "IMAGE ANALYSIS"}
                          </span>
                        </button>

                        <button
                          onClick={() => setShowSkinAnalysis(true)}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all shadow-sm"
                        >
                          <Eye className="w-4 h-4 text-white" />
                          <span className="text-sm font-semibold">
                            SKIN ANALYSIS
                          </span>
                        </button>

                        <button
                          onClick={handleUploadClick}
                          disabled={uploading}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-white border-2 border-cyan-200 hover:bg-cyan-50 hover:border-cyan-300 transition-all disabled:opacity-50 shadow-sm"
                        >
                          {uploading ? (
                            <Loader2 className="w-4 h-4 text-cyan-600 animate-spin" />
                          ) : (
                            <FileText className="w-4 h-4 text-cyan-600" />
                          )}
                          <span className="text-sm font-semibold text-cyan-700">
                            {uploading ? "PROCESSING..." : "DOCUMENT UPLOAD"}
                          </span>
                        </button>

                        <button
                          onClick={handleSOSClick}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-red-50 border-2 border-red-300 hover:bg-red-100 transition-all shadow-sm"
                        >
                          <Siren className="w-4 h-4 text-red-600" />
                          <span className="text-sm font-semibold text-red-600">EMERGENCY</span>
                        </button>

                        {/* 🔬 Pathology Tumor Detection Button */}
                        <button
                          onClick={() => setShowPathologyPanel(true)}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 transition-all shadow-sm"
                        >
                          <TestTube className="w-4 h-4 text-white" />
                          <span className="text-sm font-semibold">TUMOR DETECTION</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 🔬 Pathology Report Analysis Overlay */}
      {showPathologyPanel && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl h-[85vh] rounded-3xl shadow-2xl overflow-hidden border border-purple-500/30">
            <PathologyReportComponent
              userId={localStorage.getItem('userId') || undefined}
              onClose={() => setShowPathologyPanel(false)}
              onResult={(analysis) => {
                // When analysis is ready, add a summary message to the chat
                const verdict = analysis.verdict_label || analysis.verdict;
                const score = analysis.cancer_probability;
                const cancerType = analysis.detected_cancer_type?.name;
                const interpretation = analysis.ai_interpretation?.slice(0, 300);
                const summaryMsg = `🔬 **Pathology Analysis Complete**\n\n**Verdict:** ${verdict}\n**Cancer Probability:** ${score}/100\n${cancerType ? `**Detected Type:** ${cancerType}\n` : ""}\n${interpretation}...\n\n*See the full analysis in the Tumor Detection panel.*`;
                setMessages(prev => [...prev, {
                  role: "assistant",
                  content: summaryMsg,
                  timestamp: new Date()
                }]);
              }}
            />
          </div>
        </div>
      )}

      {/* MedAI Pro Analysis Overlay */}
      {activeAnalysisMode !== 'none' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-cyan-900/40 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-cyan-100">
            <div className="p-6 bg-gradient-to-r from-cyan-500 to-cyan-600 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-white" />
                <h3 className="text-xl font-bold text-white uppercase tracking-wider">
                  MedAI Pro: {activeAnalysisMode} Analysis
                </h3>
              </div>
              <button
                onClick={() => setActiveAnalysisMode('none')}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8">
              {activeAnalysisMode === 'prescription' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-cyan-700 mb-2">PASTE PRESCRIPTION TEXT</label>
                    <textarea
                      className="w-full h-48 p-4 rounded-xl border-2 border-cyan-100 focus:border-cyan-500 focus:outline-none transition-all resize-none shadow-sm"
                      placeholder="Enter medicine names, dosages, and instructions..."
                      value={prescriptionTextInput}
                      onChange={(e) => setPrescriptionTextInput(e.target.value)}
                    />
                  </div>
                  <Button
                    onClick={handleMedAIPrescription}
                    disabled={loading || !prescriptionTextInput.trim()}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-6 rounded-xl font-bold text-lg shadow-lg transition-all"
                  >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "START CLINICAL ANALYSIS"}
                  </Button>
                </div>
              )}

              {activeAnalysisMode === 'lab' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                    {['hemoglobin', 'fasting_glucose', 'hba1c', 'total_cholesterol', 'ldl', 'hdl', 'triglycerides', 'creatinine', 'white_blood_cells'].map((test) => (
                      <div key={test} className="space-y-1">
                        <label className="text-xs font-bold text-cyan-600 uppercase">{test.replace('_', ' ')}</label>
                        <input
                          type="number"
                          className="w-full p-3 rounded-lg border-2 border-cyan-50 bg-cyan-50/30 focus:border-cyan-500 focus:outline-none text-sm transition-all"
                          placeholder="Value"
                          value={labResultsInput[test] || ""}
                          onChange={(e) => setLabResultsInput(prev => ({ ...prev, [test]: e.target.value }))}
                        />
                      </div>
                    ))}
                  </div>
                  <Button
                    onClick={handleMedAILab}
                    disabled={loading || Object.keys(labResultsInput).length === 0}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-6 rounded-xl font-bold text-lg shadow-lg transition-all"
                  >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "ANALYZE LAB VALUES"}
                  </Button>
                </div>
              )}

              {activeAnalysisMode === 'risk' && (
                <div className="space-y-6 text-center">
                  <div className="p-8 rounded-2xl bg-cyan-50 border-2 border-dashed border-cyan-200">
                    <Activity className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
                    <h4 className="text-xl font-bold text-cyan-700 mb-2">Profile-Based Risk Assessment</h4>
                    <p className="text-sm text-cyan-600">
                      MediBot Pro will analyze your medical history, allergies, and chronic stats from your profile to identify potential health risks.
                    </p>
                  </div>
                  <Button
                    onClick={handleMedAIRisk}
                    disabled={loading || !profileData}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-6 rounded-xl font-bold text-lg shadow-lg transition-all"
                  >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "GENERATE RISK REPORT"}
                  </Button>
                </div>
              )}

              {activeAnalysisMode === 'clinical' && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-cyan-700 mb-2 uppercase">Medical Content (Paste here)</label>
                      <textarea
                        className="w-full h-32 p-3 rounded-xl border-2 border-cyan-100 focus:border-cyan-500 focus:outline-none transition-all resize-none text-sm"
                        placeholder="Paste article, encyclopedia entry, or medical text..."
                        value={encyclopediaTextInput}
                        onChange={(e) => setEncyclopediaTextInput(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-cyan-700 mb-2 uppercase">Your Clinical Question</label>
                      <input
                        className="w-full p-3 rounded-xl border-2 border-cyan-100 focus:border-cyan-500 focus:outline-none transition-all text-sm"
                        placeholder="What do you want to know about this content?"
                        value={encyclopediaQueryInput}
                        onChange={(e) => setEncyclopediaQueryInput(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleMedAIClinical}
                    disabled={loading || !encyclopediaTextInput.trim() || !encyclopediaQueryInput.trim()}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-6 rounded-xl font-bold text-lg shadow-lg transition-all"
                  >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "RUN CLINICAL ANALYSIS"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Skin Analysis Modal */}
      {showSkinAnalysis && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="relative w-full max-w-6xl h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
            <button
              onClick={() => setShowSkinAnalysis(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>

            <div className="h-full overflow-y-auto">
              <SkinAnalysisComponent />
            </div>
          </div>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
      />
      <input
        type="file"
        ref={imageInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Global Styles */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes float-reverse {
          0%, 100% { transform: translateY(0px) rotate(-12deg); }
          50% { transform: translateY(-15px) rotate(-12deg); }
        }
        
        @keyframes float-particles {
          0%, 100% { 
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          25% { 
            transform: translate(15px, -20px) scale(1.3);
            opacity: 0.8;
          }
          50% { 
            transform: translate(-10px, -30px) scale(0.9);
            opacity: 0.6;
          }
          75% { 
            transform: translate(20px, -15px) scale(1.2);
            opacity: 0.9;
          }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          25% { transform: translateY(-20px) rotate(8deg); }
          50% { transform: translateY(-8px) rotate(-8deg); }
          75% { transform: translateY(-15px) rotate(4deg); }
        }
        
        @keyframes gradient-flow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes bubble {
          0%, 100% { 
            transform: translateY(0) scale(1);
            opacity: 0.1;
          }
          50% { 
            transform: translateY(-30px) scale(1.2);
            opacity: 0.2;
          }
        }
        
        @keyframes ripple-wave {
          0% { transform: scale(0); opacity: 0.5; }
          100% { transform: scale(2); opacity: 0; }
        }
        
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        
        @keyframes slide-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
        
        .animate-spin-reverse {
          animation: spin-reverse 15s linear infinite;
        }
        
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-float-reverse {
          animation: float-reverse 3.5s ease-in-out infinite;
        }
        
        .animate-float-particles {
          animation: float-particles 4s ease-in-out infinite;
        }
        
        .animate-gradient-flow {
          animation: gradient-flow 10s ease infinite;
        }
        
        .animate-bubble {
          animation: bubble 6s ease-in-out infinite;
        }
        
        .animate-ripple-wave {
          animation: ripple-wave 3s ease-out infinite;
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        
        .animate-shimmer {
          animation: shimmer 2s infinite linear;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          background-size: 200% 100%;
        }
        
        .grid-pattern {
          background-image: 
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 6px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        
        /* Prevent body scroll when chat is open */
        body.chat-open {
          overflow: hidden;
        }
      `}</style>
    </>
  );
}