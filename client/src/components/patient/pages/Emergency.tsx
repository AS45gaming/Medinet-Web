import { useState, useEffect, useRef } from "react";
import { Button } from "../../../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../ui/card";
import { Badge } from "../../../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/tabs";
import { Input } from "../../../ui/input";
import { Layout } from '../pages/Layout';
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../ui/dialog";
import { Progress } from "../../../ui/progress";
import {
  Phone,
  MessageCircle,
  MapPin,
  Navigation,
  Heart,
  Droplets,
  Hospital,
  Pill,
  BookOpen,
  Users,
  AlertTriangle,
  Clock,
  Star as StarIcon,
  Search,
  Zap,
  Shield,
  Activity,
  Truck,
  Timer,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Send,
  Locate,
  Wifi,
  Radio,
  RotateCcw,
  CreditCard,
  IndianRupee,
  ChevronRight as ChevronRightIcon,
  Video,
  User,
  Share2,
  Bell,
  Mail,
  Globe,
  Thermometer,
  ShieldAlert,
  Ambulance,
  Stethoscope,
  Smartphone,
  WifiOff,
  AlertCircle,
  HeartPulse,
  Brain,
  Eye,
  Mic,
  MicOff,
  Volume2,
  Camera,
  Download,
  Copy,
  Check,
  Fingerprint,
  Lock,
  Unlock,
  Settings,
  LogOut,
  Menu,
  Home,
  Info,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  PhoneForwarded,
  PhoneOff,
  Voicemail,
  RadioTower,
  Satellite,
  Gauge,
  Battery,
  BatteryCharging,
  BatteryWarning,
  Signal,
  SignalHigh,
  SignalLow,
  SignalMedium,
  WifiHigh,
  WifiLow,
  Navigation2,
  Map,
  Compass,
  Circle,
  CircleDot,
  CircleOff,
  CircleDashed,
  CircleSlashed,
  CircleCheck,
  CircleAlert,
  CircleHelp,
  CirclePlus,
  CircleMinus,
  CircleX,
  CircleArrowRight,
  CircleArrowLeft,
  CircleArrowUp,
  CircleArrowDown,
  CirclePlay,
  CirclePause,
  CircleStop,
  Cloud,
  RefreshCw,
 
  CirclePower,
  CircleUser,
  CircleUserRound,
  CircleDollarSign,
} from "lucide-react";
import { useProfile } from "../services/ProfileContext";
import axios from "axios";

// Types
interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  isPrimary: boolean;
}

interface Hospital {
  id: string;
  name: string;
  distance: string;
  rating: number;
  eta: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  emergency: boolean;
  traumaCenter: boolean;
  image?: string;
}

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  rating: number;
  available: boolean;
  waitTime: string;
  price: number;
  image?: string;
  languages: string[];
}

interface Ambulance {
  id: string;
  driver: string;
  vehicle: string;
  distance: string;
  eta: string;
  rating: number;
  equipment: string[];
  status: "available" | "busy" | "offline";
  lat: number;
  lng: number;
}

// Star component
const Star = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      fillRule="evenodd"
      d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
      clipRule="evenodd"
    />
  </svg>
);

