
import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../ui/button";
import { Card, CardContent } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Layout } from "./pages/Layout";
import { Helmet } from "react-helmet";
import AndroidAppSection from "./pages/AndroidAppSection.tsx";
import { useLanguage } from "../patient/store/LanguageContext";
import {
  Heart,
  Brain,
  Stethoscope,
  Pill,
  Microscope,
  Siren,
  Clock,
  Shield,
  CheckCircle,
  Star,
  ArrowRight,
  FileText,
  Users,
  Smartphone,
  Apple,
  User,
  Menu,
  Calendar,
  HeartPulse,
  X,
  Award,
  Sparkles,
  ArrowLeft,
  Play,
  Pause,
   ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AutomatedCarousel from "./pages/Services-Section-add-servicepage.tsx";
import PricingPage from "./store/payment";
import { Check } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  description: string;
  features: string[];
}

  const categories = [
    {
      title: "Children's Health",
      description: "Specialized pediatric care for your little ones",
      image:
        "https://images.unsplash.com/photo-1516627145497-ae6968895b74?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
      link: "/children-health",
      gradient: "from-blue-500/80 to-purple-600/80",
    },
    {
      title: "Women's Health",
      description: "Comprehensive care tailored for women",
      image:
        "https://emi.parkview.com/media/Image/Dashboard_835_womens_heart_health_3_23.jpg",
      link: "/women-health",
      gradient: "from-pink-500/80 to-rose-600/80",
    },
    {
      title: "Men's Health",
      description: "Advanced solutions for men's wellness",
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsvheSX7X_qYQjvWpCdAJBZWgpRFBIKL9zwA&s",
      link: "/men-health",
      gradient: "from-cyan-500/80 to-blue-700/80",
    },
    {
      title: "Senior's Health",
      description: "Caring support for our elderly community",
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_Sog-GLsCfFbF-6FY5aowTc9H3leN_jYn_A&s",
      link: "/senior-health",
      gradient: "from-amber-500/80 to-orange-600/80",
    },
  ];


const plans: Plan[] = [
  {
    id: "1",
    name: "Starter",
    price: 500,
    billingCycle: "monthly",
    description: "Basic plan for individuals",
    features: [
      "symptomChecker",
      "limitedConsultations",
      "healthRecords",
    ],
  },
  { 
    id: "2",
    name: "Premium",
    price: 1500,
    billingCycle: "monthly",
    description: "Advanced healthcare for individuals",
    features: [
      "advancedSymptomChecker",
      "unlimitedAIConsultations",
      "priorityDoctorAppointments",
      "mentalHealthSupport",
      "prescriptionDelivery",
    ],
  },
  {
    id: "3",
    name: "Family",
    price: 2200,
    billingCycle: "monthly",
    description: "Complete care for the whole family",
    features: [
      "allPremiumFeatures",
      "upToFamilyMembers",
      "familyHealthDashboard",
      "pediatricSpecialists",
      "emergencySupport247",
      "healthInsuranceAssistance",
    ],
  },
];

export default function Home() {
  const { t } = useLanguage();
  const [showPayment, setShowPayment] = useState<boolean>(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Carousel handlers
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % categories.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + categories.length) % categories.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const features = [
    {
      icon: Brain,
      title: "AI Diagnosis",
      description: "Advanced algorithms analyze symptoms and provide preliminary diagnosis with high accuracy.",
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
      link: "/ai-diagnosis",
      detailedInfo: {
        overview: "Our AI-powered diagnosis system uses cutting-edge machine learning algorithms to analyze your symptoms and provide accurate preliminary assessments.",
        benefits: [
          "98% accuracy in symptom analysis",
          "Instant preliminary diagnosis results",
          "Comprehensive symptom checker",
          "Multi-language support available",
          "24/7 availability for assessments"
        ],
        howItWorks: "Simply input your symptoms, answer a few questions, and our AI will analyze patterns from millions of medical cases to provide you with a preliminary diagnosis and recommended next steps."
      }
    },
    {
      icon: Stethoscope,
      title: "Virtual Consultations",
      description: "Connect with healthcare professionals through secure video consultations from anywhere.",
      bgColor: "bg-pink-100",
      iconColor: "text-pink-600",
      link: "/consultations",
      detailedInfo: {
        overview: "Access healthcare professionals from the comfort of your home with our secure, high-quality video consultation platform.",
        benefits: [
          "Connect with 200+ certified doctors",
          "Average wait time under 15 minutes",
          "HD video and audio quality",
          "Secure end-to-end encryption",
          "Digital prescription delivery"
        ],
        howItWorks: "Book an appointment or get instant consultation. Connect via video call with your doctor, discuss your health concerns, and receive digital prescriptions directly to your account."
      }
    },
    {
      icon: FileText,
      title: "Digital Records",
      description: "Access your complete medical history, prescriptions, and test results in one secure place.",
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
      link: "/records",
      detailedInfo: {
        overview: "Your complete medical history at your fingertips. Store, organize, and share your health records securely with our digital records system.",
        benefits: [
          "Centralized medical history storage",
          "Easy sharing with healthcare providers",
          "Automatic backup and sync",
          "Bank-level security encryption",
          "Access from any device"
        ],
        howItWorks: "All your medical records, lab reports, prescriptions, and doctor's notes are automatically stored and organized. Access them anytime, share with doctors instantly, and never lose important health information again."
      }
    },
    {
      icon: Pill,
      title: "Medication Management",
      description: "Track medications, get reminders, and receive alerts about potential drug interactions.",
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
      link: "/medications",
      detailedInfo: {
        overview: "Never miss a dose again with our intelligent medication management system that tracks your prescriptions and sends timely reminders.",
        benefits: [
          "Smart medication reminders",
          "Drug interaction alerts",
          "Refill reminders and ordering",
          "Medication history tracking",
          "Family member medication tracking"
        ],
        howItWorks: "Add your medications, set reminder schedules, and receive notifications when it's time to take your medicine. Our system also alerts you about potential drug interactions and reminds you when refills are due."
      }
    }
  ];

  const openModal = (feature: any) => {
    setSelectedFeature(feature);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setSelectedFeature(null);
    document.body.style.overflow = 'unset';
  };

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setShowPayment(true);
  };

  const toggleVideoPlayback = () => {
    if (videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsVideoPlaying(!isVideoPlaying);
    }
  };

  const handleVideoEnd = () => {
    setIsVideoPlaying(false);
  };

  if (showPayment && selectedPlan) {
    return <PricingPage selectedPlan={selectedPlan} />;
  }

  return (
    <Layout>
      <div className="flex flex-col relative min-h-screen font-sans">
        {/* Hero section with new gradient background */}
        <div className="min-h-screen bg-gradient-to-br from-[#f0f7ff] to-[#cde2fc] relative overflow-hidden">
          {/* Floating decorative elements */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-blue-200/30"
                style={{
                  width: `${Math.random() * 100 + 50}px`,
                  height: `${Math.random() * 100 + 50}px`,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  animation: `pulse ${Math.random() * 8 + 4}s infinite alternate`,
                }}
              />
            ))}
          </div>

          {/* Main hero content */}
          <div className="relative z-10 max-w-7xl mx-auto px-6 py-24">
       
            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-xl border border-white/30">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Left content */}
                <div className="space-y-8">
                  <div className="relative inline-block">
                    <div className="absolute -top-4 -left-4">
                      <div className="bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full p-2">
                        <div className="w-3 h-3 bg-white rounded-full"></div>
                      </div>
                    </div>
                    <div className="absolute top-0 left-8">
                      <div className="bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full p-1">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    </div>
                    <Shield className="w-16 h-16 text-blue-500 bg-gradient-to-r from-blue-50 to-cyan-50 p-3 rounded-2xl shadow-md" />
                  </div>

                  <div className="space-y-4">
                    <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                      {t("home", "heroTitle")}
                    </h1>
                    <p className="text-xl text-gray-700 leading-relaxed">
                      {t("home", "heroSubtitle")}
                    </p>
                  </div>

                  {/* CTA Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <a href="/medical-booking">
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2">
                        <Menu className="w-5 h-5" />
                        {t("home", "getStarted")}
                      </button>
                    </a>
                    <a href="/health-library">
                      <button className="border-2 border-blue-500 text-blue-600 hover:bg-blue-50 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2">
                        <ArrowRight className="w-5 h-5" />
                        {t("home", "learnMore")}
                      </button>
                    </a>
                  </div>

                  <div className="flex items-center gap-4 bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-gray-200 shadow-sm">
                    <div className="flex -space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full border-2 border-white flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full border-2 border-white flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div>
                      <p className="text-gray-900 font-bold text-lg">
                        90+ {t("home", "doctorsAvailable")}
                      </p>
                      <p className="text-gray-600 text-sm">{t("home", "available247")}</p>
                    </div>
                  </div>
                </div>

                {/* Right content - Doctor Image */}
                <div className="relative">
                  <div className="relative bg-white rounded-3xl p-6 border border-gray-200 shadow-lg">
                    <div className="bg-gradient-to-b from-white to-gray-50 rounded-3xl overflow-hidden shadow-xl">
                      <div className="relative h-96 overflow-hidden">
                        <img
                          src="/svg/88112.jpg"
                          alt="Professional Healthcare Doctor"
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-blue-900/10 via-transparent to-transparent"></div>
                      </div>
                    </div>

                    <div className="absolute -top-4 -right-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full p-3 shadow-lg animate-pulse">
                      <Heart className="w-6 h-6 text-white" />
                    </div>
                    <div className="absolute top-1/4 -left-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-3 shadow-lg animate-bounce">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full opacity-20 blur-xl"></div>
                  <div className="absolute -top-8 -left-8 w-32 h-32 bg-gradient-to-r from-blue-300 to-blue-400 rounded-full opacity-20 blur-2xl"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Loading indicators */}
          <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2">
            <div className="flex space-x-2">
              <div className="w-3 h-3 bg-blue-500/50 rounded-full animate-pulse"></div>
              <div
                className="w-3 h-3 bg-blue-500/30 rounded-full animate-pulse"
                style={{ animationDelay: "0.5s" }}
              ></div>
              <div
                className="w-3 h-3 bg-blue-500/20 rounded-full animate-pulse"
                style={{ animationDelay: "1s" }}
              ></div>
            </div>
          </div>
        </div>

        {/* Why Wellify Section */}
        <section className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-gray-900">
                  {t("home", "revolutionizingHealthcare")}
                </h2>
                <p className="max-w-[700px] text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mx-auto">
                  {t("home", "revolutionizingDesc")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Video Section */}
              <div className="relative h-[300px] md:h-[400px] rounded-2xl overflow-hidden shadow-2xl group">
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent z-10"></div>
                
                {/* Video Player */}
                <video
                  ref={videoRef}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  poster="/svg/doctor-nurses-special-equipment.jpg" 
                  onEnded={handleVideoEnd}
                  muted
                  loop
                >
                  <source src="/svg/8375669-hd_1366_720_25fps.mp4" type="video/mp4" />
                 
                  Your browser does not support the video tag.
                </video>

                {/* Play/Pause Button */}
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <button
                    onClick={toggleVideoPlayback}
                    className="w-16 h-16 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:scale-110 hover:bg-white transition-all shadow-lg"
                  >
                    {isVideoPlaying ? (
                      <Pause className="w-6 h-6 text-blue-600" />
                    ) : (
                      <Play className="w-6 h-6 text-blue-600 ml-1" />
                    )}
                  </button>
                </div>

                {/* Video Loading State */}
                {!videoRef.current && (
                  <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                    <div className="text-gray-500">Loading video...</div>
                  </div>
                )}
              </div>

              <div className="space-y-6 flex flex-col justify-center">
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {t("home", "comprehensiveSolutions")}
                  </h3>
                  <p className="text-gray-600">
                    {t("home", "comprehensiveDesc")}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-shadow border border-gray-100">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-gray-900">{t("home", "aiPoweredDiagnosis")}</h4>
                      <p className="text-sm text-gray-600">
                        {t("home", "aiDiagnosisDesc")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-shadow border border-gray-100">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-gray-900">{t("home", "support247")}</h4>
                      <p className="text-sm text-gray-600">
                        {t("home", "support247Desc")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-shadow border border-gray-100">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-gray-900">{t("home", "secureRecords")}</h4>
                      <p className="text-sm text-gray-600">
                        {t("home", "secureRecordsDesc")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-white rounded-xl hover:shadow-md transition-shadow border border-gray-100">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-gray-900">{t("home", "telemedicine")}</h4>
                      <p className="text-sm text-gray-600">
                        {t("home", "telemedicineDesc")}
                      </p>
                    </div>
                  </div>
                </div>
                <a href="/services">
                  <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg font-medium hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2 w-fit">
                    {t("home", "exploreFeatures")}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </a>
              </div>
            </div>
          </div>
        </section>

{/* //-------------------------------------------------------------// */}
        {/* Digital Care Technology Section */}
        <section className="py-20 bg-gradient-to-br from-[#f0f7ff] to-[#cde2fc]">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-gray-900">
                  {t("home", "advancedHealthcare")}
                </h2>
                <p className="max-w-[700px] text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mx-auto">
                  {t("home", "advancedDesc")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature: any, index: number) => (
                <button
                  key={index}
                  onClick={() => openModal(feature)}
                  className="block group w-full text-left"
                >
                  <div className="p-6 flex flex-col items-center text-center space-y-4 bg-white rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-100">
                    <div className={`p-3 rounded-full ${feature.bgColor} group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className={`h-8 w-8 ${feature.iconColor}`} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                    
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 pt-2">
                      <span className="text-sm font-medium text-blue-600 flex items-center gap-1">
                        Learn more
                        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
                        </svg>
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Modal Popup */}
        {selectedFeature && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
            onClick={closeModal}
          >
            <div 
              className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className={`${selectedFeature.bgColor} p-6 relative`}>
                <button
                  onClick={closeModal}
                  className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-white rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-700" />
                </button>
                
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-2xl ${selectedFeature.bgColor} border-2 border-white shadow-lg`}>
                    <selectedFeature.icon className={`h-10 w-10 ${selectedFeature.iconColor}`} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">{selectedFeature.title}</h2>
                    <p className="text-gray-700 mt-1">{selectedFeature.description}</p>
                  </div>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Overview Section */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Overview</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {selectedFeature.detailedInfo.overview}
                  </p>
                </div>

                {/* Benefits Section */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Key Benefits</h3>
                  <div className="space-y-3">
                    {selectedFeature.detailedInfo.benefits.map((benefit: string, index: number) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* How It Works Section */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">How It Works</h3>
                  <p className="text-gray-600 leading-relaxed bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                    {selectedFeature.detailedInfo.howItWorks}
                  </p>
                </div>

                {/* CTA Buttons */}
                <div className="flex gap-3 pt-4">
                 
                  <button
                    onClick={closeModal}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
{/* //---------------------------------------------------// */}
        {/* Pricing Section */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                {t("home", "flexiblePricing")}
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                {t("home", "pricingDesc")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {plans.map((plan) => (
                <div key={plan.id} className="relative">
                  {plan.id === "2" && (
                    <div className="absolute top-0 right-0 transform translate-x-2 -translate-y-2 z-10">
                      <Badge className="bg-blue-600 hover:bg-blue-700 text-white">
                        {t("home", "popular")}
                      </Badge>
                    </div>
                  )}
                  
                  <Card 
                    className={`h-full transition-all duration-300 hover:shadow-lg ${
                      plan.id === "2"
                        ? "border-2 border-blue-500 shadow-lg transform hover:-translate-y-3" 
                        : "border border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <CardContent className="p-8 flex flex-col h-full">
                      <div className="mb-6">
                        <h3 className="text-2xl font-bold text-gray-900">
                          {plan.id === "1"
                            ? t("home", "starter")
                            : plan.id === "2"
                              ? t("home", "premium")
                              : t("home", "family")}
                        </h3>
                        <p className="text-gray-600 mt-2">
                          {plan.id === "1"
                            ? t("home", "starterDesc")
                            : plan.id === "2"
                              ? t("home", "premiumDesc")
                              : t("home", "familyDesc")}
                        </p>
                        <div className="mt-6 flex items-baseline">
                          <span className="text-4xl font-bold text-gray-900">
                            {plan.price.toFixed(2)}
                          </span>
                          <span className="text-gray-500 ml-1">
                            /{t("home", "perMonth")}
                          </span>
                        </div>
                      </div>
                      
                      <ul className="space-y-3 mb-8 flex-grow">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start">
                            <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{t("home", feature as any)}</span>
                          </li>
                        ))}
                      </ul>
                      
                      <Button
                        size="lg"
                        className={`w-full mt-auto transition-colors duration-300 ${
                          plan.id === "2"
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-gray-900 hover:bg-gray-800"
                        } text-white`}
                        onClick={() => handleSelectPlan(plan)}
                      >
                        {t("home", "getStarted")}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services Section */}

 <section>
          < AutomatedCarousel/>
        </section>

           {/* Health Priorities Section */}
                <section className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-indigo-100 relative overflow-hidden py-16">
                  <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-blue-100/50 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 w-1/3 h-full bg-gradient-to-r from-indigo-100/50 to-transparent"></div>
                  </div>
        
                  <div className="container mx-auto px-4 relative z-10">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                      <h2 className="text-4xl font-bold mb-4 text-gray-900">
                        {t("services", "healthPriorities")}
                      </h2>
                      <p className="text-xl text-gray-600">
                        {t("services", "healthPrioritiesDesc")}
                      </p>
                    </div>
        
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                      {[
                        {
                          icon: Heart,
                          title: t("services", "preventiveCare"),
                          description:
                            "Regular check-ups and screenings to maintain your health",
                          link: "/Preventive-care-learn-more",
                          bgColor: "bg-blue-50",
                          iconColor: "text-orange-700",
                          borderColor: "border-blue-200",
                        },
                        {
                          icon: Shield,
                          title: t("services", "chronicDisease"),
                          description: "Ongoing care for long-term health conditions",
                          link: "/Chronic-desease-learn-more",
                          bgColor: "bg-green-50",
                          iconColor: "text-orange-700",
                          borderColor: "border-green-200",
                        },
                        {
                          icon: User,
                          title: t("services", "specializedTreatment"),
                          description: "Expert care for specific medical conditions",
                          link: "/Specilazied-learn-more",
                          bgColor: "bg-purple-50",
                          iconColor: "text-orange-700",
                          borderColor: "border-purple-200",
                        },
                        {
                          icon: Clock,
                          title: "Urgent Care",
                          description:
                            "Prompt medical attention for non-emergency situations",
                          link: "/Care-Urgent-learn-more",
                          bgColor: "bg-orange-50",
                          iconColor: "text-orange-700",
                          borderColor: "border-orange-200",
                        },
                      ].map((item, idx) => (
                        <Link to={item.link} key={idx} className="no-underline group">
                          <Card
                            className={`hover:shadow-xl transition-all h-full ${
                              item.bgColor
                            } border ${item.borderColor} hover:border-${
                              item.iconColor.split("-")[1]
                            }-300`}
                          >
                            <CardContent className="p-8 flex flex-col items-center text-center">
                              <div
                                className={`h-16 w-16 rounded-full ${item.bgColor} border ${item.borderColor} flex items-center justify-center mb-6 group-hover:bg-white transition-colors`}
                              >
                                <item.icon className={`h-8 w-8 ${item.iconColor}`} />
                              </div>
                              <h3 className="font-bold text-xl mb-3 text-gray-900">
                                {item.title}
                              </h3>
                              <p className="text-gray-600 text-lg">
                                {item.description}
                              </p>
                              <Button
                                variant="link"
                                className={`mt-6 ${item.iconColor} hover:${item.iconColor}/80`}
                              >
                                {t("services", "learnMore")}{" "}
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </Button>
                            </CardContent>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </div>
                </section>
 {/* Patient Categories */}
        <section className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-16">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t("services", "personalizedCare")}
              </h2>
              <p className="text-lg text-gray-600">
                {t("services", "personalizedCareDesc")}
              </p>
            </div>

            {/* Carousel Container */}
            <div className="relative max-w-6xl mx-auto">
              {/* Main Carousel */}
              <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl">
                {categories.map((category, idx) => (
                  <div
                    key={idx}
                    className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                      idx === currentSlide
                        ? "opacity-100 translate-x-0 z-10"
                        : idx < currentSlide
                        ? "opacity-0 -translate-x-full z-0"
                        : "opacity-0 translate-x-full z-0"
                    }`}
                  >
                    {/* Background Image */}
                    <img
                      src={category.image}
                      alt={category.title}
                      className="w-full h-full object-cover"
                    />

                    {/* Gradient Overlay */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-r ${category.gradient}`}
                    />

                    {/* Content */}
                    <div className="absolute inset-0 flex flex-col justify-center items-center text-white p-8">
                      <div className="text-center max-w-2xl transform transition-all duration-700 delay-300">
                        <h3 className="text-5xl font-bold mb-4">
                          {category.title}
                        </h3>
                        <p className="text-xl mb-8">{category.description}</p>
                        <button
                          onClick={() => (window.location.href = category.link)}
                          className="bg-white text-gray-900 px-8 py-3 rounded-full font-semibold text-lg hover:bg-opacity-90 transition-all transform hover:scale-105 shadow-lg"
                        >
                          {t("services", "learnMore")}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 backdrop-blur-sm p-3 rounded-full hover:bg-white/50 transition-all group"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
              </button>

              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 backdrop-blur-sm p-3 rounded-full hover:bg-white/50 transition-all group"
                aria-label="Next slide"
              >
                <ChevronRight className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
              </button>

              {/* Dot Indicators */}
              <div className="flex justify-center gap-3 mt-8">
                {categories.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => goToSlide(idx)}
                    className={`transition-all duration-300 rounded-full ${
                      idx === currentSlide
                        ? "w-12 h-3 bg-blue-600"
                        : "w-3 h-3 bg-gray-300 hover:bg-gray-400"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              {/* Thumbnail Preview */}
              <div className="grid grid-cols-4 gap-4 mt-8">
                {categories.map((category, idx) => (
                  <button
                    key={idx}
                    onClick={() => goToSlide(idx)}
                    className={`relative rounded-lg overflow-hidden transition-all duration-300 ${
                      idx === currentSlide
                        ? "ring-4 ring-blue-600 scale-105"
                        : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={category.image}
                      alt={category.title}
                      className="w-full h-24 object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                      <span className="text-white text-sm font-semibold truncate">
                        {category.title}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

  {/* Health Insurance Section */}

<section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100 relative overflow-hidden">
  <div className="absolute inset-0 overflow-hidden">
    <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-blue-200/40 blur-[100px] animate-float-slow"></div>
    <div className="absolute bottom-20 left-20 w-80 h-80 rounded-full bg-indigo-200/30 blur-[120px] animate-float-medium"></div>
  </div>

  <div className="container px-4 md:px-6 relative z-10">
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
    
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-blue-200 text-blue-700">
            <Shield className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">Insurance Support</span>
          </div>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Seamless Insurance Integration
          </h2>
          <p className="text-gray-600 md:text-xl leading-relaxed">
            We work with major insurance providers to ensure you receive 
            quality healthcare without financial worries. Our dedicated team handles all 
            insurance processes for you.
          </p>
        </div>

        <div className="grid gap-6 mt-8">
          {[
            {
              icon: Shield,
              title: "Insurance Verification",
              description: "Instant verification of your coverage and benefits before treatment",
              color: "text-blue-600"
            },
            {
              icon: Clock,
              title: "Fast Claims Processing",
              description: "Automated claims submission with real-time tracking and updates",
              color: "text-green-600"
            },
            {
              icon: Users,
              title: "Network Providers",
              description: "Access to extensive network of healthcare providers and specialists",
              color: "text-purple-600"
            },
            {
              icon: FileText,
              title: "Cashless Treatment",
              description: "Enjoy cashless hospitalization with our partner insurance companies",
              color: "text-orange-600"
            }
          ].map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div key={index} className="flex items-start gap-4 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300">
                <div className={`p-3 rounded-lg bg-white shadow-sm border ${feature.color.replace('text', 'border')}-200 flex-shrink-0`}>
                  <IconComponent className={`h-6 w-6 ${feature.color}`} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 text-lg mb-1">{feature.title}</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

    
        <div className="mt-8">
          <h4 className="font-semibold text-gray-900 mb-6 text-lg">Our Insurance Partners</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              {
                name: "Star Health",
                logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRgdLGypz5W5kTOZ7YVmuv6l3l6wwIoNOLy4A&s",
                type: "Health Insurance"
              },
              {
                name: "ICICI Lombard",
                logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTopl9A_tt75zSAAihkGdBl71mTOxcBk5ei4w&s",
                type: "General Insurance"
              },
              {
                name: "HDFC Ergo",
                logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSa-F53MAL3YxKojPgEN5gw1hRjv6CI4JmVSVHitkkHEXOkPIhfKD73JYqRUirZakaBa8A&usqp=CAU",
                type: "Health Insurance"
              },
              {
                name: "Bajaj Allianz",
                logo: "https://static.toiimg.com/thumb/msid-95045148,width-1070,height-580,imgsize-18558,resizemode-75,overlay-toi_sw,pt-32,y_pad-40/photo.jpg",
                type: "General Insurance"
              },
              {
                name: "New India",
                logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMrLIYO5tmCz5iApzCGq-IpLPSY5HRBfvSaw&s",
                type: "Public Insurance"
              },
              {
                name: "United India",
                logo: "https://www.legaleraonline.com/h-upload/2023/08/17/1045847-united-india-insurance.jpg",
                type: "Public Insurance"
              }
            ].map((provider, index) => (
              <div 
                key={index} 
                className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-lg hover:border-blue-300 transition-all duration-300 group cursor-pointer"
              >
         
                <div className="flex justify-center mb-3">
                  <div className="h-16 w-16 bg-white rounded-lg p-2 flex items-center justify-center border border-gray-100 group-hover:border-blue-200 transition-colors">
                    <img
                      src={provider.logo}
                      alt={`${provider.name} logo`}
                      className="h-12 w-12 object-contain filter group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://via.placeholder.com/48x48/3B82F6/FFFFFF?text=INS";
                      }}
                    />
                  </div>
                </div>
                
    
                <h5 className="font-semibold text-gray-900 text-sm text-center mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
                  {provider.name}
                </h5>
                
        
                <p className="text-xs text-gray-500 text-center capitalize">
                  {provider.type}
                </p>
      
                <div className="flex justify-center mt-2">
                  <div className="flex items-center space-x-1 bg-green-50 text-green-700 px-2 py-1 rounded-full text-xs">
                    <CheckCircle className="h-3 w-3" />
                    <span>Verified</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>


        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <a href="/insurance-portal">
            <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg">
              Check Insurance Coverage
            </Button>
          </a>
        </div>
      </div>


      <div className="relative">
        <div className="relative h-[400px] lg:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
          <img
            src="https://medicaldialogues.in/h-upload/2021/12/06/165537-health-insurance.webp"
            alt="Insurance Healthcare Services"
            className="object-cover w-full h-full transform hover:scale-105 transition-transform duration-700"
          />
          
 
          <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent"></div>
        
   
          <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-white/20">
            <div className="flex items-center space-x-3">
              <div className="bg-green-500 p-2 rounded-lg">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Cashless Treatment Available</h4>
                <p className="text-sm text-gray-600">Instant approval for 50+ insurance providers</p>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute -top-4 -right-4 bg-white rounded-xl p-4 shadow-xl border border-gray-100">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">50+</div>
            <div className="text-sm text-gray-600 font-medium">Insurance Partners</div>
          </div>
        </div>

        <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-xl border border-gray-100">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">98%</div>
            <div className="text-sm text-gray-600 font-medium">Claim Success</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

        {/* Media Mentions Section */}
     <section className="py-20 bg-gradient-to-br from-[#f0f7ff] to-[#cde2fc] relative overflow-hidden">
  <div className="absolute inset-0 overflow-hidden">
    <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-blue-200/30 blur-[100px] animate-float-slow"></div>
    <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-indigo-200/30 blur-[120px] animate-float-medium"></div>
  </div>

  <div className="container px-4 md:px-6 relative z-10">
    <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
      <div className="space-y-2">
        <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-blue-200 text-blue-700 mb-4">
          <Star className="w-4 h-4 mr-2" />
          <span className="text-sm font-medium">Award Winning Healthcare</span>
        </div>
        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Trusted by Industry Leaders
        </h2>
        <p className="max-w-[700px] text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
          See what the experts are saying about Apollo Hospital's innovative approach to healthcare excellence.
        </p>
      </div>
    </div>

    <div className="relative">
      <div className="flex space-x-8 md:space-x-16 overflow-hidden py-4">
        <div className="flex space-x-8 md:space-x-16 animate-scroll">
          {[
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRO1VCZl7mz7unjxPT_lvTh9uyiOd1Pxp6yng&s",
            "https://imageio.forbes.com/specials-images/imageserve/621f0189e545d60094ec6462/0x0.jpg?format=jpg&height=900&width=1600&fit=bounds",
            "https://s44650.pcdn.co/wp-content/uploads/2024/02/February-2024-751x1024.png",
            "https://www.shutterstock.com/image-vector/golden-award-logo-design-winners-260nw-2467479713.jpg",
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRO1VCZl7mz7unjxPT_lvTh9uyiOd1Pxp6yng&s",
            "https://imageio.forbes.com/specials-images/imageserve/621f0189e545d60094ec6462/0x0.jpg?format=jpg&height=900&width=1600&fit=bounds",
          ].map((logo, index) => (
            <div key={index} className="flex-shrink-0">
              <img
                src={logo}
                alt={`Media Logo ${index + 1}`}
                className="h-16 w-40 object-contain opacity-70 hover:opacity-100 transition-all duration-300 hover:scale-110 grayscale hover:grayscale-0"
              />
            </div>
          ))}
        </div>
      </div>
    </div>


    <div className="mt-16 relative">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            quote: "Apollo Hospital is revolutionizing healthcare with their patient-first platform and world-class medical expertise.",
            author: "TechHealth Magazine",
            award: "Healthcare Innovation Award 2024",
            avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyyB2NfICUE8UPk-yLa-Tneko7GxOp8OvTVg&s",
            rating: 5
          },
          {
            quote: "The most comprehensive healthcare platform we've seen — blending smart technology with exceptional clinical care.",
            author: "Digital Health Today",
            award: "Top Health Provider 2024",
            avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwp7DumKItoQd4U014GdKsK3RXJVOJ2JbWsQ&s",
            rating: 5
          },
          {
            quote: "Apollo Hospital is setting new benchmarks with seamless integration of technology and personalized patient care.",
            author: "MedTech Insights",
            award: "Excellence in Healthcare Award",
            avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDe1BZwm7-3U-fy5CBqdc3Ek6gHeB-MMLYZhqpWAK-UHvFfiLpiRLOtUK42d4PnEOczn8&usqp=CAU",
            rating: 5
          }
        ].map((testimonial, index) => (
          <div 
            key={index}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2"
          >
            <CardContent className="p-0 space-y-4">
      
              <div className="flex gap-1">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                ))}
              </div>
              

              <p className="italic text-gray-700 text-lg leading-relaxed">
                "{testimonial.quote}"
              </p>
              

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 p-0.5">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    className="rounded-full h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{testimonial.author}</p>
                  <p className="text-sm text-blue-600 font-medium">
                    {testimonial.award}
                  </p>
                </div>
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-2 rounded-lg">
                  <Award className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-2 mt-8">
        {[1, 2, 3].map((dot, index) => (
          <button
            key={index}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === 0 ? 'bg-blue-600 w-8' : 'bg-gray-300 hover:bg-gray-400'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
   
  </div>

  <style>{`
    @keyframes float-slow {
      0%, 100% { transform: translateY(0) translateX(0); }
      50% { transform: translateY(-20px) translateX(10px); }
    }
    @keyframes float-medium {
      0%, 100% { transform: translateY(0) translateX(0); }
      50% { transform: translateY(15px) translateX(-15px); }
    }
    @keyframes scroll {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    .animate-float-slow { animation: float-slow 15s ease-in-out infinite; }
    .animate-float-medium { animation: float-medium 12s ease-in-out infinite; }
    .animate-scroll { 
      animation: scroll 30s linear infinite;
      display: flex;
      width: max-content;
    }
  `}</style>
</section>



        {/* App Download Section */}
       

        <section>
         <AndroidAppSection/>
        </section>


        {/* Information Section */}
      <section className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12">
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl bg-gradient-to-r from-indigo-700 to-purple-600 bg-clip-text text-transparent animate-fade-in">
        ABOUT US
      </h2>
      <div className="w-24 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 mx-auto mt-4 rounded-full animate-expand"></div>
    </div>

    <div className="space-y-16">
     
      <div className="bg-white rounded-2xl shadow-lg p-8 transform transition-all duration-500 hover:shadow-xl animate-slide-up">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="md:w-2/3">
            <h3 className="text-2xl font-bold text-indigo-700 mb-4">
              Medinet+ – Your Trusted Digital Healthcare Partner
            </h3>
            <p className="text-gray-700 leading-relaxed">
              Medinet+ is India's premier all-in-one digital healthcare platform, 
              transforming how people access and experience healthcare. We combine 
              medical excellence with cutting-edge technology to make quality 
              healthcare affordable and accessible to everyone. Our integrated 
              platform offers online pharmacy, <strong className="font-semibold text-indigo-700">instant doctor consultations</strong>, 
              diagnostic lab tests at home, and secure digital health records - 
              all in one place.
            </p>
          </div>
          <div className="md:w-1/3 flex justify-center">
            <div className="w-48 h-48 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full flex items-center justify-center animate-pulse-slow">
              <svg className="w-24 h-24 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
        </div>
      </div>

     
      <div className="bg-white rounded-2xl shadow-lg p-8 transform transition-all duration-500 hover:shadow-xl animate-slide-up" style={{animationDelay: '0.1s'}}>
        <h3 className="text-2xl font-bold text-indigo-700 mb-6">
          Why Choose Medinet+ for Your Healthcare Needs
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: "Trusted Healthcare Legacy",
              description: "40+ years of healthcare expertise from our hospital network",
              icon: "🏥"
            },
            {
              title: "24/7 Doctor Access",
              description: "Round-the-clock availability of certified medical professionals",
              icon: "👨‍⚕️"
            },
            {
              title: "Comprehensive Diagnostics",
              description: "Over 10 million diagnostic tests conducted annually",
              icon: "🔬"
            },
            {
              title: "Wide Network",
              description: "2,000+ collection centers and 100+ NABL-certified labs",
              icon: "📍"
            },
            {
              title: "Multiple Specialties",
              description: "100+ medical specialties under one digital roof",
              icon: "🎯"
            },
            {
              title: "Secure Data Storage",
              description: "HIPAA-compliant encrypted medical records vault",
              icon: "🔒"
            }
          ].map((item, index) => (
            <div key={index} className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100 transform transition-all duration-300 hover:scale-105 hover:shadow-md animate-fade-in" style={{animationDelay: `${0.2 + index*0.1}s`}}>
              <div className="text-3xl mb-3">{item.icon}</div>
              <h4 className="font-bold text-indigo-800 mb-2">{item.title}</h4>
              <p className="text-gray-700 text-sm">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-lg p-8 text-white transform transition-all duration-500 hover:shadow-xl animate-slide-up" style={{animationDelay: '0.2s'}}>
        <h3 className="text-2xl font-bold mb-6">Seamless Online Consultations</h3>
        <p className="mb-6 leading-relaxed">
          Connect with certified doctors through chat, call, or video consultations 
          from the comfort of your home. Get personalized medical advice for any 
          health concern with an average response time of just 15 minutes.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            "Safe and HIPAA-compliant platform",
            "Affordable consultation rates",
            "Multiple communication options",
            "Quick 15-minute average response time"
          ].map((item, index) => (
            <div key={index} className="flex items-center bg-white bg-opacity-10 p-3 rounded-lg backdrop-blur-sm animate-fade-in" style={{animationDelay: `${0.3 + index*0.1}s`}}>
              <svg className="h-5 w-5 text-green-300 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-8 transform transition-all duration-500 hover:shadow-xl animate-slide-up" style={{animationDelay: '0.3s'}}>
        <h3 className="text-2xl font-bold text-indigo-700 mb-6">
          The Medinet+ Healthcare Network
        </h3>
        <p className="text-gray-700 leading-relaxed mb-6">
          As part of the <strong className="font-semibold text-indigo-700">Medinet+ Healthcare Group</strong>, 
          we're committed to making quality healthcare accessible across India. 
          Our network combines cutting-edge technology with clinical excellence 
          to deliver exceptional healthcare outcomes.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            "40+ Years of trusted healthcare legacy",
            "NABL and ISO certified diagnostic services",
            "India's top medical specialists on platform",
            "Most comprehensive digital healthcare network",
            "AI-powered health insights and predictive care"
          ].map((item, index) => (
            <div key={index} className="flex items-start p-3 bg-indigo-50 rounded-lg animate-fade-in" style={{animationDelay: `${0.4 + index*0.1}s`}}>
              <svg className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-gray-700">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl shadow-lg p-8 text-white transform transition-all duration-500 hover:shadow-xl animate-slide-up" style={{animationDelay: '0.4s'}}>
        <h3 className="text-2xl font-bold mb-6">Comprehensive Diagnostic Services</h3>
        <p className="mb-6 leading-relaxed">
          Access India's most trusted diagnostic services with accurate results 
          and convenient home sample collection. We offer an extensive range of 
          tests including Full Body Checkups, RT-PCR Tests, and specialized panels.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            "Certified sample collection professionals",
            "Transparent and competitive pricing",
            "Digital reports within 24-48 hours"
          ].map((item, index) => (
            <div key={index} className="flex items-center bg-white bg-opacity-10 p-3 rounded-lg backdrop-blur-sm animate-fade-in" style={{animationDelay: `${0.5 + index*0.1}s`}}>
              <svg className="h-5 w-5 text-green-300 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>{item}</span>
            </div>
          ))}
        </div>
        
        <div className="bg-white bg-opacity-10 p-4 rounded-lg backdrop-blur-sm">
          <p className="text-center font-medium">
            Popular Tests: <strong>Full Body Checkup | RT-PCR Test | Renal Profile | Hemogram Test | Lipid Profile | Thyroid Profile | D-Dimer Test | Complete Blood Count | Liver Function Test | Vitamin Panels</strong> and 1000+ more tests
          </p>
        </div>
      </div>

 
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        <div className="bg-white rounded-2xl shadow-lg p-6 transform transition-all duration-500 hover:shadow-xl animate-slide-up" style={{animationDelay: '0.5s'}}>
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold mr-4">
              ⭐
            </div>
            <h3 className="text-xl font-bold text-indigo-700">Medinet+ Circle</h3>
          </div>
          <p className="text-gray-700">
            Our exclusive membership program for those who prioritize health and wellness. 
            Enjoy priority access to top doctors, personalized care plans, special discounts, 
            and comprehensive wellness programs designed by healthcare professionals.
          </p>
        </div>

        
        <div className="bg-white rounded-2xl shadow-lg p-6 transform transition-all duration-500 hover:shadow-xl animate-slide-up" style={{animationDelay: '0.6s'}}>
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold mr-4">
              📊
            </div>
            <h3 className="text-xl font-bold text-indigo-700">Medinet+ ProHealth</h3>
          </div>
          <p className="text-gray-700">
            Our cutting-edge predictive health program that combines personalized 
            risk assessments with full-body diagnostics and ongoing wellness coaching. 
            Over 22 million health checks conducted and counting.
          </p>
        </div>
      </div>

      <div className="text-center bg-gradient-to-r from-indigo-700 to-purple-700 rounded-2xl shadow-lg p-8 text-white transform transition-all duration-500 hover:shadow-xl animate-slide-up" style={{animationDelay: '0.7s'}}>
        <h3 className="text-2xl font-bold mb-4">Your Health Questions Answered</h3>
        <p className="mb-6 max-w-2xl mx-auto">
          Have questions about symptoms, conditions, or test results? Get reliable 
          answers from our panel of expert doctors through the Medinet+ app and website.
        </p>
        <button className="bg-white text-indigo-700 font-bold py-3 px-8 rounded-full transform transition-all duration-300 hover:scale-105 hover:shadow-lg animate-pulse-slow">
          Download Our App Today
        </button>
      </div>
    </div>
  </div>

  <style>{`
    @keyframes fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    @keyframes slide-up {
      from { 
        opacity: 0;
        transform: translateY(20px);
      }
      to { 
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    @keyframes expand {
      from { width: 0; }
      to { width: 6rem; }
    }
    
    @keyframes pulse-slow {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    
    .animate-fade-in {
      animation: fade-in 0.8s ease-out forwards;
    }
    
    .animate-slide-up {
      animation: slide-up 0.8s ease-out forwards;
      opacity: 0;
    }
    
    .animate-expand {
      animation: expand 0.8s ease-out forwards;
    }
    
    .animate-pulse-slow {
      animation: pulse-slow 3s infinite;
    }
  `}</style>
</section>
      </div>
    </Layout>
  );
}