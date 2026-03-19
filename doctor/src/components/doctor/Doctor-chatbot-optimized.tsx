import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, Variants } from "framer-motion";
import * as tf from "@tensorflow/tfjs";
import * as use from "@tensorflow-models/universal-sentence-encoder";
import { marked } from "marked";
import {
  Heart, Send, Upload, User, Loader2, Mic, MicOff, Sparkles, Copy, RotateCcw,
  Stethoscope, AlertTriangle, ClipboardList, Pill, Calendar, Brain, Activity, Shield, Info, Moon, Sun,
  MessageCircle, Image, FileText, TestTube, History, HeartPulse, Dna, Scale
} from "lucide-react";

// API Configuration
const MAIN_SERVER_URL = "http://localhost:8000";
const PYTHON_API_URL = "http://localhost:5000";
const CANCER_API_URL = "http://localhost:5001";

// Service status check
const checkServiceStatus = async () => {
  const services = [
    { name: "Main Server", url: MAIN_SERVER_URL },
    { name: "Python AI", url: PYTHON_API_URL },
    { name: "Cancer Detection", url: CANCER_API_URL }
  ];

  const status = await Promise.allSettled(
    services.map(async service => {
      try {
        const response = await fetch(`${service.url}/health`, { 
          method: 'GET',
          signal: AbortSignal.timeout(3000)
        });
        return { ...service, status: response.ok ? 'online' : 'error' };
      } catch {
        return { ...service, status: 'offline' };
      }
    })
  );

  return status;
};

// Types
type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
  status?: "sending" | "success" | "error";
  options?: {
    text: string;
    action: () => void;
    icon?: React.ReactNode;
  }[];
};

type MedicalData = {
  radiology_images?: string[];
  pathology_reports?: string[];
  lab_results?: Record<string, any>;
  patient_history?: string[];
  symptoms?: string[];
  vital_signs?: Record<string, number>;
  genetic_info?: Record<string, any>;
};

type AnalysisResult = {
  patient_risk_score: number;
  predicted_diseases: Array<{
    disease: string;
    probability: number;
    severity: string;
  }>;
  organ_failure_risk: Record<string, number>;
  ai_radiology_analysis: Record<string, any>;
  treatment_recommendations: Array<{
    disease: string;
    medications: string[];
    monitoring: string[];
    lifestyle: string[];
    evidence_level: string;
  }>;
  evidence_summary: string[];
  surgical_planning_insights: Record<string, any>;
  predictive_medicine: Record<string, any>;
  confidence_scores: Record<string, number>;
};

// Medical Intents
const MEDICAL_INTENTS = {
  SYMPTOM_ANALYSIS: "symptom_analysis",
  PRESCRIPTION_SUGGESTION: "prescription_suggestion",
  LAB_REPORT_ANALYSIS: "lab_report_analysis",
  RADIOLOGY_ANALYSIS: "radiology_analysis",
  COMPREHENSIVE_ANALYSIS: "comprehensive_analysis",
  CANCER_DETECTION: "cancer_detection",
  TREATMENT_PLANNING: "treatment_planning",
  PREDICTIVE_MEDICINE: "predictive_medicine"
};

// Utility Functions
function cleanResponse(text: string): string {
  return text.replace(/\n{3,}/g, "\n\n").trim();
}

function extractMedicalData(text: string): MedicalData {
  const medicalData: MedicalData = {
    symptoms: [],
    vital_signs: {},
    patient_history: []
  };

  // Extract symptoms
  const symptomKeywords = ["fever", "cough", "pain", "headache", "nausea", "fatigue", "dizziness", "rash"];
  symptomKeywords.forEach(symptom => {
    if (text.toLowerCase().includes(symptom)) {
      medicalData.symptoms?.push(symptom);
    }
  });

  // Extract vital signs
  const bpMatch = text.match(/bp\s*(\d+)\/(\d+)/i);
  if (bpMatch) {
    medicalData.vital_signs!.blood_pressure_systolic = parseInt(bpMatch[1]);
    medicalData.vital_signs!.blood_pressure_diastolic = parseInt(bpMatch[2]);
  }

  const heartRateMatch = text.match(/heart rate\s*(\d+)/i);
  if (heartRateMatch) {
    medicalData.vital_signs!.heart_rate = parseInt(heartRateMatch[1]);
  }

  return medicalData;
}

