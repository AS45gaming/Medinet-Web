import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle, Apple, Smartphone, Star, Users, Shield, Clock, Menu, X, Filter, Download, Play, QrCode, Home, Search, Calendar, User, MessageCircle, ChevronLeft, ChevronRight, Quote, Heart, Activity, TrendingUp, Target, Award, Globe, ShieldCheck, Zap, Brain, Plus, Edit, Trash2, TrendingDown, DollarSign, Minus, XCircle, Lightbulb, BarChart3, Package, CreditCard, Video, FileText, Stethoscope, Mic, SortAsc, SortDesc, Bell, HeartPulse, MessageSquare, BookOpen, Share2, Pill, Settings, ClipboardList, Monitor, Cloud, Smartphone as SmartphoneIcon, Headphones, Microscope, Radio, Syringe, UserCheck, AlertTriangle, ThumbsUp, Crown, Sparkles, Rocket, BadgeCheck, Timer, Battery, Wifi, Cpu, Database, Eye, EyeOff, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Footer from '../doctor/Doctor-footer';
import Navbar from '../doctor/doctor-navbar';
import AICounselingBot from '../doctor/Doctor-chatbot';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Badge } from '../../ui/badge';
import { Progress } from '../../ui/progress';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Switch } from '../../ui/switch';

// Interfaces for type safety
interface Feature {
  title: string;
  description: string;
  icon: string;
}

interface PricingPlan {
  name: string;
  price: string;
  period: string;
  features: string[];
  popular?: boolean;
  description: string;
}

interface AppFeature {
  icon: JSX.Element;
  title: string;
  description: string;
}

// Mock data
const features: Feature[] = [
  {
    title: 'AI-Powered Diagnosis',
    description: 'Advanced AI algorithms assist doctors in accurate diagnosis and treatment planning.',
    icon: '🤖',
  },
  {
    title: 'Virtual Consultations',
    description: 'Secure video consultations with specialists from anywhere in India.',
    icon: '📹',
  },
  {
    title: 'Digital Health Records',
    description: 'Lifetime secure storage of your complete medical history and reports.',
    icon: '📊',
  },
  {
    title: 'Smart E-Prescriptions',
    description: 'Digital prescriptions with automatic drug interaction and allergy checks.',
    icon: '💊',
  },
  {
    title: 'Health Monitoring',
    description: 'Track vital signs and health metrics with personalized insights.',
    icon: '❤️',
  },
  {
    title: 'Emergency Services',
    description: '24/7 emergency consultation and ambulance services across India.',
    icon: '🚑',
  },
];

const pricingPlans: PricingPlan[] = [
  {
    name: 'Basic',
    price: '₹0',
    period: 'Forever',
    description: 'Essential healthcare services for everyone',
    features: [
      'Basic doctor consultations',
      'Access to health records',
      'Appointment booking',
      'Medicine reminders',
      'Basic health tracking'
    ]
  },
  {
    name: 'Medinet+ Circle',
    price: '₹999',
    period: 'per year',
    description: 'Premium healthcare with exclusive benefits',
    popular: true,
    features: [
      'Priority doctor consultations',
      'Unlimited health queries',
      'Free diagnostic tests (up to ₹2000)',
      'Home sample collection',
      'Personalized health plans',
      'Family health vault',
      'Emergency consultation credits',
      '24/7 health helpline'
    ]
  },
  {
    name: 'Medinet+ ProHealth',
    price: '₹2,499',
    period: 'per year',
    description: 'Advanced health management with AI insights',
    features: [
      'All Circle benefits',
      'AI-powered health insights',
      'Predictive health assessments',
      'Comprehensive annual checkups',
      'Specialist consultations included',
      'Advanced health analytics',
      'Wellness coaching sessions',
      'Priority emergency services'
    ]
  }
];

// All medical specialties
const allSpecialties = [
  'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Psychiatry',
  'Oncology', 'Gastroenterology', 'Endocrinology', 'Urology', 'Ophthalmology', 'Dentistry',
  'Radiology', 'Surgery', 'Gynecology', 'ENT', 'Physiotherapy', 'Nephrology',
  'Pulmonology', 'Rheumatology', 'Hematology', 'Allergy', 'Immunology', 'Pathology'
];

// Android App Features
const androidAppFeatures: AppFeature[] = [
  {
    icon: <Clock className="w-6 h-6 text-teal-600" />,
    title: "24/7 Doctor Consultations",
    description: "Instant access to doctors anytime, anywhere"
  },
  {
    icon: <Shield className="w-6 h-6 text-teal-600" />,
    title: "Secure Health Records",
    description: "Encrypted storage for all your medical reports"
  },
  {
    icon: <Users className="w-6 h-6 text-teal-600" />,
    title: "Family Health Management",
    description: "Manage health records for your entire family"
  },
  {
    icon: <Star className="w-6 h-6 text-teal-600" />,
    title: "Medicine Reminders",
    description: "Never miss your medication schedule"
  }
];

// App Statistics
const appStats = [
  { value: "10M+", label: "Downloads" },
  { value: "4.8★", label: "Play Store Rating" },
  { value: "100K+", label: "Daily Active Users" },
  { value: "50K+", label: "5-Star Reviews" }
];

