import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Heart, Stethoscope, Pill, Shield, Activity } from "lucide-react";

const LoadingScreen = () => {
  const [progress, setProgress] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [textIndex, setTextIndex] = useState(0);
  const [redirecting, setRedirecting] = useState(false);

  const loadingTexts = [
    "Initializing healthcare systems...",
    "Loading medical services...",
    "Connecting to hospital network...",
    "Preparing your health dashboard...",
    "Securing patient data..."
  ];

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => {
            setRedirecting(true);
            window.location.href = '/home';
          }, 800);
          return 100;
        }
        return prev + 1;
      });
    }, 40);

    const textInterval = setInterval(() => {
      setCurrentText(prev => {
        const currentFullText = loadingTexts[textIndex];
        if (prev.length < currentFullText.length) {
          return currentFullText.slice(0, prev.length + 1);
        } else {
          setTimeout(() => {
            setTextIndex(prev => (prev + 1) % loadingTexts.length);
            setCurrentText("");
          }, 1000);
          return prev;
        }
      });
    }, 50);

    return () => {
      clearInterval(progressInterval);
      clearInterval(textInterval);
    };
  }, [textIndex]);

  // Floating medical icons data
  const floatingIcons = [
    { icon: Heart, delay: 0, duration: 4 },
    { icon: Stethoscope, delay: 1, duration: 5 },
    { icon: Pill, delay: 2, duration: 4.5 },
    { icon: Shield, delay: 0.5, duration: 5.5 },
    { icon: Activity, delay: 1.5, duration: 4 }
  ];

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating medical icons */}
        {floatingIcons.map((IconData, index) => (
          <motion.div
            key={index}
            className="absolute text-blue-200/40"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              scale: 0,
              rotate: Math.random() * 360
            }}
            animate={{
              x: [null, Math.random() * window.innerWidth],
              y: [null, Math.random() * window.innerHeight],
              scale: [0, 1, 0],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: IconData.duration,
              delay: IconData.delay,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut"
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          >
            <IconData.icon className="w-8 h-8" />
          </motion.div>
        ))}

        {/* Animated pulse circles */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 border-2 border-blue-200/30 rounded-full"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/4 w-64 h-64 border-2 border-indigo-200/30 rounded-full"
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.05, 0.2] }}
          transition={{ duration: 5, repeat: Infinity, delay: 1 }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-6">
        
        {/* Heart Logo with MediNet Text */}
        <motion.div
          initial={{ scale: 0, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 200,
            damping: 15,
            duration: 1
          }}
          className="mb-12 flex flex-col items-center"
        >
          {/* Heart Logo Container */}
          <div className="relative mb-6">
            {/* Outer glow */}
            <motion.div
              className="absolute inset-0 bg-pink-500/20 rounded-full blur-xl"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            
            {/* Main heart logo */}
            <motion.div
              className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-white/20"
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, -2, 2, 0]
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <motion.div
                className="relative w-16 h-16"
                animate={{ 
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Heart 
                  className="w-full h-full text-pink-500" 
                  fill="currentColor"
                />
                
                {/* Pulsing dot effect */}
                <motion.div
                  className="absolute inset-0 bg-pink-400/30 rounded-full"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              </motion.div>
            </motion.div>
          </div>

          {/* MediNet Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-5xl font-bold bg-gradient-to-r from-pink-500 via-purple-600 to-blue-600 bg-clip-text text-transparent mb-3 font-sans tracking-tight">
              MediNet
            </h1>
            <motion.p 
              className="text-gray-600 text-lg font-light tracking-wide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              Your Trusted Healthcare Partner
            </motion.p>
          </motion.div>
        </motion.div>

        {/* Loading Text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="text-center mb-8 min-h-[32px] flex items-center justify-center"
        >
          <div className="text-gray-700 text-lg font-medium font-mono bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20">
            {redirecting ? 'Welcome to MediNet...' : currentText}
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="ml-1 text-blue-500"
            >
              ▊
            </motion.span>
          </div>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 400, opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mb-4"
        >
          <div className="relative w-[400px] bg-white/80 backdrop-blur-sm rounded-full h-3 shadow-inner border border-white/30 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 rounded-full relative"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.2 }}
            >
              {/* Shimmer effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                animate={{ x: [-400, 400] }}
                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
              />
            </motion.div>
          </div>
        </motion.div>

        {/* Progress Percentage */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-blue-600 bg-clip-text text-transparent">
            {Math.round(progress)}%
          </span>
          <span className="text-gray-600 text-sm ml-2">loaded</span>
        </motion.div>

        {/* Feature Icons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6, duration: 0.6 }}
          className="flex gap-8 mb-8"
        >
          {[
            { Icon: Heart, color: "text-pink-400", label: "Cardio" },
            { Icon: Stethoscope, color: "text-blue-400", label: "Consult" },
            { Icon: Pill, color: "text-green-400", label: "Pharmacy" },
            { Icon: Shield, color: "text-purple-400", label: "Secure" },
            { Icon: Activity, color: "text-cyan-400", label: "Monitor" }
          ].map(({ Icon, color, label }, index) => (
            <motion.div
              key={label}
              className="flex flex-col items-center"
              animate={{ y: [0, -8, 0] }}
              transition={{ 
                duration: 3, 
                repeat: Infinity,
                delay: index * 0.3
              }}
            >
              <div className={`${color} mb-2 bg-white/80 backdrop-blur-sm p-3 rounded-2xl shadow-lg border border-white/20`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-xs text-gray-600 font-medium">{label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom Text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5, duration: 0.6 }}
          className="absolute bottom-8 text-center"
        >
          <p className="text-gray-500 text-sm font-light">
            Securely connecting you to healthcare excellence
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoadingScreen;