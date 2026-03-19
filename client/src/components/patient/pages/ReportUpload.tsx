import React, { useState, useRef, useEffect } from 'react';
import { Layout } from '../pages/Layout';
import {
  FileText,
  Upload,
  Shield,
  Lock,
  Unlock,
  Key,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Mail,
  User,
  Fingerprint,
  Database,
  Microscope,
  Scan,
  Pill,
  Activity,
  Star,
  Calendar,
  Download,
  Share2,
  Trash2,
  MoreVertical,
  Clock,
  Hospital,
  Heart,
  Stethoscope,
  Syringe,
  Thermometer,
  Droplet,
  QrCode,
  Printer,
  MessageSquare,
  Globe,
  Volume2,
  Mic,
  MicOff,
  Languages,
  ArrowLeftRight,
  Copy,
  Check,
  Info,
  BookOpen,
  FileDigit,
  FolderOpen,
  FolderTree,
  Cloud,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  ShieldOff,
  Wifi,
  WifiOff,
  Plus,
  Minus,
  Filter,
  SortAsc,
  SortDesc,
  Search,
  Menu,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  StopCircle,
  VolumeX,
  Headphones,
  Headset,
  Radio,
  Podcast,
  Video,
  Camera,
  Image,
  Paperclip,
  Link,
  ExternalLink,
  Send,
  MessageCircle as MessageCircleIcon,
  ThumbsUp,
  ThumbsDown,
  Heart as HeartIcon,
  HeartOff,
  Bell,
  BellOff,
  BellRing,
  AlertTriangle,
  Zap,
  ZapOff,
  Battery,
  Navigation,
  Compass,
  Map,
  MapPin,
  Locate,
  Circle,
  CircleDot,
  CircleOff,
  CircleCheck,
  CircleAlert,
  CircleHelp,
  CirclePlus,
  CircleMinus,
  CircleX,
  CircleUser,
} from 'lucide-react';

// Add this type declaration for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}
import { Button } from '../../../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../../../ui/card';
import { Label } from '../../../ui/label';
import { Input } from '../../../ui/input';
import { useToast } from "../../../hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs";
import { Badge } from "../../../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../../../ui/avatar";
import { Progress } from "../../../ui/progress";
import { Separator } from "../../../ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "../../../ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../ui/select";
import { motion, AnimatePresence } from 'framer-motion';

// Types for unified health record
interface HealthRecord {
  id: string;
  name: string;
  type: 'lab' | 'imaging' | 'prescription' | 'discharge' | 'vaccination' | 'vital' | 'other';
  category: string;
  date: string;
  doctor?: string;
  hospital?: string;
  size?: string;
  url?: string;
  tags?: string[];
  shared?: boolean;
  starred?: boolean;
  notes?: string;
  vitals?: {
    bloodPressure?: string;
    heartRate?: string;
    temperature?: string;
    oxygenLevel?: string;
    weight?: string;
    height?: string;
    bmi?: string;
  };
  prescription?: {
    medicines: Array<{
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions?: string;
    }>;
    diagnosis?: string;
    followUp?: string;
  };
}

// Types for prescription translation
interface Translation {
  text: string;
  language: string;
}

