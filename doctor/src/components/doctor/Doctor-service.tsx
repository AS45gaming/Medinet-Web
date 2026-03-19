import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import AnimatedCard from '../doctor/AnimatedCard';
import Navbar from '../doctor/doctor-navbar';
import Footer from '../doctor/Doctor-footer';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../ui/card';
import { Button } from '../../ui/button';
import { Plus, Edit, Trash2, Star, Clock, Users,TrendingDown, DollarSign,CheckCircle , Minus ,XCircle,TrendingUp, Lightbulb, BarChart3, Calendar, Package, CreditCard, Video, FileText, Stethoscope, Mic, Filter, SortAsc, SortDesc, Bell, Shield, Zap, HeartPulse, Activity, Brain, MessageSquare, BookOpen, Share2, Pill, Settings, ClipboardList, Monitor, Cloud, Smartphone, Headphones, Microscope, Radio, Syringe, UserCheck, AlertTriangle, ThumbsUp, Target, Crown, Sparkles, Rocket, ShieldCheck, BadgeCheck, Timer, Battery, Wifi, Cpu, Database, Search, Moon, Sun, Eye, EyeOff, Tag } from 'lucide-react';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Badge } from '../../ui/badge';
import { Progress } from '../../ui/progress';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { toast } from '../../ui/use-toast';
import { Switch } from '../../ui/switch';

