import { useState, useEffect, useRef } from 'react';
import {
  Search,
  Clock,
  Calendar,
  MapPin,
Siren ,
  Heart,
 Pill,
 Microscope ,
  Home,
Brain,
  CheckCircle,
  ArrowRight,
  Phone,
  List,
  MessageSquare,
  Activity,
  Star,
  Stethoscope,
  ChevronLeft,
  ChevronRight,
  Sparkles ,
  ArrowLeft,
} from "lucide-react";

const AutomatedCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef(null);
  const autoScrollRef = useRef(null);

  const services = [
    
    {
      title: "Mental Health",
      icon: <Brain className="h-10 w-10 text-white" />,
      bg: "bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600",
      description: "Comprehensive mental health services including therapy, counseling, and psychiatry.",
      link: "/mental-health",
      stats: "24/7 Support"
    },
    {
      title: "Pharmacy Services",
      icon: <Pill className="h-10 w-10 text-white" />,
      bg: "bg-gradient-to-br from-green-500 via-emerald-600 to-teal-500",
      description: "Online prescription management, medication delivery, and pharmaceutical consultations.",
      link: "/pharmacy-new",
      stats: "Free Delivery"
    },
    {
      title: "Diagnostic Services",
      icon: <Microscope className="h-10 w-10 text-white" />,
      bg: "bg-gradient-to-br from-amber-500 via-orange-600 to-yellow-500",
      description: "Comprehensive laboratory tests, imaging services, and diagnostic procedures.",
      link: "/lab-test-booking",
      stats: "Accurate Results"
    },
    {
      title: "Emergency Care",
      icon: <Siren className="h-10 w-10 text-white" />,
      bg: "bg-gradient-to-br from-red-500 via-rose-600 to-pink-500",
      description: "24/7 emergency medical services with virtual specialist doctors.",
      link: "/emergency",
      stats: "Quick Response"
    }
  ];

  // Auto-scroll functionality
  useEffect(() => {
    if (isPaused) return;

    autoScrollRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % services.length);
    }, 5000);

    return () => {
      if (autoScrollRef.current) {
        clearInterval(autoScrollRef.current);
      }
    };
  }, [isPaused, services.length]);

  // Scroll to current index
  useEffect(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const card = container.children[currentIndex];
      if (card) {
        const scrollLeft = card.offsetLeft - (container.offsetWidth - card.offsetWidth) / 2;
        container.scrollTo({
          left: scrollLeft,
          behavior: 'smooth'
        });
      }
    }
  }, [currentIndex]);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % services.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + services.length) % services.length);
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  return (
    <section className="py-16 bg-gradient-to-br from-[#f0f7ff] to-[#cde2fc] relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-blue-200/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-purple-200/20 rounded-full blur-3xl animate-pulse-medium"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-200/10 rounded-full blur-3xl animate-float"></div>
      </div>

      <div className="container px-4 md:px-6 relative z-10">
        {/* Header with Animated Elements */}
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
          <div className="relative">
            <div className="absolute -inset-4 bg-white/50 rounded-full blur-xl"></div>
            <div className="relative space-y-2">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-blue-200 mb-4">
                <Sparkles className="h-4 w-4 text-blue-600 mr-2" />
                <span className="text-sm font-medium text-blue-700">Our Services</span>
              </div>
              <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent animate-gradient-x">
                What We Care For
              </h2>
              <p className="max-w-[700px] text-gray-600 md:text-xl/relaxed font-medium">
                Comprehensive healthcare services designed with <span className="text-blue-600 font-semibold">compassion</span> and <span className="text-purple-600 font-semibold">expertise</span>
              </p>
            </div>
          </div>
        </div>

        {/* Enhanced Carousel Container */}
        <div 
          className="relative group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Glow Effect */}
          <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          {/* Auto-scroll Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200/50 rounded-full z-20">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000 ease-linear"
              style={{ 
                width: isPaused ? '100%' : `${(currentIndex % services.length) * (100 / services.length) + (100 / services.length)}%`,
                transition: isPaused ? 'none' : 'width 5s linear'
              }}
            ></div>
          </div>

          {/* Carousel Track */}
          <div 
            ref={scrollContainerRef}
            className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide space-x-6 pb-12 px-2"
          >
            {services.map((service, idx) => (
              <div
                key={idx}
                className="flex-none w-[320px] snap-center group/card transform transition-all duration-500 hover:scale-105"
              >
                {/* Main Card */}
                <div className={`relative h-full rounded-3xl ${service.bg} text-white p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-3 border-2 border-white/20 overflow-hidden`}>
                  
                  {/* Animated Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                  </div>

                  {/* Floating Elements */}
                  <div className="absolute -top-10 -right-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-float-slow"></div>
                  <div className="absolute -bottom-10 -left-10 w-16 h-16 bg-white/5 rounded-full blur-lg animate-float-medium"></div>

                  {/* Header Section */}
                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-6">
                      <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/30">
                        {service.icon}
                      </div>
                      <div className="text-right">
                        <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium border border-white/30">
                          {service.stats}
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="text-2xl font-bold mb-3 leading-tight">{service.title}</h3>
                    <p className="text-white/80 text-sm mb-6 leading-relaxed">
                      {service.description}
                    </p>

                    {/* Enhanced CTA Button */}
                    <a
                      href={service.link}
                      className="group/btn inline-flex items-center justify-center w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-300 border border-white/30 hover:border-white/50 hover:scale-105 hover:shadow-lg"
                    >
                      <span className="flex items-center">
                        Explore Service
                        <ArrowRight className="ml-3 h-5 w-5 group-hover/btn:translate-x-1 transition-transform" />
                      </span>
                    </a>
                  </div>

                  {/* Hover Effect Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 rounded-3xl"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Enhanced Navigation */}
          <div className="flex items-center justify-between mt-8">
            {/* Custom Scroll Indicators */}
            <div className="flex items-center space-x-3">
              {services.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => goToSlide(idx)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 ${
                    currentIndex === idx 
                      ? 'bg-blue-500 scale-125' 
                      : 'bg-gray-300 hover:bg-blue-400'
                  }`}
                />
              ))}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center space-x-4">
              <button 
                onClick={prevSlide}
                className="p-3 bg-white/80 hover:bg-white backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 border border-gray-200"
              >
                <ArrowLeft className="h-6 w-6 text-gray-700" />
              </button>
              <button 
                onClick={nextSlide}
                className="p-3 bg-white/80 hover:bg-white backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 border border-gray-200"
              >
                <ArrowRight className="h-6 w-6 text-gray-700" />
              </button>
            </div>
          </div>

          {/* Auto-scroll Status */}
         
           
        </div>

    
      
      </div>

      {/* Add these animations to your global CSS */}
      <style >{`
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        .animate-float-slow {
          animation: float-slow 6s ease-in-out infinite;
        }
        
        @keyframes float-medium {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(90deg); }
        }
        .animate-float-medium {
          animation: float-medium 4s ease-in-out infinite;
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.4; }
        }
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
        
        @keyframes pulse-medium {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.3; }
        }
        .animate-pulse-medium {
          animation: pulse-medium 3s ease-in-out infinite;
        }
        
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
};

export default AutomatedCarousel;