// Supported languages for translation
const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
  { code: 'or', name: 'ଓଡ଼ିଆ', flag: '🇮🇳' },
  { code: 'bn', name: 'বাংলা', flag: '🇮🇳' },
  { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
  { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'ml', name: 'മലയാളം', flag: '🇮🇳' },
  { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
  { code: 'gu', name: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
  { code: 'ur', name: 'اردو', flag: '🇵🇰' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
];

// Types for authentication system
interface AuthSettings {
  pin: string;
  biometricEnabled: boolean;
}

interface AuthState {
  isAuthenticated: boolean;
  isSetup: boolean;
  showPinScreen: boolean;
  showSetupScreen: boolean;
}

const ReportUpload = () => {
  const { toast } = useToast();

  // Authentication states
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isSetup: false,
    showPinScreen: false,
    showSetupScreen: false,
  });

  const [enteredPin, setEnteredPin] = useState<string[]>(['', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimeRemaining, setLockTimeRemaining] = useState(0);

  // Setup states
  const [setupPin, setSetupPin] = useState<string[]>(['', '', '', '']);
  const [confirmPin, setConfirmPin] = useState<string[]>(['', '', '', '']);

  // Load auth settings from localStorage
  const [authSettings, setAuthSettings] = useState<AuthSettings | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('healthRecordAuth');
    if (saved) {
      const settings = JSON.parse(saved);
      setAuthSettings(settings);
      setAuthState(prev => ({ ...prev, isSetup: true, showPinScreen: true }));
    } else {
      setAuthState(prev => ({ ...prev, showSetupScreen: true }));
    }
  }, []);

  // Lock timer effect
  useEffect(() => {
    if (isLocked && lockTimeRemaining > 0) {
      const timer = setTimeout(() => {
        setLockTimeRemaining(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (isLocked && lockTimeRemaining === 0) {
      setIsLocked(false);
      setAttempts(0);
    }
  }, [isLocked, lockTimeRemaining]);

  // Authentication functions
  const saveAuthSettings = (settings: AuthSettings) => {
    localStorage.setItem('healthRecordAuth', JSON.stringify(settings));
    setAuthSettings(settings);
  };

  const handlePinInput = (index: number, value: string) => {
    if (value.length > 1) return;
    const newPin = [...enteredPin];
    newPin[index] = value;
    setEnteredPin(newPin);
    setPinError('');

    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`pin-input-${index + 1}`) as HTMLInputElement;
      nextInput?.focus();
    }
  };

  const handlePinKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !enteredPin[index] && index > 0) {
      const prevInput = document.getElementById(`pin-input-${index - 1}`) as HTMLInputElement;
      prevInput?.focus();
    }
  };

  const verifyPin = () => {
    const pin = enteredPin.join('');

    if (pin.length !== 4) {
      setPinError('Please enter all 4 digits');
      return;
    }

    if (!authSettings || authSettings.pin !== pin) {
      setPinError('Incorrect PIN');
      setAttempts(prev => prev + 1);

      if (attempts + 1 >= 3) {
        setIsLocked(true);
        setLockTimeRemaining(30); // 30 seconds lock
        toast({
          title: "Account Locked",
          description: "Too many failed attempts. Please try again in 30 seconds.",
          variant: "destructive"
        });
      }
      return;
    }

    // PIN correct, authenticate directly
    setAuthState(prev => ({ ...prev, isAuthenticated: true, showPinScreen: false }));
    setEnteredPin(['', '', '', '']);
    setAttempts(0);
    toast({
      title: "Access Granted",
      description: "Welcome to your Digital Health Record",
    });
  };


  const handleSetupPin = (index: number, value: string) => {
    if (value.length > 1) return;
    const newPin = [...setupPin];
    newPin[index] = value;
    setSetupPin(newPin);

    if (value && index < 3) {
      const nextInput = document.getElementById(`setup-pin-${index + 1}`) as HTMLInputElement;
      nextInput?.focus();
    }
  };

  const handleConfirmPin = (index: number, value: string) => {
    if (value.length > 1) return;
    const newPin = [...confirmPin];
    newPin[index] = value;
    setConfirmPin(newPin);

    if (value && index < 3) {
      const nextInput = document.getElementById(`confirm-pin-${index + 1}`) as HTMLInputElement;
      nextInput?.focus();
    }
  };

  const completeSetup = () => {
    const pin = setupPin.join('');
    const confirmPinValue = confirmPin.join('');

    if (pin.length !== 4 || confirmPinValue.length !== 4) {
      toast({
        title: "Invalid PIN",
        description: "Please enter all 4 digits",
        variant: "destructive"
      });
      return;
    }

    if (pin !== confirmPinValue) {
      toast({
        title: "PIN Mismatch",
        description: "PINs do not match",
        variant: "destructive"
      });
      return;
    }

    const settings: AuthSettings = {
      pin,
      biometricEnabled: false
    };

    saveAuthSettings(settings);
    setAuthState({
      isAuthenticated: true,
      isSetup: true,
      showPinScreen: false,
      showSetupScreen: false,
    });

    toast({
      title: "Setup Complete",
      description: "Your Digital Health Record is now secured",
    });
  };

  const logout = () => {
    setAuthState({
      isAuthenticated: false,
      isSetup: authState.isSetup,
      showPinScreen: true,
      showSetupScreen: false,
    });
    setEnteredPin(['', '', '', '']);
    setPinError('');
  };

  // Rest of the existing code...
  const [uploadedFiles, setUploadedFiles] = useState<HealthRecord[]>([]);
  const [uploadedCount, setUploadedCount] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'type'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);
  const [showRecordDialog, setShowRecordDialog] = useState(false);
  const [showPrescriptionDialog, setShowPrescriptionDialog] = useState(false);
  const [showTranslationDialog, setShowTranslationDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showVitalsDialog, setShowVitalsDialog] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // Translation states
  const [selectedLanguage, setSelectedLanguage] = useState('or');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [recognition, setRecognition] = useState<any>(null);

  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sample data for unified health record
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([
    {
      id: '1',
      name: 'Complete Blood Count',
      type: 'lab',
      category: 'Laboratory',
      date: '2024-02-15',
      doctor: 'Dr. Sarah Johnson',
      hospital: 'City General Hospital',
      size: '2.4 MB',
      tags: ['blood', 'cbc', 'routine'],
      starred: true,
      vitals: {
        bloodPressure: '120/80',
        heartRate: '72',
        temperature: '98.6',
        oxygenLevel: '98',
        weight: '70',
        height: '175',
        bmi: '22.9'
      }
    },
    {
      id: '2',
      name: 'Chest X-Ray',
      type: 'imaging',
      category: 'Radiology',
      date: '2024-02-10',
      doctor: 'Dr. Robert Williams',
      hospital: 'St. Mary Medical Center',
      size: '8.1 MB',
      tags: ['xray', 'chest', 'imaging'],
      starred: false
    },
    {
      id: '3',
      name: 'Amoxicillin Prescription',
      type: 'prescription',
      category: 'Medication',
      date: '2024-02-05',
      doctor: 'Dr. Emily Chen',
      hospital: 'Community Health Clinic',
      size: '1.2 MB',
      tags: ['antibiotic', 'prescription'],
      starred: true,
      prescription: {
        medicines: [
          {
            name: 'Amoxicillin',
            dosage: '500mg',
            frequency: 'Twice daily',
            duration: '7 days',
            instructions: 'Take with food'
          },
          {
            name: 'Ibuprofen',
            dosage: '400mg',
            frequency: 'As needed',
            duration: '3 days',
            instructions: 'Take for pain'
          }
        ],
        diagnosis: 'Upper respiratory infection',
        followUp: '2024-02-19'
      }
    },
    {
      id: '4',
      name: 'Annual Physical Report',
      type: 'discharge',
      category: 'General',
      date: '2024-01-20',
      doctor: 'Dr. John Smith',
      hospital: 'Wellness Medical Center',
      size: '3.5 MB',
      tags: ['physical', 'annual', 'checkup'],
      starred: false
    },
    {
      id: '5',
      name: 'COVID-19 Vaccination',
      type: 'vaccination',
      category: 'Immunization',
      date: '2023-12-10',
      doctor: 'Dr. Michael Brown',
      hospital: 'Public Health Center',
      size: '1.8 MB',
      tags: ['covid', 'vaccine', 'booster'],
      starred: true
    },
    {
      id: '6',
      name: 'Blood Pressure Readings',
      type: 'vital',
      category: 'Vitals',
      date: '2024-02-18',
      doctor: 'Dr. Lisa Anderson',
      hospital: 'Heart Care Clinic',
      size: '0.5 MB',
      tags: ['bp', 'hypertension', 'monitoring'],
      starred: false,
      vitals: {
        bloodPressure: '118/76',
        heartRate: '68',
        temperature: '98.4',
        oxygenLevel: '99',
        weight: '71',
        height: '175',
        bmi: '23.2'
      }
    }
  ]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
        const recognitionInstance = new SpeechRecognition();
        recognitionInstance.continuous = false;
        recognitionInstance.interimResults = false;
        recognitionInstance.lang = 'en-US';

        recognitionInstance.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          handleVoiceInput(transcript);
        };

        recognitionInstance.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          toast({
            title: "Voice Input Error",
            description: "Could not recognize voice. Please try again.",
            variant: "destructive"
          });
        };

        recognitionInstance.onend = () => {
          setIsListening(false);
        };

        setRecognition(recognitionInstance);
      } else {
        setVoiceSupported(false);
      }
    }
  }, []);

  // Handle file change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map(file => {
        const sizeInKB = file.size / 1024;
        const sizeString = sizeInKB < 1024
          ? `${Math.round(sizeInKB)} KB`
          : `${(sizeInKB / 1024).toFixed(2)} MB`;

        return {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type.split('/')[1]?.toUpperCase() as any || 'other',
          category: 'Uploaded',
          date: new Date().toISOString().split('T')[0],
          size: sizeString,
          tags: [],
          starred: false
        };
      });

      // Simulate upload progress for each file
      newFiles.forEach(file => {
        simulateUpload(file.id);
      });

      setHealthRecords(prev => [...newFiles, ...prev]);
      setUploadedCount(prev => prev + e.target.files!.length);

      toast({
        title: "Files Added",
        description: `${e.target.files!.length} file(s) ready for upload.`
      });

      // Reset file input
      e.target.value = '';
    }
  };

  // Simulate upload progress
  const simulateUpload = (fileId: string) => {
    setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        const currentProgress = prev[fileId] || 0;
        if (currentProgress >= 100) {
          clearInterval(interval);
          return prev;
        }
        return { ...prev, [fileId]: Math.min(currentProgress + 10, 100) };
      });
    }, 200);
  };

  // Handle remove file
  const handleRemoveFile = (id: string) => {
    setHealthRecords(healthRecords.filter(record => record.id !== id));
  };

  // Handle submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUploads = healthRecords.filter(record => record.category === 'Uploaded');
    if (newUploads.length === 0) {
      toast({
        title: "No Files",
        description: "Please add files to upload",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);

    // Simulate upload completion
    setTimeout(() => {
      setIsUploading(false);
      toast({
        title: "Upload Successful",
        description: `${newUploads.length} file(s) uploaded successfully.`
      });

      // Mark uploaded files as complete
      setHealthRecords(prev =>
        prev.map(record =>
          record.category === 'Uploaded'
            ? { ...record, category: 'Laboratory' }
            : record
        )
      );

      setUploadProgress({});
    }, 2000);
  };

  // Filter and sort records
  const filteredRecords = healthRecords
    .filter(record => {
      if (activeTab !== 'all' && record.type !== activeTab) return false;
      if (selectedType !== 'all' && record.type !== selectedType) return false;
      if (searchQuery) {
        return record.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          record.doctor?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          record.hospital?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          record.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return sortOrder === 'desc'
          ? new Date(b.date).getTime() - new Date(a.date).getTime()
          : new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortBy === 'name') {
        return sortOrder === 'desc'
          ? b.name.localeCompare(a.name)
          : a.name.localeCompare(b.name);
      } else {
        return sortOrder === 'desc'
          ? b.type.localeCompare(a.type)
          : a.type.localeCompare(b.type);
      }
    });

  // Get statistics
  const getStats = () => {
    const total = healthRecords.length;
    const lab = healthRecords.filter(r => r.type === 'lab').length;
    const imaging = healthRecords.filter(r => r.type === 'imaging').length;
    const prescription = healthRecords.filter(r => r.type === 'prescription').length;
    const vital = healthRecords.filter(r => r.type === 'vital').length;
    const starred = healthRecords.filter(r => r.starred).length;

    return { total, lab, imaging, prescription, vital, starred };
  };

  const stats = getStats();

  // Handle view record
  const handleViewRecord = (record: HealthRecord) => {
    setSelectedRecord(record);
    setShowRecordDialog(true);
  };

  // Handle view prescription
  const handleViewPrescription = (record: HealthRecord) => {
    setSelectedRecord(record);
    setShowPrescriptionDialog(true);
  };

  // Handle translate
  const handleTranslate = async () => {
    if (!selectedRecord?.prescription) return;

    setIsTranslating(true);

    // Simulate translation API call
    setTimeout(() => {
      const medicineText = selectedRecord.prescription!.medicines
        .map(m => `${m.name} ${m.dosage} - ${m.frequency} for ${m.duration}`)
        .join('. ');

      const diagnosisText = selectedRecord.prescription!.diagnosis
        ? `Diagnosis: ${selectedRecord.prescription!.diagnosis}`
        : '';

      const followUpText = selectedRecord.prescription!.followUp
        ? `Follow up on: ${selectedRecord.prescription!.followUp}`
        : '';

      const fullText = [medicineText, diagnosisText, followUpText].filter(Boolean).join('. ');

      // Mock translation based on language
      let translated = '';
      if (selectedLanguage === 'or') {
        translated = `ଔଷଧ: ${selectedRecord.prescription!.medicines.map(m => `${m.name} ${m.dosage} - ${m.frequency} ${m.duration} ପାଇଁ`).join('. ')}. ${diagnosisText ? `ରୋଗ ନିର୍ଣ୍ଣୟ: ${selectedRecord.prescription!.diagnosis}` : ''}. ${followUpText ? `ପରବର୍ତ୍ତୀ ତାରିଖ: ${selectedRecord.prescription!.followUp}` : ''}`;
      } else if (selectedLanguage === 'hi') {
        translated = `दवाइयाँ: ${selectedRecord.prescription!.medicines.map(m => `${m.name} ${m.dosage} - ${m.frequency} ${m.duration} के लिए`).join('. ')}. ${diagnosisText ? `निदान: ${selectedRecord.prescription!.diagnosis}` : ''}. ${followUpText ? `अगली तारीख: ${selectedRecord.prescription!.followUp}` : ''}`;
      } else {
        translated = fullText;
      }

      setTranslatedText(translated);
      setIsTranslating(false);
      setShowTranslationDialog(true);
    }, 1500);
  };

  // Handle voice input for search
  const handleVoiceInput = (transcript: string) => {
    setSearchQuery(transcript);
    toast({
      title: "Voice Search",
      description: `Searching for: "${transcript}"`,
    });
  };

  // Toggle voice recognition
  const toggleListening = () => {
    if (isListening) {
      recognition?.stop();
      setIsListening(false);
    } else {
      recognition?.start();
      setIsListening(true);
      toast({
        title: "Listening...",
        description: "Speak now to search your records",
      });
    }
  };

  // Text-to-speech
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = selectedLanguage === 'or' ? 'or-IN' :
        selectedLanguage === 'hi' ? 'hi-IN' : 'en-US';
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      speechSynthesis.speak(utterance);
    } else {
      toast({
        title: "Not Supported",
        description: "Text-to-speech is not supported in your browser",
        variant: "destructive"
      });
    }
  };

  // Stop speaking
  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Get icon for record type
  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'lab': return <Microscope className="h-5 w-5 text-blue-600" />;
      case 'imaging': return <Scan className="h-5 w-5 text-purple-600" />;
      case 'prescription': return <Pill className="h-5 w-5 text-green-600" />;
      case 'discharge': return <FileText className="h-5 w-5 text-orange-600" />;
      case 'vaccination': return <Syringe className="h-5 w-5 text-indigo-600" />;
      case 'vital': return <Activity className="h-5 w-5 text-red-600" />;
      default: return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  // Get color for record type
  const getRecordColor = (type: string) => {
    switch (type) {
      case 'lab': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'imaging': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'prescription': return 'bg-green-100 text-green-800 border-green-200';
      case 'discharge': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'vaccination': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'vital': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Layout>
      {/* Authentication Screens */}
      {!authState.isAuthenticated ? (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
          <AnimatePresence mode="wait">
            {/* PIN Entry Screen */}
            {authState.showPinScreen && (
              <motion.div
                key="pin-screen"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="w-full max-w-md"
              >
                <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-xl">
                  <CardContent className="p-8">
                    <div className="text-center mb-8">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Lock className="h-10 w-10 text-white" />
                      </div>
                      <h1 className="text-2xl font-bold text-gray-900 mb-2">Enter PIN</h1>
                      <p className="text-gray-600">Access your Digital Health Record</p>
                    </div>

                    {isLocked ? (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <AlertCircle className="h-8 w-8 text-red-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Account Locked</h3>
                        <p className="text-gray-600 mb-4">
                          Too many failed attempts. Please try again in {lockTimeRemaining}s
                        </p>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-red-600 h-2 rounded-full transition-all duration-1000"
                            style={{ width: `${((30 - lockTimeRemaining) / 30) * 100}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-center gap-3 mb-6">
                          {[0, 1, 2, 3].map((index) => (
                            <div key={index} className="relative">
                              <input
                                id={`pin-input-${index}`}
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={1}
                                value={enteredPin[index]}
                                onChange={(e) => handlePinInput(index, e.target.value)}
                                onKeyDown={(e) => handlePinKeyDown(index, e)}
                                className={`w-16 h-16 text-2xl font-bold text-center rounded-xl border-2 transition-all ${enteredPin[index]
                                  ? 'border-blue-500 bg-blue-50 text-blue-600'
                                  : 'border-gray-300 bg-white text-gray-900'
                                  } focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none`}
                              />
                              {enteredPin[index] && (
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {pinError && (
                          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
                            <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
                            <span className="text-sm text-red-700">{pinError}</span>
                          </div>
                        )}

                        <div className="space-y-3">
                          <Button
                            onClick={verifyPin}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-xl transition-all"
                          >
                            <ArrowRight className="mr-2 h-4 w-4" />
                            Continue
                          </Button>
                        </div>

                        <div className="mt-6 text-center">
                          <p className="text-xs text-gray-500">
                            Attempts remaining: {3 - attempts}/3
                          </p>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Setup Screen */}
            {authState.showSetupScreen && (
              <motion.div
                key="setup-screen"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="w-full max-w-2xl"
              >
                <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-xl">
                  <CardContent className="p-8">
                    <div className="text-center mb-8">
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Shield className="h-10 w-10 text-white" />
                      </div>
                      <h1 className="text-2xl font-bold text-gray-900 mb-2">Secure Your Health Record</h1>
                      <p className="text-gray-600">Set up your authentication credentials</p>
                    </div>

                    <div className="space-y-6">
                      {/* PIN Setup */}
                      <div>
                        <Label className="text-sm font-semibold text-gray-700 mb-3 block">Set 4-Digit PIN</Label>
                        <div className="flex justify-center gap-3 mb-4">
                          {[0, 1, 2, 3].map((index) => (
                            <input
                              key={index}
                              id={`setup-pin-${index}`}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={1}
                              value={setupPin[index]}
                              onChange={(e) => handleSetupPin(index, e.target.value)}
                              className={`w-14 h-14 text-xl font-bold text-center rounded-lg border-2 transition-all ${setupPin[index]
                                ? 'border-purple-500 bg-purple-50 text-purple-600'
                                : 'border-gray-300 bg-white text-gray-900'
                                } focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Confirm PIN */}
                      <div>
                        <Label className="text-sm font-semibold text-gray-700 mb-3 block">Confirm PIN</Label>
                        <div className="flex justify-center gap-3">
                          {[0, 1, 2, 3].map((index) => (
                            <input
                              key={index}
                              id={`confirm-pin-${index}`}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={1}
                              value={confirmPin[index]}
                              onChange={(e) => handleConfirmPin(index, e.target.value)}
                              className={`w-14 h-14 text-xl font-bold text-center rounded-lg border-2 transition-all ${confirmPin[index]
                                ? 'border-purple-500 bg-purple-50 text-purple-600'
                                : 'border-gray-300 bg-white text-gray-900'
                                } focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <Button
                      onClick={completeSetup}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-xl mt-8 transition-all"
                    >
                      <Shield className="mr-2 h-4 w-4" />
                      Complete Setup
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Header with Logout */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white mt-12">
              <div className="container mx-auto px-4 py-12">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-4 flex items-center">
                      <Database className="mr-3 h-8 w-8" />
                      Unified Digital Health Record
                    </h1>
                    <p className="text-xl text-blue-100 max-w-2xl">
                      Your complete medical history in one secure place — access, share, and manage all your health records
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden md:block">
                      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                        <div className="text-3xl font-bold">{stats.total}</div>
                        <div className="text-sm text-blue-200">Total Records</div>
                      </div>
                    </div>
                    <Button
                      onClick={logout}
                      variant="outline"
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    >
                      <Lock className="mr-2 h-4 w-4" />
                      Lock
                    </Button>
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8">
                  <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                    <CardContent className="p-4 text-center">
                      <Microscope className="h-6 w-6 mx-auto mb-2 text-blue-200" />
                      <div className="text-xl font-bold text-white">{stats.lab}</div>
                      <div className="text-xs text-blue-200">Lab Results</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                    <CardContent className="p-4 text-center">
                      <Scan className="h-6 w-6 mx-auto mb-2 text-blue-200" />
                      <div className="text-xl font-bold text-white">{stats.imaging}</div>
                      <div className="text-xs text-blue-200">Imaging</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                    <CardContent className="p-4 text-center">
                      <Pill className="h-6 w-6 mx-auto mb-2 text-blue-200" />
                      <div className="text-xl font-bold text-white">{stats.prescription}</div>
                      <div className="text-xs text-blue-200">Prescriptions</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                    <CardContent className="p-4 text-center">
                      <Activity className="h-6 w-6 mx-auto mb-2 text-blue-200" />
                      <div className="text-xl font-bold text-white">{stats.vital}</div>
                      <div className="text-xs text-blue-200">Vitals</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
                    <CardContent className="p-4 text-center">
                      <Star className="h-6 w-6 mx-auto mb-2 text-yellow-300 fill-current" />
                      <div className="text-xl font-bold text-white">{stats.starred}</div>
                      <div className="text-xs text-blue-200">Starred</div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8">
              <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                  <TabsList className="bg-white/80 backdrop-blur-sm">
                    <TabsTrigger value="all">All Records</TabsTrigger>
                    <TabsTrigger value="lab">Lab</TabsTrigger>
                    <TabsTrigger value="imaging">Imaging</TabsTrigger>
                    <TabsTrigger value="prescription">Prescriptions</TabsTrigger>
                    <TabsTrigger value="vital">Vitals</TabsTrigger>
                  </TabsList>

                  <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search records..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-10 bg-white/80 backdrop-blur-sm"
                      />
                      {voiceSupported && (
                        <button
                          onClick={toggleListening}
                          className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full transition-colors ${isListening ? 'text-red-600 bg-red-100 animate-pulse' : 'text-gray-400 hover:text-gray-600'
                            }`}
                        >
                          <Mic className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                      <SelectTrigger className="w-32 bg-white/80 backdrop-blur-sm">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="date">Date</SelectItem>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="type">Type</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                      className="bg-white/80 backdrop-blur-sm"
                    >
                      {sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
                    </Button>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setViewMode(prev => prev === 'grid' ? 'list' : 'grid')}
                      className="bg-white/80 backdrop-blur-sm"
                    >
                      {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid className="h-4 w-4" />}
                    </Button>

                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload
                    </Button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      multiple
                      className="hidden"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>

                <TabsContent value="all" className="mt-0">
                  {/* Records Display */}
                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredRecords.map((record) => (
                        <motion.div
                          key={record.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <Card className="hover:shadow-lg transition-all cursor-pointer group border-2 hover:border-blue-300">
                            <CardHeader className="pb-2">
                              <div className="flex items-start justify-between">
                                <div className={`p-2 rounded-lg ${getRecordColor(record.type)}`}>
                                  {getRecordIcon(record.type)}
                                </div>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleViewRecord(record)}>
                                      <Eye className="mr-2 h-4 w-4" /> View
                                    </DropdownMenuItem>
                                    {record.type === 'prescription' && (
                                      <DropdownMenuItem onClick={() => handleViewPrescription(record)}>
                                        <Pill className="mr-2 h-4 w-4" /> View Prescription
                                      </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem>
                                      <Share2 className="mr-2 h-4 w-4" /> Share
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <Download className="mr-2 h-4 w-4" /> Download
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-red-600"
                                      onClick={() => {
                                        setSelectedRecord(record);
                                        setShowDeleteConfirm(true);
                                      }}
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                              <CardTitle className="text-base mt-2 group-hover:text-blue-600 transition-colors">
                                {record.name}
                              </CardTitle>
                              <CardDescription>
                                <div className="flex items-center text-xs">
                                  <Calendar className="h-3 w-3 mr-1" />
                                  {formatDate(record.date)}
                                </div>
                              </CardDescription>
                            </CardHeader>
                            <CardContent className="pb-3">
                              <div className="flex flex-wrap gap-2 mb-2">
                                <Badge variant="secondary" className="text-xs">
                                  {record.type}
                                </Badge>
                                {record.starred && (
                                  <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                                    <Star className="h-3 w-3 mr-1 fill-current" /> Starred
                                  </Badge>
                                )}
                              </div>
                              {record.doctor && (
                                <p className="text-xs text-gray-600 flex items-center">
                                  <User className="h-3 w-3 mr-1" />
                                  {record.doctor}
                                </p>
                              )}
                              {record.hospital && (
                                <p className="text-xs text-gray-600 flex items-center mt-1">
                                  <Hospital className="h-3 w-3 mr-1" />
                                  {record.hospital}
                                </p>
                              )}
                              {uploadProgress[record.id] && uploadProgress[record.id] < 100 && (
                                <div className="mt-2">
                                  <Progress value={uploadProgress[record.id]} className="h-1" />
                                  <p className="text-xs text-gray-500 mt-1">Uploading...</p>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <Card className="border shadow-md bg-white/80 backdrop-blur-sm">
                      <CardContent className="p-0">
                        <div className="divide-y">
                          {filteredRecords.map((record) => (
                            <motion.div
                              key={record.id}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="flex items-center p-4 hover:bg-gray-50 transition-colors group"
                            >
                              <div className={`p-2 rounded-lg mr-4 ${getRecordColor(record.type)}`}>
                                {getRecordIcon(record.type)}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                                    {record.name}
                                  </h3>
                                  {record.starred && (
                                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                  )}
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
                                  <span className="flex items-center">
                                    <Calendar className="h-3 w-3 mr-1" />
                                    {formatDate(record.date)}
                                  </span>
                                  {record.doctor && (
                                    <>
                                      <span>•</span>
                                      <span className="flex items-center">
                                        <User className="h-3 w-3 mr-1" />
                                        {record.doctor}
                                      </span>
                                    </>
                                  )}
                                  {record.size && (
                                    <>
                                      <span>•</span>
                                      <span>{record.size}</span>
                                    </>
                                  )}
                                </div>
                                {record.tags && record.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {record.tags.map((tag, idx) => (
                                      <Badge key={idx} variant="secondary" className="text-xs">
                                        #{tag}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                                {uploadProgress[record.id] && uploadProgress[record.id] < 100 && (
                                  <div className="mt-2 w-48">
                                    <Progress value={uploadProgress[record.id]} className="h-1" />
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-2 ml-4">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewRecord(record)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {record.type === 'prescription' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleViewPrescription(record)}
                                  >
                                    <Pill className="h-4 w-4" />
                                  </Button>
                                )}
                                <Button variant="ghost" size="sm">
                                  <Share2 className="h-4 w-4" />
                                </Button>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem>
                                      <Download className="mr-2 h-4 w-4" /> Download
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <Printer className="mr-2 h-4 w-4" /> Print
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <Mail className="mr-2 h-4 w-4" /> Email
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-red-600"
                                      onClick={() => {
                                        setSelectedRecord(record);
                                        setShowDeleteConfirm(true);
                                      }}
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </motion.div>
                          ))}

                          {filteredRecords.length === 0 && (
                            <div className="p-8 text-center">
                              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                              <h3 className="text-lg font-medium text-gray-900 mb-1">No records found</h3>
                              <p className="text-gray-500">Try adjusting your search or filter</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Other tabs content */}
                {['lab', 'imaging', 'prescription', 'vital'].map(tab => (
                  <TabsContent key={tab} value={tab}>
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredRecords.map((record) => (
                          <motion.div
                            key={record.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <Card className="hover:shadow-lg transition-all cursor-pointer group border-2 hover:border-blue-300">
                              <CardHeader className="pb-2">
                                <div className="flex items-start justify-between">
                                  <div className={`p-2 rounded-lg ${getRecordColor(record.type)}`}>
                                    {getRecordIcon(record.type)}
                                  </div>
                                  {/* DROPDOWN MENU SAME AS ALL TAB */}
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                        <MoreVertical className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem onClick={() => handleViewRecord(record)}>
                                        <Eye className="mr-2 h-4 w-4" /> View
                                      </DropdownMenuItem>
                                      {record.type === 'prescription' && (
                                        <DropdownMenuItem onClick={() => handleViewPrescription(record)}>
                                          <Pill className="mr-2 h-4 w-4" /> View Prescription
                                        </DropdownMenuItem>
                                      )}
                                      <DropdownMenuItem>
                                        <Share2 className="mr-2 h-4 w-4" /> Share
                                      </DropdownMenuItem>
                                      <DropdownMenuItem>
                                        <Download className="mr-2 h-4 w-4" /> Download
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        className="text-red-600"
                                        onClick={() => {
                                          setSelectedRecord(record);
                                          setShowDeleteConfirm(true);
                                        }}
                                      >
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                                <CardTitle className="text-base mt-2 group-hover:text-blue-600 transition-colors">
                                  {record.name}
                                </CardTitle>
                                <CardDescription>
                                  <div className="flex items-center text-xs">
                                    <Calendar className="h-3 w-3 mr-1" />
                                    {formatDate(record.date)}
                                  </div>
                                </CardDescription>
                              </CardHeader>
                              <CardContent className="pb-3">
                                <div className="flex flex-wrap gap-2 mb-2">
                                  <Badge variant="secondary" className="text-xs">
                                    {record.type}
                                  </Badge>
                                </div>
                                {record.doctor && (
                                  <p className="text-xs text-gray-600 flex items-center">
                                    <User className="h-3 w-3 mr-1" />
                                    {record.doctor}
                                  </p>
                                )}
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                        {filteredRecords.length === 0 && (
                          <div className="col-span-full py-12 text-center">
                            <p className="text-gray-500">No {tab} records found</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Card className="border shadow-md bg-white/80 backdrop-blur-sm">
                        <CardContent className="p-0">
                          <div className="divide-y">
                            {filteredRecords.map((record) => (
                              <div key={record.id} className="flex items-center p-4 hover:bg-gray-50 transition-colors">
                                <div className={`p-2 rounded-lg mr-4 ${getRecordColor(record.type)}`}>
                                  {getRecordIcon(record.type)}
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-medium text-gray-900">{record.name}</h3>
                                  <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <Calendar className="h-3 w-3" /> {formatDate(record.date)}
                                  </div>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => handleViewRecord(record)}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                            {filteredRecords.length === 0 && (
                              <div className="p-12 text-center">
                                <p className="text-gray-500">No {tab} records found</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                ))}
              </Tabs>

              {/* Security & Privacy Section */}
              <Card className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-600 rounded-full">
                      <Shield className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Your Digital Health Locker – Secure & Private
                      </h3>
                      <p className="text-gray-700 mb-4">
                        All your medical records are encrypted and stored securely. You control who can access your data.
                        Share records instantly with healthcare providers, pharmacies, or family members.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2">
                          <Lock className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-gray-700">End-to-end encrypted</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Fingerprint className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-gray-700">Biometric access</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Cloud className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-gray-700">Cloud backup</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Record Detail Dialog */}
          <Dialog open={showRecordDialog} onOpenChange={setShowRecordDialog}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              {selectedRecord && (
                <>
                  <DialogHeader>
                    <DialogTitle className="flex items-center text-xl">
                      {getRecordIcon(selectedRecord.type)}
                      <span className="ml-2">{selectedRecord.name}</span>
                    </DialogTitle>
                    <DialogDescription>
                      Uploaded on {formatDate(selectedRecord.date)}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    {/* Record Details */}
                    <Card>
                      <CardContent className="p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-500">Type</p>
                            <p className="font-medium">{selectedRecord.type}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Category</p>
                            <p className="font-medium">{selectedRecord.category}</p>
                          </div>
                          {selectedRecord.doctor && (
                            <div>
                              <p className="text-sm text-gray-500">Doctor</p>
                              <p className="font-medium">{selectedRecord.doctor}</p>
                            </div>
                          )}
                          {selectedRecord.hospital && (
                            <div>
                              <p className="text-sm text-gray-500">Hospital</p>
                              <p className="font-medium">{selectedRecord.hospital}</p>
                            </div>
                          )}
                          {selectedRecord.size && (
                            <div>
                              <p className="text-sm text-gray-500">File Size</p>
                              <p className="font-medium">{selectedRecord.size}</p>
                            </div>
                          )}
                        </div>

                        {selectedRecord.tags && selectedRecord.tags.length > 0 && (
                          <div className="mt-4">
                            <p className="text-sm text-gray-500 mb-2">Tags</p>
                            <div className="flex flex-wrap gap-2">
                              {selectedRecord.tags.map((tag, idx) => (
                                <Badge key={idx} variant="secondary">#{tag}</Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {selectedRecord.vitals && (
                          <div className="mt-4">
                            <p className="text-sm text-gray-500 mb-2">Vitals</p>
                            <div className="grid grid-cols-2 gap-3 bg-blue-50 p-3 rounded-lg">
                              {selectedRecord.vitals.bloodPressure && (
                                <div>
                                  <p className="text-xs text-gray-500">Blood Pressure</p>
                                  <p className="font-medium">{selectedRecord.vitals.bloodPressure}</p>
                                </div>
                              )}
                              {selectedRecord.vitals.heartRate && (
                                <div>
                                  <p className="text-xs text-gray-500">Heart Rate</p>
                                  <p className="font-medium">{selectedRecord.vitals.heartRate} bpm</p>
                                </div>
                              )}
                              {selectedRecord.vitals.temperature && (
                                <div>
                                  <p className="text-xs text-gray-500">Temperature</p>
                                  <p className="font-medium">{selectedRecord.vitals.temperature}°F</p>
                                </div>
                              )}
                              {selectedRecord.vitals.oxygenLevel && (
                                <div>
                                  <p className="text-xs text-gray-500">Oxygen Level</p>
                                  <p className="font-medium">{selectedRecord.vitals.oxygenLevel}%</p>
                                </div>
                              )}
                              {selectedRecord.vitals.weight && (
                                <div>
                                  <p className="text-xs text-gray-500">Weight</p>
                                  <p className="font-medium">{selectedRecord.vitals.weight} kg</p>
                                </div>
                              )}
                              {selectedRecord.vitals.height && (
                                <div>
                                  <p className="text-xs text-gray-500">Height</p>
                                  <p className="font-medium">{selectedRecord.vitals.height} cm</p>
                                </div>
                              )}
                              {selectedRecord.vitals.bmi && (
                                <div>
                                  <p className="text-xs text-gray-500">BMI</p>
                                  <p className="font-medium">{selectedRecord.vitals.bmi}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {selectedRecord.notes && (
                          <div className="mt-4">
                            <p className="text-sm text-gray-500 mb-1">Notes</p>
                            <p className="text-gray-700">{selectedRecord.notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button className="flex-1">
                        <Download className="mr-2 h-4 w-4" /> Download
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Share2 className="mr-2 h-4 w-4" /> Share
                      </Button>
                      <Button variant="outline">
                        <Printer className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </DialogContent>
          </Dialog>

          {/* Prescription Dialog with Translation */}
          <Dialog open={showPrescriptionDialog} onOpenChange={setShowPrescriptionDialog}>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              {selectedRecord?.prescription && (
                <>
                  <DialogHeader>
                    <DialogTitle className="flex items-center text-xl">
                      <Pill className="mr-2 h-6 w-6 text-green-600" />
                      Prescription Details
                    </DialogTitle>
                    <DialogDescription>
                      {selectedRecord.name} - {formatDate(selectedRecord.date)}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-6">
                    {/* Doctor Info */}
                    <Card>
                      <CardContent className="p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-500">Prescribed By</p>
                            <p className="font-medium">{selectedRecord.doctor}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Hospital</p>
                            <p className="font-medium">{selectedRecord.hospital}</p>
                          </div>
                        </div>
                        {selectedRecord.prescription.diagnosis && (
                          <div className="mt-3">
                            <p className="text-sm text-gray-500">Diagnosis</p>
                            <p className="font-medium">{selectedRecord.prescription.diagnosis}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Medicines */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Prescribed Medicines</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {selectedRecord.prescription.medicines.map((medicine, idx) => (
                          <div key={idx} className="p-3 bg-green-50 rounded-lg border border-green-200">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-semibold text-gray-900">{medicine.name} {medicine.dosage}</h4>
                                <p className="text-sm text-gray-600 mt-1">
                                  {medicine.frequency} for {medicine.duration}
                                </p>
                                {medicine.instructions && (
                                  <p className="text-xs text-gray-500 mt-2">
                                    <span className="font-medium">Instructions:</span> {medicine.instructions}
                                  </p>
                                )}
                              </div>
                              <Badge className="bg-green-100 text-green-800">Active</Badge>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                    {/* Follow-up */}
                    {selectedRecord.prescription.followUp && (
                      <Card>
                        <CardContent className="p-4">
                          <p className="text-sm text-gray-500">Follow-up Date</p>
                          <p className="font-medium">{formatDate(selectedRecord.prescription.followUp)}</p>
                        </CardContent>
                      </Card>
                    )}

                    {/* Translation Tools */}
                    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <Languages className="mr-2 h-5 w-5 text-blue-600" />
                          Translate Prescription
                        </h3>

                        <div className="flex flex-col md:flex-row gap-3">
                          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                            <SelectTrigger className="w-full md:w-48">
                              <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                            <SelectContent>
                              {languages.map(lang => (
                                <SelectItem key={lang.code} value={lang.code}>
                                  <span className="flex items-center">
                                    <span className="mr-2">{lang.flag}</span>
                                    {lang.name}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <div className="flex gap-2">
                            <Button
                              onClick={handleTranslate}
                              disabled={isTranslating}
                              className="flex-1"
                            >
                              {isTranslating ? (
                                <>
                                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                  Translating...
                                </>
                              ) : (
                                <>
                                  <Languages className="mr-2 h-4 w-4" />
                                  Translate
                                </>
                              )}
                            </Button>

                            {voiceSupported && (
                              <>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => {
                                    const text = selectedRecord.prescription!.medicines
                                      .map(m => `${m.name} ${m.dosage} - ${m.frequency} for ${m.duration}`)
                                      .join('. ');
                                    if (isSpeaking) {
                                      stopSpeaking();
                                    } else {
                                      speakText(text);
                                    }
                                  }}
                                >
                                  {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                                </Button>

                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={toggleListening}
                                  className={isListening ? 'bg-red-100 text-red-600' : ''}
                                >
                                  <Mic className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </DialogContent>
          </Dialog>

          {/* Translation Dialog */}
          <Dialog open={showTranslationDialog} onOpenChange={setShowTranslationDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center">
                  <Languages className="mr-2 h-5 w-5 text-blue-600" />
                  Translated Prescription
                </DialogTitle>
                <DialogDescription>
                  {languages.find(l => l.code === selectedLanguage)?.name} translation
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <Card className="bg-blue-50">
                  <CardContent className="p-4">
                    <p className="text-gray-700">{translatedText}</p>
                  </CardContent>
                </Card>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Copy className="mr-2 h-4 w-4" /> Copy
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <MessageSquare className="mr-2 h-4 w-4" /> Share
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => speakText(translatedText)}
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Delete Confirmation Dialog */}
          <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-red-600">Delete Record</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete this record? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>

              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (selectedRecord) {
                      handleRemoveFile(selectedRecord.id);
                      setShowDeleteConfirm(false);
                      toast({
                        title: "Record Deleted",
                        description: "The record has been permanently deleted.",
                      });
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </Layout>
  );
};

export default ReportUpload;