const ServicesPage = () => {
  const [activeTab, setActiveTab] = useState('consultation');
  const [isAddingService, setIsAddingService] = useState(false);
  const [isEditingService, setIsEditingService] = useState(null);
  const [availability, setAvailability] = useState('Available');
  const [queue, setQueue] = useState([]);
  const [reports, setReports] = useState([]);
  const [patientInsights, setPatientInsights] = useState([]);
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
    type: 'consultation'
  });
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [reportFilter, setReportFilter] = useState('all');
  const [insightSort, setInsightSort] = useState('risk-desc');
  const [dismissedSuggestions, setDismissedSuggestions] = useState([]);
  const [systemPerformance, setSystemPerformance] = useState(99);
  const [activeNotifications, setActiveNotifications] = useState(3);
  const [todayAppointments, setTodayAppointments] = useState(18);
  const [completedProcedures, setCompletedProcedures] = useState(12);
  
  // New state variables for added features
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [serviceSort, setServiceSort] = useState('popularity-desc');
  const [darkMode, setDarkMode] = useState(false);
  const [showHiddenServices, setShowHiddenServices] = useState(false);

  const servicesData = {
    consultation: [
      {
        title: "General Consultation",
        description: "Comprehensive patient evaluation and treatment planning",
        icon: "🩺",
        duration: "30-45 min",
        popularity: 95,
        rating: 4.8,
        price: 150,
        type: "consultation"
      },
      {
        title: "Specialty Consultation",
        description: "Expert evaluation for specific medical conditions",
        icon: "👨‍⚕️",
        duration: "45-60 min",
        popularity: 88,
        rating: 4.9,
        price: 200,
        type: "consultation"
      },
      {
        title: "Follow-up Visit",
        description: "Progress evaluation and treatment adjustment",
        icon: "📅",
        duration: "15-30 min",
        popularity: 92,
        rating: 4.7,
        price: 100,
        type: "consultation"
      },
      {
        title: "Emergency Consultation",
        description: "Immediate medical attention for urgent cases",
        icon: "🚨",
        duration: "20-40 min",
        popularity: 78,
        rating: 4.6,
        price: 250,
        type: "emergency"
      },
      {
        title: "Virtual Telemedicine",
        description: "Remote healthcare consultations via video",
        icon: "📱",
        duration: "25-35 min",
        popularity: 96,
        rating: 4.8,
        price: 120,
        type: "consultation"
      },
      {
        title: "Second Opinion",
        description: "Expert review and alternative perspectives",
        icon: "🔍",
        duration: "40-60 min",
        popularity: 85,
        rating: 4.9,
        price: 180,
        type: "consultation"
      }
    ],
    diagnostics: [
      {
        title: "Lab Test Orders",
        description: "Comprehensive laboratory test ordering and results management",
        icon: "🧪",
        duration: "5 min",
        popularity: 90,
        rating: 4.7,
        price: 75,
        type: "test"
      },
      {
        title: "Imaging Orders",
        description: "Radiology and other imaging service coordination",
        icon: "📷",
        duration: "5 min",
        popularity: 88,
        rating: 4.6,
        price: 85,
        type: "test"
      },
      {
        title: "Diagnostic Review",
        description: "Expert analysis of test results and imaging",
        icon: "🔍",
        duration: "15-30 min",
        popularity: 94,
        rating: 4.9,
        price: 150,
        type: "test"
      },
      {
        title: "AI-Powered Analysis",
        description: "Advanced AI algorithms for diagnostic support",
        icon: "🤖",
        duration: "2-5 min",
        popularity: 89,
        rating: 4.8,
        price: 95,
        type: "test"
      },
      {
        title: "Genetic Testing",
        description: "DNA analysis and genetic risk assessment",
        icon: "🧬",
        duration: "10-15 min",
        popularity: 82,
        rating: 4.7,
        price: 300,
        type: "test"
      },
      {
        title: "Remote Monitoring",
        description: "Continuous patient data tracking and alerts",
        icon: "📊",
        duration: "Real-time",
        popularity: 91,
        rating: 4.8,
        price: 200,
        type: "test"
      }
    ],
    treatment: [
      {
        title: "Prescription Management",
        description: "Electronic prescribing with drug interaction checks",
        icon: "💊",
        duration: "5 min",
        popularity: 96,
        rating: 4.9,
        price: 50,
        type: "consultation"
      },
      {
        title: "Procedure Coordination",
        description: "Scheduling and preparation for medical procedures",
        icon: "🏥",
        duration: "10-15 min",
        popularity: 87,
        rating: 4.7,
        price: 120,
        type: "consultation"
      },
      {
        title: "Therapy Planning",
        description: "Development of comprehensive treatment plans",
        icon: "📝",
        duration: "20-30 min",
        popularity: 93,
        rating: 4.8,
        price: 180,
        type: "consultation"
      },
      {
        title: "Rehabilitation Services",
        description: "Physical and occupational therapy coordination",
        icon: "💪",
        duration: "30-45 min",
        popularity: 84,
        rating: 4.6,
        price: 160,
        type: "consultation"
      },
      {
        title: "Surgical Planning",
        description: "Pre-operative assessment and surgical coordination",
        icon: "🔪",
        duration: "25-40 min",
        popularity: 89,
        rating: 4.8,
        price: 220,
        type: "emergency"
      },
      {
        title: "Chronic Care Management",
        description: "Long-term condition management and monitoring",
        icon: "❤️",
        duration: "20-35 min",
        popularity: 95,
        rating: 4.9,
        price: 140,
        type: "consultation"
      }
    ]
  };

  const tabs = [
    { id: 'consultation', label: 'Consultation', count: 6 },
    { id: 'diagnostics', label: 'Diagnostics', count: 6 },
    { id: 'treatment', label: 'Treatment', count: 6 }
  ];

  const [services, setServices] = useState([
    {
      id: 1,
      name: "General Consultation",
      description: "Initial patient evaluation and diagnosis",
      category: "Consultation",
      price: 150,
      duration: 30,
      bookings: 24,
      rating: 4.8,
      revenue: 3600,
      trend: "up",
      efficiency: 92,
      type: "consultation",
      hidden: false,
      discount: 0,
      originalPrice: 150
    },
    {
      id: 2,
      name: "Follow-up Visit",
      description: "Progress check and treatment adjustment",
      category: "Consultation",
      price: 100,
      duration: 15,
      bookings: 18,
      rating: 4.7,
      revenue: 1800,
      trend: "stable",
      efficiency: 88,
      type: "consultation",
      hidden: false,
      discount: 10,
      originalPrice: 110
    },
    {
      id: 3,
      name: "ECG Analysis",
      description: "Cardiac rhythm and electrical activity assessment",
      category: "Diagnostics",
      price: 75,
      duration: 20,
      bookings: 15,
      rating: 4.9,
      revenue: 1125,
      trend: "up",
      efficiency: 95,
      type: "test",
      hidden: false,
      discount: 0,
      originalPrice: 75
    },
    {
      id: 4,
      name: "Blood Work Review",
      description: "Comprehensive laboratory results analysis",
      category: "Diagnostics",
      price: 60,
      duration: 15,
      bookings: 22,
      rating: 4.6,
      revenue: 1320,
      trend: "up",
      efficiency: 90,
      type: "test",
      hidden: false,
      discount: 15,
      originalPrice: 70
    },
    {
      id: 5,
      name: "Emergency Care",
      description: "Immediate medical attention for urgent conditions",
      category: "Treatment",
      price: 300,
      duration: 45,
      bookings: 8,
      rating: 4.9,
      revenue: 2400,
      trend: "up",
      efficiency: 94,
      type: "emergency",
      hidden: false,
      discount: 0,
      originalPrice: 300
    },
    {
      id: 6,
      name: "Surgical Consultation",
      description: "Pre-operative evaluation and surgical planning",
      category: "Treatment",
      price: 250,
      duration: 40,
      bookings: 12,
      rating: 4.8,
      revenue: 3000,
      trend: "stable",
      efficiency: 89,
      type: "emergency",
      hidden: false,
      discount: 20,
      originalPrice: 310
    }
  ]);

  const performanceMetrics = [
    { metric: "Appointment Accuracy", value: 96, target: 95, trend: "up", icon: Target },
    { metric: "Response Time", value: 88, target: 90, trend: "stable", icon: Timer },
    { metric: "Treatment Success", value: 92, target: 90, trend: "up", icon: Crown }
  ];

  const mockQueue = [
    { id: 1, name: "John Doe", time: "10:30 AM", status: "Waiting", priority: "low", condition: "Routine Check", estimatedDuration: "15 min" },
    { id: 2, name: "Jane Smith", time: "11:00 AM", status: "Waiting", priority: "high", condition: "Chest Pain", estimatedDuration: "30 min" },
    { id: 3, name: "Alice Johnson", time: "11:30 AM", status: "Waiting", priority: "medium", condition: "Follow-up", estimatedDuration: "20 min" },
    { id: 4, name: "Bob Wilson", time: "12:00 PM", status: "Ready", priority: "low", condition: "Vaccination", estimatedDuration: "10 min" }
  ];

  const mockReports = [
    { id: 1, patient: "John Doe", type: "Lab Test", date: "2025-09-20", highlights: ["High cholesterol detected", "Elevated liver enzymes"], status: "critical", urgency: "high" },
    { id: 2, patient: "Jane Smith", type: "X-Ray", date: "2025-09-19", highlights: ["Normal findings", "No acute abnormalities"], status: "normal", urgency: "low" },
    { id: 3, patient: "Alice Johnson", type: "Blood Test", date: "2025-09-18", highlights: ["Low iron levels", "Vitamin D deficiency"], status: "warning", urgency: "medium" },
    { id: 4, patient: "Mike Brown", type: "MRI Scan", date: "2025-09-17", highlights: ["Disc herniation L4-L5", "Mild spinal stenosis"], status: "critical", urgency: "high" }
  ];

  const mockInsights = [
    { id: 1, patient: "John Doe", symptoms: ["Fatigue", "Headache", "Dizziness"], risk: "Moderate", lastUpdated: "2025-09-21", trend: "stable", age: 45, gender: "Male" },
    { id: 2, patient: "Jane Smith", symptoms: ["Cough", "Fever", "Shortness of breath"], risk: "High", lastUpdated: "2025-09-21", trend: "worsening", age: 62, gender: "Female" },
    { id: 3, patient: "Alice Johnson", symptoms: ["Back Pain", "Stiffness"], risk: "Low", lastUpdated: "2025-09-20", trend: "improving", age: 38, gender: "Female" },
    { id: 4, patient: "Robert Chen", symptoms: ["Chest discomfort", "Palpitations"], risk: "High", lastUpdated: "2025-09-20", trend: "worsening", age: 55, gender: "Male" }
  ];

  // Real-time data simulation
  useEffect(() => {
    setQueue(mockQueue);
    setReports(mockReports);
    setPatientInsights(mockInsights);

    // Simulate real-time updates
    const interval = setInterval(() => {
      setQueue(prev => [...prev].sort(() => Math.random() - 0.5));
      setTodayAppointments(prev => prev + (Math.random() > 0.7 ? 1 : 0));
      setCompletedProcedures(prev => prev + (Math.random() > 0.8 ? 1 : 0));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Filter and sort services
  const filteredAndSortedServices = services
    .filter(service => {
      const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           service.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = serviceFilter === 'all' || service.type === serviceFilter;
      const matchesVisibility = showHiddenServices || !service.hidden;
      return matchesSearch && matchesFilter && matchesVisibility;
    })
    .sort((a, b) => {
      switch (serviceSort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'popularity-asc':
          return a.bookings - b.bookings;
        case 'popularity-desc':
          return b.bookings - a.bookings;
        case 'rating-asc':
          return a.rating - b.rating;
        case 'rating-desc':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });

  const handleAddService = () => {
    if (!newService.name || !newService.description || !newService.price || !newService.duration) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const newServiceObj = {
      id: services.length + 1,
      name: newService.name,
      description: newService.description,
      category: newService.type.charAt(0).toUpperCase() + newService.type.slice(1),
      price: parseFloat(newService.price),
      duration: parseInt(newService.duration),
      bookings: 0,
      rating: 0,
      revenue: 0,
      trend: "new",
      efficiency: 85,
      type: newService.type,
      hidden: false,
      discount: 0,
      originalPrice: parseFloat(newService.price)
    };
    setServices([...services, newServiceObj]);
    setNewService({ name: '', description: '', price: '', duration: '', type: 'consultation' });
    setIsAddingService(false);
    toast({
      title: "Service Added",
      description: `${newServiceObj.name} has been successfully added.`,
    });
  };

  const handleEditService = (service) => {
    setIsEditingService(service);
    setNewService({
      name: service.name,
      description: service.description,
      price: service.price.toString(),
      duration: service.duration.toString(),
      type: service.type
    });
  };

  const handleUpdateService = () => {
    if (!newService.name || !newService.description || !newService.price || !newService.duration) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const updatedService = {
      ...isEditingService,
      name: newService.name,
      description: newService.description,
      price: parseFloat(newService.price),
      duration: parseInt(newService.duration),
      type: newService.type,
      category: newService.type.charAt(0).toUpperCase() + newService.type.slice(1)
    };

    setServices(services.map(service => 
      service.id === isEditingService.id ? updatedService : service
    ));
    setNewService({ name: '', description: '', price: '', duration: '', type: 'consultation' });
    setIsEditingService(null);
    toast({
      title: "Service Updated",
      description: `${updatedService.name} has been successfully updated.`,
    });
  };

  const deleteService = (id) => {
    setServices(services.filter(service => service.id !== id));
    toast({
      title: "Service Deleted",
      description: "The service has been successfully removed.",
      variant: "destructive"
    });
  };

  const toggleServiceVisibility = (id) => {
    setServices(services.map(service => 
      service.id === id ? { ...service, hidden: !service.hidden } : service
    ));
    toast({
      title: "Service Visibility Updated",
      description: "Service visibility has been toggled.",
    });
  };

  const updateServicePrice = (id, newPrice) => {
    setServices(services.map(service => 
      service.id === id ? { 
        ...service, 
        price: parseFloat(newPrice),
        originalPrice: service.originalPrice || parseFloat(newPrice)
      } : service
    ));
    toast({
      title: "Price Updated",
      description: "Service price has been updated.",
    });
  };

  const addDiscount = (id, discountPercent) => {
    setServices(services.map(service => {
      if (service.id === id) {
        const originalPrice = service.originalPrice || service.price;
        const discountAmount = (originalPrice * discountPercent) / 100;
        return {
          ...service,
          discount: discountPercent,
          price: originalPrice - discountAmount,
          originalPrice: originalPrice
        };
      }
      return service;
    }));
    toast({
      title: "Discount Applied",
      description: `${discountPercent}% discount has been applied.`,
    });
  };

  const removeDiscount = (id) => {
    setServices(services.map(service => {
      if (service.id === id) {
        return {
          ...service,
          price: service.originalPrice || service.price,
          discount: 0,
          originalPrice: service.originalPrice || service.price
        };
      }
      return service;
    }));
    toast({
      title: "Discount Removed",
      description: "Discount has been removed from the service.",
    });
  };

  const handleAvailabilityChange = (status) => {
    setAvailability(status);
    toast({
      title: "Status Updated",
      description: `Your availability is now set to ${status}.`,
    });
  };

  const handleStartConsultation = (patientId) => {
    setQueue(queue.map(patient => 
      patient.id === patientId ? { ...patient, status: "In Progress" } : patient
    ));
    toast({
      title: "Consultation Started",
      description: `Starting virtual consultation with patient ${patientId}.`,
    });
  };

  const handleDictateNote = () => {
    setVoiceRecording(!voiceRecording);
    if (!voiceRecording) {
      toast({
        title: "Recording Started",
        description: "Speak clearly to record your consultation note."
      });
      setTimeout(() => {
        setVoiceNote("Patient reports persistent cough and fever for 3 days. Lung auscultation reveals mild wheezing. Vital signs: BP 120/80, HR 88, Temp 38.2°C. Recommended: Chest X-ray, CBC test, and symptomatic treatment.");
        setVoiceRecording(false);
        toast({
          title: "Voice Note Recorded",
          description: "Your consultation note has been converted to text and saved."
        });
      }, 3000);
    }
  };

  const dismissSuggestion = (id) => {
    setDismissedSuggestions([...dismissedSuggestions, id]);
    toast({
      title: "Suggestion Dismissed",
      description: "The suggestion has been removed."
    });
  };

  const filteredReports = reports.filter(report => 
    reportFilter === 'all' || report.status === reportFilter
  );

  const sortedInsights = [...patientInsights].sort((a, b) => {
    if (insightSort === 'risk-desc') {
      const riskOrder = { High: 3, Moderate: 2, Low: 1 };
      return riskOrder[b.risk] - riskOrder[a.risk];
    } else if (insightSort === 'risk-asc') {
      const riskOrder = { High: 3, Moderate: 2, Low: 1 };
      return riskOrder[a.risk] - riskOrder[b.risk];
    }
    return 0;
  });

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'bg-gray-900 text-white' : 'bg-gradient-to-b from-blue-50 to-gray-100'}`}>
      <Navbar />

      {/* Enhanced Hero Banner - Unchanged */}
      <section className="relative bg-gradient-to-r from-blue-900 via-indigo-800 to-purple-900 text-white py-24 overflow-hidden">
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="absolute inset-0 bg-[url('/medical-pattern.png')] opacity-10"></div>
        <div className="absolute top-0 left-0 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 right-0 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center"
          >
            <div className="flex justify-center mb-4">
              <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 border border-white/20">
                <Sparkles className="h-4 w-4 text-yellow-300" />
                <span className="text-sm font-medium">AI-Powered Healthcare Platform</span>
              </div>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 tracking-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-orange-400 to-red-400">
                Advanced Medical Services
              </span>
            </h1>
            <p className="text-lg md:text-xl max-w-3xl mx-auto font-light mb-8">
              Cutting-edge healthcare solutions powered by AI for seamless patient care and clinical excellence
            </p>
            
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
                <div className="text-2xl font-bold">{todayAppointments}</div>
                <div className="text-sm opacity-80">Today's Appointments</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
                <div className="text-2xl font-bold">{completedProcedures}</div>
                <div className="text-sm opacity-80">Completed Today</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
                <div className="text-2xl font-bold">{systemPerformance}%</div>
                <div className="text-sm opacity-80">System Uptime</div>
              </div>
            </div>

            <Button className="mt-6 bg-gradient-to-r from-yellow-400 to-orange-500 text-blue-900 hover:from-yellow-500 hover:to-orange-600 font-semibold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <Rocket className="h-5 w-5 mr-2" />
              Explore All Services
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Enhanced Availability Status */}
      <section className={`py-6 ${darkMode ? 'bg-gray-800' : 'bg-white/90'} backdrop-blur-sm shadow-sm border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-4">
                <Stethoscope className="h-6 w-6 text-blue-600" />
                <span className="text-lg font-semibold">Doctor Status:</span>
                <Badge
                  variant={availability === 'Available' ? 'success' : availability === 'Busy' ? 'warning' : 'destructive'}
                  className="text-sm px-3 py-1"
                >
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      availability === 'Available' ? 'bg-green-500' : 
                      availability === 'Busy' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <span>{availability}</span>
                  </div>
                </Badge>
              </div>
              
              {/* Performance Indicators */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Bell className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Notifications:</span>
                  <Badge variant="outline" className="text-xs">{activeNotifications}</Badge>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Dark/Light Mode Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDarkMode(!darkMode)}
                className="flex items-center space-x-2"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{darkMode ? 'Light' : 'Dark'} Mode</span>
              </Button>

              <Select value={availability} onValueChange={handleAvailabilityChange}>
                <SelectTrigger className="w-48 border-gray-300 focus:ring-blue-500 bg-white/80 backdrop-blur-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Available" className="flex items-center">
                    <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                    Available
                  </SelectItem>
                  <SelectItem value="Busy" className="flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-2 text-yellow-600" />
                    Busy
                  </SelectItem>
                  <SelectItem value="Offline" className="flex items-center">
                    <XCircle className="h-4 w-4 mr-2 text-red-600" />
                    Offline
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Main Content */}
      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-4 gap-8">
          {/* Left Column: Services & Queue */}
          <div className="lg:col-span-3 space-y-8">
            {/* Enhanced Services Tabs */}
            <Card className={`border-0 ${darkMode ? 'bg-gray-800' : 'bg-white/90'} backdrop-blur-sm shadow-lg`}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="flex items-center text-2xl">
                      <Zap className="h-6 w-6 mr-2 text-blue-600" />
                      Medical Services Hub
                    </CardTitle>
                    <CardDescription>Comprehensive healthcare services with real-time performance metrics</CardDescription>
                  </div>
                  <Badge variant="outline" className="text-sm">
                    <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                    {servicesData[activeTab].length} Services Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className={`grid w-full grid-cols-3 ${darkMode ? 'bg-gray-700' : 'bg-white/90'} backdrop-blur-sm rounded-xl p-1 mb-6`}>
                    {tabs.map((tab) => (
                      <TabsTrigger
                        key={tab.id}
                        value={tab.id}
                        className="relative py-3 text-sm font-medium transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-blue-600 data-[state=active]:text-white rounded-lg group"
                      >
                        {tab.label}
                        <Badge variant="secondary" className="ml-2 text-xs">
                          {tab.count}
                        </Badge>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  <TabsContent value={activeTab}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <AnimatePresence>
                        {servicesData[activeTab].map((service, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.4, delay: index * 0.1 }}
                          >
                            <Card className={`hover:shadow-xl transition-all duration-300 hover:scale-105 border-0 ${darkMode ? 'bg-gray-700' : 'bg-gradient-to-br from-white to-gray-50'}`}>
                              <CardContent className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                  <div className="text-3xl">{service.icon}</div>
                                  <div className="flex items-center space-x-1">
                                    <Star className="h-4 w-4 text-amber-500 fill-current" />
                                    <span className="text-sm font-medium">{service.rating}</span>
                                  </div>
                                </div>
                                <h3 className="font-semibold text-lg mb-2">{service.title}</h3>
                                <p className="text-gray-600 text-sm mb-4">{service.description}</p>
                                <div className="space-y-3">
                                  <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-500">Duration</span>
                                    <span className="font-medium">{service.duration}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-500">Popularity</span>
                                    <div className="flex items-center space-x-2">
                                      <Progress value={service.popularity} className="w-16 h-2" />
                                      <span className="font-medium">{service.popularity}%</span>
                                    </div>
                                  </div>
                                </div>
                                <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
                                  Book Service
                                </Button>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Enhanced Services Management */}
            <Card className={`border-0 ${darkMode ? 'bg-gray-800' : 'bg-white/90'} backdrop-blur-sm shadow-lg`}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="flex items-center text-2xl">
                      <BarChart3 className="h-6 w-6 mr-2 text-blue-600" />
                      Service Performance Analytics
                    </CardTitle>
                    <CardDescription>Manage your medical services with detailed performance insights</CardDescription>
                  </div>
                  <Dialog open={isAddingService} onOpenChange={setIsAddingService}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Service
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle>Add New Medical Service</DialogTitle>
                        <DialogDescription>Create a new healthcare service offering with detailed configuration</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <Label htmlFor="name" className="flex items-center">
                            Service Name
                            <span className="text-red-500 ml-1">*</span>
                          </Label>
                          <Input
                            id="name"
                            value={newService.name}
                            onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                            placeholder="e.g., Cardiology Consultation"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="description" className="flex items-center">
                            Description
                            <span className="text-red-500 ml-1">*</span>
                          </Label>
                          <Textarea
                            id="description"
                            value={newService.description}
                            onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                            placeholder="Brief description of the service and its medical scope"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="type">Service Category</Label>
                          <Select
                            value={newService.type}
                            onValueChange={(value) => setNewService({ ...newService, type: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {tabs.map((tab) => (
                                <SelectItem key={tab.id} value={tab.id}>
                                  {tab.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="price" className="flex items-center">
                              Price ($)
                              <span className="text-red-500 ml-1">*</span>
                            </Label>
                            <Input
                              id="price"
                              type="number"
                              value={newService.price}
                              onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                              placeholder="150"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="duration" className="flex items-center">
                              Duration (min)
                              <span className="text-red-500 ml-1">*</span>
                            </Label>
                            <Input
                              id="duration"
                              type="number"
                              value={newService.duration}
                              onChange={(e) => setNewService({ ...newService, duration: e.target.value })}
                              placeholder="30"
                              required
                            />
                          </div>
                        </div>
                        <Button onClick={handleAddService} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Medical Service
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* Search, Filter, and Sort Controls */}
                <div className="flex flex-col sm:flex-row gap-4 mt-6">
                  {/* Search Bar */}
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search services..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-white/80 backdrop-blur-sm"
                      />
                    </div>
                  </div>

                  {/* Filter by Type */}
                  <Select value={serviceFilter} onValueChange={setServiceFilter}>
                    <SelectTrigger className="w-40 bg-white/80 backdrop-blur-sm">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="consultation">Consultation</SelectItem>
                      <SelectItem value="test">Test</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Sort Options */}
                  <Select value={serviceSort} onValueChange={setServiceSort}>
                    <SelectTrigger className="w-48 bg-white/80 backdrop-blur-sm">
                      <SortAsc className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="popularity-desc">Popularity: High to Low</SelectItem>
                      <SelectItem value="popularity-asc">Popularity: Low to High</SelectItem>
                      <SelectItem value="price-desc">Price: High to Low</SelectItem>
                      <SelectItem value="price-asc">Price: Low to High</SelectItem>
                      <SelectItem value="rating-desc">Rating: High to Low</SelectItem>
                      <SelectItem value="rating-asc">Rating: Low to High</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Show/Hide Hidden Services */}
                  <Button
                    variant="outline"
                    onClick={() => setShowHiddenServices(!showHiddenServices)}
                    className="flex items-center space-x-2"
                  >
                    {showHiddenServices ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    <span>{showHiddenServices ? 'Hide' : 'Show'} Hidden</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredAndSortedServices.map((service, index) => (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`p-6 rounded-lg border ${darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-gradient-to-r from-gray-50 to-white'} hover:shadow-xl transition-all duration-300 hover:scale-[1.01] group`}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className={`text-lg font-semibold group-hover:text-blue-600 transition-colors ${service.hidden ? 'opacity-50' : ''}`}>
                              {service.name}
                              {service.hidden && <span className="ml-2 text-xs text-gray-500">(Hidden)</span>}
                            </h3>
                            <Badge variant="outline" className="text-xs">{service.category}</Badge>
                            {service.trend === "up" && (
                              <TrendingUp className="h-4 w-4 text-green-600" />
                            )}
                            {service.trend === "new" && (
                              <Sparkles className="h-4 w-4 text-blue-600" />
                            )}
                            {service.rating > 0 && (
                              <div className="flex items-center">
                                <Star className="h-4 w-4 text-amber-500 fill-current" />
                                <span className="text-sm ml-1">{service.rating}</span>
                              </div>
                            )}
                            {service.discount > 0 && (
                              <Badge variant="destructive" className="text-xs">
                                <Tag className="h-3 w-3 mr-1" />
                                {service.discount}% OFF
                              </Badge>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mb-3">{service.description}</p>
                          <div className="grid grid-cols-4 gap-4 text-sm">
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 text-green-600 mr-1" />
                              <div>
                                <span className="font-medium">${service.price}</span>
                                {service.discount > 0 && (
                                  <span className="text-xs text-gray-500 line-through ml-1">${service.originalPrice}</span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 text-blue-600 mr-1" />
                              <span>{service.duration} min</span>
                            </div>
                            <div className="flex items-center">
                              <Users className="h-4 w-4 text-purple-600 mr-1" />
                              <span>{service.bookings} bookings</span>
                            </div>
                            <div className="flex items-center">
                              <Activity className="h-4 w-4 text-orange-600 mr-1" />
                              <span>{service.efficiency}% eff.</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="hover:bg-blue-50"
                            onClick={() => handleEditService(service)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-50 border-red-200"
                            onClick={() => deleteService(service.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleServiceVisibility(service.id)}
                          >
                            {service.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                      {service.revenue > 0 && (
                        <div className="border-t pt-3">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Revenue Generated</span>
                            <div className="flex items-center space-x-2">
                              <span className="font-semibold text-green-600">${service.revenue.toLocaleString()}</span>
                              <TrendingUp className="h-3 w-3 text-green-600" />
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Edit Service Dialog */}
            <Dialog open={!!isEditingService} onOpenChange={() => setIsEditingService(null)}>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Edit Medical Service</DialogTitle>
                  <DialogDescription>Update the service details and pricing</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="edit-name" className="flex items-center">
                      Service Name
                      <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      id="edit-name"
                      value={newService.name}
                      onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                      placeholder="e.g., Cardiology Consultation"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-description" className="flex items-center">
                      Description
                      <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Textarea
                      id="edit-description"
                      value={newService.description}
                      onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                      placeholder="Brief description of the service and its medical scope"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-type">Service Category</Label>
                    <Select
                      value={newService.type}
                      onValueChange={(value) => setNewService({ ...newService, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="consultation">Consultation</SelectItem>
                        <SelectItem value="test">Test</SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-price" className="flex items-center">
                        Price ($)
                        <span className="text-red-500 ml-1">*</span>
                      </Label>
                      <Input
                        id="edit-price"
                        type="number"
                        value={newService.price}
                        onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                        placeholder="150"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-duration" className="flex items-center">
                        Duration (min)
                        <span className="text-red-500 ml-1">*</span>
                      </Label>
                      <Input
                        id="edit-duration"
                        type="number"
                        value={newService.duration}
                        onChange={(e) => setNewService({ ...newService, duration: e.target.value })}
                        placeholder="30"
                        required
                      />
                    </div>
                  </div>
                  {isEditingService?.discount > 0 && (
                    <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-yellow-800">
                          Current discount: {isEditingService.discount}%
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeDiscount(isEditingService.id)}
                        >
                          Remove Discount
                        </Button>
                      </div>
                    </div>
                  )}
                  <div className="flex space-x-2">
                    <Button 
                      onClick={handleUpdateService} 
                      className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Update Service
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => addDiscount(isEditingService.id, 10)}
                    >
                      <Tag className="h-4 w-4 mr-2" />
                      Add 10% Off
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Enhanced Smart Queue Management */}
            <Card className={`border-0 ${darkMode ? 'bg-gray-800' : 'bg-white/90'} backdrop-blur-sm shadow-lg`}>
              <CardHeader>
                <CardTitle className="flex items-center text-2xl">
                  <Users className="h-6 w-6 mr-2 text-blue-600" />
                  Smart Queue Management
                  <Badge variant="secondary" className="ml-2">
                    {queue.length} Patients
                  </Badge>
                </CardTitle>
                <CardDescription>Real-time patient queue with AI-powered prioritization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {queue.map((patient, index) => (
                    <motion.div
                      key={patient.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`flex items-center justify-between p-4 ${darkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-gray-50 to-white'} rounded-lg border hover:shadow-md transition-shadow group`}
                    >
                      <div className="flex items-center space-x-4">
                        <Avatar className="group-hover:scale-110 transition-transform">
                          <AvatarImage src={`/placeholder-${patient.id}.jpg`} />
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                            {patient.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium group-hover:text-blue-600 transition-colors">{patient.name}</p>
                          <p className="text-sm text-gray-500">Scheduled: {patient.time}</p>
                          <p className="text-xs text-gray-400">{patient.condition}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-600">{patient.estimatedDuration}</p>
                          <p className="text-xs text-gray-400">Est. Duration</p>
                        </div>
                        <Badge
                          variant={patient.priority === 'high' ? 'destructive' : patient.priority === 'medium' ? 'warning' : 'success'}
                          className="text-xs"
                        >
                          {patient.priority} Priority
                        </Badge>
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                          onClick={() => handleStartConsultation(patient.id)}
                          disabled={patient.status === 'In Progress'}
                        >
                          <Video className="h-4 w-4 mr-2" />
                          {patient.status === 'In Progress' ? 'In Session' : 'Start Session'}
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Right Column: Insights & Reports */}
          <div className="space-y-6">
            {/* Performance Metrics */}
            <Card className="border-0 bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-2xl">
                  <Activity className="h-6 w-6 mr-2" />
                  Performance Metrics
                </CardTitle>
                <CardDescription className="text-white/80">
                  Real-time clinical performance indicators
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceMetrics.map((metric, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="p-3 bg-white/10 rounded-lg backdrop-blur-sm"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center space-x-2">
                          <metric.icon className="h-4 w-4" />
                          <span className="text-sm font-medium">{metric.metric}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-sm font-bold">{metric.value}%</span>
                          {metric.trend === "up" && <TrendingUp className="h-3 w-3 text-green-300" />}
                          {metric.trend === "stable" && <Minus className="h-3 w-3 text-yellow-300" />}
                        </div>
                      </div>
                      <Progress value={metric.value} className="h-2 bg-white/20">
                        <div className={`h-full rounded-full ${
                          metric.value >= metric.target ? 'bg-green-300' : 'bg-yellow-300'
                        }`} />
                      </Progress>
                      <div className="flex justify-between text-xs mt-1">
                        <span>Target: {metric.target}%</span>
                        <span>{metric.value >= metric.target ? 'On Target' : 'Needs Improvement'}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Enhanced AI-Powered Patient Insights */}
            <Card className={`border-0 ${darkMode ? 'bg-gray-800' : 'bg-white/90'} backdrop-blur-sm shadow-lg`}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center text-2xl">
                    <Brain className="h-6 w-6 mr-2 text-blue-600" />
                    Patient Insights
                  </CardTitle>
                  <Select value={insightSort} onValueChange={setInsightSort}>
                    <SelectTrigger className="w-36 bg-white/80">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="risk-desc">Risk (High-Low)</SelectItem>
                      <SelectItem value="risk-asc">Risk (Low-High)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <CardDescription>AI-powered pre-screened patient data with risk assessment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sortedInsights.map((insight, index) => (
                    <motion.div
                      key={insight.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`p-4 ${darkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-gray-50 to-white'} rounded-lg border hover:shadow-md transition-shadow group`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <p className="font-medium group-hover:text-blue-600 transition-colors">{insight.patient}</p>
                          <Badge variant="outline" className="text-xs">
                            {insight.age}/{insight.gender}
                          </Badge>
                        </div>
                        <Badge
                          variant={insight.risk === 'High' ? 'destructive' : insight.risk === 'Moderate' ? 'warning' : 'success'}
                          className="text-xs"
                        >
                          {insight.risk} Risk
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        Symptoms: {insight.symptoms.join(', ')}
                      </p>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500">Updated: {insight.lastUpdated}</span>
                        <div className="flex items-center space-x-1">
                          {insight.trend === "worsening" && <TrendingUp className="h-3 w-3 text-red-500" />}
                          {insight.trend === "improving" && <TrendingDown className="h-3 w-3 text-green-500" />}
                          {insight.trend === "stable" && <Minus className="h-3 w-3 text-yellow-500" />}
                          <span className="text-gray-500 capitalize">{insight.trend}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Enhanced AI Report Management */}
            <Card className={`border-0 ${darkMode ? 'bg-gray-800' : 'bg-white/90'} backdrop-blur-sm shadow-lg`}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center text-2xl">
                    <FileText className="h-6 w-6 mr-2 text-blue-600" />
                    Report Management
                  </CardTitle>
                  <Select value={reportFilter} onValueChange={setReportFilter}>
                    <SelectTrigger className="w-36 bg-white/80">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Reports</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <CardDescription>AI-categorized patient reports with urgency indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredReports.map((report, index) => (
                    <motion.div
                      key={report.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`p-4 ${darkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-gray-50 to-white'} rounded-lg border hover:shadow-md transition-shadow group`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium group-hover:text-blue-600 transition-colors">{report.patient}</p>
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant={report.status === 'critical' ? 'destructive' : report.status === 'warning' ? 'warning' : 'success'}
                          >
                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                          </Badge>
                          {report.urgency === 'high' && <AlertTriangle className="h-4 w-4 text-red-500" />}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">Type: {report.type}</p>
                      <p className="text-sm text-gray-600">Date: {report.date}</p>
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700">Highlights:</p>
                        <ul className="text-sm text-gray-600 list-disc list-inside">
                          {report.highlights.map((highlight, idx) => (
                            <li key={idx}>{highlight}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Clinical Voice Notes - Card Style */}
            <Card className={`border-0 ${darkMode ? 'bg-gray-800' : 'bg-white/90'} backdrop-blur-sm shadow-lg`}>
              <CardHeader>
                <CardTitle className="flex items-center text-2xl">
                  <Mic className="h-6 w-6 mr-2 text-blue-600" />
                  Clinical Voice Notes
                </CardTitle>
                <CardDescription>AI-powered voice dictation for clinical documentation</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className={`w-full ${
                    voiceRecording 
                      ? 'bg-red-600 hover:bg-red-700 animate-pulse' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  } text-white transition-all duration-300 mb-4`}
                  onClick={handleDictateNote}
                >
                  <Mic className="h-4 w-4 mr-2" />
                  {voiceRecording ? 'Stop Recording' : 'Start Clinical Dictation'}
                </Button>
                {voiceNote && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-gray-50 rounded-lg border"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Transcribed Note</span>
                      <Badge variant="secondary" className="text-xs">
                        <ShieldCheck className="h-3 w-3 mr-1" />
                        HIPAA Compliant
                      </Badge>
                    </div>
                    <p className="text-sm mb-3">{voiceNote}</p>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-gray-700 hover:bg-gray-100 text-xs"
                        onClick={() => setVoiceNote('')}
                      >
                        Clear Note
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-gray-700 hover:bg-gray-100 text-xs"
                      >
                        Save to EMR
                      </Button>
                    </div>
                  </motion.div>
                )}
                <div className="mt-4 p-3 bg-gray-50 rounded-lg border">
                  <div className="flex items-center justify-between text-sm">
                    <span>Speech Recognition</span>
                    <Badge variant="secondary" className="text-xs">
                      <BadgeCheck className="h-3 w-3 mr-1" />
                      98% Accuracy
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ServicesPage;