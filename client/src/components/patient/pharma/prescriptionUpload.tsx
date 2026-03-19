import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Textarea } from '../../../ui/textarea';
import { 
  Upload, 
  FileText, 
  Camera, 
  Shield, 
  CheckCircle, 
  Clock,
  Phone,
  User,
  AlertCircle,
  X,
  MapPin,
  Search,
  Truck,
  Store,
  Home,
  Navigation,
  Loader2,
  Star,
  ChevronRight,
  Package,
  ShieldCheck,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  file: File;
}

interface Location {
  lat: number;
  lng: number;
}

interface Pharmacy {
  id: string;
  name: string;
  address: string;
  location: Location;
  phone: string;
  rating: number;
  reviewCount: number;
  openingHours: string;
  weeklySchedule: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
  deliveryAvailable: boolean;
  distance?: number;
  image: string;
  deliveryTime: string;
  open: boolean;
}

const PrescriptionUpload = () => {
  const navigate = useNavigate();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
  const [deliveryOption, setDeliveryOption] = useState<'home' | 'pickup'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showPharmacyDetail, setShowPharmacyDetail] = useState<Pharmacy | null>(null);
  
  // Form state
  const [patientInfo, setPatientInfo] = useState({
    name: '',
    age: '',
    contactNumber: '',
    deliveryAddress: '',
    specialInstructions: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Enhanced pharmacy data with all required fields
  const pharmacies: Pharmacy[] = [
    {
      id: '1',
      name: 'Apollo Pharmacy - Ongole',
      address: 'Jana Priya Complex, Collector Office Road, Ongole, Andhra Pradesh 523001',
      location: { lat: 15.5050, lng: 80.0505 },
      phone: '+91-8592-223344',
      rating: 4.5,
      reviewCount: 234,
      openingHours: '8:00 AM - 10:00 PM',
      weeklySchedule: {
        monday: '8:00 AM - 10:00 PM',
        tuesday: '8:00 AM - 10:00 PM',
        wednesday: '8:00 AM - 10:00 PM',
        thursday: '8:00 AM - 10:00 PM',
        friday: '8:00 AM - 10:00 PM',
        saturday: '8:00 AM - 10:00 PM',
        sunday: '9:00 AM - 9:00 PM'
      },
      deliveryAvailable: true,
      distance: 0.8,
      image: '/api/placeholder/120/120',
      deliveryTime: '30-45 min',
      open: true
    },
    {
      id: '2',
      name: 'MedPlus Pharmacy - Ongole',
      address: 'GT Road, Near Bus Stand, Ongole, Andhra Pradesh 523001',
      location: { lat: 15.5070, lng: 80.0480 },
      phone: '+91-8592-334455',
      rating: 4.2,
      reviewCount: 189,
      openingHours: '9:00 AM - 9:00 PM',
      weeklySchedule: {
        monday: '9:00 AM - 9:00 PM',
        tuesday: '9:00 AM - 9:00 PM',
        wednesday: '9:00 AM - 9:00 PM',
        thursday: '9:00 AM - 9:00 PM',
        friday: '9:00 AM - 9:00 PM',
        saturday: '9:00 AM - 9:00 PM',
        sunday: '10:00 AM - 8:00 PM'
      },
      deliveryAvailable: true,
      distance: 1.2,
      image: '/api/placeholder/120/120',
      deliveryTime: '45-60 min',
      open: true
    },
    {
      id: '3',
      name: 'Wellness Forever - Ongole',
      address: 'Kurnool Road, Near RTC Complex, Ongole, Andhra Pradesh 523002',
      location: { lat: 15.5030, lng: 80.0520 },
      phone: '+91-8592-445566',
      rating: 4.7,
      reviewCount: 312,
      openingHours: '24/7',
      weeklySchedule: {
        monday: '24/7',
        tuesday: '24/7',
        wednesday: '24/7',
        thursday: '24/7',
        friday: '24/7',
        saturday: '24/7',
        sunday: '24/7'
      },
      deliveryAvailable: false,
      distance: 2.1,
      image: '/api/placeholder/120/120',
      deliveryTime: '60-75 min',
      open: true
    },
    {
      id: '4',
      name: 'QIS Medical Store',
      address: 'QIS College Campus, Ongole, Andhra Pradesh 523001',
      location: { lat: 15.5057, lng: 80.0499 },
      phone: '+91-8592-556677',
      rating: 4.3,
      reviewCount: 156,
      openingHours: '7:00 AM - 11:00 PM',
      weeklySchedule: {
        monday: '7:00 AM - 11:00 PM',
        tuesday: '7:00 AM - 11:00 PM',
        wednesday: '7:00 AM - 11:00 PM',
        thursday: '7:00 AM - 11:00 PM',
        friday: '7:00 AM - 11:00 PM',
        saturday: '7:00 AM - 11:00 PM',
        sunday: '8:00 AM - 10:00 PM'
      },
      deliveryAvailable: true,
      distance: 0.3,
      image: '/api/placeholder/120/120',
      deliveryTime: '20-30 min',
      open: false
    }
  ];

  const filteredPharmacies = pharmacies.filter(pharmacy =>
    pharmacy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pharmacy.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle file operations
  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = (files: FileList) => {
    const newFiles: UploadedFile[] = Array.from(files).map((file: File) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      file: file
    }));
    setUploadedFiles([...uploadedFiles, ...newFiles]);
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(uploadedFiles.filter(file => file.id !== fileId));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Step handlers
  const handleCurrentLocation = () => {
    setIsLoadingLocation(true);
    // Simulate 7-second buffer for location detection
    setTimeout(() => {
      setUserLocation('Current Location - QIS College, Ongole');
      setIsLoadingLocation(false);
      setStep(2);
    }, 7000);
  };

  const handleManualLocation = () => {
    if (userLocation.trim()) {
      setStep(2);
    }
  };

  // Auto-open file browser when reaching upload step
  useEffect(() => {
    if (step === 3 && fileInputRef.current) {
      setTimeout(() => {
        fileInputRef.current?.click();
      }, 600);
    }
  }, [step]);

  const handlePharmacyContinue = () => {
    if (selectedPharmacy) {
      setStep(3);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handlePatientInfoChange = (field: string, value: string) => {
    setPatientInfo({
      ...patientInfo,
      [field]: value
    });
  };

  const handleSubmitPrescription = () => {
    // Validate required fields
    if (!patientInfo.name || !patientInfo.contactNumber || 
        (deliveryOption === 'home' && !patientInfo.deliveryAddress)) {
      alert('Please fill in all required fields');
      return;
    }

    // Show success popup
    setShowSuccessPopup(true);
  };

  // Enhanced Pharmacy Card Component
  const PharmacyCard: React.FC<{ pharmacy: Pharmacy }> = ({ pharmacy }) => {
    const getStatusColor = (open: boolean) => {
      return open ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200';
    };

    const getStatusText = (open: boolean) => {
      return open ? 'Open Now' : 'Closed';
    };

    const handleViewDetails = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowPharmacyDetail(pharmacy);
    };

    const handleNavigate = (e: React.MouseEvent) => {
      e.stopPropagation();
      const url = `https://www.google.com/maps/dir/?api=1&destination=${pharmacy.location.lat},${pharmacy.location.lng}`;
      window.open(url, '_blank');
    };

    return (
      <div
        className={`border-2 rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 ${
          selectedPharmacy?.id === pharmacy.id
            ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 shadow-xl scale-105'
            : 'border-gray-200 hover:border-blue-300 bg-white'
        } ${!pharmacy.open ? 'opacity-70' : ''}`}
        onClick={() => pharmacy.open && setSelectedPharmacy(pharmacy)}
      >
        {selectedPharmacy?.id === pharmacy.id && (
          <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg z-10">
            <CheckCircle className="w-6 h-6 text-white" />
          </div>
        )}

        <div className="flex items-start space-x-4">
          {/* Pharmacy Image */}
          <div className="relative">
            <img
              src={pharmacy.image}
              alt={pharmacy.name}
              className="w-20 h-20 rounded-xl object-cover border-2 border-white shadow-md"
            />
            <div className={`absolute -top-2 -left-2 px-2 py-1 rounded-full text-xs font-semibold border ${getStatusColor(pharmacy.open)}`}>
              {getStatusText(pharmacy.open)}
            </div>
          </div>

          {/* Pharmacy Info */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 text-lg leading-tight mb-1">{pharmacy.name}</h4>
                <p className="text-gray-600 text-sm flex items-start gap-2 mb-2">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-gray-400" />
                  <span className="leading-relaxed">{pharmacy.address}</span>
                </p>
              </div>
            </div>

            {/* Stats Row */}
            <div className="flex items-center gap-4 mb-3 flex-wrap">
              <div className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-lg">
                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                <span className="font-semibold text-gray-900 text-sm">{pharmacy.rating}</span>
                <span className="text-gray-600 text-sm">({pharmacy.reviewCount})</span>
              </div>
              
              <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg">
                <Navigation className="h-4 w-4 text-blue-600" />
                <span className="font-semibold text-gray-900 text-sm">{pharmacy.distance} km</span>
              </div>

              <div className="flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-lg">
                <Clock className="h-4 w-4 text-purple-600" />
                <span className="font-semibold text-gray-900 text-sm">{pharmacy.deliveryTime}</span>
              </div>

              {pharmacy.deliveryAvailable && (
                <div className="flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-lg">
                  <Truck className="h-4 w-4 text-emerald-600" />
                  <span className="font-semibold text-emerald-700 text-sm">Delivery</span>
                </div>
              )}
            </div>

            {/* Contact & Hours */}
            <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
              <div className="flex items-center gap-1">
                <Phone className="h-4 w-4" />
                <span>{pharmacy.phone}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{pharmacy.openingHours}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleViewDetails}
                className="flex-1 h-9 text-sm font-medium rounded-lg"
              >
                <Calendar className="h-4 w-4 mr-1" />
                View Details
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleNavigate}
                className="h-9 px-3 text-sm font-medium rounded-lg"
                title="Navigate to pharmacy"
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Pharmacy Detail Modal Component
  const PharmacyDetailModal: React.FC<{ pharmacy: Pharmacy; onClose: () => void }> = ({ pharmacy, onClose }) => {
    const days = [
      { day: 'monday', label: 'Monday' },
      { day: 'tuesday', label: 'Tuesday' },
      { day: 'wednesday', label: 'Wednesday' },
      { day: 'thursday', label: 'Thursday' },
      { day: 'friday', label: 'Friday' },
      { day: 'saturday', label: 'Saturday' },
      { day: 'sunday', label: 'Sunday' }
    ];

    const getCurrentDay = () => {
      return days[new Date().getDay() - 1]?.day || 'monday';
    };

    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="relative p-6 border-b border-gray-200">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="h-5 w-5 text-gray-600" />
            </button>
            
            <div className="flex items-start space-x-4">
              <img
                src={pharmacy.image}
                alt={pharmacy.name}
                className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-md"
              />
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{pharmacy.name}</h2>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold text-gray-900">{pharmacy.rating}</span>
                    <span className="text-gray-600">({pharmacy.reviewCount} reviews)</span>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    pharmacy.open ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {pharmacy.open ? 'Open Now' : 'Closed'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Contact Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Address</h4>
                    <p className="text-gray-600 leading-relaxed">{pharmacy.address}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-blue-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Phone</h4>
                    <p className="text-gray-600">{pharmacy.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Navigation className="h-5 w-5 text-blue-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Distance</h4>
                    <p className="text-gray-600">{pharmacy.distance} km away</p>
                  </div>
                </div>
              </div>

              {/* Delivery Info */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-green-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Delivery</h4>
                    <p className="text-gray-600">
                      {pharmacy.deliveryAvailable ? 'Available - ' + pharmacy.deliveryTime : 'Not Available'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-purple-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Opening Hours</h4>
                    <p className="text-gray-600">{pharmacy.openingHours}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Weekly Schedule */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-4 text-lg">Weekly Schedule</h4>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="space-y-3">
                  {days.map(({ day, label }) => (
                    <div
                      key={day}
                      className={`flex justify-between items-center p-3 rounded-lg ${
                        day === getCurrentDay() ? 'bg-blue-50 border border-blue-200' : 'bg-white'
                      }`}
                    >
                      <span className={`font-medium ${day === getCurrentDay() ? 'text-blue-700' : 'text-gray-700'}`}>
                        {label}
                        {day === getCurrentDay() && (
                          <span className="ml-2 text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                            Today
                          </span>
                        )}
                      </span>
                      <span className={day === getCurrentDay() ? 'text-blue-700 font-semibold' : 'text-gray-600'}>
                        {pharmacy.weeklySchedule[day as keyof typeof pharmacy.weeklySchedule]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => {
                  setSelectedPharmacy(pharmacy);
                  onClose();
                }}
                className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold"
              >
                Select This Pharmacy
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const url = `https://www.google.com/maps/dir/?api=1&destination=${pharmacy.location.lat},${pharmacy.location.lng}`;
                  window.open(url, '_blank');
                }}
                className="h-12 px-6 rounded-xl font-semibold"
              >
                <Navigation className="h-5 w-5 mr-2" />
                Navigate
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Auto-redirect when success popup is shown
  useEffect(() => {
    if (showSuccessPopup && selectedPharmacy) {
      const timer = setTimeout(() => {
        setShowSuccessPopup(false);
        navigate('/pharmacy-new');
      }, 3000); // Auto-redirect after 3 seconds

      return () => clearTimeout(timer);
    }
  }, [showSuccessPopup, selectedPharmacy, navigate]);

  return (
    <>
      <section className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-blue-200/20 rounded-full filter blur-2xl"></div>
        <div className="absolute bottom-10 left-10 w-48 h-48 bg-green-200/20 rounded-full filter blur-2xl"></div>

        <div className="container mx-auto max-w-6xl relative">
          {/* Header Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl mb-6 shadow-xl">
              <Package className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-4">
              Upload Your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                Prescription
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Fast, secure, and contactless medicine delivery to your doorstep
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-start">
            {/* Main Process Card */}
            <div className="lg:col-span-2">
              <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-2xl rounded-3xl">
                <CardContent className="p-8">
                  {/* Enhanced Progress Indicator */}
                  <div className="mb-12">
                    <div className="flex items-center justify-between relative">
                      {/* Background Line */}
                      <div className="absolute top-6 left-0 right-0 h-2 bg-gray-200 rounded-full -z-10" />
                      <div 
                        className="absolute top-6 left-0 h-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full transition-all duration-500 -z-10"
                        style={{ width: `${((step - 1) / 4) * 100}%` }}
                      />
                      
                      {['Location', 'Pharmacy', 'Upload', 'Delivery', 'Confirm'].map((label, i) => (
                        <div key={i} className="flex flex-col items-center relative">
                          <div className={`
                            w-12 h-12 rounded-full flex items-center justify-center 
                            font-bold text-white transition-all duration-500 shadow-lg
                            ${step > i + 1 ? 'bg-gradient-to-br from-green-500 to-emerald-600 scale-100' :
                              step === i + 1 ? 'bg-gradient-to-br from-blue-600 to-purple-600 scale-110 ring-4 ring-blue-200' : 
                              'bg-gray-300 scale-90'}
                          `}>
                            {step > i + 1 ? <CheckCircle className="w-6 h-6" /> : i + 1}
                          </div>
                          <span className={`
                            mt-3 text-sm font-semibold transition-all
                            ${step === i + 1 ? 'text-blue-600 scale-110' : 'text-gray-500'}
                          `}>
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Step 1: Location Selection */}
                  {step === 1 && (
                    <div className="space-y-8">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Location</h3>
                        <p className="text-gray-600 text-lg">We'll find the best pharmacies near you</p>
                      </div>

                      <div className="space-y-6">
                        {/* Current Location */}
                        <div 
                          className={`border-3 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all duration-300 group ${
                            isLoadingLocation 
                              ? 'border-blue-400 bg-blue-100' 
                              : 'border-blue-300 hover:border-blue-500 hover:bg-blue-50 hover:shadow-xl transform hover:-translate-y-1'
                          }`}
                          onClick={handleCurrentLocation}
                        >
                          {isLoadingLocation ? (
                            <div className="space-y-6">
                              <div className="relative inline-block">
                                <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
                                <div className="absolute inset-0 w-16 h-16 border-4 border-blue-200 rounded-full animate-ping" />
                              </div>
                              <div>
                                <h4 className="text-2xl font-bold text-gray-900 mb-2">Finding pharmacies near you...</h4>
                                <p className="text-gray-600">Scanning your location for the best options</p>
                              </div>
                              <div className="flex justify-center gap-2">
                                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" />
                                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="relative mb-6">
                                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto transform group-hover:scale-110 transition-all duration-300">
                                  <Navigation className="h-12 w-12 text-white" />
                                </div>
                              </div>
                              <h4 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                                Use Current Location
                              </h4>
                              <p className="text-gray-600 text-lg">
                                We'll instantly show you the nearest pharmacies with the best delivery options
                              </p>
                            </>
                          )}
                        </div>

                        {/* Manual Location Input */}
                        <div className="space-y-4">
                          <Label htmlFor="manualLocation" className="text-lg font-semibold">Or Enter Location Manually</Label>
                          <div className="flex space-x-4">
                            <Input
                              id="manualLocation"
                              placeholder="Enter your area, city, or zip code"
                              value={userLocation}
                              onChange={(e) => setUserLocation(e.target.value)}
                              className="flex-1 h-14 text-base rounded-xl"
                            />
                            <Button 
                              onClick={handleManualLocation}
                              disabled={!userLocation}
                              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 h-14 px-8 rounded-xl"
                            >
                              <MapPin className="h-5 w-5 mr-2" />
                              Search
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Pharmacy Selection */}
                  {step === 2 && (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-3xl font-bold text-gray-900">Choose Pharmacy</h3>
                          <p className="text-gray-600 mt-2">Select from verified pharmacies near you</p>
                        </div>
                        <button 
                          onClick={() => setStep(1)}
                          className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
                        >
                          Change Location
                        </button>
                      </div>

                      {/* Location Display */}
                      {userLocation && (
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-4 border border-blue-200">
                          <div className="flex items-center space-x-3">
                            <MapPin className="h-5 w-5 text-blue-600" />
                            <div>
                              <span className="text-blue-700 font-semibold">{userLocation}</span>
                              <p className="text-sm text-blue-600">Pharmacies near this location</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Search Bar */}
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          placeholder="Search pharmacies by name or address..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-12 h-14 text-base rounded-xl border-2"
                        />
                      </div>

                      {/* Pharmacy List */}
                      <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                        {filteredPharmacies.map((pharmacy) => (
                          <PharmacyCard
                            key={pharmacy.id}
                            pharmacy={pharmacy}
                          />
                        ))}
                      </div>

                      <div className="flex justify-between pt-4">
                        <Button
                          variant="outline"
                          onClick={() => setStep(1)}
                          className="px-8 h-12 rounded-xl"
                        >
                          Back
                        </Button>
                        <Button
                          onClick={handlePharmacyContinue}
                          disabled={!selectedPharmacy}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-12 h-12 text-lg font-semibold rounded-xl"
                        >
                          Continue to Upload
                          <ChevronRight className="h-5 w-5 ml-2" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Prescription Upload */}
                  {step === 3 && (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-3xl font-bold text-gray-900">Upload Prescription</h3>
                          <p className="text-gray-600 mt-2">Upload clear images or PDF of your prescription</p>
                        </div>
                        <button 
                          onClick={() => setStep(2)}
                          className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
                        >
                          Change Pharmacy
                        </button>
                      </div>

                      {/* Selected Pharmacy Info */}
                      {selectedPharmacy && (
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-5 border border-blue-200">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                              <Store className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                              <h5 className="font-bold text-blue-800 text-lg">{selectedPharmacy.name}</h5>
                              <p className="text-blue-700">{selectedPharmacy.address}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Hidden File Input */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileSelect}
                        className="hidden"
                      />

                      {/* Upload Area */}
                      <div
                        className={`relative border-4 border-dashed rounded-3xl p-12 text-center transition-all duration-300 cursor-pointer group ${
                          dragActive 
                            ? 'border-blue-500 bg-blue-50 shadow-inner' 
                            : 'border-blue-300 hover:border-blue-500 hover:bg-blue-50/50 hover:shadow-xl'
                        }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <div className="space-y-6">
                          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto transform group-hover:scale-110 transition-all duration-300">
                            <Upload className="h-12 w-12 text-white" />
                          </div>
                          
                          <div>
                            <h4 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                              Drop your files here, or click to browse
                            </h4>
                            <p className="text-gray-600 text-lg">
                              Supports: PDF, JPG, PNG up to 10MB each
                            </p>
                          </div>

                          <div className="flex justify-center space-x-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <ShieldCheck className="h-5 w-5 text-green-600" />
                              <span>Secure & Encrypted</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                              <span>HIPAA Compliant</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Uploaded Files */}
                      {uploadedFiles.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="font-bold text-gray-900 text-lg">Uploaded Files ({uploadedFiles.length})</h4>
                          <div className="space-y-3">
                            {uploadedFiles.map((file) => (
                              <div key={file.id} className="flex items-center justify-between p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-200 shadow-sm">
                                <div className="flex items-center space-x-4">
                                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow">
                                    <FileText className="h-6 w-6 text-green-600" />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-900">{file.name}</p>
                                    <p className="text-sm text-gray-600">{formatFileSize(file.size)}</p>
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeFile(file.id)}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                                >
                                  <X className="h-5 w-5" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between pt-4">
                        <Button
                          variant="outline"
                          onClick={() => setStep(2)}
                          className="px-8 h-12 rounded-xl"
                        >
                          Back
                        </Button>
                        <Button
                          onClick={() => setStep(4)}
                          disabled={uploadedFiles.length === 0}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-12 h-12 text-lg font-semibold rounded-xl"
                        >
                          Continue to Delivery
                          <ChevronRight className="h-5 w-5 ml-2" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Delivery Options & Patient Info */}
                  {step === 4 && (
                    <div className="space-y-8">
                      <div className="text-center">
                        <h3 className="text-3xl font-bold text-gray-900 mb-4">Delivery & Patient Details</h3>
                        <p className="text-gray-600 text-lg">Choose your preferred delivery method</p>
                      </div>

                      {/* Delivery Options */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div
                          className={`relative p-8 rounded-3xl border-2 cursor-pointer transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 ${
                            deliveryOption === 'home'
                              ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 shadow-xl scale-105'
                              : 'border-gray-300 bg-white hover:border-blue-400'
                          }`}
                          onClick={() => setDeliveryOption('home')}
                        >
                          {deliveryOption === 'home' && (
                            <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                              <CheckCircle className="w-6 h-6 text-white" />
                            </div>
                          )}
                          <div className="text-center">
                            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                              <Truck className="w-10 h-10 text-blue-600" />
                            </div>
                            <h4 className="text-2xl font-bold mb-3">Home Delivery</h4>
                            <p className="text-gray-600 mb-4">Contactless delivery to your doorstep</p>
                            <div className="bg-white rounded-xl p-3 shadow-sm">
                              <p className="text-lg font-bold text-green-600">{selectedPharmacy?.deliveryTime}</p>
                              <p className="text-sm text-gray-600">Delivery charge: ₹20</p>
                            </div>
                          </div>
                        </div>

                        <div
                          className={`relative p-8 rounded-3xl border-2 cursor-pointer transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 ${
                            deliveryOption === 'pickup'
                              ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 shadow-xl scale-105'
                              : 'border-gray-300 bg-white hover:border-green-400'
                          }`}
                          onClick={() => setDeliveryOption('pickup')}
                        >
                          {deliveryOption === 'pickup' && (
                            <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                              <CheckCircle className="w-6 h-6 text-white" />
                            </div>
                          )}
                          <div className="text-center">
                            <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                              <Store className="w-10 h-10 text-green-600" />
                            </div>
                            <h4 className="text-2xl font-bold mb-3">Store Pickup</h4>
                            <p className="text-gray-600 mb-4">Collect from pharmacy counter</p>
                            <div className="bg-white rounded-xl p-3 shadow-sm">
                              <p className="text-lg font-bold text-green-600">Ready in 30 min</p>
                              <p className="text-sm text-gray-600">No delivery charge</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Patient Information */}
                      <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 p-8 rounded-3xl border border-gray-200">
                        <h4 className="text-2xl font-bold mb-6 flex items-center gap-3">
                          <User className="w-6 h-6 text-blue-600" />
                          Patient Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label className="text-base font-semibold mb-3">Patient Name *</Label>
                            <Input 
                              value={patientInfo.name}
                              onChange={(e) => handlePatientInfoChange('name', e.target.value)}
                              placeholder="Enter full name"
                              className="h-12 text-base rounded-xl"
                            />
                          </div>
                          <div>
                            <Label className="text-base font-semibold mb-3">Age</Label>
                            <Input 
                              type="number"
                              value={patientInfo.age}
                              onChange={(e) => handlePatientInfoChange('age', e.target.value)}
                              placeholder="Enter age"
                              className="h-12 text-base rounded-xl"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Label className="text-base font-semibold mb-3">Contact Number *</Label>
                            <Input 
                              value={patientInfo.contactNumber}
                              onChange={(e) => handlePatientInfoChange('contactNumber', e.target.value)}
                              placeholder="Enter contact number"
                              className="h-12 text-base rounded-xl"
                            />
                          </div>
                          {deliveryOption === 'home' && (
                            <div className="md:col-span-2">
                              <Label className="text-base font-semibold mb-3">Delivery Address *</Label>
                              <Textarea 
                                value={patientInfo.deliveryAddress}
                                onChange={(e) => handlePatientInfoChange('deliveryAddress', e.target.value)}
                                placeholder="Enter complete delivery address"
                                className="text-base rounded-xl"
                                rows={3}
                              />
                            </div>
                          )}
                          <div className="md:col-span-2">
                            <Label className="text-base font-semibold mb-3">Special Instructions</Label>
                            <Textarea 
                              value={patientInfo.specialInstructions}
                              onChange={(e) => handlePatientInfoChange('specialInstructions', e.target.value)}
                              placeholder="Any special instructions or allergies"
                              className="text-base rounded-xl"
                              rows={3}
                            />
                          </div>
                        </div>
                      </div>

                      <Button 
                        onClick={handleSubmitPrescription}
                        className="w-full h-16 text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-xl rounded-xl"
                      >
                        Submit Prescription
                        <CheckCircle className="w-6 h-6 ml-2" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Information Panel */}
            <div className="space-y-6">
              {/* Selected Pharmacy Summary */}
              {selectedPharmacy && (
                <Card className="bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 shadow-lg rounded-2xl">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-gray-900 mb-4 text-lg">Selected Pharmacy</h3>
                    <div className="flex items-center space-x-4">
                      <img
                        src={selectedPharmacy.image}
                        alt={selectedPharmacy.name}
                        className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-sm"
                      />
                      <div>
                        <h4 className="font-bold text-gray-900">{selectedPharmacy.name}</h4>
                        <p className="text-sm text-gray-600">{selectedPharmacy.address}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-sm text-gray-500">⭐ {selectedPharmacy.rating}</span>
                          <span className="text-sm text-gray-500">•</span>
                          <span className="text-sm text-gray-500">{selectedPharmacy.distance} km</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Process Steps */}
              <Card className="bg-gradient-to-br from-blue-600 to-purple-700 text-white border-0 shadow-xl rounded-2xl">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-6">How It Works</h3>
                  <div className="space-y-5">
                    {[
                      { step: 1, title: 'Choose Location', description: 'Select your current location or enter manually' },
                      { step: 2, title: 'Select Pharmacy', description: 'Choose from nearby trusted pharmacies' },
                      { step: 3, title: 'Upload Prescription', description: 'Upload clear photos or PDF of your prescription' },
                      { step: 4, title: 'Choose Delivery', description: 'Home delivery or personal pickup' },
                      { step: 5, title: 'Patient Information', description: 'Fill patient details and submit' }
                    ].map((item) => (
                      <div key={item.step} className="flex items-start space-x-3">
                        <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="font-bold text-sm">{item.step}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-1">{item.title}</h4>
                          <p className="text-sm opacity-90">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Important Notes */}
              <Card className="border border-orange-200 bg-orange-50 shadow-lg rounded-2xl">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-6 w-6 text-orange-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-bold text-orange-800 mb-3">Important Guidelines</h4>
                      <ul className="space-y-2 text-sm text-orange-700">
                        <li>• Ensure prescription is clearly visible and readable</li>
                        <li>• Include doctor's signature and date</li>
                        <li>• Prescription should be less than 6 months old</li>
                        <li>• Patient name must match the delivery address</li>
                        <li>• Controlled substances require additional verification</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Pharmacy Detail Modal */}
      {showPharmacyDetail && (
        <PharmacyDetailModal 
          pharmacy={showPharmacyDetail} 
          onClose={() => setShowPharmacyDetail(null)} 
        />
      )}

      {/* Success Popup */}
      {showSuccessPopup && selectedPharmacy && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-lg w-full text-center transform animate-in zoom-in duration-500">
            <div className="relative inline-block mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              <div className="absolute inset-0 w-24 h-24 bg-green-400 rounded-full animate-ping opacity-20" />
            </div>
            
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Prescription Submitted!</h2>
            <p className="text-gray-600 text-lg mb-8">Your order has been successfully placed</p>
            
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 space-y-4 text-left">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">Pharmacy:</span>
                <span className="font-bold text-gray-900">{selectedPharmacy.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">Estimated Time:</span>
                <span className="font-bold text-green-600">{selectedPharmacy.deliveryTime}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">Payment:</span>
                <span className="font-bold text-blue-600">On Delivery</span>
              </div>
            </div>
            
            <p className="text-gray-500 mt-8 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Redirecting you to pharmacy...
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default PrescriptionUpload;