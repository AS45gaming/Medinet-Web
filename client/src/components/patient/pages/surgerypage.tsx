import { useState, useEffect } from "react";
import { Layout } from "../pages/Layout";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  MapPin,
  Phone,
  Mail,
  Clock,
  Award,
  Users,
  Shield,
  Calendar,
  ArrowRight,
  CheckCircle,
  Play,
  Heart,
  TrendingUp,
  ArrowLeft,
  Search,
  Filter,
  Building,
  Stethoscope,
  DollarSign,
  ThumbsUp,
  BookOpen,
  PhoneCall,
  FileText,
  ChevronDown,
  ChevronUp,
  X,
  Eye,
  Bed,
  Scissors,
  Zap,
  AlertTriangle,
  Calendar as CalendarIcon,
  UserCheck,
  TrendingUp as TrendingUpIcon,
  Clock as ClockIcon,
  Activity,
  Shield as ShieldIcon,
} from "lucide-react";

const SurgeryPage = () => {
  const [selectedCity, setSelectedCity] = useState("Bangalore");
  const [selectedSurgery, setSelectedSurgery] = useState("");
  const [selectedHospital, setSelectedHospital] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState("surgeries");
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [compareHospitals, setCompareHospitals] = useState([]);
  const [showAllCities, setShowAllCities] = useState(false);
  const [showAllSurgeons, setShowAllSurgeons] = useState(false);
  const [showAllHospitals, setShowAllHospitals] = useState(false);
  const [costEstimate, setCostEstimate] = useState({});
  const [riskData, setRiskData] = useState({});
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [selectedSurgeon, setSelectedSurgeon] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  // 50+ Major Indian Cities (unchanged)
  const cities = [
    "Bangalore",
    "Delhi",
    "Mumbai",
    "Hyderabad",
    "Chennai",
    "Kolkata",
    "Pune",
    "Ahmedabad",
    "Jaipur",
    "Surat",
    "Lucknow",
    "Kanpur",
    "Nagpur",
    "Patna",
    "Indore",
    "Thane",
    "Bhopal",
    "Visakhapatnam",
    "Vadodara",
    "Firozabad",
    "Ludhiana",
    "Rajkot",
    "Agra",
    "Siliguri",
    "Nashik",
    "Faridabad",
    "Patiala",
    "Meerut",
    "Kalyan-Dombivli",
    "Vasai-Virar",
    "Varanasi",
    "Srinagar",
    "Aurangabad",
    "Dhanbad",
    "Amritsar",
    "Navi Mumbai",
    "Allahabad",
    "Ranchi",
    "Howrah",
    "Coimbatore",
    "Jabalpur",
    "Gwalior",
    "Vijayawada",
    "Jodhpur",
    "Madurai",
    "Raipur",
    "Kota",
    "Guwahati",
    "Chandigarh",
    "Solapur",
  ];

  // Enhanced Filters
  const filters = [
    { id: "govt", label: "Govt Hospitals", icon: Building },
    { id: "private", label: "Private Hospitals", icon: Building },
    { id: "multispecialty", label: "Multispecialty", icon: Stethoscope },
    { id: "nearby", label: "Nearby", icon: MapPin },
    { id: "cashless", label: "Cashless Options", icon: DollarSign },
    { id: "emergency", label: "24/7 Emergency", icon: Clock },
    { id: "icu", label: "ICU Facilities", icon: Bed },
    { id: "surgery", label: "Surgery Specialists", icon: Scissors },
  ];

  // Enhanced Popular Surgeries with Hospital Data
  const popularSurgeries = [
    {
      id: 1,
      name: "Cataract Surgery",
      description: "Advanced phacoemulsification technique for clear vision",
      price: "₹20,000 - ₹50,000",
      duration: "30 mins",
      recovery: "1-2 days",
      popularity: 98,
      icon: "👁️",
      category: "Ophthalmology",
      successRate: "99%",
      hospitals: [
        {
          name: "Narayana Nethralaya",
          rating: 4.8,
          price: "₹25,000",
          location: "Bangalore",
        },
        {
          name: "AIIMS Delhi",
          rating: 4.9,
          price: "Free - ₹10,000",
          location: "Delhi",
        },
        {
          name: "Sankara Eye Hospital",
          rating: 4.7,
          price: "₹22,000",
          location: "Chennai",
        },
      ],
    },
    {
      id: 2,
      name: "Knee Replacement",
      description: "Total knee replacement with robotic assistance",
      price: "₹2,50,000 - ₹4,00,000",
      duration: "2-3 hours",
      recovery: "4-6 weeks",
      popularity: 92,
      icon: "🦵",
      category: "Orthopedics",
      successRate: "95%",
      hospitals: [
        {
          name: "Apollo Hospitals",
          rating: 4.8,
          price: "₹3,50,000",
          location: "Delhi",
        },
        {
          name: "Fortis Hospital",
          rating: 4.7,
          price: "₹3,00,000",
          location: "Mumbai",
        },
        {
          name: "Manipal Hospitals",
          rating: 4.6,
          price: "₹2,80,000",
          location: "Bangalore",
        },
      ],
    },
    {
      id: 3,
      name: "Gallbladder Removal",
      description: "Laparoscopic cholecystectomy - minimally invasive",
      price: "₹75,000 - ₹1,20,000",
      duration: "1-2 hours",
      recovery: "1-2 weeks",
      popularity: 88,
      icon: "🩺",
      category: "General Surgery",
      successRate: "98%",
      hospitals: [
        {
          name: "Max Healthcare",
          rating: 4.5,
          price: "₹85,000",
          location: "Delhi",
        },
        {
          name: "Columbia Asia",
          rating: 4.4,
          price: "₹75,000",
          location: "Pune",
        },
        {
          name: "KIMS Hospitals",
          rating: 4.3,
          price: "₹70,000",
          location: "Hyderabad",
        },
      ],
    },
    {
      id: 4,
      name: "C-Section",
      description: "Safe and planned cesarean delivery",
      price: "₹50,000 - ₹80,000",
      duration: "1 hour",
      recovery: "4-6 weeks",
      popularity: 95,
      icon: "👶",
      category: "Gynecology",
      successRate: "99%",
      hospitals: [
        {
          name: "Fortis La Femme",
          rating: 4.8,
          price: "₹65,000",
          location: "Delhi",
        },
        {
          name: "Cloudnine Hospitals",
          rating: 4.9,
          price: "₹75,000",
          location: "Bangalore",
        },
        {
          name: "Apollo Cradle",
          rating: 4.7,
          price: "₹60,000",
          location: "Chennai",
        },
      ],
    },
    {
      id: 5,
      name: "Heart Bypass",
      description: "Coronary artery bypass grafting surgery",
      price: "₹3,50,000 - ₹5,00,000",
      duration: "3-6 hours",
      recovery: "6-8 weeks",
      popularity: 90,
      icon: "❤️",
      category: "Cardiac Surgery",
      successRate: "96%",
      hospitals: [
        {
          name: "Apollo Hospitals",
          rating: 4.9,
          price: "₹4,50,000",
          location: "Chennai",
        },
        {
          name: "Fortis Escorts",
          rating: 4.8,
          price: "₹4,20,000",
          location: "Delhi",
        },
        {
          name: "Narayana Health",
          rating: 4.7,
          price: "₹3,80,000",
          location: "Bangalore",
        },
      ],
    },
    {
      id: 6,
      name: "Hernia Repair",
      description: "Laparoscopic hernia mesh repair",
      price: "₹45,000 - ₹80,000",
      duration: "1-2 hours",
      recovery: "2-3 weeks",
      popularity: 85,
      icon: "🦵",
      category: "General Surgery",
      successRate: "97%",
      hospitals: [
        {
          name: "Jaslok Hospital",
          rating: 4.6,
          price: "₹55,000",
          location: "Mumbai",
        },
        {
          name: "Medanta Hospital",
          rating: 4.7,
          price: "₹65,000",
          location: "Delhi",
        },
        {
          name: "Global Hospitals",
          rating: 4.5,
          price: "₹50,000",
          location: "Hyderabad",
        },
      ],
    },
    {
      id: 7,
      name: "Angioplasty",
      description: "Cardiac stent placement procedure",
      price: "₹1,50,000 - ₹3,00,000",
      duration: "1-2 hours",
      recovery: "3-5 days",
      popularity: 89,
      icon: "💓",
      category: "Cardiology",
      successRate: "98%",
      hospitals: [
        {
          name: "AIIMS Delhi",
          rating: 4.9,
          price: "Free - ₹50,000",
          location: "Delhi",
        },
        {
          name: "Apollo Hospitals",
          rating: 4.8,
          price: "₹2,20,000",
          location: "Mumbai",
        },
        {
          name: "Kauvery Hospital",
          rating: 4.6,
          price: "₹1,80,000",
          location: "Chennai",
        },
      ],
    },
    {
      id: 8,
      name: "Spinal Fusion",
      description: "Advanced spinal surgery for back pain",
      price: "₹4,00,000 - ₹6,00,000",
      duration: "3-5 hours",
      recovery: "3-6 months",
      popularity: 87,
      icon: "🦴",
      category: "Neurosurgery",
      successRate: "94%",
      hospitals: [
        {
          name: "NIMHANS",
          rating: 4.8,
          price: "Free - ₹1,00,000",
          location: "Bangalore",
        },
        {
          name: "Kokilaben Hospital",
          rating: 4.7,
          price: "₹4,50,000",
          location: "Mumbai",
        },
        {
          name: "BLK Hospital",
          rating: 4.6,
          price: "₹4,20,000",
          location: "Delhi",
        },
      ],
    },
  ];

  // Surgery Categories with updated icons
  const surgeryCategories = [
    {
      name: "General Surgery",
      procedures: ["Appendectomy", "Gallbladder", "Hernia", "Thyroid"],
      icon: "⚕️",
      count: 25,
      color: "blue",
    },
    {
      name: "Orthopedic Surgery",
      procedures: ["Knee Replacement", "Hip Replacement", "Spine Surgery"],
      icon: "🦴",
      count: 18,
      color: "green",
    },
    {
      name: "Cardiac Surgery",
      procedures: ["Bypass Surgery", "Valve Replacement", "Angioplasty"],
      icon: "❤️",
      count: 12,
      color: "red",
    },
    {
      name: "Neurosurgery",
      procedures: ["Brain Tumor", "Spinal Surgery", "Craniotomy"],
      icon: "🧠",
      count: 8,
      color: "purple",
    },
    {
      name: "ENT Surgery",
      procedures: ["Tonsillectomy", "Sinus Surgery", "Cochlear Implant"],
      icon: "👂",
      count: 15,
      color: "orange",
    },
    {
      name: "Gynecology Surgery",
      procedures: ["C-Section", "Hysterectomy", "Ovarian Cyst"],
      icon: "👩",
      count: 20,
      color: "pink",
    },
    {
      name: "Urology Surgery",
      procedures: ["Kidney Stone", "Prostate", "Circumcision"],
      icon: "💧",
      count: 14,
      color: "cyan",
    },
    {
      name: "Plastic Surgery",
      procedures: ["Rhinoplasty", "Liposuction", "Breast Augmentation"],
      icon: "🎭",
      count: 10,
      color: "yellow",
    },
    {
      name: "Gastro Surgery",
      procedures: ["Gallbladder", "Appendectomy", "Bariatric"],
      icon: "🌮",
      count: 16,
      color: "teal",
    },
    {
      name: "Pediatric Surgery",
      procedures: ["Circumcision", "Hernia", "Appendectomy"],
      icon: "👶",
      count: 9,
      color: "indigo",
    },
  ];

  // Generate 100+ Hospitals Data (unchanged)
  const generateHospitals = () => {
    const hospitalNames = [
      "Apollo",
      "Fortis",
      "Max",
      "Manipal",
      "Medanta",
      "Narayana",
      "Kokilaben",
      "Artemis",
      "Columbia Asia",
      "Rainbow",
      "Global",
      "Wockhardt",
      "Lilavati",
      "Breach Candy",
      "Jaslok",
      "Ruby Hall",
      "Christian Medical",
      "AIIMS",
      "Sir Ganga Ram",
      "Kailash",
      "BLK",
      "Batra",
      "Pushpawati",
      "Amri",
      "Peerless",
      "AMRI",
      "Narayana Hrudayalaya",
      "Sri Ramachandra",
      "Kovai Medical",
      "Care",
      "Yashoda",
      "KIMS",
      "Continental",
      "Aster",
      "Zydus",
      "Sterling",
      "Sahyadri",
      "Deenanath",
      "Aditya Birla",
      "Jupiter",
      "HN Reliance",
      "Bombay Hospital",
      "Saifee",
      "Nanavati",
    ];

    const cities = [
      "Bangalore",
      "Delhi",
      "Mumbai",
      "Hyderabad",
      "Chennai",
      "Kolkata",
      "Pune",
      "Ahmedabad",
    ];
    const types = ["private", "govt", "trust"];

    return Array.from({ length: 100 }, (_, index) => {
      const city = cities[Math.floor(Math.random() * cities.length)];
      const type = types[Math.floor(Math.random() * types.length)];
      const isPrivate = type === "private";

      return {
        id: index + 1,
        name: `${
          hospitalNames[Math.floor(Math.random() * hospitalNames.length)]
        } Hospitals ${city}`,
        type: type,
        multispecialty: Math.random() > 0.2,
        rating: (4 + Math.random() * 0.8).toFixed(1),
        reviews: Math.floor(Math.random() * 2000) + 500,
        surgeons: Math.floor(Math.random() * 80) + 20,
        priceRange: isPrivate
          ? `₹${Math.floor(Math.random() * 50000) + 50000} - ₹${
              Math.floor(Math.random() * 800000) + 200000
            }`
          : `Free - ₹${Math.floor(Math.random() * 100000) + 50000}`,
        facilities: [
          "ICU",
          "Operation Theater",
          "Pharmacy",
          "Emergency",
          "Ambulance",
        ].slice(0, 3 + Math.floor(Math.random() * 3)),
        cashless: isPrivate,
        location: city,
        established: 1900 + Math.floor(Math.random() * 120),
        accreditation: isPrivate ? "NABH, JCI" : "NABH",
        specialties: [
          "Cardiology",
          "Orthopedics",
          "Neurology",
          "Oncology",
        ].slice(0, 2 + Math.floor(Math.random() * 3)),
        image: "🏥",
        contact: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        emergency: true,
      };
    });
  };

  const hospitals = generateHospitals();

  // Enhanced Surgeons Directory with Availability and Booking Details
  const surgeons = [
    {
      id: 1,
      name: "Dr. Rajesh Kumar",
      specialty: "Cardiac Surgery",
      experience: 15,
      hospital: "Apollo Hospitals",
      rating: 4.8,
      procedures: 1200,
      location: "Bangalore",
      education: "MBBS, MS, MCh",
      image: "👨‍⚕️",
      availability: [
        { date: "Today", time: "2:00 PM - 4:00 PM", type: "Consultation" },
        { date: "Tomorrow", time: "10:00 AM - 12:00 PM", type: "Follow-up" },
      ],
      nextAvailable: "2 hours",
      verified: true,
      languages: ["English", "Hindi", "Kannada"],
      expertise: ["Bypass Surgery", "Valve Replacement", "Angioplasty"],
      consultationFee: "₹1500",
      yearsExperience: 15,
      successRate: "96%",
      patientStories: 45,
    },
    {
      id: 2,
      name: "Dr. Priya Sharma",
      specialty: "Orthopedic Surgery",
      experience: 12,
      hospital: "Fortis Hospital",
      rating: 4.7,
      procedures: 850,
      location: "Mumbai",
      education: "MBBS, MS, DNB",
      image: "👩‍⚕️",
      availability: [
        { date: "Tomorrow", time: "10:00 AM - 1:00 PM", type: "Consultation" },
        { date: "Day after", time: "3:00 PM - 5:00 PM", type: "Consultation" },
      ],
      nextAvailable: "1 day",
      verified: true,
      languages: ["English", "Hindi", "Marathi"],
      expertise: ["Knee Replacement", "Hip Surgery", "Arthroscopy"],
      consultationFee: "₹1200",
      yearsExperience: 12,
      successRate: "95%",
      patientStories: 32,
    },
    {
      id: 3,
      name: "Dr. Amit Patel",
      specialty: "Neurosurgery",
      experience: 18,
      hospital: "AIIMS Delhi",
      rating: 4.9,
      procedures: 1500,
      location: "Delhi",
      education: "MBBS, MS, MCh",
      image: "👨‍⚕️",
      availability: [
        { date: "Today", time: "4:00 PM - 6:00 PM", type: "Consultation" },
        {
          date: "Tomorrow",
          time: "11:00 AM - 2:00 PM",
          type: "Surgery Discussion",
        },
      ],
      nextAvailable: "3 hours",
      verified: true,
      languages: ["English", "Hindi"],
      expertise: ["Brain Tumor", "Spinal Surgery", "Craniotomy"],
      consultationFee: "₹2000",
      yearsExperience: 18,
      successRate: "98%",
      patientStories: 67,
    },
    {
      id: 4,
      name: "Dr. Sunita Reddy",
      specialty: "Gynecology",
      experience: 10,
      hospital: "Kolkata Medical College",
      rating: 4.6,
      procedures: 700,
      location: "Kolkata",
      education: "MBBS, MD, DGO",
      image: "👩‍⚕️",
      availability: [
        { date: "Today", time: "11:00 AM - 1:00 PM", type: "Consultation" },
        { date: "Tomorrow", time: "9:00 AM - 11:00 AM", type: "Consultation" },
      ],
      nextAvailable: "30 mins",
      verified: true,
      languages: ["English", "Hindi", "Bengali"],
      expertise: ["C-Section", "Hysterectomy", "Laparoscopy"],
      consultationFee: "₹1000",
      yearsExperience: 10,
      successRate: "99%",
      patientStories: 28,
    },
    {
      id: 5,
      name: "Dr. Vikram Singh",
      specialty: "Urology",
      experience: 14,
      hospital: "Manipal Hospitals",
      rating: 4.7,
      procedures: 1100,
      location: "Bangalore",
      education: "MBBS, MS, MCh",
      image: "👨‍⚕️",
      availability: [
        { date: "Tomorrow", time: "3:00 PM - 6:00 PM", type: "Consultation" },
        { date: "Day after", time: "10:00 AM - 12:00 PM", type: "Follow-up" },
      ],
      nextAvailable: "1 day",
      verified: true,
      languages: ["English", "Hindi", "Kannada"],
      expertise: ["Kidney Stone", "Prostate Surgery", "Circumcision"],
      consultationFee: "₹1300",
      yearsExperience: 14,
      successRate: "97%",
      patientStories: 41,
    },
    {
      id: 6,
      name: "Dr. Anjali Mehta",
      specialty: "Ophthalmology",
      experience: 11,
      hospital: "Narayana Health",
      rating: 4.8,
      procedures: 950,
      location: "Delhi",
      education: "MBBS, MS, DNB",
      image: "👩‍⚕️",
      availability: [
        { date: "Today", time: "1:00 PM - 4:00 PM", type: "Consultation" },
        { date: "Tomorrow", time: "2:00 PM - 5:00 PM", type: "Surgery" },
      ],
      nextAvailable: "1 hour",
      verified: true,
      languages: ["English", "Hindi", "Punjabi"],
      expertise: ["Cataract", "LASIK", "Retina Surgery"],
      consultationFee: "₹800",
      yearsExperience: 11,
      successRate: "99%",
      patientStories: 56,
    },
  ];

  // Enhanced Cost Guide
  const costGuide = [
    {
      surgery: "Cataract Surgery",
      govt: "Free - ₹10,000",
      private: "₹20,000 - ₹50,000",
      premium: "₹60,000 - ₹1,00,000",
      insurance: "Covered",
      duration: "30 mins",
    },
    {
      surgery: "Knee Replacement",
      govt: "₹50,000 - ₹1,00,000",
      private: "₹2,00,000 - ₹4,00,000",
      premium: "₹5,00,000 - ₹8,00,000",
      insurance: "Covered",
      duration: "2-3 hours",
    },
    {
      surgery: "Heart Bypass",
      govt: "₹1,00,000 - ₹2,00,000",
      private: "₹3,00,000 - ₹5,00,000",
      premium: "₹6,00,000 - ₹10,00,000",
      insurance: "Covered",
      duration: "3-6 hours",
    },
    {
      surgery: "C-Section",
      govt: "Free - ₹20,000",
      private: "₹30,000 - ₹80,000",
      premium: "₹1,00,000 - ₹2,00,000",
      insurance: "Covered",
      duration: "1 hour",
    },
    {
      surgery: "Gallbladder Removal",
      govt: "₹15,000 - ₹30,000",
      private: "₹50,000 - ₹1,00,000",
      premium: "₹1,20,000 - ₹2,00,000",
      insurance: "Covered",
      duration: "1-2 hours",
    },
  ];

  // Process Steps
  const processSteps = [
    {
      step: 1,
      title: "Search for Surgery",
      description: "Find the right procedure from 100+ surgical options",
      icon: Search,
    },
    {
      step: 2,
      title: "Compare Hospitals",
      description: "Evaluate facilities, costs, and surgeon expertise",
      icon: Building,
    },
    {
      step: 3,
      title: "Book Appointment",
      description: "Schedule consultation or get instant cost estimate",
      icon: Calendar,
    },
  ];

  // Support Services
  const supportServices = [
    {
      title: "24/7 Helpline",
      description: "Round-the-clock medical assistance",
      icon: PhoneCall,
      contact: "+91 98765 43210",
    },
    {
      title: "Surgery Planning",
      description: "Complete treatment journey guidance",
      icon: BookOpen,
    },
    {
      title: "Insurance Support",
      description: "Cashless treatment & claim assistance",
      icon: FileText,
    },
    {
      title: "Cost Estimation",
      description: "Transparent pricing with no hidden costs",
      icon: DollarSign,
    },
  ];

  // FAQs
  const faqs = [
    {
      question: "Which hospital is best for heart surgery?",
      answer:
        "Top cardiac surgery hospitals include Apollo Hospitals, Fortis Escorts, and AIIMS. The best choice depends on your specific condition, budget, and location. We recommend consulting with multiple specialists before deciding.",
    },
    {
      question: "How to check surgery cost?",
      answer:
        "You can get instant cost estimates by selecting your procedure and preferred hospital type. Our cost calculator provides transparent pricing for government, private, and premium hospitals with insurance coverage details.",
    },
    {
      question: "Do government hospitals offer free surgeries?",
      answer:
        "Yes, most government hospitals provide free or highly subsidized surgeries under various health schemes. However, waiting times may be longer compared to private facilities.",
    },
    {
      question: "How do I verify surgeon credentials?",
      answer:
        "All surgeons listed on our platform are verified with proper medical council registrations. You can check their experience, specialization, and patient reviews before booking a consultation.",
    },
  ];

  // Risk Calculator Data
  const riskFactors = {
    age: { low: "Under 40", medium: "40-65", high: "Over 65" },
    bmi: { low: "Under 25", medium: "25-30", high: "Over 30" },
    smoking: {
      low: "Non-smoker",
      medium: "Former smoker",
      high: "Current smoker",
    },
    diabetes: { low: "No", medium: "Pre-diabetes", high: "Yes" },
    hypertension: { low: "No", medium: "Controlled", high: "Uncontrolled" },
  };

  // Testimonials Data
  const testimonials = [
    {
      id: 1,
      name: "Rahul Sharma",
      age: 45,
      surgery: "Knee Replacement",
      hospital: "Apollo Hospitals, Delhi",
      rating: 5,
      story:
        "After years of knee pain, I finally got my life back. The surgery was smooth and recovery was faster than expected.",
      image: "👨",
      duration: "6 months ago",
      improvement: "95% pain reduction",
    },
    {
      id: 2,
      name: "Priya Patel",
      age: 32,
      surgery: "Cataract Surgery",
      hospital: "AIIMS, Delhi",
      rating: 5,
      story:
        "The cataract surgery was quick and painless. I can see clearly now without glasses for the first time in 10 years!",
      image: "👩",
      duration: "3 months ago",
      improvement: "Perfect vision restored",
    },
    {
      id: 3,
      name: "Arun Kumar",
      age: 58,
      surgery: "Heart Bypass",
      hospital: "Fortis Escorts, Mumbai",
      rating: 4,
      story:
        "Excellent care from the cardiac team. Back to my morning walks and feeling stronger every day.",
      image: "👨",
      duration: "1 year ago",
      improvement: "Full active lifestyle",
    },
    {
      id: 4,
      name: "Sunita Reddy",
      age: 29,
      surgery: "C-Section",
      hospital: "Manipal Hospitals, Bangalore",
      rating: 5,
      story:
        "Safe and comfortable delivery experience. The team made me feel confident throughout the process.",
      image: "👩",
      duration: "8 months ago",
      improvement: "Healthy baby, smooth recovery",
    },
  ];

  // Surgery Cost Estimator Data
  const costEstimatorData = {
    "Cataract Surgery": { min: 20000, max: 100000, avg: 45000 },
    "Knee Replacement": { min: 150000, max: 500000, avg: 275000 },
    "Heart Bypass": { min: 250000, max: 800000, avg: 450000 },
    "C-Section": { min: 30000, max: 150000, avg: 65000 },
    "Gallbladder Removal": { min: 45000, max: 120000, avg: 75000 },
    "Hernia Repair": { min: 35000, max: 100000, avg: 55000 },
    Angioplasty: { min: 120000, max: 350000, avg: 200000 },
    "Spinal Fusion": { min: 300000, max: 800000, avg: 450000 },
  };

  const handleFilterToggle = (filterId) => {
    setSelectedFilters((prev) =>
      prev.includes(filterId)
        ? prev.filter((id) => id !== filterId)
        : [...prev, filterId]
    );
  };

  const handleCompareToggle = (hospitalId) => {
    setCompareHospitals((prev) =>
      prev.includes(hospitalId)
        ? prev.filter((id) => id !== hospitalId)
        : [...prev, hospitalId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  // Enhanced Booking Function
  const handleBookAppointment = (surgeon) => {
    setSelectedSurgeon(surgeon);
    setShowBookingModal(true);
  };

  const handleConfirmBooking = (timeSlot) => {
    // Simulate booking confirmation
    alert(`Appointment booked with ${selectedSurgeon.name} at ${timeSlot}`);
    setShowBookingModal(false);
    setSelectedSurgeon(null);
  };

  // Calculate Cost Estimate
  const calculateCostEstimate = (surgery, hospitalType) => {
    const baseCost = costEstimatorData[surgery];
    if (!baseCost) return null;

    let multiplier = 1;
    if (hospitalType === "govt") multiplier = 0.3;
    if (hospitalType === "premium") multiplier = 1.5;

    return {
      min: Math.round(baseCost.min * multiplier),
      max: Math.round(baseCost.max * multiplier),
      avg: Math.round(baseCost.avg * multiplier),
    };
  };

  // Calculate Risk Score
  const calculateRisk = (factors) => {
    let score = 0;
    Object.values(factors).forEach((factor) => {
      if (factor === "medium") score += 1;
      if (factor === "high") score += 2;
    });

    if (score <= 2)
      return { level: "Low", color: "green", percentage: "5-10%" };
    if (score <= 4)
      return { level: "Moderate", color: "yellow", percentage: "15-25%" };
    return { level: "High", color: "red", percentage: "30-40%" };
  };

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredSurgeries = popularSurgeries.filter(
    (surgery) =>
      surgery.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      surgery.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      surgery.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayedCities = showAllCities ? cities : cities.slice(0, 12);
  const displayedSurgeons = showAllSurgeons ? surgeons : surgeons.slice(0, 6);
  const displayedHospitals = showAllHospitals
    ? hospitals
    : hospitals.slice(0, 10);

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
        {/* Enhanced Hero Section with Search */}
        <div className="relative bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white py-20">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Find and Book Surgeries Across
                <span className="block bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
                  Trusted Hospitals
                </span>
              </h1>
              <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
                Compare 1000+ hospitals, transparent pricing, and expert
                surgeons for your surgical needs
              </p>
            </motion.div>

            {/* Search Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white rounded-2xl p-2 shadow-2xl">
                <div className="flex flex-col md:flex-row gap-2">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search by surgery, hospital, or specialty..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 text-gray-800 rounded-xl border-0 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="px-6 py-4 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all flex items-center gap-2"
                  >
                    <Filter className="w-5 h-5" />
                    Filters
                    {selectedFilters.length > 0 && (
                      <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                        {selectedFilters.length}
                      </span>
                    )}
                  </button>
                </div>

                {/* Quick Filters */}
                <AnimatePresence>
                  {showFilters && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-4 p-4 bg-gray-50 rounded-xl"
                    >
                      <div className="flex flex-wrap gap-2">
                        {filters.map((filter) => {
                          const Icon = filter.icon;
                          return (
                            <button
                              key={filter.id}
                              onClick={() => handleFilterToggle(filter.id)}
                              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                                selectedFilters.includes(filter.id)
                                  ? "bg-blue-600 text-white"
                                  : "bg-white text-gray-700 hover:bg-gray-100"
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              {filter.label}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Enhanced Consultation Form Section */}
        <section className="py-16 bg-gradient-to-br from-blue-900 to-indigo-900 text-white">
          <div className="container mx-auto px-4 max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <h2 className="text-4xl font-bold mb-4">
                Get Free Surgical Consultation
              </h2>
              <p className="text-blue-200 text-xl">
                Connect with top surgeons and hospitals across India
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-3xl shadow-2xl p-8"
            >
              {isSubmitted ? (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center bg-green-100 rounded-full p-4 mb-6">
                    <CheckCircle className="w-16 h-16 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Consultation Booked Successfully!
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Our medical coordinator will contact you within 30 minutes
                  </p>
                  <div className="bg-blue-50 p-4 rounded-xl inline-block">
                    <p className="text-sm text-gray-600">
                      For immediate assistance, call us at{" "}
                      <span className="text-blue-600 font-bold">
                        +91 98765 43210
                      </span>
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      Book Your Consultation
                    </h3>
                    <p className="text-gray-600">
                      Fill in your details for a free surgical consultation
                    </p>
                  </div>

                  {/* Enhanced City Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      Select Your City *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-4">
                      {displayedCities.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => setSelectedCity(city)}
                          className={`p-3 rounded-xl border-2 transition-all duration-200 text-left ${
                            selectedCity === city
                              ? "border-blue-500 bg-blue-50 shadow-md"
                              : "border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <MapPin
                                className={`w-3 h-3 ${
                                  selectedCity === city
                                    ? "text-blue-600"
                                    : "text-gray-600"
                                }`}
                              />
                            </div>
                            <span
                              className={`font-medium text-sm ${
                                selectedCity === city
                                  ? "text-blue-700"
                                  : "text-gray-700"
                              }`}
                            >
                              {city}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>

                    {cities.length > 12 && (
                      <button
                        type="button"
                        onClick={() => setShowAllCities(!showAllCities)}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                      >
                        {showAllCities
                          ? "Show Less Cities"
                          : `Show All ${cities.length} Cities`}
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            showAllCities ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {/* Enhanced Surgery Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-blue-600" />
                      Select Surgery Type *
                    </label>
                    <div className="relative">
                      <select
                        value={selectedSurgery}
                        onChange={(e) => setSelectedSurgery(e.target.value)}
                        className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-black appearance-none cursor-pointer"
                        required
                      >
                        <option value="" className="text-gray-400">
                          Choose a surgical procedure
                        </option>
                        {popularSurgeries.map((surgery) => (
                          <option
                            key={surgery.id}
                            value={surgery.name}
                            className="py-2"
                          >
                            {surgery.name} - {surgery.price} ({surgery.category}
                            )
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>

                    {/* Enhanced Quick Surgery Suggestions */}
                    {!selectedSurgery && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 mb-3">
                          Popular surgeries by category:
                        </p>
                        <div className="space-y-3">
                          {surgeryCategories.slice(0, 3).map((category) => (
                            <div key={category.name}>
                              <p className="text-xs font-semibold text-gray-500 mb-2">
                                {category.name}
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {popularSurgeries
                                  .filter((s) => s.category === category.name)
                                  .slice(0, 3)
                                  .map((surgery) => (
                                    <button
                                      key={surgery.id}
                                      type="button"
                                      onClick={() =>
                                        setSelectedSurgery(surgery.name)
                                      }
                                      className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                                    >
                                      <span>{surgery.icon}</span>
                                      {surgery.name}
                                    </button>
                                  ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Hospital Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Building className="w-4 h-4 text-blue-600" />
                      Preferred Hospital (Optional)
                    </label>
                    <div className="relative">
                      <select
                        value={selectedHospital}
                        onChange={(e) => setSelectedHospital(e.target.value)}
                        className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-black appearance-none cursor-pointer"
                      >
                        <option value="" className="text-gray-400">
                          Choose a preferred hospital
                        </option>
                        <optgroup label="Top Rated Hospitals">
                          {hospitals
                            .filter((h) => h.rating >= 4.5)
                            .slice(0, 10)
                            .map((hospital) => (
                              <option key={hospital.id} value={hospital.name}>
                                {hospital.name} ⭐{hospital.rating} -{" "}
                                {hospital.location}
                              </option>
                            ))}
                        </optgroup>
                        <optgroup label="Government Hospitals">
                          {hospitals
                            .filter((h) => h.type === "govt")
                            .slice(0, 5)
                            .map((hospital) => (
                              <option key={hospital.id} value={hospital.name}>
                                {hospital.name} - {hospital.location}
                              </option>
                            ))}
                        </optgroup>
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      We'll prioritize your preferred hospital, or recommend the
                      best options
                    </p>
                  </div>

                  {/* Personal Information */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        Full Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full pl-11 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          required
                        />
                        <Users className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <Phone className="w-4 h-4 text-blue-600" />
                        Mobile Number *
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Enter 10-digit mobile number"
                          className="w-full pl-11 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          required
                          pattern="[0-9]{10}"
                          maxLength="10"
                        />
                        <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        We'll send confirmation via SMS
                      </p>
                    </div>
                  </div>

                  {/* Additional Information */}
                  <div className="bg-blue-50 p-4 rounded-xl">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-1">
                          Your Privacy is Protected
                        </h4>
                        <p className="text-sm text-blue-700">
                          Your information is secure and will only be shared
                          with verified medical professionals. We follow strict
                          medical confidentiality standards.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-4 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-800 transition-all font-semibold text-lg shadow-lg hover:shadow-xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={
                      !selectedCity || !selectedSurgery || !name || !phone
                    }
                  >
                    <Calendar className="w-5 h-5" />
                    Get Free Consultation
                  </button>

                  {/* Trust Indicators */}
                </form>
              )}
            </motion.div>
          </div>
        </section>

        {/* Popular Surgeries Carousel with Hospital Data */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Popular Surgeries
              </h2>
              <p className="text-xl text-gray-600">
                Most commonly performed surgical procedures with top hospitals
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularSurgeries.map((surgery, index) => (
                <motion.div
                  key={surgery.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all border border-gray-100 overflow-hidden group cursor-pointer"
                  onClick={() => setSelectedSurgery(surgery.name)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="text-3xl">{surgery.icon}</div>
                      <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-full">
                        <TrendingUp className="w-3 h-3 text-green-600" />
                        <span className="text-xs font-semibold text-green-600">
                          {surgery.popularity}%
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {surgery.name}
                    </h3>

                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                      {surgery.description}
                    </p>

                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Starting Price</span>
                        <span className="font-semibold text-green-600">
                          {surgery.price}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Duration</span>
                        <span className="font-semibold text-gray-700">
                          {surgery.duration}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Recovery</span>
                        <span className="font-semibold text-gray-700">
                          {surgery.recovery}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Success Rate</span>
                        <span className="font-semibold text-green-600">
                          {surgery.successRate}
                        </span>
                      </div>
                    </div>

                    {/* Hospital Cards */}
                    <div className="space-y-3 mb-4">
                      <p className="text-xs font-semibold text-gray-500">
                        Top Hospitals:
                      </p>
                      {surgery.hospitals.map((hospital, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {hospital.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {hospital.location}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span className="text-xs font-semibold">
                                {hospital.rating}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-green-600">
                              {hospital.price}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition-all font-semibold flex items-center justify-center gap-2">
                      Check Hospitals <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Surgery Categories with Updated Icons */}
        <section className="py-16 bg-slate-50/50">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Surgery Categories
              </h2>
              <p className="text-xl text-gray-600">
                Comprehensive surgical specialties
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {surgeryCategories.map((category, index) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer group border-2 border-transparent hover:border-blue-200"
                >
                  <div className="text-3xl mb-3">{category.icon}</div>
                  <h3 className="font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {category.count} procedures
                  </p>
                  <div className="space-y-1">
                    {category.procedures.slice(0, 2).map((proc, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-xs text-gray-500"
                      >
                        <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                        {proc}
                      </div>
                    ))}
                    {category.procedures.length > 2 && (
                      <div className="text-xs text-blue-600 font-medium">
                        +{category.procedures.length - 2} more
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Surgery Cost Estimator */}
        <section className="py-16 bg-gradient-to-br from-blue-50/80 to-indigo-100/80">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Surgery Cost Estimator
              </h2>
              <p className="text-xl text-gray-600">
                Get instant cost estimates for your procedure
              </p>
            </motion.div>

            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Select Surgery Type
                  </label>
                  <select
                    value={selectedSurgery}
                    onChange={(e) => setSelectedSurgery(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Choose a surgery</option>
                    {popularSurgeries.map((surgery) => (
                      <option key={surgery.id} value={surgery.name}>
                        {surgery.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Hospital Type
                  </label>
                  <select
                    onChange={(e) => {
                      const estimate = calculateCostEstimate(
                        selectedSurgery,
                        e.target.value
                      );
                      setCostEstimate(estimate || {});
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="private">Private Hospital</option>
                    <option value="govt">Government Hospital</option>
                    <option value="premium">Premium Hospital</option>
                  </select>
                </div>
              </div>

              {costEstimate.avg && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-6 bg-blue-50 rounded-xl"
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Estimated Cost Range
                  </h3>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-sm text-gray-600">Minimum</p>
                      <p className="text-2xl font-bold text-green-600">
                        ₹{costEstimate.min.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average</p>
                      <p className="text-2xl font-bold text-blue-600">
                        ₹{costEstimate.avg.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Maximum</p>
                      <p className="text-2xl font-bold text-purple-600">
                        ₹{costEstimate.max.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-4 text-center">
                    * Includes surgeon fees, hospital charges, and basic
                    medications
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* Enhanced Real-time Surgeons Availability with Booking */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Real-time Surgeons Availability
              </h2>
              <p className="text-xl text-gray-600">
                Book appointments with available specialists
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedSurgeons.map((surgeon, index) => (
                <motion.div
                  key={surgeon.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all p-6 border border-gray-100"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Stethoscope className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {surgeon.name}
                        </h3>
                        <p className="text-blue-600 font-semibold text-sm">
                          {surgeon.specialty}
                        </p>
                      </div>
                    </div>
                    {surgeon.verified && (
                      <div className="bg-green-100 p-1 rounded-full">
                        <ShieldIcon className="w-4 h-4 text-green-600" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 text-sm mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Experience</span>
                      <span className="font-semibold">
                        {surgeon.experience} years
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Hospital</span>
                      <span className="font-semibold text-gray-700">
                        {surgeon.hospital}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Procedures</span>
                      <span className="font-semibold">
                        {surgeon.procedures}+
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Consultation Fee</span>
                      <span className="font-semibold text-green-600">
                        {surgeon.consultationFee}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Next Available</span>
                      <span className="font-semibold text-green-600">
                        {surgeon.availability[0].date}{" "}
                        {surgeon.availability[0].time}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{surgeon.rating}</span>
                    </div>
                    <button
                      onClick={() => handleBookAppointment(surgeon)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all font-semibold text-sm"
                    >
                      Book Now
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {surgeons.length > 6 && (
              <div className="text-center mt-8">
                <button
                  onClick={() => setShowAllSurgeons(!showAllSurgeons)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all font-semibold"
                >
                  {showAllSurgeons ? "Show Less Surgeons" : "Show All Surgeons"}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Compare Hospitals Section with Show More */}
        <section className="py-16 bg-slate-50/50">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Compare Hospitals
              </h2>
              <p className="text-xl text-gray-600">
                Find the best hospital for your surgery
              </p>
            </motion.div>

            <div className="overflow-x-auto">
              <table className="w-full bg-white rounded-2xl shadow-lg overflow-hidden">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left">Hospital</th>
                    <th className="px-6 py-4 text-left">Type</th>
                    <th className="px-6 py-4 text-left">Surgeons</th>
                    <th className="px-6 py-4 text-left">Price Range</th>
                    <th className="px-6 py-4 text-left">Facilities</th>
                    <th className="px-6 py-4 text-left">Rating</th>
                    <th className="px-6 py-4 text-left">Compare</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {displayedHospitals.map((hospital) => (
                    <tr
                      key={hospital.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">
                          {hospital.name}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {hospital.location}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            hospital.type === "govt"
                              ? "bg-green-100 text-green-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {hospital.type === "govt" ? "Government" : "Private"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-400" />
                          {hospital.surgeons} surgeons
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">
                        {hospital.priceRange}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {hospital.facilities
                            .slice(0, 2)
                            .map((facility, idx) => (
                              <span
                                key={idx}
                                className="text-xs bg-gray-100 px-2 py-1 rounded"
                              >
                                {facility}
                              </span>
                            ))}
                          {hospital.facilities.length > 2 && (
                            <span className="text-xs text-blue-600">
                              +{hospital.facilities.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">
                            {hospital.rating}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleCompareToggle(hospital.id)}
                          className={`px-4 py-2 rounded-lg transition-all ${
                            compareHospitals.includes(hospital.id)
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {compareHospitals.includes(hospital.id)
                            ? "Added"
                            : "Compare"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {hospitals.length > 10 && (
              <div className="text-center mt-8">
                <button
                  onClick={() => setShowAllHospitals(!showAllHospitals)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all font-semibold"
                >
                  {showAllHospitals
                    ? "Show Less Hospitals"
                    : "Show All Hospitals"}
                </button>
              </div>
            )}

            {compareHospitals.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 bg-blue-50 p-6 rounded-2xl"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Compare Selected Hospitals ({compareHospitals.length})
                </h3>
                <button className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all font-semibold">
                  Compare Now
                </button>
              </motion.div>
            )}
          </div>
        </section>

        {/* Risk Calculator */}
        <section className="py-16 bg-slate-50/50">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Surgical Risk Calculator
              </h2>
              <p className="text-xl text-gray-600">
                Assess your surgical risk factors
              </p>
            </motion.div>

            <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8">
              <div className="grid gap-6">
                {Object.entries(riskFactors).map(([factor, levels]) => (
                  <div key={factor}>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 capitalize">
                      {factor.replace(/([A-Z])/g, " $1")}
                    </label>
                    <div className="flex gap-2">
                      {Object.entries(levels).map(([level, label]) => (
                        <button
                          key={level}
                          onClick={() =>
                            setRiskData((prev) => ({
                              ...prev,
                              [factor]: level,
                            }))
                          }
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                            riskData[factor] === level
                              ? level === "low"
                                ? "bg-green-100 text-green-800 border-2 border-green-500"
                                : level === "medium"
                                ? "bg-yellow-100 text-yellow-800 border-2 border-yellow-500"
                                : "bg-red-100 text-red-800 border-2 border-red-500"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {Object.keys(riskData).length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-6 rounded-xl text-center"
                >
                  {(() => {
                    const risk = calculateRisk(riskData);
                    return (
                      <>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                          Your Surgical Risk Assessment
                        </h3>
                        <div
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-white mb-4 ${
                            risk.color === "green"
                              ? "bg-green-500"
                              : risk.color === "yellow"
                              ? "bg-yellow-500"
                              : "bg-red-500"
                          }`}
                        >
                          <Activity className="w-4 h-4" />
                          {risk.level} Risk ({risk.percentage})
                        </div>
                        <p className="text-gray-600 text-sm">
                          Based on your health factors. Consult with your
                          surgeon for detailed assessment.
                        </p>
                      </>
                    );
                  })()}
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* Testimonials / Success Stories */}
        <section className="py-16 bg-gradient-to-br from-blue-900 to-indigo-900 text-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold mb-4">Success Stories</h2>
              <p className="text-blue-200 text-xl">Hear from our patients</p>
            </motion.div>

            <div className="max-w-4xl mx-auto">
              <div className="relative bg-white bg-opacity-10 rounded-2xl p-8 backdrop-blur-sm">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTestimonial}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="text-center"
                  >
                    <div className="text-6xl mb-4">
                      {testimonials[currentTestimonial].image}
                    </div>
                    <div className="flex justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < testimonials[currentTestimonial].rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-400"
                          }`}
                        />
                      ))}
                    </div>
                    <blockquote className="text-xl italic mb-6 text-blue-100">
                      "{testimonials[currentTestimonial].story}"
                    </blockquote>
                    <div className="font-semibold">
                      {testimonials[currentTestimonial].name},{" "}
                      {testimonials[currentTestimonial].age}
                    </div>
                    <div className="text-blue-200 text-sm mb-2">
                      {testimonials[currentTestimonial].surgery} •{" "}
                      {testimonials[currentTestimonial].duration}
                    </div>
                    <div className="text-green-300 text-sm font-medium">
                      {testimonials[currentTestimonial].improvement}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Navigation Dots */}
                <div className="flex justify-center gap-2 mt-8">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentTestimonial(index)}
                      className={`w-3 h-3 rounded-full transition-all ${
                        currentTestimonial === index
                          ? "bg-white"
                          : "bg-white bg-opacity-30"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 bg-gradient-to-br from-blue-50/80 to-indigo-100/80">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                How It Works
              </h2>
              <p className="text-xl text-gray-600">
                Simple 3-step process to find the right surgery
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {processSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.2 }}
                    className="text-center"
                  >
                    <div className="relative">
                      <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-800 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {step.step}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {step.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-slate-50/50">
          <div className="container mx-auto px-4 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-gray-600">
                Get answers to common questions
              </p>
            </motion.div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden"
                >
                  <button
                    onClick={() =>
                      setActiveFAQ(activeFAQ === index ? null : index)
                    }
                    className="w-full px-6 py-6 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="text-lg font-semibold text-gray-900 pr-4">
                      {faq.question}
                    </h3>
                    {activeFAQ === index ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </button>

                  <AnimatePresence>
                    {activeFAQ === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-6 pb-6"
                      >
                        <p className="text-gray-600 leading-relaxed">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Booking Modal */}
        <AnimatePresence>
          {showBookingModal && selectedSurgeon && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl p-6 max-w-md w-full"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    Book Appointment
                  </h3>
                  <button
                    onClick={() => setShowBookingModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Stethoscope className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {selectedSurgeon.name}
                      </h4>
                      <p className="text-sm text-blue-600">
                        {selectedSurgeon.specialty}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-900">
                      Available Time Slots
                    </h4>
                    {selectedSurgeon.availability.map((slot, index) => (
                      <button
                        key={index}
                        onClick={() =>
                          handleConfirmBooking(`${slot.date} ${slot.time}`)
                        }
                        className="w-full p-3 border border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                      >
                        <div className="font-medium text-gray-900">
                          {slot.date}
                        </div>
                        <div className="text-sm text-gray-600">{slot.time}</div>
                        <div className="text-xs text-blue-600">{slot.type}</div>
                      </button>
                    ))}
                  </div>

                  <div className="bg-yellow-50 p-3 rounded-xl">
                    <div className="flex items-center gap-2 text-sm text-yellow-800">
                      <Clock className="w-4 h-4" />
                      Consultation Fee: {selectedSurgeon.consultationFee}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default SurgeryPage;
