// components/patient/pharmacy/medical-navigation.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Stethoscope, Sparkles, Activity, Zap } from "lucide-react";
import { Layout } from "../pages/Layout";
import HospitalInfo from "./hospital-info";
import DoctorInfo from "./doctor-info.tsx";

// Tab Navigation Component
export const TabNavigation = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: "hospital", label: "Hospitals", icon: Heart },
    { id: "doctor", label: "Doctors", icon: Stethoscope }
  ];

  const activeIndex = tabs.findIndex(tab => tab.id === activeTab);
  const navigate = useNavigate();

  return (
    <div 
      className="relative backdrop-blur-3xl overflow-hidden mt-[88px]"
      style={{
        background: 'linear-gradient(135deg, #E6F3FF 0%, #F0F8FF 50%, #D4EBFF 100%)'
      }}
    >
      {/* Ice Blue Glass Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Ice Blue Glass Orbs */}
        <div className="absolute -top-32 -left-32 w-80 h-80 bg-[#87CEEB]/30 rounded-full blur-3xl animate-float-blue"></div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#B0E2FF]/25 rounded-full blur-3xl animate-float-blue delay-3000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#ADD8E6]/20 rounded-full blur-3xl animate-float-blue delay-6000"></div>
        
        {/* Ice Blue Particles */}
        <div className="absolute top-20 left-1/4 w-3 h-3 bg-[#87CEEB]/50 rounded-full backdrop-blur-sm animate-twinkle-blue"></div>
        <div className="absolute bottom-32 right-1/3 w-2 h-2 bg-[#B0E2FF]/60 rounded-full backdrop-blur-sm animate-twinkle-blue delay-1000"></div>
        <div className="absolute top-40 right-1/4 w-4 h-4 bg-[#ADD8E6]/40 rounded-full backdrop-blur-sm animate-twinkle-blue delay-2000"></div>
      </div>

      <div className="relative max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative py-8">
          {/* Ice Blue Glass Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-3 bg-white/80 backdrop-blur-2xl rounded-2xl px-6 py-4 shadow-2xl border border-blue-200/50">
              <div 
                className="rounded-2xl p-3 shadow-lg backdrop-blur-xl border border-blue-300/60"
                style={{ background: 'linear-gradient(135deg, #87CEEB 0%, #B0E2FF 100%)' }}
              >
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h2 className="text-xl font-bold text-blue-900 drop-shadow-lg">
                  MedTech
                </h2>
                <p className="text-sm text-blue-700/80 drop-shadow">Advanced Healthcare</p>
              </div>
            </div>
          </div>

          {/* Ice Blue Glass Segmented Control */}
          <div className="relative bg-white/70 backdrop-blur-2xl rounded-3xl p-2 border border-blue-200/50 shadow-2xl">
            {/* Ice Blue Glass Slider */}
            <div
              className="absolute top-2 bottom-2 rounded-2xl border border-blue-300/70 shadow-2xl transition-all duration-500 ease-out backdrop-blur-xl"
              style={{
                left: `calc(${(activeIndex / tabs.length) * 100}% + 4px)`,
                width: `calc(${100 / tabs.length}% - 8px)`,
                background: 'linear-gradient(135deg, #87CEEB 0%, #B0E2FF 100%)'
              }}
            >
              {/* Ice Blue Reflection */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/40 to-white/20"></div>
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-white/80 rounded-t-2xl"></div>
            </div>

            {/* Tabs */}
            <div className="relative flex rounded-2xl">
              {tabs.map((tab, index) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    id={tab.id === "hospital" ? "hospitals-tab" : tab.id === "doctor" ? "doctors-tab" : undefined}
                    onClick={() => {
                      if (tab.id === 'doctor') {
                        navigate('/all-specialties');
                      } else {
                        onTabChange(tab.id);
                      }
                    }}
                    className={`relative flex-1 flex items-center justify-center py-4 px-6 rounded-2xl transition-all duration-300 group ${
                      isActive ? 'text-blue-900' : 'text-blue-800/90 hover:text-blue-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Ice Blue Glass Icon */}
                      <div 
                        className={`p-2 rounded-xl backdrop-blur-lg transition-all duration-300 border ${
                          isActive 
                            ? 'bg-blue-200/50 border-blue-300/70' 
                            : 'bg-blue-100/40 border-blue-200/50 group-hover:bg-blue-200/50'
                        }`}
                      >
                        <Icon className={`w-5 h-5 transition-all duration-300 ${
                          isActive ? 'text-blue-900' : 'text-blue-700/80 group-hover:text-blue-900'
                        }`} />
                      </div>
                      
                      <span className={`font-semibold text-sm transition-all duration-300 ${
                        isActive ? 'text-blue-900 drop-shadow' : 'text-blue-800/90 group-hover:text-blue-900 drop-shadow'
                      }`}>
                        {tab.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ice Blue Dot Indicators */}
          <div className="flex justify-center mt-6">
            <div className="flex space-x-3 bg-white/70 backdrop-blur-2xl rounded-full px-4 py-3 border border-blue-200/50">
              {tabs.map((tab, index) => (
                <div
                  key={tab.id}
                  className={`w-3 h-3 rounded-full backdrop-blur-sm transition-all duration-500 border ${
                    activeTab === tab.id 
                      ? 'scale-125 shadow-lg border-blue-300/70' 
                      : 'bg-blue-200/60 scale-100 border-blue-200/50'
                  }`}
                  style={{
                    background: activeTab === tab.id ? 'linear-gradient(135deg, #87CEEB, #B0E2FF)' : 'transparent'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Ice Blue Description */}
          <div className="text-center mt-4">
            <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-2xl rounded-xl px-4 py-2 border border-blue-200/50">
              <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
              <span className="text-sm font-medium text-blue-800/90 drop-shadow">
                {activeTab === "hospital" ? "🏥 Premium medical facilities" : "👨‍⚕️ Expert healthcare specialists"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Medical Navigation Component
const MedicalNavigation = () => {
  const [activeTab, setActiveTab] = useState<"hospital" | "doctor">("hospital");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handler = (event: Event) => {
      const ce = event as CustomEvent<{ id?: unknown }>;
      const id = typeof ce?.detail?.id === "string" ? ce.detail.id : "";
      if (!id) return;

      if (id === "hospitals-tab") {
        console.log("[AnveClick] Switching to Hospitals tab");
        setActiveTab("hospital");
        document.getElementById("hospitals-tab")?.click?.();
        return;
      }

      if (id === "doctors-tab") {
        console.log("[AnveClick] Switching to Doctors tab");
        setActiveTab("doctor");
        console.log("[AnveClick] Switching to Doctors tab, navigating");
        window.location.href = '/all-specialties';
        return;
      }
    };

    window.addEventListener("anve-click-element", handler as EventListener);
    return () => window.removeEventListener("anve-click-element", handler as EventListener);
  }, []);

  useEffect(() => {
    const handler = () => {
      console.log("[AnveScroll] Scrolling to specialist-section");
      document.getElementById("specialist-section")?.scrollIntoView({ behavior: "smooth" });
    };
    window.addEventListener("anve-scroll-to-specialists", handler as EventListener);
    return () => window.removeEventListener("anve-scroll-to-specialists", handler as EventListener);
  }, []);

  return (
    <Layout>
      {/* Ice Blue Gradient Background */}
      <div 
        className="min-h-screen relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #E6F3FF 0%, #F0F8FF 50%, #D4EBFF 100%)'
        }}
      >
        {/* Animated Ice Blue Gradient Overlay */}
        <div 
          className="absolute inset-0 animate-gradient-shift"
          style={{
            background: 'linear-gradient(135deg, #E6F3FF 0%, #F0F8FF 50%, #D4EBFF 100%)',
            backgroundSize: '400% 400%'
          }}
        ></div>

        {/* Ice Blue Glass Overlay */}
        <div className="absolute inset-0 bg-[#87CEEB]/10 backdrop-blur-2xl"></div>

        {/* Ice Blue Glass Tab Navigation */}
        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        
        {/* Ice Blue Glass Content Container */}
        <div className={`relative transition-all duration-500 ease-out ${
          mounted ? 'opacity-100' : 'opacity-0'
        }`}>
          <div 
            className="backdrop-blur-3xl shadow-2xl"
            style={{
              background: 'rgba(230, 243, 255, 0.7)'
            }}
          >
            {activeTab === "hospital" ? <HospitalInfo /> : <DoctorInfo />}
          </div>
        </div>

        {/* Floating Ice Blue Element */}
        <div className="fixed bottom-8 right-8">
        </div>
      </div>

      {/* Ice Blue Theme Animations */}
      <style>{`
        @keyframes float-blue {
          0%, 100% { 
            transform: translateY(0px) scale(1);
          }
          50% { 
            transform: translateY(-20px) scale(1.1);
          }
        }
        
        @keyframes twinkle-blue {
          0%, 100% { 
            opacity: 0.4;
            transform: scale(1);
          }
          50% { 
            opacity: 0.9;
            transform: scale(1.2);
          }
        }
        
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes bounce-blue {
          0%, 100% { 
            transform: translateY(0);
          }
          50% { 
            transform: translateY(-15px);
          }
        }
        
        .animate-float-blue {
          animation: float-blue 8s ease-in-out infinite;
        }
        
        .animate-twinkle-blue {
          animation: twinkle-blue 3s ease-in-out infinite;
        }
        
        .animate-gradient-shift {
          animation: gradient-shift 15s ease infinite;
        }
        
        .animate-bounce-blue {
          animation: bounce-blue 2.5s ease-in-out infinite;
        }
      `}</style>
    </Layout>
  );
};

export default MedicalNavigation;