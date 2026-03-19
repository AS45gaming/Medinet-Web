import React, { useState, useEffect } from "react";
import { Search, Filter, AlertTriangle, Heart, Shield, TrendingUp, Users, ChevronRight, ChevronLeft, ChevronLeft as LeftIcon, ChevronRight as RightIcon, Info } from "lucide-react";
import { Layout } from "./Layout";

interface Disease {
  name: string;
  description: string;
  symptoms: string;
  cure: string;
  severity: 'low' | 'medium' | 'high';
  category: string;
  prevalence: string;
  contagious: boolean;
  icon: string;
}

interface Banner {
  id: number;
  title: string;
  description: string;
  image: string;
  cta: string;
  bgColor: string;
  textColor: string;
}

const baseDiseases: Disease[] = [
  {
    name: "Type 2 Diabetes",
    description: "A chronic condition affecting blood sugar regulation and insulin production.",
    symptoms: "Frequent urination, increased thirst, fatigue, blurred vision, slow healing wounds",
    cure: "Lifestyle changes, metformin, insulin therapy, regular monitoring",
    severity: 'high',
    category: 'Metabolic',
    prevalence: '463M worldwide',
    contagious: false,
    icon: '🩸'
  },
  {
    name: "Hypertension",
    description: "Persistently high blood pressure that can damage arteries and organs over time.",
    symptoms: "Often no symptoms, occasional headaches, dizziness, chest pain",
    cure: "Lifestyle modifications, ACE inhibitors, diuretics, regular monitoring",
    severity: 'high',
    category: 'Cardiovascular',
    prevalence: '1.28B adults',
    contagious: false,
    icon: '💓'
  },
  {
    name: "Bronchial Asthma",
    description: "Airways become inflamed, narrow and swell, producing extra mucus.",
    symptoms: "Wheezing, persistent cough, shortness of breath, chest tightness",
    cure: "Bronchodilator inhalers, corticosteroids, avoiding triggers, action plan",
    severity: 'medium',
    category: 'Respiratory',
    prevalence: '262M people',
    contagious: false,
    icon: '🫁'
  },
  {
    name: "COVID-19",
    description: "Infectious respiratory disease caused by SARS-CoV-2 coronavirus.",
    symptoms: "Fever, dry cough, loss of smell/taste, fatigue, body aches",
    cure: "Supportive care, isolation, antivirals (Paxlovid), vaccination prevention",
    severity: 'medium',
    category: 'Infectious',
    prevalence: '770M cases',
    contagious: true,
    icon: '🦠'
  },
  {
    name: "Malaria",
    description: "Life-threatening disease transmitted through infected mosquito bites.",
    symptoms: "High fever, chills, nausea, vomiting, profuse sweating, headache",
    cure: "Antimalarial drugs (artemisinin), supportive therapy, prevention measures",
    severity: 'high',
    category: 'Parasitic',
    prevalence: '249M cases',
    contagious: false,
    icon: '🦟'
  },
  {
    name: "Influenza",
    description: "Highly contagious viral respiratory infection affecting nose, throat, and lungs.",
    symptoms: "Sudden fever, body aches, headache, dry cough, sore throat",
    cure: "Antiviral medications, rest, fluids, annual vaccination",
    severity: 'medium',
    category: 'Viral',
    prevalence: '1B cases/year',
    contagious: true,
    icon: '🤧'
  },
  {
    name: "Migraine",
    description: "Neurological condition causing severe recurring headaches with additional symptoms.",
    symptoms: "Intense headache, nausea, light sensitivity, visual disturbances",
    cure: "Pain relievers, triptans, preventive medications, lifestyle management",
    severity: 'medium',
    category: 'Neurological',
    prevalence: '1B people',
    contagious: false,
    icon: '🧠'
  },
  {
    name: "Gastroenteritis",
    description: "Inflammation of stomach and intestines, often called stomach flu.",
    symptoms: "Diarrhea, vomiting, stomach cramps, fever, dehydration",
    cure: "Fluid replacement, electrolyte solutions, rest, probiotics",
    severity: 'low',
    category: 'Gastrointestinal',
    prevalence: '2B cases/year',
    contagious: true,
    icon: '🤮'
  }
];

// Generate more diseases for pagination
const diseases = Array.from({ length: 48 }, (_, i) => {
  const base = baseDiseases[i % baseDiseases.length];
  const suffix = i < baseDiseases.length ? '' : ` Variant ${Math.floor(i / baseDiseases.length)}`;
  return { ...base, name: `${base.name}${suffix}` };
});

const categories = ['All', ...Array.from(new Set(diseases.map(d => d.category)))];