// Bottom Navigation Items
const bottomNavItems = [
  { icon: Home, label: 'Home', active: true },
  { icon: Search, label: 'Search' },
  { icon: Calendar, label: 'Appointments' },
  { icon: MessageCircle, label: 'Chat' },
  { icon: User, label: 'Profile' }
];

// Enhanced Testimonials Data with Images
const testimonialsData = [
  {
    id: 1,
    name: 'Rajesh Kumar',
    role: 'Diabetes Patient',
    content: 'Medinet+ helped me manage my diabetes with personalized care plans. My HbA1c levels dropped from 9.2% to 6.1% in just 3 months! The 24/7 doctor support is incredible.',
    rating: 5,
    image: '👨‍💼',
    condition: 'Diabetes Management',
    duration: '3 months',
    improvement: 'HbA1c: 9.2% → 6.1%'
  },
  {
    id: 2,
    name: 'Priya Sharma',
    role: 'Working Mother',
    content: 'As a working mother, the 24/7 consultation feature is a lifesaver. I can get medical advice for my children anytime without hospital visits. The pediatric care is exceptional!',
    rating: 5,
    image: '👩‍💼',
    condition: 'Pediatric Care',
    duration: '6 months',
    improvement: '100% satisfied'
  },
  {
    id: 3,
    name: 'Arun Patel',
    role: 'Senior Citizen',
    content: 'Home sample collection and digital reports made my health checkups so convenient. Doctors are very caring and knowledgeable. My arthritis pain reduced significantly.',
    rating: 4,
    image: '👴',
    condition: 'Arthritis Care',
    duration: '4 months',
    improvement: 'Pain reduced by 70%'
  },
  {
    id: 4,
    name: 'Sunita Reddy',
    role: 'Heart Patient',
    content: 'The cardiac monitoring feature saved my life. Early detection of irregular heartbeat and immediate consultation prevented a major cardiac event. Thank you Medinet+!',
    rating: 5,
    image: '👩‍🦰',
    condition: 'Cardiac Care',
    duration: '8 months',
    improvement: 'Early detection success'
  },
  {
    id: 5,
    name: 'Vikram Singh',
    role: 'Asthma Patient',
    content: 'AI-powered breathing exercises and personalized treatment plan helped me control my asthma attacks. I can now sleep through the night without any issues.',
    rating: 5,
    image: '👨‍🎓',
    condition: 'Asthma Management',
    duration: '5 months',
    improvement: '90% symptom reduction'
  },
  {
    id: 6,
    name: 'Anita Desai',
    role: 'Post-Surgery Patient',
    content: 'Virtual follow-ups and remote monitoring made my recovery so smooth. The doctors were always available and the care was exceptional throughout my recovery journey.',
    rating: 4,
    image: '👩‍🏫',
    condition: 'Post-Surgery Care',
    duration: '2 months',
    improvement: 'Faster recovery'
  }
];

// Enhanced Healthcare Excellence Metrics with Interactive Features
const excellenceMetrics = [
  { 
    label: 'Daily Consultations', 
    value: '25,000+', 
    icon: '👩‍⚕️',
    gradient: 'from-purple-500 to-pink-500',
    description: 'Real-time doctor connections',
    trend: '+15%',
    trendUp: true
  },
  { 
    label: 'Diagnostic Tests', 
    value: '10M+', 
    icon: '🔬',
    gradient: 'from-blue-500 to-cyan-500',
    description: 'Accurate results delivered',
    trend: '+22%',
    trendUp: true
  },
  { 
    label: 'Cities Covered', 
    value: '200+', 
    icon: '🏙️',
    gradient: 'from-green-500 to-teal-500',
    description: 'Pan-India presence',
    trend: '+5',
    trendUp: true
  },
  { 
    label: 'Happy Patients', 
    value: '5M+', 
    icon: '😊',
    gradient: 'from-orange-500 to-red-500',
    description: 'Satisfied customers',
    trend: '+300K',
    trendUp: true
  },
];

// Interactive Progress Tracker Component
const ProgressTracker = ({ percentage, label }: { percentage: number; label: string }) => {
  return (
    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
      <motion.div 
        className="bg-gradient-to-r from-cyan-500 to-teal-500 h-2 rounded-full"
        initial={{ width: 0 }}
        whileInView={{ width: `${percentage}%` }}
        transition={{ duration: 1.5, delay: 0.2 }}
        viewport={{ once: true }}
      />
      <div className="flex justify-between text-xs text-gray-600 mt-1">
        <span>{label}</span>
        <span>{percentage}%</span>
      </div>
    </div>
  );
};