// API Functions
async function callMainServer(endpoint: string, data: any): Promise<any> {
  try {
    const response = await fetch(`${MAIN_SERVER_URL}/api/doctor-panel/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(10000)
    });
    
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(`Main Server API error (${endpoint}):`, error);
    // Fallback to Python API
    console.log(`Falling back to Python API for ${endpoint}...`);
    return await callPythonAPI(endpoint, data);
  }
}

async function callPythonAPI(endpoint: string, data: any): Promise<any> {
  try {
    // Map main server endpoints to Python endpoints
    let pythonEndpoint = endpoint.replace(/-/g, '_');
    
    // Special mapping for ai-analysis endpoint
    if (pythonEndpoint === 'ai_analysis') {
      pythonEndpoint = 'ai_medical_analysis';
    }
    
    const response = await fetch(`${PYTHON_API_URL}/${pythonEndpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(10000)
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(`Python API error: ${errorMessage}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Python API error (${endpoint}):`, error);
    return { error: error.message };
  }
}

async function uploadMedicalFile(file: File, type: string): Promise<any> {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    const response = await fetch(`${MAIN_SERVER_URL}/api/doctor-panel/upload-medical-file`, {
      method: "POST",
      body: formData
    });
    
    if (!response.ok) throw new Error(`File upload error: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("File upload error:", error);
    return null;
  }
}

// Response Formatting Functions
function formatComprehensiveAnalysis(result: AnalysisResult): string {
  let response = "## 🧬 Comprehensive Medical Analysis\n\n";
  
  response += `### 🎯 Patient Risk Score: ${(result.patient_risk_score * 100).toFixed(1)}%\n\n`;
  
  if (result.predicted_diseases?.length > 0) {
    response += "### 🔬 Predicted Diseases\n\n";
    result.predicted_diseases.forEach((disease, index) => {
      response += `**${index + 1}. ${disease.disease}**\n`;
      response += `- Probability: ${(disease.probability * 100).toFixed(1)}%\n`;
      response += `- Severity: ${disease.severity}\n\n`;
    });
  }
  
  if (result.organ_failure_risk) {
    response += "### 🫁 Organ Failure Risk Assessment\n\n";
    Object.entries(result.organ_failure_risk).forEach(([organ, risk]) => {
      const riskPercent = (risk * 100).toFixed(1);
      response += `- **${organ.charAt(0).toUpperCase() + organ.slice(1)}**: ${riskPercent}%\n`;
    });
    response += "\n";
  }
  
  if (result.ai_radiology_analysis) {
    response += "### 📷 AI Radiology Analysis\n\n";
    response += `- Analysis completed with ${(result.confidence_scores?.radiology_analysis * 100 || 0).toFixed(1)}% confidence\n`;
    response += `- Key findings processed\n\n`;
  }
  
  if (result.treatment_recommendations?.length > 0) {
    response += "### 💊 Treatment Recommendations\n\n";
    result.treatment_recommendations.forEach((rec, index) => {
      response += `**${index + 1}. ${rec.disease}**\n`;
      if (rec.medications?.length > 0) {
        response += `- Medications: ${rec.medications.join(", ")}\n`;
      }
      if (rec.monitoring?.length > 0) {
        response += `- Monitoring: ${rec.monitoring.join(", ")}\n`;
      }
      if (rec.lifestyle?.length > 0) {
        response += `- Lifestyle: ${rec.lifestyle.join(", ")}\n`;
      }
      response += `- Evidence Level: ${rec.evidence_level}\n\n`;
    });
  }
  
  if (result.evidence_summary?.length > 0) {
    response += "### 📋 Evidence & Research Summary\n\n";
    result.evidence_summary.forEach((evidence: string) => {
      response += `- ${evidence}\n`;
    });
    response += "\n";
  }
  
  if (result.surgical_planning_insights) {
    response += "### 🔪 Surgical Planning Insights\n\n";
    response += `- Surgical candidates identified\n`;
    response += `- Risk factors assessed\n`;
    response += `- Recommendations provided\n\n`;
  }
  
  if (result.predictive_medicine) {
    response += "### 🔮 Predictive Medicine\n\n";
    response += `- Future risk predictions calculated\n`;
    response += `- Preventive measures suggested\n\n`;
  }
  
  if (result.confidence_scores) {
    response += "### 📊 Confidence Scores\n\n";
    Object.entries(result.confidence_scores).forEach(([component, score]) => {
      const scorePercent = (score * 100).toFixed(1);
      response += `- **${component.charAt(0).toUpperCase() + component.slice(1)}**: ${scorePercent}%\n`;
    });
    response += "\n";
  }
  
  response += "---\n\n*This analysis was generated using advanced AI algorithms and should be used as a reference tool. Always exercise professional medical judgment.*";
  
  return response;
}

// Medical Intent Classification
async function classifyMedicalIntent(text: string): Promise<string> {
  const lowerText = text.toLowerCase();
  
  // Keyword-based classification for efficiency
  if (lowerText.includes("comprehensive") || lowerText.includes("complete")) {
    return MEDICAL_INTENTS.COMPREHENSIVE_ANALYSIS;
  }
  if (lowerText.includes("cancer") || lowerText.includes("tumor")) {
    return MEDICAL_INTENTS.CANCER_DETECTION;
  }
  if (lowerText.includes("radiology") || lowerText.includes("x-ray") || lowerText.includes("ct") || lowerText.includes("mri")) {
    return MEDICAL_INTENTS.RADIOLOGY_ANALYSIS;
  }
  if (lowerText.includes("treatment") || lowerText.includes("prescribe")) {
    return MEDICAL_INTENTS.TREATMENT_PLANNING;
  }
  if (lowerText.includes("predict") || lowerText.includes("risk")) {
    return MEDICAL_INTENTS.PREDICTIVE_MEDICINE;
  }
  if (lowerText.includes("lab") || lowerText.includes("test") || lowerText.includes("result")) {
    return MEDICAL_INTENTS.LAB_REPORT_ANALYSIS;
  }
  
  return MEDICAL_INTENTS.SYMPTOM_ANALYSIS;
}

// Main Component
const DoctorChatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<{[key: string]: string}>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check service status on mount
  useEffect(() => {
    const checkServices = async () => {
      const status = await checkServiceStatus();
      const statusMap: {[key: string]: string} = {};
      status.forEach((result: any) => {
        if (result.status === 'fulfilled') {
          statusMap[result.value.name] = result.value.status;
        }
      });
      setServiceStatus(statusMap);
    };
    
    checkServices();
    // Check every 30 seconds
    const interval = setInterval(checkServices, 30000);
    return () => clearInterval(interval);
  }, []);

  // Quick suggestions for medical inputs
  const medicalSuggestions = [
    { text: "Comprehensive patient analysis", icon: <Activity size={16} /> },
    { text: "Analyze radiology images", icon: <Image size={16} /> },
    { text: "Review pathology reports", icon: <FileText size={16} /> },
    { text: "Interpret lab test results", icon: <TestTube size={16} /> },
    { text: "Patient history assessment", icon: <History size={16} /> },
    { text: "Symptoms and vital signs", icon: <HeartPulse size={16} /> },
    { text: "Genetic risk analysis", icon: <Dna size={16} /> },
    { text: "Surgical planning", icon: <Scale size={16} /> }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Classify medical intent
      const intent = await classifyMedicalIntent(input);
      
      // Extract medical data from input
      const medicalData = extractMedicalData(input);
      
      // Add age and gender if mentioned
      const ageMatch = input.match(/(\d+)\s*(years? old|yo)/i);
      if (ageMatch) {
        (medicalData as any).age = parseInt(ageMatch[1]);
      }
      
      if (input.toLowerCase().includes("male") || input.toLowerCase().includes("man")) {
        (medicalData as any).gender = "male";
      } else if (input.toLowerCase().includes("female") || input.toLowerCase().includes("woman")) {
        (medicalData as any).gender = "female";
      }

      let responseText = "";
      let options: Message["options"] = [];

      // Route to appropriate analysis based on intent
      switch (intent) {
        case MEDICAL_INTENTS.COMPREHENSIVE_ANALYSIS:
          const analysisResult = await callMainServer("analyze-patient", medicalData);
          if (analysisResult) {
            responseText = formatComprehensiveAnalysis(analysisResult);
            options = [
              { text: "View Treatment Options", action: () => {}, icon: <Pill size={14} /> },
              { text: "Risk Assessment Details", action: () => {}, icon: <AlertTriangle size={14} /> }
            ];
          }
          break;
          
        case MEDICAL_INTENTS.CANCER_DETECTION:
          const cancerResult = await callMainServer("detect-cancer", medicalData);
          if (cancerResult) {
            responseText = formatComprehensiveAnalysis(cancerResult);
          }
          break;
          
        case MEDICAL_INTENTS.RADIOLOGY_ANALYSIS:
          const radiologyResult = await callMainServer("analyze-radiology", medicalData);
          if (radiologyResult) {
            responseText = formatComprehensiveAnalysis(radiologyResult);
          }
          break;
          
        case MEDICAL_INTENTS.TREATMENT_PLANNING:
          const treatmentResult = await callMainServer("treatment-recommendations", medicalData);
          if (treatmentResult) {
            responseText = formatComprehensiveAnalysis(treatmentResult);
          }
          break;
          
        case MEDICAL_INTENTS.PREDICTIVE_MEDICINE:
          const predictiveResult = await callMainServer("predict-disease", medicalData);
          if (predictiveResult) {
            responseText = formatComprehensiveAnalysis(predictiveResult);
          }
          break;
          
        default:
          // Use AI analysis for general queries
          const aiResult = await callMainServer("ai-analysis", {
            query: input,
            context: messages.slice(-2).map(m => m.text).join("\n")
          });
          
          if (aiResult) {
            if (aiResult.error) {
              responseText = `❌ **AI Service Error**: ${aiResult.error}\n\nPlease try rephrasing your question or check if the AI services are properly configured.`;
            } else {
              responseText = aiResult.ai_response || "Analysis completed. Please provide more specific medical data for detailed analysis.";
            }
          }
      }

      if (!responseText) {
        responseText = "I apologize, but I couldn't process your request. Please ensure all medical AI services are running.";
      }

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: responseText,
        timestamp: new Date(),
        status: "success",
        options
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error processing message:", error);
      
      const errorMessage: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: "I apologize, but I encountered an error processing your request. Please try again.",
        timestamp: new Date(),
        status: "error"
      };
      
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    
    try {
      // Determine file type
      let fileType = "general";
      if (file.type.startsWith("image/")) {
        fileType = "radiology";
      } else if (file.type === "application/pdf" || file.name.includes("pathology")) {
        fileType = "pathology";
      } else if (file.name.includes("lab") || file.name.includes("test")) {
        fileType = "lab";
      }

      const result = await uploadMedicalFile(file, fileType);
      
      if (result) {
        const botMessage: Message = {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: `✅ **${file.name}** uploaded successfully for ${fileType} analysis.\n\n${JSON.stringify(result, null, 2)}`,
          timestamp: new Date(),
          status: "success"
        };
        
        setMessages((prev) => [...prev, botMessage]);
      }
    } catch (error) {
      console.error("File upload error:", error);
      
      const errorMessage: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: "❌ Failed to upload and process the file. Please try again.",
        timestamp: new Date(),
        status: "error"
      };
      
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const formatMessage = useCallback(async (text: string): Promise<string> => {
    return marked(text, { breaks: true, gfm: true });
  }, []);

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className={`flex flex-col h-screen ${isDarkMode ? "dark bg-gray-900" : "bg-gray-50"}`}>
      {/* Header */}
      <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Brain className="w-8 h-8 text-teal-600" />
            <h1 className={`text-xl font-bold ${isDarkMode ? "text-white" : "text-gray-800"}`}>
              Doctor Panel AI
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              serviceStatus['Python AI'] === 'online' ? 'bg-green-500 animate-pulse' : 
              serviceStatus['Python AI'] === 'offline' ? 'bg-red-500' : 'bg-yellow-500'
            }`}></div>
            <span className={`text-xs ${
              serviceStatus['Python AI'] === 'online' ? 'text-green-600' : 
              serviceStatus['Python AI'] === 'offline' ? 'text-red-600' : 'text-yellow-600'
            }`}>
              AI Services: {serviceStatus['Python AI'] === 'online' ? 'Online' : 
                           serviceStatus['Python AI'] === 'offline' ? 'Offline' : 'Checking...'}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Upload Medical File"
          >
            <Upload className="w-5 h-5" />
          </button>
          
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Medical Input Types */}
      <div className={`p-4 border-b ${isDarkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
        <div className="flex flex-wrap gap-2">
          {medicalSuggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => setInput(suggestion.text)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-colors ${
                isDarkMode 
                  ? "bg-gray-700 hover:bg-gray-600 text-gray-300" 
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              {suggestion.icon}
              <span>{suggestion.text}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 mb-4 ${message.sender === "user" ? "flex-row-reverse" : ""}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              message.sender === "user"
                ? "bg-blue-500 text-white"
                : "bg-teal-500 text-white"
            }`}>
              {message.sender === "user" ? <User size={16} /> : <Brain size={16} />}
            </div>
            
            <div className={`max-w-[80%] ${
              message.sender === "user"
                ? "bg-blue-500 text-white rounded-2xl rounded-br-sm"
                : message.status === "error"
                ? "bg-red-100 border border-red-300 text-red-800 rounded-2xl rounded-bl-sm"
                : "bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-bl-sm"
            } p-4 shadow-sm`}>
              {message.status === "sending" ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing...</span>
                </div>
              ) : (
                <>
                  <div
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: message.text }}
                  />
                  
                  {message.options && message.options.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200 flex flex-wrap gap-2">
                      {message.options.map((option, index) => (
                        <button
                          key={index}
                          onClick={option.action}
                          className="flex items-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs transition-colors"
                        >
                          {option.icon}
                          <span>{option.text}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200">
                    <span className="text-xs opacity-60">
                      {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    {message.sender === "bot" && (
                      <button
                        onClick={() => copyMessage(message.text)}
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                        title="Copy message"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className={`p-4 border-t ${isDarkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf,.txt,.csv,.json"
            onChange={handleFileUpload}
            className="hidden"
          />
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
            placeholder="Describe symptoms, upload medical files, or ask for analysis..."
            className={`flex-1 px-4 py-2 rounded-lg border ${
              isDarkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                : "bg-white border-gray-300 text-gray-800 placeholder-gray-500"
            } focus:outline-none focus:ring-2 focus:ring-teal-500`}
            disabled={isLoading}
          />
          
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className={`p-2 rounded-lg transition-colors ${
              input.trim() && !isLoading
                ? "bg-teal-500 hover:bg-teal-600 text-white"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorChatbot;
