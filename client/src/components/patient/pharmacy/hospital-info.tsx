// components/patient/pharmacy/hospital-info.tsx
import React from "react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Phone,
  MapPin,
  Star,
  Clock,
  Users,
  Filter,
  ChevronLeft,
  ChevronRight,
  Navigation,
  Crosshair,
  Heart,
  Activity,
  Stethoscope,
  Pill,
  Shield,
  Calendar,
  Award,
  Ambulance,
  Building,
  Sparkles,
  Zap,
  TrendingUp,
  Eye,
  ArrowRight,
  Bed,
  Locate
} from "lucide-react";

import { hospitals } from "./hospitalData.js";

// Function to generate slug from hospital name
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
};

// Add slugs to all hospitals if not already present
hospitals.forEach(hospital => {
  if (!hospital.slug) {
    hospital.slug = generateSlug(hospital.name);
  }
});

// States and Departments data
const states = ["All States", "Odisha", "Delhi", "Telangana", "Tamil Nadu", "Maharashtra", "Karnataka", "Andhra Pradesh", "West Bengal", "Uttar Pradesh"];
const departments = ["All Departments", "Cardiology", "Neurology", "Orthopedics", "Oncology", "Emergency", "Pediatrics", "Transplant", "Multi-specialty"];
const hospitalTypes = ["All Types", "Government", "Private"];