const banners: Banner[] = [
  {
    id: 1,
    title: "🦠 Disease Information Medical Hub",
    description: "Comprehensive medical intelligence to understand, prevent, and manage health conditions worldwide.",
    image: "🏥",
    cta: "Explore Diseases",
    bgColor: "from-blue-600 to-cyan-600",
    textColor: "text-white"
  },
  {
    id: 2,
    title: "💉 Vaccination Awareness",
    description: "Stay up-to-date with recommended vaccinations. Protect yourself and your community.",
    image: "🛡️",
    cta: "Learn Prevention",
    bgColor: "from-green-600 to-emerald-600",
    textColor: "text-white"
  },
  {
    id: 3,
    title: "🚨 Emergency Preparedness",
    description: "Know the warning signs of serious conditions. Have emergency contacts ready.",
    image: "⚠️",
    cta: "Safety Guidelines",
    bgColor: "from-red-600 to-rose-600",
    textColor: "text-white"
  },
  {
    id: 4,
    title: "🌡️ Seasonal Health",
    description: "Stay healthy during seasonal changes. Boost your immunity against illnesses.",
    image: "🍂",
    cta: "Seasonal Tips",
    bgColor: "from-purple-600 to-pink-600",
    textColor: "text-white"
  },
  {
    id: 5,
    title: "🧼 Hygiene & Prevention",
    description: "Proper hygiene prevents the spread of infectious diseases. Learn the right techniques.",
    image: "🌟",
    cta: "Hygiene Guide",
    bgColor: "from-orange-600 to-amber-600",
    textColor: "text-white"
  }
];