// Live Health Stats Component
const LiveHealthStats = () => {
  const [activeStat, setActiveStat] = useState(0);
  
  const liveStats = [
    { label: 'Active Consultations', value: '1,247', change: '+12%' },
    { label: 'Emergency Cases', value: '89', change: '-5%' },
    { label: 'Lab Tests Today', value: '3,456', change: '+8%' },
    { label: 'Medications Dispensed', value: '12,890', change: '+15%' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="bg-white rounded-2xl p-6 shadow-lg border border-cyan-100"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
        <h3 className="font-semibold text-gray-900">Live Health Stats</h3>
        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">LIVE</span>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {liveStats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            viewport={{ once: true }}
            className={`p-3 rounded-lg border cursor-pointer transition-all ${
              activeStat === index 
                ? 'border-teal-500 bg-teal-50' 
                : 'border-gray-200 hover:border-cyan-300'
            }`}
            onClick={() => setActiveStat(index)}
          >
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
            <div className={`text-xs font-medium ${
              stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
            }`}>
              {stat.change} today
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// Health Impact Stories Component
const HealthImpactStories = () => {
  const stories = [
    {
      region: 'Rural Maharashtra',
      improvement: '85%',
      metric: 'Reduced travel time for consultations',
      icon: '🚗'
    },
    {
      region: 'Urban Delhi',
      improvement: '60%',
      metric: 'Faster diagnosis with AI assistance',
      icon: '⚡'
    },
    {
      region: 'Kerala Villages',
      improvement: '90%',
      metric: 'Increased medication adherence',
      icon: '💊'
    },
    {
      region: 'Punjab',
      improvement: '75%',
      metric: 'Chronic disease management success',
      icon: '❤️'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="bg-gradient-to-r from-cyan-500 to-teal-600 text-white rounded-2xl p-6 shadow-lg"
    >
      <h3 className="text-xl font-bold mb-4 text-center">Health Impact Across India</h3>
      <div className="grid grid-cols-2 gap-4">
        {stories.map((story, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="text-center p-3 bg-white bg-opacity-20 rounded-lg backdrop-blur-sm"
          >
            <div className="text-2xl mb-2">{story.icon}</div>
            <div className="text-lg font-bold">{story.improvement}</div>
            <div className="text-xs opacity-90">{story.metric}</div>
            <div className="text-xs mt-1 font-medium">{story.region}</div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// Simple AnimatedCard Component
const AnimatedCard = ({ title, description, icon, index }: { title: string; description: string; icon: string; index: number }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 border border-cyan-100"
    >
      <div className="text-center">
        <span className="text-4xl mb-4 block">{icon}</span>
        <h3 className="text-xl font-semibold text-teal-700 mb-2">{title}</h3>
        <p className="text-gray-700">{description}</p>
      </div>
    </motion.div>
  );
};

// Bottom Navigation Component
const BottomNavbar = () => {
  const [activeTab, setActiveTab] = useState('Home');

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-cyan-200 shadow-lg z-40 md:hidden">
      <div className="flex justify-around items-center py-3">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.label;
          
          return (
            <button
              key={item.label}
              onClick={() => setActiveTab(item.label)}
              className={`flex flex-col items-center justify-center w-16 transition-all duration-200 ${
                isActive ? 'text-teal-600' : 'text-gray-500'
              }`}
            >
              <div className={`p-2 rounded-full transition-colors ${
                isActive ? 'bg-teal-50' : ''
              }`}>
                <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''}`} />
              </div>
              <span className={`text-xs mt-1 font-medium ${
                isActive ? 'text-teal-600' : 'text-gray-500'
              }`}>
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="w-1 h-1 bg-teal-600 rounded-full mt-1"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// Enhanced Testimonial Card Component
const TestimonialCard = ({ testimonial, isActive }: { testimonial: any; isActive: boolean }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: isActive ? 1 : 0.7, scale: isActive ? 1 : 0.95 }}
      transition={{ duration: 0.5 }}
      className={`bg-white rounded-2xl shadow-lg border border-cyan-100 p-6 transition-all duration-300 ${
        isActive ? 'ring-2 ring-teal-500 shadow-xl' : 'hover:shadow-md'
      }`}
    >
      {/* Quote Icon */}
      <div className="flex justify-between items-start mb-4">
        <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center text-teal-600">
          <Quote className="w-6 h-6" />
        </div>
        <div className="flex items-center space-x-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i < testimonial.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <p className="text-gray-700 mb-6 leading-relaxed italic">"{testimonial.content}"</p>

      {/* Patient Info */}
      <div className="flex items-center space-x-4">
        <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-full flex items-center justify-center text-2xl">
          {testimonial.image}
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
          <p className="text-sm text-teal-600 mb-1">{testimonial.role}</p>
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <span>{testimonial.condition}</span>
            <span>•</span>
            <span>{testimonial.duration}</span>
          </div>
          <div className="mt-1">
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              {testimonial.improvement}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Testimonials Carousel Component
const TestimonialsCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerView = 3;

  const nextSlide = () => {
    setCurrentIndex((prev) => 
      prev + itemsPerView >= testimonialsData.length ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => 
      prev === 0 ? testimonialsData.length - itemsPerView : prev - 1
    );
  };

  const visibleTestimonials = testimonialsData.slice(currentIndex, currentIndex + itemsPerView);

  return (
    <div className="relative">
      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-white border border-cyan-200 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 z-10 hover:bg-cyan-50"
      >
        <ChevronLeft className="w-5 h-5 text-teal-600" />
      </button>
      
      <button
        onClick={nextSlide}
        className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-white border border-cyan-200 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 z-10 hover:bg-cyan-50"
      >
        <ChevronRight className="w-5 h-5 text-teal-600" />
      </button>

      {/* Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
        {visibleTestimonials.map((testimonial, index) => (
          <TestimonialCard
            key={testimonial.id}
            testimonial={testimonial}
            isActive={true}
          />
        ))}
      </div>

      {/* Dots Indicator */}
      <div className="flex justify-center space-x-2 mt-8">
        {[...Array(Math.ceil(testimonialsData.length / itemsPerView))].map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index * itemsPerView)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              currentIndex === index * itemsPerView 
                ? 'bg-teal-600 scale-125' 
                : 'bg-cyan-200 hover:bg-cyan-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

// Enhanced About Us Components

// Mission Vision Component
const MissionVision = () => {
  return (
    <div className="grid md:grid-cols-2 gap-8 mb-12">
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="bg-white p-6 rounded-2xl shadow-lg border border-cyan-100"
      >
        <div className="flex items-center gap-3 mb-4">
          <Target className="w-8 h-8 text-teal-600" />
          <h3 className="text-xl font-bold text-gray-900">Our Mission</h3>
        </div>
        <p className="text-gray-700 leading-relaxed">
          To democratize healthcare by making quality medical services accessible, affordable, 
          and personalized for every Indian through innovative technology and compassionate care.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="bg-white p-6 rounded-2xl shadow-lg border border-cyan-100"
      >
        <div className="flex items-center gap-3 mb-4">
          <Globe className="w-8 h-8 text-cyan-600" />
          <h3 className="text-xl font-bold text-gray-900">Our Vision</h3>
        </div>
        <p className="text-gray-700 leading-relaxed">
          To create India's most trusted digital healthcare ecosystem that empowers millions 
          to take control of their health journey with confidence and convenience.
        </p>
      </motion.div>
    </div>
  );
};

// Core Values Component
const CoreValues = () => {
  const values = [
    {
      icon: <ShieldCheck className="w-6 h-6" />,
      title: "Trust & Safety",
      description: "Patient safety and data security are our top priorities"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Innovation",
      description: "Leveraging cutting-edge technology for better healthcare"
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Compassion",
      description: "Healthcare delivered with empathy and understanding"
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: "Excellence",
      description: "Commitment to the highest standards of medical care"
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="mb-12"
    >
      <h3 className="text-2xl font-bold text-center mb-8 text-gray-900">Our Core Values</h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {values.map((value, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white p-6 rounded-xl shadow-md border border-cyan-100 text-center hover:shadow-lg transition-all"
          >
            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full flex items-center justify-center text-white mx-auto mb-4">
              {value.icon}
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">{value.title}</h4>
            <p className="text-sm text-gray-600">{value.description}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// Leadership Team Component
const LeadershipTeam = () => {
  const team = [
    { name: "Dr. Sharma", role: "Chief Medical Officer", specialty: "Cardiology", exp: "25+ years" },
    { name: "Dr. Patel", role: "Head of Technology", specialty: "Health Informatics", exp: "15+ years" },
    { name: "Dr. Kumar", role: "Medical Director", specialty: "Internal Medicine", exp: "30+ years" },
    { name: "Ms. Reddy", role: "Patient Experience", specialty: "Healthcare Management", exp: "12+ years" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="mt-12"
    >
      <h3 className="text-2xl font-bold text-center mb-8 text-gray-900">Our Leadership Team</h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {team.map((member, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="bg-white p-4 rounded-xl shadow-md border border-cyan-100 text-center"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-teal-500 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-3">
              {member.name.split(' ').map(n => n[0]).join('')}
            </div>
            <h4 className="font-semibold text-gray-900">{member.name}</h4>
            <p className="text-sm text-teal-600 mb-1">{member.role}</p>
            <p className="text-xs text-gray-600">{member.specialty}</p>
            <p className="text-xs text-gray-500 mt-1">Experience: {member.exp}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// Services Carousel Component
const ServicesCarousel = ({ services, title }: { services: any[]; title: string }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerView = 3;

  const nextSlide = () => {
    setCurrentIndex((prev) => 
      prev + itemsPerView >= services.length ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => 
      prev === 0 ? Math.max(0, services.length - itemsPerView) : prev - 1
    );
  };

  const visibleServices = services.slice(currentIndex, currentIndex + itemsPerView);

  return (
    <div className="relative">
      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 bg-white border border-cyan-200 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 z-10 hover:bg-cyan-50"
      >
        <ChevronLeft className="w-5 h-5 text-teal-600" />
      </button>
      
      <button
        onClick={nextSlide}
        className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 bg-white border border-cyan-200 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 z-10 hover:bg-cyan-50"
      >
        <ChevronRight className="w-5 h-5 text-teal-600" />
      </button>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
        {visibleServices.map((service, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 border-0 bg-gradient-to-br from-white to-gray-50">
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
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Price</span>
                    <span className="font-bold text-teal-600">₹{service.price}</span>
                  </div>
                </div>
                <Button className="w-full mt-4 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white">
                  Book Service
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Dots Indicator */}
      <div className="flex justify-center space-x-2 mt-8">
        {[...Array(Math.ceil(services.length / itemsPerView))].map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index * itemsPerView)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              currentIndex === index * itemsPerView 
                ? 'bg-teal-600 scale-125' 
                : 'bg-cyan-200 hover:bg-cyan-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const HomePage: React.FC = () => {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [showAllSpecialties, setShowAllSpecialties] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [availability, setAvailability] = useState('Available');
  const [todayAppointments, setTodayAppointments] = useState(18);
  const [completedProcedures, setCompletedProcedures] = useState(12);
  const [systemPerformance, setSystemPerformance] = useState(99);
  const [activeNotifications, setActiveNotifications] = useState(3);
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [reportFilter, setReportFilter] = useState('all');
  const [insightSort, setInsightSort] = useState('risk-desc');

  const filteredSpecialties = showAllSpecialties ? allSpecialties : allSpecialties.slice(0, 12);

  const specialtyFilters = ['All', 'Popular', 'Cardiology', 'Neurology', 'Pediatrics', 'Surgery'];

  const handleAndroidDownload = () => {
    // Simulate Android app download
    alert("Redirecting to Google Play Store...");
    // In real implementation, this would link to actual Play Store URL
    window.open('https://play.google.com/store/apps/details?id=com.medinetplus.app', '_blank');
  };

  const servicesData = {
    consultation: [
      {
        title: "General Consultation",
        description: "Comprehensive patient evaluation and treatment planning",
        icon: "🩺",
        duration: "30-45 min",
        popularity: 95,
        rating: 4.8,
        price: 150
      },
      {
        title: "Specialty Consultation",
        description: "Expert evaluation for specific medical conditions",
        icon: "👨‍⚕️",
        duration: "45-60 min",
        popularity: 88,
        rating: 4.9,
        price: 200
      },
      {
        title: "Follow-up Visit",
        description: "Progress evaluation and treatment adjustment",
        icon: "📅",
        duration: "15-30 min",
        popularity: 92,
        rating: 4.7,
        price: 100
      },
      {
        title: "Emergency Consultation",
        description: "Immediate medical attention for urgent cases",
        icon: "🚨",
        duration: "20-40 min",
        popularity: 78,
        rating: 4.6,
        price: 250
      },
      {
        title: "Virtual Telemedicine",
        description: "Remote healthcare consultations via video",
        icon: "📱",
        duration: "25-35 min",
        popularity: 96,
        rating: 4.8,
        price: 120
      },
      {
        title: "Second Opinion",
        description: "Expert review and alternative perspectives",
        icon: "🔍",
        duration: "40-60 min",
        popularity: 85,
        rating: 4.9,
        price: 180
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
        price: 75
      },
      {
        title: "Imaging Orders",
        description: "Radiology and other imaging service coordination",
        icon: "📷",
        duration: "5 min",
        popularity: 88,
        rating: 4.6,
        price: 85
      },
      {
        title: "Diagnostic Review",
        description: "Expert analysis of test results and imaging",
        icon: "🔍",
        duration: "15-30 min",
        popularity: 94,
        rating: 4.9,
        price: 150
      },
      {
        title: "AI-Powered Analysis",
        description: "Advanced AI algorithms for diagnostic support",
        icon: "🤖",
        duration: "2-5 min",
        popularity: 89,
        rating: 4.8,
        price: 95
      },
      {
        title: "Genetic Testing",
        description: "DNA analysis and genetic risk assessment",
        icon: "🧬",
        duration: "10-15 min",
        popularity: 82,
        rating: 4.7,
        price: 300
      },
      {
        title: "Remote Monitoring",
        description: "Continuous patient data tracking and alerts",
        icon: "📊",
        duration: "Real-time",
        popularity: 91,
        rating: 4.8,
        price: 200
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
        price: 50
      },
      {
        title: "Procedure Coordination",
        description: "Scheduling and preparation for medical procedures",
        icon: "🏥",
        duration: "10-15 min",
        popularity: 87,
        rating: 4.7,
        price: 120
      },
      {
        title: "Therapy Planning",
        description: "Development of comprehensive treatment plans",
        icon: "📝",
        duration: "20-30 min",
        popularity: 93,
        rating: 4.8,
        price: 180
      },
      {
        title: "Rehabilitation Services",
        description: "Physical and occupational therapy coordination",
        icon: "💪",
        duration: "30-45 min",
        popularity: 84,
        rating: 4.6,
        price: 160
      },
      {
        title: "Surgical Planning",
        description: "Pre-operative assessment and surgical coordination",
        icon: "🔪",
        duration: "25-40 min",
        popularity: 89,
        rating: 4.8,
        price: 220
      },
      {
        title: "Chronic Care Management",
        description: "Long-term condition management and monitoring",
        icon: "❤️",
        duration: "20-35 min",
        popularity: 95,
        rating: 4.9,
        price: 140
      }
    ]
  };

  const tabs = [
    { id: 'consultation', label: 'Consultation', count: 6 },
    { id: 'diagnostics', label: 'Diagnostics', count: 6 },
    { id: 'treatment', label: 'Treatment', count: 6 }
  ];

  const performanceMetrics = [
    { metric: "Appointment Accuracy", value: 96, target: 95, trend: "up", icon: Target },
    { metric: "Response Time", value: 88, target: 90, trend: "stable", icon: Timer },
    { metric: "Treatment Success", value: 92, target: 90, trend: "up", icon: Crown }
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

  const filteredReports = mockReports.filter(report => 
    reportFilter === 'all' || report.status === reportFilter
  );

  const sortedInsights = [...mockInsights].sort((a, b) => {
    if (insightSort === 'risk-desc') {
      const riskOrder = { High: 3, Moderate: 2, Low: 1 };
      return riskOrder[b.risk] - riskOrder[a.risk];
    } else if (insightSort === 'risk-asc') {
      const riskOrder = { High: 3, Moderate: 2, Low: 1 };
      return riskOrder[a.risk] - riskOrder[b.risk];
    }
    return 0;
  });

  const handleDictateNote = () => {
    setVoiceRecording(!voiceRecording);
    if (!voiceRecording) {
      setTimeout(() => {
        setVoiceNote("Patient reports persistent cough and fever for 3 days. Lung auscultation reveals mild wheezing. Vital signs: BP 120/80, HR 88, Temp 38.2°C. Recommended: Chest X-ray, CBC test, and symptomatic treatment.");
        setVoiceRecording(false);
      }, 3000);
    }
  };

  const handleAvailabilityChange = (status: string) => {
    setAvailability(status);
  };

  return (
    <div className="min-h-screen flex flex-col bg-cyan-50 pb-16 md:pb-0">
      <Navbar />
      <AICounselingBot />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-cyan-500 to-teal-600 text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex justify-center mb-4">
                <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 border border-white/20">
                  <Sparkles className="h-4 w-4 text-yellow-300" />
                  <span className="text-sm font-medium">AI-Powered Healthcare Platform</span>
                </div>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                India's Most Trusted <span className="text-cyan-200">Digital Healthcare</span> Platform
              </h1>
              <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto">
                40+ years of medical excellence combined with cutting-edge AI technology for comprehensive healthcare solutions.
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
            </motion.div>
          </div>
        </div>
      </section>

      {/* Availability Status */}
      <section className="py-6 bg-white/90 backdrop-blur-sm shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-4">
                <Stethoscope className="h-6 w-6 text-teal-600" />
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
                  <Bell className="h-4 w-4 text-teal-600" />
                  <span className="text-sm font-medium">Notifications:</span>
                  <Badge variant="outline" className="text-xs">{activeNotifications}</Badge>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Select value={availability} onValueChange={handleAvailabilityChange}>
                <SelectTrigger className="w-48 border-gray-300 focus:ring-teal-500 bg-white/80 backdrop-blur-sm">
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

      {/* Enhanced Healthcare Excellence in Numbers Section */}
      <section className="py-20 bg-gradient-to-br from-cyan-50 via-white to-teal-50 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-20 h-20 bg-teal-400 rounded-full blur-xl"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-cyan-400 rounded-full blur-xl"></div>
          <div className="absolute bottom-20 left-1/4 w-24 h-24 bg-teal-300 rounded-full blur-xl"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 bg-cyan-300 rounded-full blur-xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
              Healthcare <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-teal-600">Excellence</span> in Numbers
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Trusted by millions of Indians with proven results and cutting-edge technology
            </p>
          </motion.div>
          
          {/* Enhanced Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {excellenceMetrics.map((metric, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ 
                  duration: 0.6, 
                  delay: index * 0.1,
                  type: "spring",
                  stiffness: 100
                }}
                viewport={{ once: true }}
                whileHover={{ 
                  y: -5,
                  scale: 1.02,
                  transition: { duration: 0.2 }
                }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
                <div className="relative bg-white rounded-xl shadow-lg border border-cyan-100 p-6 text-center hover:shadow-xl transition-all duration-300">
                  {/* Animated Icon Background */}
                  <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-br ${metric.gradient} rounded-full opacity-5 transform translate-x-4 -translate-y-4`}></div>
                  
                  <div className="relative z-10">
                    <div className="text-4xl mb-3 transform group-hover:scale-110 transition-transform duration-300">
                      {metric.icon}
                    </div>
                    <div className={`text-3xl font-bold bg-gradient-to-r ${metric.gradient} bg-clip-text text-transparent mb-2`}>
                      {metric.value}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {metric.label}
                    </h3>
                    <p className="text-sm text-gray-500 mb-2">
                      {metric.description}
                    </p>
                    <div className={`text-xs font-semibold ${
                      metric.trendUp ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {metric.trend} {metric.trendUp ? '↗' : '↘'}
                    </div>
                  </div>
                  
                  {/* Progress Bar Effect */}
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-teal-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* New Interactive Components Grid */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            <LiveHealthStats />
            <HealthImpactStories />
          </div>

          {/* Additional Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 text-center"
          >
            {[
              { value: '99.2%', label: 'Accuracy Rate' },
              { value: '<15min', label: 'Avg. Response Time' },
              { value: '24/7', label: 'Service Availability' },
              { value: '50+', label: 'Insurance Partners' }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-lg font-bold text-teal-600">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Android App Section */}
      <section className="py-20 bg-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  Download Our <span className="text-teal-600">Android App</span>
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  Get complete healthcare services right on your Android device. Book appointments, consult doctors, manage health records, and more - all in one app.
                </p>
                
                {/* App Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {appStats.map((stat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-2xl font-bold text-teal-600">{stat.value}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* App Features */}
              <div className="space-y-4">
                {androidAppFeatures.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-start space-x-4"
                  >
                    <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                      <p className="text-gray-600">{feature.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Download Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAndroidDownload}
                  className="flex items-center justify-center gap-3 bg-teal-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-teal-700 transition-colors shadow-lg"
                >
                  <Download className="w-5 h-5" />
                  Download for Android
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowQRCode(!showQRCode)}
                  className="flex items-center justify-center gap-3 bg-white text-teal-600 border border-teal-600 px-8 py-4 rounded-lg font-semibold hover:bg-teal-50 transition-colors"
                >
                  <QrCode className="w-5 h-5" />
                  Scan QR Code
                </motion.button>
              </div>

              {/* QR Code Modal */}
              {showQRCode && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                  onClick={() => setShowQRCode(false)}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-8 rounded-2xl text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <h3 className="text-xl font-bold mb-4 text-gray-900">Scan to Download</h3>
                    <div className="bg-white p-4 rounded-lg border-2 border-teal-600 mb-4">
                      {/* Placeholder for QR Code */}
                      <div className="w-64 h-64 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg flex items-center justify-center">
                        <div className="text-white text-center">
                          <QrCode className="w-16 h-16 mx-auto mb-2" />
                          <p className="text-sm">Medinet+ Android App</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">
                      Scan this QR code with your phone camera to download the app
                    </p>
                    <button
                      onClick={() => setShowQRCode(false)}
                      className="text-teal-600 hover:text-teal-700 font-medium"
                    >
                      Close
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </motion.div>

            {/* Right Content - App Screenshots */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative max-w-md mx-auto">
                {/* Android Phone Frame */}
                <div className="relative bg-gray-800 rounded-[40px] p-4 shadow-2xl">
                  <div className="bg-gray-900 rounded-[32px] overflow-hidden">
                    {/* App Screenshot Carousel */}
                    <div className="relative h-96 bg-gradient-to-br from-cyan-400 to-teal-500">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-white text-center">
                          <SmartphoneIcon className="w-16 h-16 mx-auto mb-4" />
                          <h3 className="text-xl font-bold">Medinet+ App</h3>
                          <p className="text-sm opacity-90">Your Health Companion</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Phone Details */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-20 h-1 bg-gray-700 rounded-full"></div>
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-10 h-10 bg-gray-700 rounded-full"></div>
                </div>

                {/* Floating Elements */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -top-4 -right-4 bg-teal-500 text-white p-3 rounded-lg shadow-lg"
                >
                  <div className="text-center">
                    <div className="flex items-center gap-1 mb-1">
                      <Star className="w-3 h-3 fill-current" />
                      <span className="text-sm font-bold">4.8</span>
                    </div>
                    <div className="text-xs">Play Store</div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                  className="absolute -bottom-4 -left-4 bg-cyan-500 text-white p-3 rounded-lg shadow-lg"
                >
                  <div className="text-center">
                    <div className="text-sm font-bold">10M+</div>
                    <div className="text-xs">Downloads</div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Medical Services Section with Carousel */}
      <section className="py-20 bg-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
              Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-teal-600">Medical Services</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive healthcare services powered by AI for seamless patient care and clinical excellence
            </p>
          </motion.div>
          
          <Tabs defaultValue="consultation" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-white/90 backdrop-blur-sm rounded-xl p-1 mb-8">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="relative py-3 text-sm font-medium transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-teal-600 data-[state=active]:text-white rounded-lg"
                >
                  {tab.label}
                  <Badge variant="secondary" className="ml-2 text-xs bg-white/20">
                    {tab.count}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>
            
            <TabsContent value="consultation">
              <ServicesCarousel services={servicesData.consultation} title="Consultation Services" />
            </TabsContent>
            
            <TabsContent value="diagnostics">
              <ServicesCarousel services={servicesData.diagnostics} title="Diagnostic Services" />
            </TabsContent>
            
            <TabsContent value="treatment">
              <ServicesCarousel services={servicesData.treatment} title="Treatment Services" />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Performance Metrics Section */}
      <section className="py-12 bg-white/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {performanceMetrics.map((metric, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="p-6 bg-gradient-to-br from-cyan-500 to-teal-600 text-white rounded-xl shadow-lg"
              >
                <div className="flex items-center justify-between mb-4">
                  <metric.icon className="h-8 w-8" />
                  <div className="text-2xl font-bold">{metric.value}%</div>
                </div>
                <h3 className="text-lg font-semibold mb-2">{metric.metric}</h3>
                <Progress value={metric.value} className="h-2 bg-white/20">
                  <div className="h-full rounded-full bg-white" style={{ width: `${metric.value}%` }} />
                </Progress>
                <div className="flex justify-between mt-2 text-sm">
                  <span>Target: {metric.target}%</span>
                  <span className="flex items-center">
                    {metric.trend === "up" && <TrendingUp className="h-4 w-4 mr-1" />}
                    {metric.trend === "stable" && <Minus className="h-4 w-4 mr-1" />}
                    {metric.value >= metric.target ? 'On Track' : 'Needs Focus'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Insights & Reports Section */}
      <section className="py-20 bg-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* AI-Powered Patient Insights */}
            <Card className="border-0 bg-white/90 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center text-2xl">
                    <Brain className="h-6 w-6 mr-2 text-teal-600" />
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
                      className="p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border hover:shadow-md transition-shadow group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <p className="font-medium group-hover:text-teal-600 transition-colors">{insight.patient}</p>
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

            {/* AI Report Management */}
            <Card className="border-0 bg-white/90 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center text-2xl">
                    <FileText className="h-6 w-6 mr-2 text-teal-600" />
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
                      className="p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border hover:shadow-md transition-shadow group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium group-hover:text-teal-600 transition-colors">{report.patient}</p>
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
          </div>

          {/* Clinical Voice Notes */}
          <div className="mt-8">
            <Card className="border-0 bg-white/90 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-2xl">
                  <Mic className="h-6 w-6 mr-2 text-teal-600" />
                  Clinical Voice Notes
                </CardTitle>
                <CardDescription>AI-powered voice dictation for clinical documentation</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className={`w-full ${
                    voiceRecording 
                      ? 'bg-red-600 hover:bg-red-700 animate-pulse' 
                      : 'bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700'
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
      </section>

      {/* Why Choose Medinet+ Section with AI Integration */}
      <section className="py-20 bg-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Why Choose <span className="text-teal-600">Medinet+</span>?
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
              Experience healthcare that puts you first with our innovative solutions
            </p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: '🤖',
                title: 'AI Integration',
                description: 'Smart algorithms for accurate diagnosis and personalized treatment plans'
              },
              {
                icon: '🔒',
                title: '100% Secure',
                description: 'HIPAA compliant platform with military-grade encryption'
              },
              {
                icon: '⚡',
                title: 'Instant Access',
                description: 'Connect with doctors in under 15 minutes, 24/7'
              },
              {
                icon: '💰',
                title: 'Affordable Care',
                description: 'Accessible, high-quality healthcare designed to be affordable for everyone'
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-cyan-100"
              >
                <span className="text-4xl mb-4 block">{item.icon}</span>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Improved Specialties Section with Filters */}
      <section className="py-20 bg-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              100+ Medical <span className="text-teal-600">Specialties</span>
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
              Access top specialists across every medical field
            </p>
          </motion.div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {specialtyFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedSpecialty(filter)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedSpecialty === filter
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'bg-white text-gray-700 border border-cyan-200 hover:bg-cyan-50'
                }`}
              >
                {filter}
              </button>
            ))}
            <button className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-cyan-200 rounded-full text-sm font-medium hover:bg-cyan-50 transition-all">
              <Filter className="w-4 h-4" />
              More Filters
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
            {filteredSpecialties.map((specialty, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                viewport={{ once: true }}
                className="bg-white p-4 rounded-lg shadow-sm text-center hover:shadow-md transition-shadow cursor-pointer border border-cyan-100 hover:border-teal-300"
              >
                <span className="text-sm font-medium text-gray-700">{specialty}</span>
              </motion.div>
            ))}
          </div>

          <div className="text-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAllSpecialties(!showAllSpecialties)}
              className="bg-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-700 transition-colors flex items-center gap-2 mx-auto"
            >
              {showAllSpecialties ? 'Show Less Specialties' : 'View All Specialties'}
              <Filter className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </section>

      {/* Enhanced Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-cyan-50 to-teal-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Real Stories, <span className="text-teal-600">Real Results</span>
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
              Discover how Medinet+ transformed lives with personalized healthcare solutions
            </p>
          </motion.div>

          <TestimonialsCarousel />
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Choose Your <span className="text-teal-600">Healthcare Plan</span>
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
              Flexible pricing options to suit your healthcare needs and budget
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`relative bg-white rounded-2xl shadow-lg p-8 border ${
                  plan.popular ? 'ring-2 ring-teal-500 scale-105 border-teal-200' : 'border-cyan-100'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-teal-500 text-white px-4 py-2 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-teal-600">{plan.price}</span>
                    <span className="text-gray-500 ml-2">/{plan.period}</span>
                  </div>
                </div>
                
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced About Us Section */}
      <section className="py-20 bg-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold tracking-tighter text-gray-900 mb-4">
              ABOUT US
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Transforming healthcare through innovation, compassion, and technology
            </p>
          </motion.div>
          
          {/* Mission & Vision */}
          <MissionVision />
          
          {/* Core Values */}
          <CoreValues />

          {/* Technology & Leadership Grid - Full Width Journey Section */}
          <div className="w-full mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="bg-white rounded-lg shadow-md border border-cyan-200 overflow-hidden w-full"
            >
              <div className="bg-gradient-to-r from-cyan-500 to-teal-600 px-8 py-5">
                <h3 className="text-2xl font-bold text-white">Our Journey</h3>
              </div>
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    { year: '2020', event: 'Founded with vision to democratize healthcare' },
                    { year: '2021', event: 'Launched AI-powered diagnosis platform' },
                    { year: '2022', event: 'Reached 1 million happy patients' },
                    { year: '2023', event: 'Expanded to 200+ cities across India' },
                    { year: '2024', event: 'Introduced Medinet+ ProHealth plans' }
                  ].map((milestone, index) => (
                    <div key={index} className="flex flex-col items-center text-center p-4 bg-gray-50 rounded-lg hover:shadow-md transition-shadow">
                      <span className="inline-block bg-teal-100 text-teal-700 px-4 py-2 rounded-md text-lg font-bold mb-3">
                        {milestone.year}
                      </span>
                      <p className="text-gray-700 text-sm">{milestone.event}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Leadership Team */}
          <LeadershipTeam />

          {/* Final Impact Statement */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mt-16 bg-gradient-to-r from-cyan-500 to-teal-600 text-white rounded-2xl p-8 shadow-lg"
          >
            <Award className="w-12 h-12 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-4">Making Healthcare Accessible to All</h3>
            <p className="text-lg opacity-90 max-w-2xl mx-auto">
              Through our innovative platform, we've reduced healthcare costs by 40% and improved 
              patient outcomes by 65% across rural and urban India. Join us in our mission to 
              transform healthcare for millions.
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
      
      {/* Bottom Navigation Bar */}
      <BottomNavbar />
    </div>
  );
};

export default HomePage;