const HospitalInfo = () => {
  // Banner carousel state
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const slides = [
    {
      badge: "🏆 Premium Healthcare",
      title: "Find Your Perfect Hospital",
      subtitle: "Discover top-rated medical facilities with advanced technology and expert care teams",
      cta: "Explore Hospitals",
      ctaAction: () => console.log("Explore hospitals clicked"),
      icon: Building,
      gradient: "from-blue-400 via-purple-400 to-pink-400",
      bgPattern: "💊"
    },
    {
      badge: "⚡ 24/7 Emergency",
      title: "Immediate Care Available",
      subtitle: "Round-the-clock emergency services with quick response times and expert trauma care",
      cta: "Emergency Services",
      ctaAction: () => console.log("Emergency services clicked"),
      icon: Ambulance,
      gradient: "from-red-400 via-orange-400 to-yellow-400",
      bgPattern: "🚑"
    },
    {
      badge: "👨‍⚕️ Expert Specialists",
      title: "Meet Medical Experts",
      subtitle: "Board-certified physicians and specialists dedicated to your health and recovery",
      cta: "View Specialists",
      ctaAction: () => console.log("View specialists clicked"),
      icon: Stethoscope,
      gradient: "from-green-400 via-teal-400 to-cyan-400",
      bgPattern: "❤️"
    }
  ];

  const features = [
    { icon: Zap, label: "Quick Admission", description: "Fast track emergency admissions" },
    { icon: Shield, label: "Insurance Support", description: "Cashless treatment facilities" },
    { icon: Clock, label: "24/7 ICU", description: "Round-the-clock critical care" },
    { icon: TrendingUp, label: "High Success Rate", description: "Proven medical excellence" }
  ];

  const stats = [
    { number: "500+", label: "Hospitals", icon: Building },
    { number: "10k+", label: "Happy Patients", icon: Heart },
    { number: "24/7", label: "Emergency", icon: Ambulance },
    { number: "99%", label: "Success Rate", icon: TrendingUp }
  ];

  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, slides.length]);

  const CurrentIcon = slides[currentSlide].icon;

  // Search + filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("All States");
  const [selectedDepartment, setSelectedDepartment] = useState("All Departments");
  const [selectedType, setSelectedType] = useState("All Types");
  const [filteredHospitals, setFilteredHospitals] = useState(hospitals);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const hospitalsPerPage = 6;

  // Get user location
  const getUserLocation = () => {
    setLocationLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ latitude, longitude });
          setLocationLoading(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocationLoading(false);
          setUserLocation({ latitude: 20.2961, longitude: 85.8245 });
        }
      );
    } else {
      setLocationLoading(false);
      setUserLocation({ latitude: 20.2961, longitude: 85.8245 });
    }
  };

  // Calculate distance between two coordinates
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return distance.toFixed(1);
  };

  // Filter logic
  useEffect(() => {
    let filtered = hospitals.filter(
      (hospital) =>
        hospital.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hospital.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hospital.departments.some(dept => 
          dept.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    if (selectedState !== "All States") {
      filtered = filtered.filter((hospital) => hospital.state === selectedState);
    }

    if (selectedDepartment !== "All Departments") {
      filtered = filtered.filter((hospital) => hospital.departments.includes(selectedDepartment));
    }

    if (selectedType !== "All Types") {
      filtered = filtered.filter((hospital) => hospital.type === selectedType);
    }

    if (userLocation) {
      filtered = filtered.map(hospital => ({
        ...hospital,
        distance: `${calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          hospital.latitude,
          hospital.longitude
        )} km`
      })).sort((a, b) => {
        const distA = parseFloat(a.distance);
        const distB = parseFloat(b.distance);
        return distA - distB;
      });
    }

    setFilteredHospitals(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedState, selectedDepartment, selectedType, userLocation]);

  const totalPages = Math.ceil(filteredHospitals.length / hospitalsPerPage);
  const currentHospitals = filteredHospitals.slice(
    (currentPage - 1) * hospitalsPerPage,
    currentPage * hospitalsPerPage
  );

  const topRatedHospitals = hospitals
    .slice()
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  const nearbyHospitals = userLocation 
    ? hospitals
        .map(hospital => ({
          ...hospital,
          distance: calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            hospital.latitude,
            hospital.longitude
          )
        }))
        .filter(hospital => parseFloat(hospital.distance) <= 50)
        .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
        .slice(0, 5)
    : [];

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Light Header Section */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#001BB7] to-[#FFE797]">
          {/* Light Background Elements */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-white/60"></div>
            <div className="absolute top-0 left-0 w-full h-full">
              <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-200/40 rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-200/40 rounded-full blur-3xl animate-pulse delay-1000"></div>
              <div className="absolute bottom-1/4 left-1/2 w-80 h-80 bg-pink-200/40 rounded-full blur-3xl animate-pulse delay-2000"></div>
            </div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} className="text-center group">
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-blue-100 hover:bg-white hover:shadow-xl transition-all duration-300 group-hover:scale-105">
                      <Icon className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-gray-600 text-sm">{stat.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Main Content */}
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-400 to-purple-400 text-white px-6 py-3 rounded-full text-sm font-semibold mb-8 backdrop-blur-md border border-white/20">
                <Sparkles className="w-4 h-4" />
                Trusted by Millions of Patients
              </div>
              
              <h1 className="text-5xl md:text-7xl font-black text-gray-900 mb-6 leading-tight">
                Find Your
                <span className="block bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  Perfect Hospital
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-700 mb-12 max-w-3xl mx-auto leading-relaxed">
                Discover top-rated healthcare facilities with advanced medical technology and expert care teams
              </p>

              {/* Enhanced Search Bar */}
              <div className="max-w-4xl mx-auto bg-white/80 backdrop-blur-md rounded-2xl p-2 border border-blue-100 shadow-lg">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                      type="text"
                      placeholder="Search hospitals, specialties, departments..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent border border-gray-200"
                    />
                  </div>
                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className="px-6 py-4 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all duration-300 font-semibold flex items-center gap-2"
                  >
                    <Filter className="w-5 h-5" />
                    Filters
                  </button>
                  <button
                    onClick={getUserLocation}
                    disabled={locationLoading}
                    className="px-6 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-all duration-300 font-semibold flex items-center gap-2 disabled:opacity-50"
                  >
                    {locationLoading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Crosshair className="w-5 h-5" />
                    )}
                    Location
                  </button>
                </div>

                {/* Advanced Filters */}
                {showFilters && (
                  <div className="mt-4 p-6 bg-white/90 backdrop-blur-md rounded-xl border border-blue-100 shadow-lg">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-gray-700 text-sm font-semibold mb-2">State</label>
                        <select
                          value={selectedState}
                          onChange={(e) => setSelectedState(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {states.map(state => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-700 text-sm font-semibold mb-2">Department</label>
                        <select
                          value={selectedDepartment}
                          onChange={(e) => setSelectedDepartment(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-700 text-sm font-semibold mb-2">Hospital Type</label>
                        <select
                          value={selectedType}
                          onChange={(e) => setSelectedType(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {hospitalTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Our Hospitals?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Experience healthcare excellence with our premium facilities</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="group text-center">
                  <div className="relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
                    <div className="relative inline-flex">
                      <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
                      <div className="relative bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-4">
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">{feature.label}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Hospital Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                {filteredHospitals.length} Hospitals Found
              </h2>
              {userLocation && (
                <p className="text-gray-600 mt-2 flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-green-500" />
                  Sorted by distance from your location
                </p>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">
                Page {currentPage} of {totalPages}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {currentHospitals.map((hospital, index) => (
              <div
                key={hospital.id}
                className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden cursor-pointer border border-gray-200"
                onClick={() => setSelectedHospital(hospital)}
              >
                {/* Hospital Image with Clean Overlay */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={hospital.imageUrl}
                    alt={hospital.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                  
                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                    {/* Rating */}
                    <div className="bg-white/95 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-lg">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-semibold text-gray-900">
                          {hospital.rating}
                        </span>
                      </div>
                    </div>

                    {/* Emergency & Type */}
                    <div className="flex flex-col gap-2 items-end">
                      {hospital.emergency && (
                        <div className="bg-red-500 text-white rounded-full px-3 py-1 text-xs font-semibold flex items-center gap-1">
                          <Ambulance className="w-3 h-3" />
                          Emergency
                        </div>
                      )}
                      <div className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${
                        hospital.type === "Government" 
                          ? "bg-green-600"
                          : "bg-purple-600"
                      }`}>
                        {hospital.type}
                      </div>
                    </div>
                  </div>

                  {/* Distance at Bottom */}
                  {hospital.distance && (
                    <div className="absolute bottom-4 left-4 bg-blue-600 text-white rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1">
                      <Locate className="w-3 h-3" />
                      {hospital.distance}
                    </div>
                  )}
                </div>

                {/* Hospital Details */}
                <div className="p-6">
                  {/* Hospital Name and Specialty */}
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-700 transition-colors">
                      {hospital.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-gray-600 font-medium">{hospital.specialty}</span>
                    </div>
                  </div>

                  {/* Location and Contact */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600 line-clamp-2">{hospital.address}</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <span className="text-sm font-medium text-gray-700">{hospital.phone}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Bed className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{hospital.beds} beds available</span>
                    </div>
                  </div>

                  {/* Key Departments */}
                  <div className="mb-6">
                    <div className="flex flex-wrap gap-2">
                      {hospital.departments.slice(0, 2).map((dept, index) => (
                        <span 
                          key={index}
                          className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-3 py-1.5 rounded-full border border-blue-200 font-medium"
                        >
                          {dept}
                        </span>
                      ))}
                      {hospital.departments.length > 2 && (
                        <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 text-xs px-3 py-1.5 rounded-full font-medium">
                          +{hospital.departments.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Link
                      to={`/hospital/${hospital.slug}`}
                      state={{ hospital }}
                      className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all duration-300 text-center flex items-center justify-center gap-2 group/btn"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                    <button className="px-4 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all duration-300 flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Enhanced Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-12 space-x-3">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-3 rounded-2xl bg-white shadow-lg hover:shadow-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 hover:scale-110 border border-gray-200"
              >
                <ChevronLeft className="h-6 w-6 text-gray-700" />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-12 h-12 rounded-2xl font-semibold transition-all duration-300 hover:scale-110 ${
                    currentPage === i + 1
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                      : "bg-white text-gray-700 hover:bg-blue-50 shadow-md border border-gray-200"
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-3 rounded-2xl bg-white shadow-lg hover:shadow-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 hover:scale-110 border border-gray-200"
              >
                <ChevronRight className="h-6 w-6 text-gray-700" />
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default HospitalInfo;