const DiseaseCard: React.FC<{ disease: Disease; index: number; animated: boolean }> = ({ disease, index, animated }) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'from-green-500 to-emerald-400';
      case 'medium': return 'from-yellow-500 to-amber-400';
      case 'high': return 'from-red-500 to-rose-400';
      default: return 'from-gray-500 to-gray-400';
    }
  };

  return (
    <div
      className={`group bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 overflow-hidden border border-white/50 ${
        animated 
          ? 'translate-y-0 opacity-100' 
          : 'translate-y-8 opacity-0'
      } hover:scale-105 hover:border-blue-200/50`}
      style={{
        transitionDelay: `${index * 100}ms`
      }}
    >
      {/* Disease Header Section */}
      <div className="p-6 border-b border-gray-200/50">
        <div className="flex items-start justify-between gap-4">
          {/* Left Section - Disease Icon and Name */}
          <div className="flex items-start gap-4 flex-1">
            <span className="text-3xl filter drop-shadow-lg flex-shrink-0 mt-1">{disease.icon}</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 break-words leading-tight">
                {disease.name}
              </h3>
              
              {/* Contagious Status */}
              <div className="flex items-center gap-2 mt-2">
                {disease.contagious ? (
                  <div className="flex items-center gap-1.5 bg-red-50 text-red-700 px-2.5 py-1 rounded-full text-xs font-semibold border border-red-200">
                    <AlertTriangle size={12} />
                    Contagious
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-2.5 py-1 rounded-full text-xs font-semibold border border-green-200">
                    <Shield size={12} />
                    Non-Contagious
                  </div>
                )}
              </div>

              {/* Cases Count */}
              <div className="flex items-center gap-2 mt-2">
                <Users size={14} className="text-gray-500" />
                <span className="text-sm text-gray-600 font-medium">{disease.prevalence}</span>
              </div>
            </div>
          </div>

          {/* Right Section - Severity Badge */}
          <div className="flex-shrink-0">
            <span className={`px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r ${getSeverityColor(disease.severity)} text-white shadow-lg`}>
              {disease.severity.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Disease Details Section */}
      <div className="p-6 space-y-5">
        {/* Description */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Info size={16} className="text-blue-600" />
            </div>
            <span className="font-bold text-gray-800 text-sm">Description</span>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed font-medium">
            {disease.description}
          </p>
        </div>

        {/* Symptoms */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <AlertTriangle size={16} className="text-orange-600" />
            </div>
            <span className="font-bold text-gray-800 text-sm">Key Symptoms</span>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">
            {disease.symptoms}
          </p>
        </div>

        {/* Treatment */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Heart size={16} className="text-green-600" />
            </div>
            <span className="font-bold text-gray-800 text-sm">Treatment Options</span>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">
            {disease.cure}
          </p>
        </div>
      </div>
    </div>
  );
};

const HeroCarousel: React.FC = () => {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      nextBanner();
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const nextBanner = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentBanner((prev) => (prev + 1) % banners.length);
    setTimeout(() => setIsTransitioning(false), 700);
  };

  const prevBanner = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length);
    setTimeout(() => setIsTransitioning(false), 700);
  };

  const goToBanner = (index: number) => {
    if (isTransitioning || index === currentBanner) return;
    setIsTransitioning(true);
    setCurrentBanner(index);
    setTimeout(() => setIsTransitioning(false), 700);
  };

  return (
    <div className="mx-6 lg:mx-8 mt-20">
      <div className="relative bg-white/80 backdrop-blur-lg shadow-2xl overflow-hidden rounded-3xl border border-white/50">
        {/* Banner Container */}
        <div className="relative h-80 overflow-hidden">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-transform duration-700 ease-in-out ${
                index === currentBanner
                  ? 'translate-x-0'
                  : index < currentBanner
                  ? '-translate-x-full'
                  : 'translate-x-full'
              }`}
            >
              <div className={`bg-gradient-to-r ${banner.bgColor} h-full flex items-center rounded-3xl`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-8 w-full">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                    {/* Text Content */}
                    <div className="space-y-6">
                      <div>
                        <div className="inline-flex items-center gap-3 bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2 mb-4 border border-white/30">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                          <span className="text-white text-sm font-medium">Live Health Alerts</span>
                        </div>
                        
                        <h1 className="text-4xl lg:text-5xl font-black text-white mb-4 leading-tight">
                          {banner.title}
                        </h1>
                        
                        <p className="text-lg lg:text-xl text-white/90 font-medium leading-relaxed mb-6 max-w-2xl">
                          {banner.description}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <button className={`bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-2xl font-bold hover:bg-white/30 transition-all duration-300 border border-white/30 hover:scale-105 text-base`}>
                          {banner.cta}
                        </button>
                        <button className="bg-white text-gray-900 px-6 py-3 rounded-2xl font-bold hover:bg-gray-100 transition-all duration-300 border border-white hover:scale-105 text-base">
                          Learn More
                        </button>
                      </div>
                    </div>
                    
                    {/* Icon/Image */}
                    <div className="flex justify-center lg:justify-end">
                      <div className="text-7xl lg:text-8xl opacity-30 transform hover:scale-110 transition-transform duration-500">
                        {banner.image}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevBanner}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-2xl hover:bg-white/30 transition-all duration-300 border border-white/30 hover:scale-110 z-10"
        >
          <LeftIcon size={24} />
        </button>
        <button
          onClick={nextBanner}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-2xl hover:bg-white/30 transition-all duration-300 border border-white/30 hover:scale-110 z-10"
        >
          <RightIcon size={24} />
        </button>

        {/* Dots Indicator */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => goToBanner(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentBanner
                  ? 'bg-white scale-125'
                  : 'bg-white/50 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const StatsSection: React.FC = () => {
  return (
    <div className="bg-white/80 backdrop-blur-sm border-b border-white/20 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: '🦠', value: diseases.length, label: 'Total Diseases', color: 'blue' },
            { icon: '📊', value: categories.length - 1, label: 'Categories', color: 'emerald' },
            { icon: '🚨', value: diseases.filter(d => d.contagious).length, label: 'Contagious', color: 'rose' },
            { icon: '⚠️', value: diseases.filter(d => d.severity === 'high').length, label: 'High Risk', color: 'amber' }
          ].map((stat, index) => (
            <div 
              key={index}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105 border border-white/50 group"
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">
                {stat.icon}
              </div>
              <div className={`text-3xl font-bold text-${stat.color}-600 mb-1`}>{stat.value}</div>
              <div className="text-sm font-medium text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const DiseaseInfo: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [animatedCards, setAnimatedCards] = useState<Set<number>>(new Set());
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const itemsPerPage = 12;

  const filteredDiseases = diseases.filter(disease => {
    const matchesSearch = disease.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         disease.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || disease.category === selectedCategory;
    const matchesSeverity = selectedSeverity === "all" || disease.severity === selectedSeverity;
    return matchesSearch && matchesCategory && matchesSeverity;
  });

  const totalPages = Math.ceil(filteredDiseases.length / itemsPerPage);
  const currentDiseases = filteredDiseases.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      currentDiseases.forEach((_, index) => {
        setTimeout(() => {
          setAnimatedCards(prev => new Set([...prev, index]));
        }, index * 100);
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [currentPage, searchTerm, selectedCategory, selectedSeverity]);

  useEffect(() => {
    setAnimatedCards(new Set());
  }, [currentPage, searchTerm, selectedCategory, selectedSeverity]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSeverityChange = (severity: string) => {
    setSelectedSeverity(severity);
    setCurrentPage(1);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
        {/* Hero Carousel Section */}
        <HeroCarousel />

        {/* Stats Section - Separate from carousel */}
        <StatsSection />

        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-8">
          {/* Search and Filter Section */}
          <div className="mb-12 space-y-6">
            <div className="relative group">
              <div className={`absolute inset-0 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl transition-all duration-500 ${
                isSearchFocused ? 'blur-md opacity-30' : 'blur-sm opacity-20'
              } group-hover:opacity-40`}></div>
              <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-2 shadow-2xl border border-white/50">
                <div className="flex items-center">
                  <Search className="ml-4 text-gray-400 flex-shrink-0" size={24} />
                  <input
                    type="text"
                    placeholder="Search diseases, symptoms, treatments..."
                    value={searchTerm}
                    onChange={handleSearch}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    className="w-full pl-4 pr-6 py-5 bg-transparent border-none focus:ring-0 text-lg placeholder-gray-400 outline-none"
                  />
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors mr-2 text-sm font-medium text-gray-600"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-4 justify-center">
              <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/50">
                <Filter size={20} className="text-blue-600" />
                <select
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="bg-transparent border-none focus:ring-0 font-medium text-gray-700 cursor-pointer"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/50">
                <select
                  value={selectedSeverity}
                  onChange={(e) => handleSeverityChange(e.target.value)}
                  className="bg-transparent border-none focus:ring-0 font-medium text-gray-700 cursor-pointer"
                >
                  <option value="all">All Severities</option>
                  <option value="low">Low Severity</option>
                  <option value="medium">Medium Severity</option>
                  <option value="high">High Severity</option>
                </select>
              </div>

              <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/50">
                <Users size={20} className="text-purple-600" />
                <span className="font-medium text-gray-700">
                  {filteredDiseases.length} results
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[3fr_1fr] gap-8">
            {/* Main Content */}
            <div className="space-y-8">
              {/* Disease Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentDiseases.map((disease, index) => (
                  <DiseaseCard 
                    key={index}
                    disease={disease}
                    index={index}
                    animated={animatedCards.has(index)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center mt-16 space-x-4">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-gray-200/80 bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-gray-50/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 font-medium shadow-lg"
                  >
                    <ChevronLeft size={18} />
                    Previous
                  </button>
                  
                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(totalPages, 7) }).map((_, idx) => {
                      let pageNum;
                      if (totalPages <= 7) {
                        pageNum = idx + 1;
                      } else if (currentPage <= 4) {
                        pageNum = idx + 1;
                      } else if (currentPage >= totalPages - 3) {
                        pageNum = totalPages - 6 + idx;
                      } else {
                        pageNum = currentPage - 3 + idx;
                      }
                      
                      if (pageNum > totalPages) return null;
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-12 h-12 rounded-2xl font-bold transition-all duration-500 shadow-lg ${
                            currentPage === pageNum
                              ? "bg-gradient-to-r from-blue-600 to-emerald-600 text-white scale-110 shadow-2xl"
                              : "bg-white/80 backdrop-blur-sm border border-gray-200/80 text-gray-600 hover:bg-gray-50/80 hover:scale-105"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-gray-200/80 bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-gray-50/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 font-medium shadow-lg"
                  >
                    Next
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-8">
              {/* Health Tips Card */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-2xl border border-white/50">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-green-100 rounded-xl">
                    <Shield className="text-green-600" size={24} />
                  </div>
                  <h4 className="font-black text-xl text-gray-900">Daily Health Tips</h4>
                </div>
                <div className="space-y-4">
                  {[
                    { icon: '💤', tip: 'Get 7-8 hours of quality sleep' },
                    { icon: '💧', tip: 'Stay hydrated - 8 glasses daily' },
                    { icon: '🧼', tip: 'Wash hands frequently' },
                    { icon: '🧘', tip: 'Practice meditation & yoga' },
                    { icon: '🥗', tip: 'Eat balanced, nutritious meals' },
                    { icon: '🏃', tip: 'Exercise 30 minutes daily' }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-white/50 transition-all duration-300 group cursor-pointer hover:scale-105">
                      <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{item.icon}</span>
                      <span className="text-sm font-medium text-gray-700 flex-1">{item.tip}</span>
                      <ChevronRight size={16} className="text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Popular Diseases Card */}
              <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-emerald-600 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
                
                <div className="relative">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <TrendingUp size={24} />
                    </div>
                    <h4 className="font-black text-xl">Most Searched</h4>
                  </div>
                  <div className="space-y-4">
                    {baseDiseases.slice(0, 6).map((disease, i) => (
                      <div key={i} className="flex items-center gap-4 p-3 rounded-2xl bg-white/10 hover:bg-white/20 transition-all duration-300 group cursor-pointer backdrop-blur-sm hover:scale-105">
                        <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{disease.icon}</span>
                        <div className="flex-1">
                          <p className="text-sm font-bold">{disease.name}</p>
                          <p className="text-xs text-blue-100 font-medium">{disease.prevalence}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DiseaseInfo;