export default function EmergencyAssistancePage() {
  // Core states
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // SOS Countdown states
  const [sosCountdown, setSosCountdown] = useState(5);
  const [isSosCountingDown, setIsSosCountingDown] = useState(false);
  const [showSosCountdownDialog, setShowSosCountdownDialog] = useState(false);
  const [alertSyncStatus, setAlertSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'failed'>('idle');
  const [lastSyncedTime, setLastSyncedTime] = useState<string | null>(null);

  // Profile Data
  const { profileData } = useProfile();

  // Emergency contacts sync with profile
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);

  useEffect(() => {
    if (profileData?.emergencyContact) {
      setEmergencyContacts([
        {
          id: "primary",
          name: profileData.emergencyContact.name,
          relation: profileData.emergencyContact.relationship,
          phone: profileData.emergencyContact.phone,
          isPrimary: true
        }
      ]);
    } else {
      // Fallback/Default
      setEmergencyContacts([
        { id: "1", name: "John Doe", relation: "Spouse", phone: "+1 234 567 8900", isPrimary: true },
        { id: "2", name: "Jane Smith", relation: "Sister", phone: "+1 234 567 8901", isPrimary: false },
      ]);
    }
  }, [profileData]);

  // Nearby hospitals
  const [nearbyHospitals, setNearbyHospitals] = useState<Hospital[]>([
    {
      id: "1",
      name: "City General Hospital",
      distance: "0.8 km",
      rating: 4.5,
      eta: "5 mins",
      address: "123 Medical Center Dr",
      phone: "+1 555 123 4567",
      lat: 40.7128,
      lng: -74.0060,
      emergency: true,
      traumaCenter: true,
    },
    {
      id: "2",
      name: "St. Mary's Medical Center",
      distance: "1.2 km",
      rating: 4.8,
      eta: "7 mins",
      address: "456 Health Ave",
      phone: "+1 555 123 4568",
      lat: 40.7138,
      lng: -74.0070,
      emergency: true,
      traumaCenter: true,
    },
    {
      id: "3",
      name: "Community Health Hospital",
      distance: "1.5 km",
      rating: 4.2,
      eta: "8 mins",
      address: "789 Wellness Blvd",
      phone: "+1 555 123 4569",
      lat: 40.7148,
      lng: -74.0080,
      emergency: true,
      traumaCenter: false,
    },
  ]);

  // Available doctors for instant consultation
  const [availableDoctors, setAvailableDoctors] = useState<Doctor[]>([
    {
      id: "1",
      name: "Dr. Sarah Johnson",
      specialty: "Emergency Medicine",
      experience: "12 years",
      rating: 4.9,
      available: true,
      waitTime: "2 mins",
      price: 499,
      languages: ["English", "Spanish"],
    },
    {
      id: "2",
      name: "Dr. Michael Chen",
      specialty: "Cardiology",
      experience: "15 years",
      rating: 4.8,
      available: true,
      waitTime: "5 mins",
      price: 699,
      languages: ["English", "Mandarin"],
    },
    {
      id: "3",
      name: "Dr. Emily Rodriguez",
      specialty: "Pediatrics",
      experience: "8 years",
      rating: 4.7,
      available: true,
      waitTime: "3 mins",
      price: 449,
      languages: ["English", "Spanish"],
    },
    {
      id: "4",
      name: "Dr. James Wilson",
      specialty: "Neurology",
      experience: "20 years",
      rating: 4.9,
      available: false,
      waitTime: "15 mins",
      price: 899,
      languages: ["English"],
    },
  ]);

  // Nearby ambulances
  const [nearbyAmbulances, setNearbyAmbulances] = useState<Ambulance[]>([
    {
      id: "AMB001",
      driver: "Robert Smith",
      vehicle: "Mercedes Sprinter",
      distance: "0.5 km",
      eta: "3 mins",
      rating: 4.9,
      equipment: ["AED", "Oxygen", "Cardiac Monitor", "IV Fluids"],
      status: "available",
      lat: 40.7118,
      lng: -74.0050,
    },
    {
      id: "AMB002",
      driver: "Lisa Brown",
      vehicle: "Ford Transit",
      distance: "0.9 km",
      eta: "5 mins",
      rating: 4.7,
      equipment: ["AED", "Oxygen", "Stretcher", "First Aid"],
      status: "available",
      lat: 40.7108,
      lng: -74.0040,
    },
    {
      id: "AMB003",
      driver: "David Lee",
      vehicle: "Chevrolet Express",
      distance: "1.3 km",
      eta: "7 mins",
      rating: 4.8,
      equipment: ["AED", "Oxygen", "Ventilator", "Medications"],
      status: "busy",
      lat: 40.7098,
      lng: -74.0030,
    },
  ]);

  // Dialog states
  const [showEmergencyDialog, setShowEmergencyDialog] = useState(false);
  const [showDoctorDialog, setShowDoctorDialog] = useState(false);
  const [showAmbulanceDialog, setShowAmbulanceDialog] = useState(false);
  const [showHospitalDialog, setShowHospitalDialog] = useState(false);
  const [showCallDialog, setShowCallDialog] = useState(false);
  const [showVideoDialog, setShowVideoDialog] = useState(false);
  const [showProfileShareDialog, setShowProfileShareDialog] = useState(false);

  // Selected items
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedAmbulance, setSelectedAmbulance] = useState<Ambulance | null>(null);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);

  // Tracking states
  const [trackingActive, setTrackingActive] = useState(false);
  const [ambulanceProgress, setAmbulanceProgress] = useState(0);
  const [callActive, setCallActive] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);

  // Timer refs
  const callTimerRef = useRef<NodeJS.Timeout | null>(null);
  const ambulanceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Get user location
  const getUserLocation = async (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      setIsGettingLocation(true);
      setLocationError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(location);
          setIsGettingLocation(false);
          resolve(location);
        },
        (error) => {
          console.error("Location error:", error);
          setLocationError("Unable to get your location. Using approximate location.");
          setIsGettingLocation(false);
          // Return default location as fallback
          resolve({ lat: 40.7128, lng: -74.0060 });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  // Start SOS Timer (5-second countdown)
  const activateEmergencyMode = () => {
    setIsSosCountingDown(true);
    setSosCountdown(5);
    setShowSosCountdownDialog(true);
  };

  // Confirm Emergency and Trigger Actions
  const handleConfirmEmergency = async () => {
    setIsSosCountingDown(false);
    setShowSosCountdownDialog(false);
    setEmergencyMode(true);
    setShowEmergencyDialog(true);

    // Get user location
    const location = await getUserLocation();

    // Sort hospitals by distance
    const sortedHospitals = [...nearbyHospitals].sort((a, b) =>
      parseFloat(a.distance) - parseFloat(b.distance)
    );

    // Set nearest hospital as selected
    const nearestHospital = sortedHospitals[0];
    setSelectedHospital(nearestHospital);

    // Call API to create emergency alert in database
    if (profileData) {
      setAlertSyncStatus('syncing');
      try {
        await axios.post('/api/emergency-alerts/create', {
          patientId: profileData._id,
          patientName: profileData.fullName,
          patientEmail: profileData.email,
          patientPhone: profileData.phone,
          bloodType: profileData.bloodGroup || 'O+',
          urgencyLevel: 'Critical',
          emergencyDetails: 'Panic/SOS Button Triggered',
          location: `${location.lat}, ${location.lng}`,
          hospitalName: nearestHospital.name
        });
        setAlertSyncStatus('synced');
        setLastSyncedTime(new Date().toLocaleTimeString());
        console.log('Emergency alert successfully recorded in database');
      } catch (err) {
        setAlertSyncStatus('failed');
        console.error('Failed to record emergency alert:', err);
      }
    }

    // Auto-call primary emergency contact
    const primaryContact = emergencyContacts.find(c => c.isPrimary);
    if (primaryContact) {
      setTimeout(() => {
        setShowCallDialog(true);
      }, 1000);
    }

    // Auto-share medical profile
    setTimeout(() => {
      setShowProfileShareDialog(true);
    }, 2000);
  };

  // Cancel SOS Timer
  const handleCancelEmergency = () => {
    setIsSosCountingDown(false);
    setShowSosCountdownDialog(false);
    setSosCountdown(5);
  };

  // SOS Countdown Timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isSosCountingDown && sosCountdown > 0) {
      timer = setInterval(() => {
        setSosCountdown(prev => prev - 1);
      }, 1000);
    } else if (isSosCountingDown && sosCountdown === 0) {
      handleConfirmEmergency();
    }
    return () => clearInterval(timer);
  }, [isSosCountingDown, sosCountdown]);

  // Cancel emergency mode
  const cancelEmergencyMode = () => {
    setEmergencyMode(false);
    setShowEmergencyDialog(false);
    setSelectedHospital(null);
  };

  // Instant Doctor Consultation
  const requestDoctorConsultation = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setShowDoctorDialog(false);

    // Simulate connecting to doctor
    setTimeout(() => {
      setCallActive(true);
      setShowCallDialog(true);

      // Start call timer
      callTimerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }, 2000);
  };

  // Request Ambulance
  const requestAmbulance = (ambulance: Ambulance) => {
    setSelectedAmbulance(ambulance);
    setShowAmbulanceDialog(false);
    setTrackingActive(true);

    // Simulate ambulance tracking
    let progress = 0;
    ambulanceTimerRef.current = setInterval(() => {
      progress += 2;
      if (progress >= 100) {
        clearInterval(ambulanceTimerRef.current!);
        setTrackingActive(false);
        setAmbulanceProgress(100);
      } else {
        setAmbulanceProgress(progress);
      }
    }, 1000);
  };

  // End call
  const endCall = () => {
    setCallActive(false);
    setShowCallDialog(false);
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
    }
    setCallDuration(0);
  };

  // Format time
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      if (ambulanceTimerRef.current) clearInterval(ambulanceTimerRef.current);
    };
  }, []);

  // SOS Button Animation Component
  const SOSButton = () => (
    <motion.div
      className="relative"
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      {/* Ripple effect */}
      <div className="absolute inset-0 rounded-full">
        <div className="absolute inset-0 rounded-full bg-red-500/30 animate-ping"></div>
        <div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping" style={{ animationDelay: "0.5s" }}></div>
        <div className="absolute inset-0 rounded-full bg-red-500/10 animate-ping" style={{ animationDelay: "1s" }}></div>
      </div>

      {/* SOS Button */}
      <button
        onClick={activateEmergencyMode}
        disabled={emergencyMode}
        className="relative w-32 h-32 rounded-full bg-gradient-to-br from-red-600 to-red-700 text-white font-bold text-2xl shadow-2xl flex items-center justify-center border-4 border-white/30 hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="flex flex-col items-center">
          <AlertTriangle className="h-8 w-8 mb-1" />
          <span>SOS</span>
        </div>
      </button>
    </motion.div>
  );

  // Live Call Interface Component
  const CallInterface = ({ doctor }: { doctor: Doctor }) => (
    <Card className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border-none overflow-hidden">
      <CardContent className="p-6">
        {/* Call Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-green-400">Connected</span>
          </div>
          <div className="text-2xl font-mono">{formatTime(callDuration)}</div>
        </div>

        {/* Doctor Info */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
            <User className="h-12 w-12 text-white" />
          </div>
          <h3 className="text-xl font-bold">{doctor.name}</h3>
          <p className="text-gray-400">{doctor.specialty}</p>
        </div>

        {/* Call Controls */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-4 rounded-2xl flex flex-col items-center space-y-2 transition ${isMuted ? "bg-red-600" : "bg-gray-700 hover:bg-gray-600"
              }`}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            <span className="text-xs">{isMuted ? "Unmute" : "Mute"}</span>
          </button>

          <button
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={`p-4 rounded-2xl flex flex-col items-center space-y-2 transition ${isSpeakerOn ? "bg-blue-600" : "bg-gray-700 hover:bg-gray-600"
              }`}
          >
            <Volume2 className="h-6 w-6" />
            <span className="text-xs">Speaker</span>
          </button>

          <button
            onClick={() => setIsVideoOn(!isVideoOn)}
            className={`p-4 rounded-2xl flex flex-col items-center space-y-2 transition ${isVideoOn ? "bg-blue-600" : "bg-gray-700 hover:bg-gray-600"
              }`}
          >
            <Video className="h-6 w-6" />
            <span className="text-xs">Video</span>
          </button>

          <button
            onClick={endCall}
            className="p-4 rounded-2xl bg-red-600 hover:bg-red-700 flex flex-col items-center space-y-2 transition"
          >
            <PhoneOff className="h-6 w-6" />
            <span className="text-xs">End</span>
          </button>
        </div>

        {/* Keypad Button */}
        <button className="w-full py-3 bg-gray-700 hover:bg-gray-600 rounded-xl text-sm transition">
          Show Keypad
        </button>
      </CardContent>
    </Card>
  );

  // Emergency Mode Dialog
  const EmergencyModeDialog = () => (
    <Dialog open={showEmergencyDialog} onOpenChange={setShowEmergencyDialog}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl text-red-600">
            <AlertTriangle className="h-6 w-6 mr-2" />
            Emergency Mode Activated
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status */}
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-red-800">Emergency Status</span>
              <Badge className="bg-red-600">ACTIVE</Badge>
            </div>
            <Progress value={100} className="h-2 bg-red-200" />
          </div>

          {/* Location */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-2 mb-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="font-semibold text-blue-800">Your Location</span>
            </div>
            {isGettingLocation ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <p className="text-sm text-blue-700">Getting your location...</p>
              </div>
            ) : (
              <>
                <p className="text-sm text-blue-700 mb-1">
                  Lat: {userLocation?.lat.toFixed(4)}, Lng: {userLocation?.lng.toFixed(4)}
                </p>
                {locationError && (
                  <p className="text-xs text-orange-600">{locationError}</p>
                )}
              </>
            )}
          </div>

          {/* Nearest Hospital */}
          {selectedHospital && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-green-800 mb-1">Nearest Hospital</h4>
                    <p className="text-lg font-bold text-gray-900">{selectedHospital.name}</p>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                      <MapPin className="h-3 w-3" />
                      <span>{selectedHospital.distance} away</span>
                      <Clock className="h-3 w-3 ml-2" />
                      <span>ETA: {selectedHospital.eta}</span>
                    </div>
                  </div>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Navigation className="h-4 w-4 mr-2" />
                    Navigate
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Emergency Contacts */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Emergency Contacts</h4>
            <div className="space-y-2">
              {emergencyContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{contact.name}</p>
                      <p className="text-xs text-gray-600">{contact.relation}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    <Phone className="h-3 w-3 mr-1" />
                    Call
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={cancelEmergencyMode}
            >
              Cancel Emergency
            </Button>
            <Button
              className="flex-1 bg-red-600 hover:bg-red-700"
              onClick={() => {
                setShowEmergencyDialog(false);
                setShowAmbulanceDialog(true);
              }}
            >
              <Ambulance className="h-4 w-4 mr-2" />
              Request Ambulance
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  // Instant Doctor Dialog
  const DoctorDialog = () => (
    <Dialog open={showDoctorDialog} onOpenChange={setShowDoctorDialog}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Stethoscope className="h-5 w-5 mr-2 text-blue-600" />
            Instant Doctor Consultation - Get Help in 5 Minutes
          </DialogTitle>
        </DialogHeader>

        {/* AI Pre-triage */}
        <Card className="mb-4 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600">AI Pre-triage Analysis</p>
                <p className="text-sm font-semibold text-gray-900">
                  Based on your symptoms, we recommend consulting a General Physician
                </p>
              </div>
              <Badge className="bg-green-600">2 min wait</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Available Doctors */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {availableDoctors.map((doctor) => (
            <Card
              key={doctor.id}
              className={`border-2 transition-all cursor-pointer ${doctor.available
                ? "border-green-200 hover:border-green-300 hover:shadow-md"
                : "border-gray-200 opacity-60"
                }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                      <User className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{doctor.name}</h4>
                      <p className="text-sm text-gray-600">{doctor.specialty}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Star className="h-3 w-3 text-yellow-500 fill-current" />
                        <span className="text-xs font-medium">{doctor.rating}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-600">{doctor.experience}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-600">{doctor.languages.join(", ")}</span>
                      </div>
                      <div className="flex items-center space-x-3 mt-2">
                        <Badge
                          className={`${doctor.available
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                            }`}
                        >
                          {doctor.available ? "Available Now" : "In Consultation"}
                        </Badge>
                        <Badge variant="outline" className="border-blue-200">
                          <Clock className="h-3 w-3 mr-1" />
                          Wait: {doctor.waitTime}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">₹{doctor.price}</p>
                    <p className="text-xs text-gray-500">Fixed price</p>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    disabled={!doctor.available}
                    onClick={() => requestDoctorConsultation(doctor)}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call Now
                  </Button>
                  <Button
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    disabled={!doctor.available}
                    onClick={() => requestDoctorConsultation(doctor)}
                  >
                    <Video className="h-4 w-4 mr-2" />
                    Video Call
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    disabled={!doctor.available}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Chat
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );

  // Call Dialog
  const CallDialog = () => (
    <Dialog open={showCallDialog} onOpenChange={setShowCallDialog}>
      <DialogContent className="max-w-md">
        {selectedDoctor && <CallInterface doctor={selectedDoctor} />}
      </DialogContent>
    </Dialog>
  );

  // Ambulance Dialog
  const AmbulanceDialog = () => (
    <Dialog open={showAmbulanceDialog} onOpenChange={setShowAmbulanceDialog}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Ambulance className="h-5 w-5 mr-2 text-red-600" />
            Available Ambulances Near You
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {nearbyAmbulances.map((ambulance) => (
            <Card
              key={ambulance.id}
              className={`border-2 transition-all ${ambulance.status === "available"
                ? "border-green-200 hover:border-green-300 hover:shadow-md"
                : "border-gray-200 opacity-60"
                }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                      <Ambulance className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{ambulance.id}</h4>
                      <p className="text-sm text-gray-600">{ambulance.driver}</p>
                      <p className="text-xs text-gray-500">{ambulance.vehicle}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Star className="h-3 w-3 text-yellow-500 fill-current" />
                        <span className="text-xs font-medium">{ambulance.rating}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <MapPin className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-600">{ambulance.distance}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <Clock className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-600">ETA: {ambulance.eta}</span>
                      </div>
                    </div>
                  </div>
                  <Badge className={ambulance.status === "available" ? "bg-green-600" : "bg-gray-600"}>
                    {ambulance.status}
                  </Badge>
                </div>

                <div className="mt-2">
                  <p className="text-xs font-medium text-gray-700 mb-1">Equipment:</p>
                  <div className="flex flex-wrap gap-1">
                    {ambulance.equipment.map((item, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button
                  className="w-full mt-3 bg-red-600 hover:bg-red-700"
                  disabled={ambulance.status !== "available"}
                  onClick={() => requestAmbulance(ambulance)}
                >
                  <Truck className="h-4 w-4 mr-2" />
                  Request Ambulance
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );

  // Profile Share Dialog
  const ProfileShareDialog = () => (
    <Dialog open={showProfileShareDialog} onOpenChange={setShowProfileShareDialog}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center text-green-600">
              <CheckCircle className="h-5 w-5 mr-2" />
              Medical Profile Shared Successfully
            </DialogTitle>
            <Badge
              variant={alertSyncStatus === 'synced' ? 'default' : alertSyncStatus === 'failed' ? 'destructive' : 'secondary'}
              className={`text-[10px] ${alertSyncStatus === 'synced' ? 'bg-green-100 text-green-700 hover:bg-green-100' : ''}`}
            >
              {alertSyncStatus === 'syncing' && <RefreshCw className="h-2 w-2 mr-1 animate-spin" />}
              {alertSyncStatus === 'synced' ? 'LIVE SYNCED' : alertSyncStatus === 'failed' ? 'SYNC ERROR' : 'PENDING'}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-green-500">
                    {profileData?.profileImage ? (
                      <img src={profileData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-green-200 flex items-center justify-center">
                        <User className="h-6 w-6 text-green-600" />
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                    <Check className="w-2 h-2 text-white" />
                  </div>
                </div>
                <div>
                  <p className="font-bold text-gray-900">{profileData?.fullName}</p>
                  <p className="text-xs text-gray-600">ID: {profileData?._id}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 mb-3 p-2 bg-white rounded-lg border border-green-100">
                <Hospital className="h-5 w-5 text-green-600" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Shared with:</p>
                  <p className="text-sm font-semibold text-gray-900">{selectedHospital?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400">Backend Response</p>
                  <div className="flex items-center text-[10px] font-bold text-green-600">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                    201 OK
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between p-2 hover:bg-white rounded-md transition-colors">
                  <span className="text-gray-600">Blood Type:</span>
                  <span className="font-bold text-gray-900">{profileData?.bloodGroup || "O+"}</span>
                </div>
                <div className="flex justify-between p-2 hover:bg-white rounded-md transition-colors">
                  <span className="text-gray-600">Allergies:</span>
                  <span className="font-bold text-gray-900">
                    {profileData?.allergies?.length
                      ? profileData.allergies.map(a => a.name).join(", ")
                      : "None"}
                  </span>
                </div>
                <div className="flex justify-between p-2 hover:bg-white rounded-md transition-colors">
                  <span className="text-gray-600">Emergency Contact:</span>
                  <span className="font-bold text-gray-900">
                    {profileData?.emergencyContact
                      ? `${profileData.emergencyContact.name} (${profileData.emergencyContact.relationship})`
                      : "Not set"}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-green-100 flex items-center justify-between text-[10px] text-gray-400">
                <div className="flex items-center">
                  <Cloud className="h-3 w-3 mr-1" />
                  API Endpoint: /api/emergency-alerts/create
                </div>
                <div>
                  Synced at: {lastSyncedTime || 'Just now'}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowProfileShareDialog(false)}
            >
              Close
            </Button>
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700"
              onClick={() => setShowProfileShareDialog(false)}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Got it
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  // SOS Countdown Dialog Component
  const SOSCountdownDialog = () => (
    <Dialog open={showSosCountdownDialog} onOpenChange={setShowSosCountdownDialog}>
      <DialogContent className="max-w-md bg-gradient-to-br from-red-600 to-red-800 text-white border-none shadow-2xl overflow-hidden p-0">
        <div className="relative p-8 text-center">
          {/* Background animation element */}
          <div className="absolute top-0 left-0 w-full h-1 bg-white/20">
            <motion.div
              className="h-full bg-white"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 5, ease: "linear" }}
            />
          </div>

          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-28 h-28 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-xl border-4 border-white/30"
          >
            <span className="text-6xl font-black text-white">{sosCountdown}</span>
          </motion.div>

          <h2 className="text-3xl font-black mb-2 uppercase tracking-tight italic">Emergency SOS</h2>
          <p className="text-red-100 mb-8 font-medium">
            Contacting nearby hospitals and sharing your <span className="font-bold text-white uppercase underline">Medical Profile</span> with emergency services.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="bg-transparent border-white text-white hover:bg-white hover:text-red-600 transition-all py-8 text-xl font-black uppercase rounded-2xl shadow-lg"
              onClick={handleCancelEmergency}
            >
              Cancel
            </Button>
            <Button
              className="bg-white text-red-600 hover:bg-red-50 transition-all py-8 text-xl font-black uppercase rounded-2xl shadow-xl hover:scale-105 active:scale-95"
              onClick={handleConfirmEmergency}
            >
              Update
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  // Live Tracking Component
  const LiveTracking = () => (
    <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Live Ambulance Tracking</h3>
          <Badge className="bg-green-600">
            <Radio className="h-3 w-3 mr-1 animate-pulse" />
            LIVE
          </Badge>
        </div>

        <div className="relative h-64 bg-gray-200 rounded-lg mb-4 overflow-hidden">
          {/* Map placeholder with animation */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-purple-400/20"></div>

          {/* Animated route line */}
          <svg className="absolute inset-0 w-full h-full">
            <path
              d="M50,150 Q200,50 350,150"
              stroke="blue"
              strokeWidth="3"
              fill="none"
              strokeDasharray="5,5"
              className="animate-dash"
            />
          </svg>

          {/* Ambulance marker */}
          <motion.div
            className="absolute"
            style={{
              left: `${20 + (ambulanceProgress / 100) * 60}%`,
              top: `${80 - (ambulanceProgress / 100) * 30}%`,
            }}
            animate={{
              x: [0, 10, 0],
            }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <div className="relative">
              <Ambulance className="h-8 w-8 text-red-600" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
            </div>
          </motion.div>

          {/* User marker */}
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white"></div>
              <div className="absolute inset-0 w-4 h-4 bg-blue-400 rounded-full animate-ping"></div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Progress value={ambulanceProgress} className="h-2" />
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Ambulance dispatched</span>
            <span className="font-semibold text-gray-900">{ambulanceProgress}%</span>
            <span className="text-gray-600">Arriving soon</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-white rounded-lg">
            <div>
              <p className="font-semibold text-gray-900">{selectedAmbulance?.driver}</p>
              <p className="text-sm text-gray-600">{selectedAmbulance?.id}</p>
            </div>
            <Button size="sm" variant="outline">
              <Phone className="h-3 w-3 mr-1" />
              Call Driver
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 mt-16">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-r from-red-600 to-red-800 text-white overflow-hidden">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/svg%3E")`
          }}></div>

          <div className="container mx-auto px-4 py-16 relative z-10">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Badge className="mb-4 bg-white/20 text-white border-white/30">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  24/7 Emergency Support
                </Badge>
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                  Emergency Care,{" "}
                  <span className="text-yellow-300">Instantly</span>
                </h1>
                <p className="text-xl text-white/90 mb-8 max-w-2xl">
                  One-click emergency mode with automatic location sharing, nearest hospital detection, and instant doctor consultation.
                </p>
              </motion.div>
            </div>
          </div>

          {/* Floating shapes */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent"></div>
        </section>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-8">
          {/* Emergency SOS Section */}
          <div className="mb-12">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  One-Click Emergency Mode
                </h2>
                <p className="text-gray-600 mb-6">
                  Press the SOS button for immediate assistance. Your location will be shared with emergency services and your emergency contacts will be notified automatically.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-gray-700">Automatic location detection</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-gray-700">Nearest hospitals displayed instantly</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-gray-700">Medical profile shared with emergency services</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-gray-700">Emergency contacts notified automatically</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <SOSButton />
              </div>
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {/* Instant Doctor Card */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                className="cursor-pointer border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all overflow-hidden"
                onClick={() => setShowDoctorDialog(true)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center mb-4">
                        <Stethoscope className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Instant Doctor in 5 Minutes
                      </h3>
                      <p className="text-gray-600 mb-4">
                        On-demand teleconsultation with verified doctors. Fixed pricing, 24/7 availability.
                      </p>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-gray-700">2 min avg. wait</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <IndianRupee className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-gray-700">Starting ₹449</span>
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-green-600">LIVE</Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Request Ambulance Card */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                className="cursor-pointer border-2 border-red-200 hover:border-red-400 hover:shadow-xl transition-all overflow-hidden"
                onClick={() => setShowAmbulanceDialog(true)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center mb-4">
                        <Ambulance className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Request Ambulance
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Track your ambulance in real-time. Multiple options with different equipment.
                      </p>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-4 w-4 text-red-600" />
                          <span className="text-sm text-gray-700">3 nearby</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4 text-red-600" />
                          <span className="text-sm text-gray-700">3-7 min ETA</span>
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-red-600">URGENT</Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Live Tracking */}
          {trackingActive && selectedAmbulance && <LiveTracking />}

          {/* Nearby Hospitals */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Nearby Hospitals</h2>
              <Button variant="ghost" onClick={() => setShowHospitalDialog(true)}>
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {nearbyHospitals.slice(0, 3).map((hospital) => (
                <Card key={hospital.id} className="hover:shadow-lg transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <Hospital className="h-5 w-5 text-blue-600" />
                      <Badge variant={hospital.traumaCenter ? "destructive" : "secondary"}>
                        {hospital.traumaCenter ? "Trauma Center" : "General"}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{hospital.name}</h3>
                    <div className="space-y-1 text-sm text-gray-600 mb-3">
                      <div className="flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {hospital.distance} • {hospital.eta}
                      </div>
                      <div className="flex items-center">
                        <Star className="h-3 w-3 text-yellow-500 fill-current mr-1" />
                        {hospital.rating} • {hospital.phone}
                      </div>
                    </div>
                    <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700">
                      <Navigation className="h-3 w-3 mr-1" />
                      Navigate
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Emergency Contacts Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2 text-blue-600" />
                Emergency Contacts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {emergencyContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{contact.name}</p>
                        <p className="text-xs text-gray-600">{contact.relation}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialogs */}
      <SOSCountdownDialog />
      <EmergencyModeDialog />
      <DoctorDialog />
      <AmbulanceDialog />
      <CallDialog />
      <ProfileShareDialog />

      {/* CSS Animations */}
      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -20;
          }
        }
        .animate-dash {
          stroke-dashoffset: 0;
          animation: dash 20s linear infinite;
        }
      `}</style>
    </Layout>
  );
}