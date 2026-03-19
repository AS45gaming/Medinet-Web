import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { Input } from "../../../ui/input";
import { Badge } from "../../../ui/badge";
import {
  Search,
  X,
  Stethoscope,
  HeartPulse,
  Calendar,
  FileText,
  Mic,
  MicOff,
  Loader2,
  User,
  Hospital,
  Pill,
  Brain,
  Activity,
  Calculator,
  BookOpen,
  Utensils,
  Phone,
  MessageCircle,
  Ambulance,
  Clock,
  MapPin,
  Star,
  TrendingUp,
  Volume2,
  Sparkles,
  Zap,
  ArrowRight,
  History,
  Cpu,
  Satellite,
  Radar,
  ScanSearch,
  Scan,
  Command,
  Cctv,
  Server,
  Database,
  Wifi,
  Shield,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import voiceService from "../services/voiceService";
import { allSearchableItems } from "./searchData";

// Enhanced medical keywords with better matching and routing
const medicalKeywords = {
  // Diseases & Conditions
  diabetes: {
    pages: [
      "/health-library",
      "/lab-test-booking",
      "/diet-planner",
      "/disease-info",
    ],
    info: "Diabetes is a metabolic disease that causes high blood sugar due to insulin problems.",
    icon: <Activity className="h-4 w-4" />,
    synonyms: ["blood sugar", "insulin", "type 1", "type 2", "hyperglycemia"],
    priority: 9,
    category: "Diseases",
  },
  "heart disease": {
    pages: ["/health-library", "/disease-info", "/specialties"],
    info: "Conditions affecting the heart and blood vessels, including coronary artery disease.",
    icon: <HeartPulse className="h-4 w-4" />,
    synonyms: [
      "cardiac",
      "cardiovascular",
      "heart attack",
      "stroke",
      "arrhythmia",
    ],
    priority: 10,
    category: "Diseases",
  },
  covid: {
    pages: ["/health-library", "/disease-info", "/lab-test-booking"],
    info: "COVID-19 is an infectious disease caused by the SARS-CoV-2 virus.",
    icon: <Activity className="h-4 w-4" />,
    synonyms: ["coronavirus", "pandemic", "sars-cov-2", "covid19"],
    priority: 7,
    category: "Diseases",
  },

  // Mental Health
  "mental health": {
    pages: [
      "/mental-health",
      "/Mental-Health-Professionals",
      "/Mental-Health-dasboard",
    ],
    info: "Mental health includes emotional, psychological, and social well-being.",
    icon: <Brain className="h-4 w-4" />,
    synonyms: [
      "psychology",
      "therapy",
      "counseling",
      "wellbeing",
      "mental wellness",
    ],
    priority: 9,
    category: "Mental Health",
  },
  depression: {
    pages: [
      "/mental-health",
      "/Mental-Health-Professionals",
      "/health-library",
    ],
    info: "A mood disorder causing persistent feelings of sadness and loss of interest.",
    icon: <Brain className="h-4 w-4" />,
    synonyms: [
      "sadness",
      "mood disorder",
      "clinical depression",
      "major depressive",
    ],
    priority: 8,
    category: "Mental Health",
  },

  // Services & Bookings
  appointment: {
    pages: [
      "/appointment-booking",
      "/Person-Visit-Booking",
      "/book-appointment",
    ],
    info: "Schedule medical appointments with healthcare professionals.",
    icon: <Calendar className="h-4 w-4" />,
    synonyms: [
      "booking",
      "schedule",
      "consultation",
      "visit",
      "doctor appointment",
    ],
    priority: 10,
    category: "Services",
  },
  "lab test": {
    pages: ["/lab-test-booking", "/report-management"],
    info: "Medical laboratory tests to diagnose, monitor, or screen for health conditions.",
    icon: <FileText className="h-4 w-4" />,
    synonyms: [
      "blood test",
      "diagnostic",
      "laboratory",
      "reports",
      "medical tests",
    ],
    priority: 9,
    category: "Services",
  },

  // Pharmacy & Equipment
  pharmacy: {
    pages: ["/pharmacy-new", "/pharmaProfile-page"],
    info: "Online pharmacy services for medication and healthcare products.",
    icon: <Pill className="h-4 w-4" />,
    synonyms: ["medication", "drugs", "prescription", "meds", "pharmaceutical"],
    priority: 9,
    category: "Pharmacy",
  },

  // Emergency & Contact
  emergency: {
    pages: ["/emergency", "/contact", "/emergency-booking"],
    info: "Immediate medical assistance for urgent health situations.",
    icon: <Ambulance className="h-4 w-4" />,
    synonyms: ["urgent", "critical", "emergency care", "911", "emergency room"],
    priority: 10,
    category: "Emergency",
  },

  // Health Information
  "health library": {
    pages: ["/health-library", "/disease-info"],
    info: "Comprehensive medical information about diseases, treatments, and wellness.",
    icon: <BookOpen className="h-4 w-4" />,
    synonyms: [
      "medical library",
      "health information",
      "resources",
      "medical knowledge",
    ],
    priority: 7,
    category: "Information",
  },

  // New additions based on routes
  "online consultation": {
    pages: ["/online-consultation"],
    info: "Virtual medical consultations with healthcare professionals.",
    icon: <MessageCircle className="h-4 w-4" />,
    synonyms: [
      "telemedicine",
      "virtual visit",
      "remote consultation",
      "video call",
    ],
    priority: 9,
    category: "Services",
  },
  "symptom checker": {
    pages: ["/symptom-checker-dashboard"],
    info: "Check your symptoms and get preliminary health assessment.",
    icon: <Stethoscope className="h-4 w-4" />,
    synonyms: ["symptom analysis", "health assessment", "symptom evaluator"],
    priority: 8,
    category: "Tools",
  },
  "doctor finder": {
    pages: ["/doctor-finder", "/specialties"],
    info: "Find and book appointments with qualified healthcare professionals.",
    icon: <User className="h-4 w-4" />,
    synonyms: [
      "find doctor",
      "physician search",
      "doctor search",
      "specialist finder",
    ],
    priority: 9,
    category: "Services",
  },
};

// Enhanced searchable items - now using imported data
const enhancedSearchableItems = allSearchableItems.map(item => ({
  ...item,
  icon: item.type === 'service' ? <Calendar className="h-4 w-4" /> :
         item.type === 'doctor' ? <User className="h-4 w-4" /> :
         item.type === 'hospital' ? <Hospital className="h-4 w-4" /> :
         item.type === 'tool' ? <Calculator className="h-4 w-4" /> :
         item.type === 'article' ? <BookOpen className="h-4 w-4" /> :
         <FileText className="h-4 w-4" />,
  priority: item.type === 'service' ? 9 : 
           item.type === 'doctor' ? 8 :
           item.type === 'hospital' ? 7 :
           item.type === 'tool' ? 6 :
           item.type === 'article' ? 5 : 5,
}));

// Popular searches
const popularSearches = [
  { term: "Book Appointment", icon: <Calendar className="h-4 w-4" /> },
  { term: "Lab Test", icon: <FileText className="h-4 w-4" /> },
  { term: "Mental Health", icon: <Brain className="h-4 w-4" /> },
  { term: "Pharmacy", icon: <Pill className="h-4 w-4" /> },
  { term: "Emergency", icon: <Ambulance className="h-4 w-4" /> },
  { term: "Health Tips", icon: <BookOpen className="h-4 w-4" /> },
];

const SearchSection = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isVoiceSupported, setIsVoiceSupported] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [backendVoiceSupported, setBackendVoiceSupported] = useState(false);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isVoiceProcessing, setIsVoiceProcessing] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const searchContainerRef = useRef(null);
  const debounceRef = useRef(null);
  const recognitionRef = useRef(null);

  // Detect backend voice recording support
  useEffect(() => {
    const supported =
      typeof window !== "undefined" &&
      typeof navigator !== "undefined" &&
      !!(navigator.mediaDevices && window.MediaRecorder);
    setBackendVoiceSupported(supported);
  }, []);

  // Cleanup voice recording on unmount
  useEffect(() => {
    return () => {
      try {
        voiceService.cancelRecording?.();
      } catch (error) {
        console.warn("Voice service cleanup error:", error);
      }
    };
  }, []);

  // Voice recognition initialization
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsVoiceSupported(false);
      return;
    }

    setIsVoiceSupported(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceError("");
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join("");
      setSearchQuery(transcript);

      if (event.results[0].isFinal) {
        setIsListening(false);
        setShowResults(true);
        setShowSuggestions(false);
        addToRecentSearches(transcript);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      const messages = {
        "no-speech": "No speech detected. Please try again.",
        "audio-capture": "No microphone found.",
        "not-allowed": "Microphone permission denied.",
        network: "Network error occurred.",
      };
      setVoiceError(messages[event.error] || `Error: ${event.error}`);
    };

    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;

    return () => recognition.stop();
  }, []);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("medinet-recent-searches");
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setShowResults(false);
        setShowSuggestions(false);
        setIsActive(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addToRecentSearches = useCallback(
    (query) => {
      if (!query.trim()) return;
      const updated = [
        query,
        ...recentSearches.filter((s) => s !== query),
      ].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem("medinet-recent-searches", JSON.stringify(updated));
    },
    [recentSearches]
  );

  const searchIndex = useMemo(
    () =>
      enhancedSearchableItems.map((item) => ({
        ...item,
        searchString: `${item.name || item.title} ${item.category} ${
          item.tags?.join(" ") || ""
        } ${item.description} ${item.specialty || ''}`.toLowerCase(),
        score: 0,
      })),
    []
  );

  // Debounced results
  useEffect(() => {
    clearTimeout(debounceRef.current);

    if (searchQuery.trim().length >= 2) {
      setShowSuggestions(true);
      debounceRef.current = setTimeout(() => {
        setShowResults(true);
        setShowSuggestions(false);
        addToRecentSearches(searchQuery);
      }, 300);
    } else {
      setShowResults(false);
      setShowSuggestions(searchQuery.length > 0);
    }

    return () => clearTimeout(debounceRef.current);
  }, [searchQuery, addToRecentSearches]);

  const matchedKeywords = useMemo(() => {
    if (!searchQuery) return [];
    const query = searchQuery.toLowerCase().trim();
    const results = [];

    Object.entries(medicalKeywords).forEach(([keyword, data]) => {
      if (keyword === query || data.synonyms?.some((syn) => syn === query)) {
        results.push({
          keyword,
          ...data,
          matchType: "exact",
          score: data.priority * 2,
        });
      }
    });

    Object.entries(medicalKeywords).forEach(([keyword, data]) => {
      if (results.find((r) => r.keyword === keyword)) return;
      if (keyword.includes(query) || query.includes(keyword)) {
        results.push({
          keyword,
          ...data,
          matchType: "partial",
          score: data.priority,
        });
      } else if (
        data.synonyms?.some((syn) => syn.includes(query) || query.includes(syn))
      ) {
        results.push({
          keyword,
          ...data,
          matchType: "synonym",
          score: data.priority,
        });
      }
    });

    return results.sort((a, b) => b.score - a.score);
  }, [searchQuery]);

  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    const query = searchQuery.toLowerCase();
    let results = searchIndex
      .map((item) => {
        let score = 0;
        const itemName = (item.name || item.title || '').toLowerCase();
        if (itemName.includes(query)) score += 10;
        if (itemName === query) score += 5;
        if (item.description.toLowerCase().includes(query)) score += 3;
        if (item.specialty && item.specialty.toLowerCase().includes(query)) score += 4;
        const tagMatches =
          item.tags?.filter((tag) => tag.toLowerCase().includes(query))
            .length || 0;
        score += tagMatches * 2;
        return { ...item, score };
      })
      .filter((item) => item.score > 0);

    return results.sort((a, b) => b.score - a.score);
  }, [searchQuery, searchIndex]);

  const combinedResults = useMemo(() => {
    const keywordResults = matchedKeywords.map((match, index) => ({
      id: `keyword-${index}`,
      type: "medical_info",
      keyword: match.keyword,
      info: match.info,
      pages: match.pages,
      icon: match.icon,
      category: match.category,
      isKeywordMatch: true,
      score: match.score,
      matchType: match.matchType,
    }));

    return [...keywordResults, ...searchResults]
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }, [matchedKeywords, searchResults]);

  const searchSuggestions = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const query = searchQuery.toLowerCase();
    const suggestions = new Set<string>();

    Object.keys(medicalKeywords).forEach((keyword) => {
      if (keyword.includes(query) || query.includes(keyword)) {
        suggestions.add(keyword);
      }
    });

    Object.entries(medicalKeywords).forEach(([keyword, data]) => {
      data.synonyms?.forEach((synonym) => {
        if (synonym.includes(query) || query.includes(synonym)) {
          suggestions.add(keyword);
        }
      });
    });

    enhancedSearchableItems.forEach((item) => {
      const itemName = (item.name || item.title || '').toLowerCase();
      if (itemName.includes(query)) {
        suggestions.add(item.name || item.title || '');
      }
    });

    return Array.from(suggestions).slice(0, 6);
  }, [searchQuery]);

  // Voice handlers
  const startBackendVoiceSearch = async () => {
    try {
      setVoiceError("");
      setVoiceStatus("Listening...");
      await voiceService.startRecording();
      setIsListening(false);
      setIsVoiceRecording(true);
    } catch (error: any) {
      console.error("Voice start error:", error);
      setVoiceError("Unable to access microphone.");
      setIsVoiceRecording(false);
      setVoiceStatus("");
    }
  };

  const stopBackendVoiceSearch = async () => {
    if (!isVoiceRecording) return;
    try {
      setIsVoiceRecording(false);
      setVoiceStatus("Processing voice input...");
      setIsVoiceProcessing(true);
      const audioBlob = await voiceService.stopRecording();
      const transcription = await voiceService.transcribeAudio(
        audioBlob,
        "en"
      );
      const detectedText =
        transcription.english_translation?.trim() ||
        transcription.original_text?.trim();

      if (detectedText) {
        setSearchQuery(detectedText);
        addToRecentSearches(detectedText);
        setShowResults(true);
        setShowSuggestions(false);
        setVoiceStatus("Voice captured");
        setTimeout(() => setVoiceStatus(""), 1500);
      } else {
        setVoiceError("Could not understand audio.");
      }
    } catch (error: any) {
      console.error("Voice processing error:", error);
      setVoiceError("Voice processing failed.");
    } finally {
      setIsVoiceProcessing(false);
    }
  };

  const startLegacyVoiceSearch = () => {
    if (!isVoiceSupported) {
      setVoiceError("Voice search not supported.");
      return;
    }
    try {
      setSearchQuery("");
      recognitionRef.current?.start();
    } catch {
      setVoiceError("Voice recognition unavailable.");
    }
  };

  const stopLegacyVoiceSearch = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const handleVoiceButtonClick = () => {
    setVoiceError("");
    if (backendVoiceSupported) {
      if (isVoiceProcessing) return;
      if (isVoiceRecording) {
        stopBackendVoiceSearch();
      } else {
        startBackendVoiceSearch();
      }
    } else {
      if (isListening) {
        stopLegacyVoiceSearch();
      } else {
        startLegacyVoiceSearch();
      }
    }
  };

  const handleResultClick = (item) => {
    if (item.isKeywordMatch) {
      navigate(item.pages[0], {
        state: {
          searchContext: item.keyword,
          medicalInfo: item.info,
          fromSearch: true,
        },
      });
    } else {
      const itemName = item.name || item.title || '';
      navigate(item.route, {
        state: {
          itemData: item,
          fromSearch: true,
        },
      });
    }
    setShowResults(false);
    setShowSuggestions(false);
    setIsActive(false);
    addToRecentSearches(item.isKeywordMatch ? item.keyword : (item.name || item.title || ''));
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setShowResults(false);
    setShowSuggestions(false);
    setVoiceError("");
    inputRef.current?.focus();
  };

  const handlePopularSearch = (term) => {
    setSearchQuery(term);
    setShowResults(true);
    setShowSuggestions(false);
    setIsActive(true);
    addToRecentSearches(term);
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    setShowResults(true);
    setIsActive(true);
    addToRecentSearches(suggestion);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("medinet-recent-searches");
  };

  return (
    <div
      ref={searchContainerRef}
      className="relative w-full max-w-2xl mx-auto"
      onClick={() => {
        if (!isActive) setIsActive(true);
      }}
    >
      {/* Main Search Container - Transparent Robotic Design */}
      <div className="relative">
        {/* Circuit Pattern Background */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-gray-900/5 via-gray-800/5 to-black/5 border border-cyan-500/20 backdrop-blur-sm"></div>
        
        {/* Animated Scan Lines */}
        <div className="absolute inset-0 overflow-hidden rounded-xl">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-scanline"></div>
          <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent animate-scanline" style={{ animationDelay: '0.5s' }}></div>
        </div>

        {/* Search Input with Robotic Styling */}
        <div className="relative">
          {/* Command Prompt Icon */}
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
            <div className="flex items-center gap-2">
              <Command className="h-4 w-4 text-cyan-400 animate-pulse" />
              <div className="h-4 w-px bg-gradient-to-b from-cyan-400/50 to-transparent"></div>
            </div>
          </div>

          {/* Main Input */}
          <Input
            ref={inputRef}
            type="text"
            placeholder="SYSTEM QUERY: Enter symptoms, services, or conditions..."
            className="w-full pl-12 pr-24 py-3 text-sm bg-transparent border-none text-cyan-300 placeholder:text-gray-400 font-mono focus:ring-0 focus:outline-none rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") handleClearSearch();
              if (e.key === "Enter" && searchQuery.trim()) {
                addToRecentSearches(searchQuery);
                setShowResults(true);
                setShowSuggestions(false);
                setIsActive(true);
              }
            }}
            onFocus={() => {
              if (searchQuery.length >= 2) setShowSuggestions(true);
              setIsActive(true);
            }}
          />

          {/* Voice Button - Robotic Style */}
          <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
            <button
              onClick={handleVoiceButtonClick}
              disabled={
                (!backendVoiceSupported && !isVoiceSupported) ||
                isVoiceProcessing
              }
              className={`p-2 rounded-lg transition-all group ${
                isVoiceProcessing
                  ? "bg-cyan-900/30 text-cyan-400 animate-pulse shadow-lg shadow-cyan-500/20"
                  : backendVoiceSupported
                  ? isVoiceRecording
                    ? "bg-red-900/30 text-red-400 animate-pulse shadow-lg shadow-red-500/20"
                    : "bg-gray-800/50 text-cyan-400 hover:bg-gray-800/70 hover:shadow-lg hover:shadow-cyan-500/10 border border-cyan-500/20"
                  : isListening
                  ? "bg-red-900/30 text-red-400 animate-pulse shadow-lg shadow-red-500/20"
                  : isVoiceSupported
                  ? "bg-gray-800/50 text-cyan-400 hover:bg-gray-800/70 hover:shadow-lg hover:shadow-cyan-500/10 border border-cyan-500/20"
                  : "bg-gray-800/30 text-gray-500 cursor-not-allowed"
              }`}
              title={
                backendVoiceSupported
                  ? isVoiceRecording
                    ? "Stop recording"
                    : "Start voice search"
                  : "Voice search not supported"
              }
            >
              {backendVoiceSupported ? (
                isVoiceProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isVoiceRecording ? (
                  <div className="relative">
                    <MicOff className="h-4 w-4" />
                    <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-red-400 rounded-full animate-ping"></div>
                  </div>
                ) : (
                  <div className="relative">
                    <Mic className="h-4 w-4" />
                    <div className="absolute -top-1 -right-1 w-1 h-1 bg-cyan-400 rounded-full animate-pulse"></div>
                  </div>
                )
              ) : isListening ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Clear Button */}
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1.5 text-gray-400 hover:text-cyan-400 transition-colors rounded hover:bg-gray-800/50 group"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

      
      </div>

      {/* Voice Status Messages */}
      {(voiceError || voiceStatus) && (
        <div className={`mt-2 p-2 rounded-lg text-xs font-mono ${
          voiceError 
            ? 'bg-red-900/20 border border-red-500/30 text-red-400' 
            : 'bg-cyan-900/20 border border-cyan-500/30 text-cyan-400'
        }`}>
          <div className="flex items-center gap-2">
            {voiceError ? (
              <X className="h-3 w-3" />
            ) : (
              <Volume2 className="h-3 w-3 animate-pulse" />
            )}
            <span>{voiceError || voiceStatus}</span>
          </div>
        </div>
      )}

      {/* Suggestions Dropdown - Transparent Robotic Design */}
      {showSuggestions && searchSuggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-gradient-to-br from-gray-900/95 via-gray-900/90 to-black/95 backdrop-blur-xl border border-cyan-500/30 rounded-xl shadow-2xl shadow-cyan-500/10 z-50 overflow-hidden">
          {/* Dropdown Header */}
          <div className="p-3 border-b border-gray-800/50">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-gradient-to-r from-cyan-900/50 to-blue-900/50 rounded-lg border border-cyan-500/20">
                <Radar className="h-3.5 w-3.5 text-cyan-400" />
              </div>
              <div>
                <div className="text-xs font-mono text-cyan-300">QUICK SUGGESTIONS</div>
                <div className="text-[10px] text-gray-400 font-mono">SELECT TO NAVIGATE</div>
              </div>
            </div>
          </div>

          {/* Suggestions List */}
          <div className="p-2 max-h-48 overflow-y-auto">
            {searchSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gradient-to-r hover:from-cyan-900/20 hover:to-blue-900/20 transition-all duration-200 group flex items-center gap-3 border border-transparent hover:border-cyan-500/10"
              >
                <div className="p-1.5 bg-gradient-to-r from-gray-800/50 to-gray-900/50 rounded border border-gray-700/50 group-hover:border-cyan-500/30 transition-colors">
                  <Cpu className="h-3 w-3 text-gray-400 group-hover:text-cyan-400" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-200 group-hover:text-cyan-300 font-mono">
                    {String(suggestion).toUpperCase()}
                  </div>
                </div>
                <ArrowRight className="h-3 w-3 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-all" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results Panel - Transparent Robotic Design */}
      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-gradient-to-br from-gray-900/95 via-gray-900/90 to-black/95 backdrop-blur-xl border border-cyan-500/30 rounded-xl shadow-2xl shadow-cyan-500/10 z-50 overflow-hidden max-h-[60vh]">
          {/* Results Header */}
          <div className="sticky top-0 bg-gradient-to-r from-gray-900/90 to-black/90 border-b border-gray-800/50 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-gradient-to-r from-cyan-900/50 to-blue-900/50 rounded-lg border border-cyan-500/20">
                  <Database className="h-3.5 w-3.5 text-cyan-400" />
                </div>
                <div>
                  <div className="text-sm font-mono text-cyan-300">SEARCH RESULTS</div>
                  <div className="text-[10px] text-gray-400 font-mono">
                    {combinedResults.length} MATCHES FOUND
                  </div>
                </div>
              </div>
              <Badge className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-500/30 text-xs px-2 py-0.5 font-mono">
                {combinedResults.length}
              </Badge>
            </div>
          </div>

          {/* Results List */}
          <div className="p-2 max-h-[50vh] overflow-y-auto">
            {combinedResults.length === 0 ? (
              <div className="text-center py-8">
                <div className="p-3 bg-gradient-to-r from-gray-800/50 to-gray-900/50 rounded-lg border border-gray-700/50 w-fit mx-auto mb-4">
                  <ScanSearch className="h-6 w-6 text-gray-400" />
                </div>
                <div className="text-sm text-gray-400 font-mono mb-2">NO MATCHES FOUND</div>
                <div className="text-xs text-gray-500 font-mono">Try different keywords or browse services</div>
              </div>
            ) : (
              combinedResults.map((result, index) => (
                <button
                  key={result.id || index}
                  onClick={() => handleResultClick(result)}
                  className="w-full text-left p-3 rounded-lg hover:bg-gradient-to-r hover:from-cyan-900/20 hover:to-blue-900/20 transition-all duration-200 group flex items-center gap-3 border border-transparent hover:border-cyan-500/10 mb-2"
                >
                  <div className="p-2 bg-gradient-to-r from-gray-800/50 to-gray-900/50 rounded-lg border border-gray-700/50 group-hover:border-cyan-500/30 transition-colors flex-shrink-0">
                    {result.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-200 group-hover:text-cyan-300 font-mono font-medium truncate">
                      {result.name || result.title || result.keyword}
                    </div>
                    <div className="text-xs text-gray-400 group-hover:text-gray-300 font-mono truncate mt-1">
                      {result.description || result.info}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="bg-gradient-to-r from-gray-700/50 to-gray-800/50 text-gray-300 border border-gray-600/30 text-[10px] px-1.5 py-0.5 font-mono">
                        {result.category}
                      </Badge>
                      {result.isKeywordMatch && (
                        <Badge className="bg-gradient-to-r from-cyan-700/30 to-blue-700/30 text-cyan-300 border border-cyan-500/30 text-[10px] px-1.5 py-0.5 font-mono">
                          MEDICAL INFO
                        </Badge>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0" />
                </button>
              ))
            )}
          </div>
          <div className="sticky bottom-0 bg-gradient-to-r from-gray-900/90 to-black/90 border-t border-gray-800/50 p-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-[10px] text-gray-400 font-mono">SYSTEM READY</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-[10px] text-gray-500 font-mono">PRESS</div>
                <kbd className="px-1.5 py-0.5 bg-gray-800/50 border border-gray-700 rounded text-[10px] text-gray-300 font-mono">ESC</kbd>
                <div className="text-[10px] text-gray-500 font-mono">TO CLEAR</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Searches - Only show when no active search */}
      {!showResults && !showSuggestions && recentSearches.length > 0 && searchQuery.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-gradient-to-br from-gray-900/95 via-gray-900/90 to-black/95 backdrop-blur-xl border border-cyan-500/30 rounded-xl shadow-2xl shadow-cyan-500/10 z-50 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-gradient-to-r from-cyan-900/50 to-blue-900/50 rounded-lg border border-cyan-500/20">
                <History className="h-3.5 w-3.5 text-cyan-400" />
              </div>
              <div className="text-sm font-mono text-cyan-300">RECENT QUERIES</div>
            </div>
            <button
              onClick={clearRecentSearches}
              className="text-xs text-gray-400 hover:text-cyan-400 transition-colors px-2 py-1 rounded hover:bg-gray-800/50 font-mono text-[10px]"
            >
              CLEAR ALL
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => handlePopularSearch(search)}
                className="px-3 py-1.5 bg-gradient-to-r from-gray-800/50 to-gray-900/50 border border-gray-700/50 rounded-lg text-xs text-gray-300 hover:bg-gradient-to-r hover:from-cyan-900/30 hover:to-blue-900/30 hover:border-cyan-500/40 hover:text-cyan-300 transition-all duration-200 flex items-center gap-2 group font-mono"
              >
                <Clock className="h-3 w-3 text-gray-400 group-hover:text-cyan-400" />
                <span>{search.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        .animate-scanline {
          animation: scanline 2s linear infinite;
        }
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1);
          border-radius: 3px;
        }
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #06b6d4, #3b82f6);
          border-radius: 3px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #22d3ee, #60a5fa);
        }
      `}</style>
    </div>
  );
};

export default SearchSection;