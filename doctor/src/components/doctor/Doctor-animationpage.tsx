import { useState, useEffect } from 'react';
import {
  Activity,
  Stethoscope,
  Heart,
  FileText,
  Users,
  Calendar,
  Pill,
  Clipboard
} from 'lucide-react';

const DoctorPortalLoading = () => {
  const [progress, setProgress] = useState(0);
  const [currentMessage, setCurrentMessage] = useState(0);

  const loadingMessages = [
    "Initializing secure connection...",
    "Loading patient records...",
    "Syncing appointments...",
    "Preparing your dashboard...",
    "Almost ready..."
  ];

  const floatingIcons = [
    { Icon: Stethoscope, color: "text-blue-500", delay: "0s" },
    { Icon: Heart, color: "text-red-500", delay: "0.5s" },
    { Icon: FileText, color: "text-green-500", delay: "1s" },
    { Icon: Calendar, color: "text-purple-500", delay: "1.5s" },
    { Icon: Pill, color: "text-yellow-500", delay: "2s" },
    { Icon: Users, color: "text-indigo-500", delay: "2.5s" }
  ];

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => {
            window.location.href = '/doctor/login';
          }, 500);
          return 100;
        }
        return prev + 1;
      });
    }, 30);

    const messageInterval = setInterval(
      () => setCurrentMessage(prev => (prev + 1) % loadingMessages.length),
      2000
    );

    return () => {
      clearInterval(progressInterval);
      clearInterval(messageInterval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4 overflow-hidden relative">

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none">
        {floatingIcons.map((item, index) => (
          <div
            key={index}
            className={`absolute ${item.color} opacity-20 float-animation`}
            style={{
              left: `${15 + index * 15}%`,
              top: `${20 + (index % 3) * 25}%`,
              animationDelay: item.delay
            }}
          >
            <item.Icon className="w-12 h-12" />
          </div>
        ))}
      </div>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border border-gray-100">

          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl mb-4 shadow-lg relative">
              <Activity className="w-10 h-10 text-white animate-pulse" />
              <div className="absolute inset-0 rounded-2xl border-4 border-blue-500 animate-ping opacity-20"></div>
              <div className="absolute inset-0 rounded-2xl border-4 border-green-500 animate-ping opacity-20"></div>
            </div>

            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
              Doctor Portal
            </h1>
            <p className="text-gray-600 text-sm">Welcome back, Doctor</p>
          </div>

          {/* Heartbeat */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <Stethoscope className="w-16 h-16 text-blue-500" />
              <Heart className="w-6 h-6 text-red-500 animate-pulse absolute -top-2 -right-2" />
            </div>
          </div>

          <div className="h-20 flex items-center justify-center mb-6 overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 200 50">
              <polyline
                points="0,25 20,25 25,15 30,35 35,20 40,25 200,25"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="2"
                className="heartbeat-line"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="50%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Progress */}
          <div className="space-y-4">
            <div className="relative">
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 via-green-500 to-blue-500 rounded-full transition-all duration-300 relative"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
                </div>
              </div>
              <div className="absolute -top-1 right-0 transform translate-x-1/2">
                <div className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                  {progress}%
                </div>
              </div>
            </div>

            <p className="text-center text-sm text-gray-600 font-medium fade-in-animation">
              {loadingMessages[currentMessage]}
            </p>
          </div>

          {/* Dots */}
          <div className="flex justify-center items-center space-x-2 mt-8">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-2 h-2 bg-gradient-to-r from-blue-500 to-green-500 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              ></div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-gray-200">
            <div className="text-center">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-xs text-gray-500">Patients</p>
            </div>

            <div className="text-center">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-xs text-gray-500">Appointments</p>
            </div>

            <div className="text-center">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Clipboard className="w-5 h-5 text-purple-600" />
              </div>
              <p className="text-xs text-gray-500">Reports</p>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-500 mt-6">
          Securing your connection with end-to-end encryption
        </p>
      </div>

      {/* Custom Animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        .float-animation {
          animation: float 3s ease-in-out infinite;
        }
        @keyframes fadein {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in-animation {
          animation: fadein 0.5s ease-in-out;
        }
        .heartbeat-line {
          stroke-dasharray: 200;
          stroke-dashoffset: 200;
          animation: drawLine 2s linear infinite;
        }
        @keyframes drawLine {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
    </div>
  );
};

export default DoctorPortalLoading;
