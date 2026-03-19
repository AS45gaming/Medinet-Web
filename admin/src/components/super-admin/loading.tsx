import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Database, Shield, Users, TrendingUp, FileText, Settings, CheckCircle2 } from "lucide-react";

const AdminLoadingPage = () => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [showDashboard, setShowDashboard] = useState(false);
  const navigate = useNavigate();

  const loadingSteps = [
    { icon: Shield, label: "Authenticating credentials", color: "text-blue-400" },
    { icon: Database, label: "Loading database", color: "text-green-400" },
    { icon: Users, label: "Fetching user data", color: "text-purple-400" },
    { icon: FileText, label: "Syncing records", color: "text-yellow-400" },
    { icon: TrendingUp, label: "Preparing analytics", color: "text-pink-400" },
    { icon: Settings, label: "Configuring dashboard", color: "text-cyan-400" }
  ];

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          // Show success message first
          setTimeout(() => setShowDashboard(true), 500);
          // Then redirect to index page after a brief delay
          setTimeout(() => {
            navigate("/index");
          }, 2000);
          return 100;
        }
        return prev + 1;
      });
    }, 30);

    return () => clearInterval(progressInterval);
  }, [navigate]);

  useEffect(() => {
    const stepIndex = Math.floor((progress / 100) * loadingSteps.length);
    setCurrentStep(Math.min(stepIndex, loadingSteps.length - 1));
  }, [progress]);

  if (showDashboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-8">
        <div className="text-center space-y-6 animate-fadeIn">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500/20 rounded-full border-4 border-green-400 animate-scaleIn">
            <CheckCircle2 className="h-10 w-10 text-green-400" />
          </div>
          <h1 className="text-4xl font-bold text-white">Welcome to Admin Dashboard</h1>
          <p className="text-slate-300 text-lg">All systems ready. Redirecting...</p>
          <div className="flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-blue-400/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      {/* Main loading container */}
      <div className="relative z-10 w-full max-w-2xl">
        {/* Logo and Title */}
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/50 mb-4 animate-pulse">
            <Activity className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Admin Dashboard
          </h1>
          <p className="text-slate-300 text-lg">
            Initializing your workspace...
          </p>
        </div>

        {/* Progress bar container */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-8 shadow-2xl">
          {/* Progress percentage */}
          <div className="text-center mb-6">
            <div className="text-6xl font-bold text-white mb-2">
              {progress}%
            </div>
            <div className="text-slate-300">
              Loading resources...
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative h-4 bg-slate-800/50 rounded-full overflow-hidden mb-8">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-shimmer" />
            </div>
          </div>

          {/* Loading steps */}
          <div className="space-y-4">
            {loadingSteps.map((step, index) => {
              const Icon = step.icon;
              const isComplete = index < currentStep;
              const isCurrent = index === currentStep;
              
              return (
                <div
                  key={index}
                  className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-500 ${
                    isCurrent
                      ? 'bg-white/10 border border-white/20 scale-105'
                      : isComplete
                      ? 'bg-white/5 border border-white/10'
                      : 'bg-transparent border border-transparent opacity-50'
                  }`}
                >
                  <div
                    className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-500 ${
                      isComplete
                        ? 'bg-green-500/20 border-2 border-green-400'
                        : isCurrent
                        ? 'bg-blue-500/20 border-2 border-blue-400 animate-pulse'
                        : 'bg-slate-700/20 border-2 border-slate-600'
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="h-6 w-6 text-green-400" />
                    ) : (
                      <Icon
                        className={`h-6 w-6 ${
                          isCurrent ? step.color : 'text-slate-500'
                        } ${isCurrent ? 'animate-pulse' : ''}`}
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p
                      className={`font-medium transition-all duration-300 ${
                        isComplete
                          ? 'text-green-400'
                          : isCurrent
                          ? 'text-white'
                          : 'text-slate-500'
                      }`}
                    >
                      {step.label}
                    </p>
                  </div>
                  {isCurrent && (
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer note */}
        <div className="text-center mt-8">
          <p className="text-slate-400 text-sm">
            Securing your connection with enterprise-grade encryption
          </p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0.3; }
          50% { transform: translateY(-20px) translateX(10px); opacity: 0.6; }
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        
        @keyframes scaleIn {
          0% { transform: scale(0); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        
        .animate-float {
          animation: float linear infinite;
        }
        
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }
        
        .animate-scaleIn {
          animation: scaleIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AdminLoadingPage;