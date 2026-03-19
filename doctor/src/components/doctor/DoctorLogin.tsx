import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Lock, Mail, Eye, EyeOff, ArrowRight, Stethoscope, 
  Key, Shield, Clock, Users, Brain, Heart, Activity,
  Sparkles, Fingerprint, Cpu, Zap
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../../ui/card";
import axios from "axios";

const DoctorLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Get the page the user was trying to access (for redirect after login)
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || "/doctor-landing";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [uniqueToken, setUniqueToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeInput, setActiveInput] = useState("");

  const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000";
  if (!import.meta.env.VITE_API_URL) {
    console.warn("VITE_API_URL is not defined, falling back to localhost:4000");
  }

  const api = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Floating particles animation
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5,
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password || !uniqueToken) {
      toast.error("Validation Error", {
        description: "Please fill in all fields",
      });
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Validation Error", {
        description: "Please enter a valid email address",
      });
      return;
    }

    setIsLoading(true);

    try {
      console.log('[DoctorLogin] Attempting login...');
      const response = await api.post("/api/doctors/login", { email, password, uniqueToken });
      console.log('[DoctorLogin] Login response:', response.data);
      const { token } = response.data;

      if (!token) {
        console.error('[DoctorLogin] No token received from server!');
        toast.error("Login Error", {
          description: "No authentication token received from server.",
        });
        return;
      }

      console.log('[DoctorLogin] Storing token and doctor info');
      localStorage.setItem("doctorToken", token);
      localStorage.setItem("doctorInfo", JSON.stringify(response.data.doctor));

      // Verify data was stored
      const storedToken = localStorage.getItem("doctorToken");
      const storedInfo = localStorage.getItem("doctorInfo");
      console.log('[DoctorLogin] Storage check:', {
        token: !!storedToken,
        info: !!storedInfo
      });

      setEmail("");
      setPassword("");
      setUniqueToken("");

      toast.success("Welcome back, Doctor!", {
        description: "You have successfully logged in to your dashboard.",
      });

      console.log('[DoctorLogin] Navigating to:', from);
      // Redirect to the page they originally tried to access, or default to landing
      navigate(from, { replace: true });
    } catch (error) {
      let errorMessage = "Please check your credentials and try again.";
      if (error.code === "ERR_NETWORK") {
        errorMessage = "Network error: Unable to connect to the server. Please check your internet connection.";
      } else if (error.code === "ECONNABORTED") {
        errorMessage = "Request timed out: The server took too long to respond.";
      } else if (error.response) {
        errorMessage = error.response.data?.message || errorMessage;
        if (error.response.status === 429) {
          errorMessage = "Too many login attempts. Please try again later.";
        }
      }
      console.error("Login error:", error);
      toast.error("Login failed", {
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Enhanced Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a22_1px,transparent_1px),linear-gradient(to_bottom,#0f172a22_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        {/* Floating Particles */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full bg-blue-500/10"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
            animate={{
              y: [0, -100, 0],
              x: [0, Math.random() * 50 - 25, 0],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Glowing Orbs */}
        <motion.div 
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />

        {/* Scanning Lines */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/5 to-transparent"
          animate={{
            y: ["-100%", "200%"],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      </div>

      {/* Animated Icons */}
      <div className="absolute top-10 left-10 opacity-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <Cpu className="h-24 w-24 text-blue-400" />
        </motion.div>
      </div>

      <div className="absolute bottom-10 right-10 opacity-20">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Brain className="h-24 w-24 text-indigo-400" />
        </motion.div>
      </div>

      <div className="w-full max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Enhanced Branding & Features */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="hidden lg:block space-y-12 p-8"
          >
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <motion.div 
                  className="p-4 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 backdrop-blur-xl rounded-2xl border border-blue-400/30 shadow-2xl shadow-blue-500/10"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <Stethoscope className="h-10 w-10 text-blue-400" />
                </motion.div>
                <div>
                  <motion.span 
                    className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent"
                    animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
                    transition={{ duration: 5, repeat: Infinity }}
                    style={{ backgroundSize: "200% auto" }}
                  >
                    Medinet+
                  </motion.span>
                  <div className="flex items-center gap-2 mt-2">
                    <motion.div
                      className="h-1 w-8 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                      animate={{ width: ["20px", "40px", "20px"] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <span className="text-sm text-slate-400 font-medium">AI-Powered Healthcare</span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h1 className="text-6xl font-bold text-white leading-tight">
                  <motion.span 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="block"
                  >
                    Precision
                  </motion.span>
                  <motion.span 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="block bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent"
                  >
                    Medical Intelligence
                  </motion.span>
                </h1>

                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-xl text-slate-300/90"
                >
                 
                </motion.p>
              </div>
            </div>

        
          </motion.div>

          {/* Right Side - Enhanced Login Form */}
          <div className="flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ 
                duration: 0.8, 
                type: "spring",
                stiffness: 100,
                damping: 15
              }}
              whileHover={{ scale: 1.02 }}
              className="w-full max-w-lg"
            >
              {/* Glow Effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 rounded-3xl blur-xl opacity-30 animate-pulse"></div>
              
              <div className="relative bg-gradient-to-br from-slate-900/90 to-slate-950/90 backdrop-blur-2xl rounded-3xl border border-white/20 shadow-2xl shadow-blue-500/10 overflow-hidden">
                {/* Animated Border */}
                <motion.div 
                  className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />

                {/* Header */}
                <div className="p-10 pb-8 text-center border-b border-white/10 relative">
                  <motion.div 
                    className="absolute -top-6 -right-6 opacity-20"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="h-12 w-12 text-blue-400" />
                  </motion.div>
                  
                  <div className="inline-flex flex-col items-center justify-center gap-4 mb-6">
                    <motion.div 
                      className="p-4 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 backdrop-blur-xl rounded-2xl border border-blue-400/30 shadow-xl"
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      <Fingerprint className="h-10 w-10 text-blue-400" />
                    </motion.div>
                    <div>
                      <h2 className="text-4xl font-bold text-white mb-2">
                        <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                          Secure Access
                        </span>
                      </h2>
                      <p className="text-slate-400">
                        Medical Professional Authentication Required
                      </p>
                    </div>
                  </div>
                  
                  <motion.div 
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-full border border-blue-400/20"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Shield className="h-4 w-4 text-blue-400" />
                    <span className="text-sm text-blue-300">End-to-End Encrypted</span>
                  </motion.div>
                </div>

                {/* Form */}
                <div className="p-10 pt-8">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Email Input */}
                    <motion.div 
                      className="space-y-2"
                      whileHover={{ scale: 1.01 }}
                    >
                      <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span className="bg-gradient-to-r from-blue-300 to-cyan-200 bg-clip-text text-transparent">
                          Professional Email
                        </span>
                      </label>
                      <div className="relative">
                        <motion.input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          onFocus={() => setActiveInput("email")}
                          onBlur={() => setActiveInput("")}
                          placeholder="doctor@hospital.com"
                          className="w-full h-14 px-5 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 focus:bg-white/10 transition-all duration-300 backdrop-blur-sm"
                          required
                        />
                        {activeInput === "email" && (
                          <motion.div 
                            className="absolute inset-0 border-2 border-blue-400 rounded-xl pointer-events-none"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                          />
                        )}
                      </div>
                    </motion.div>

                    {/* Unique Token Input */}
                    <motion.div 
                      className="space-y-2"
                      whileHover={{ scale: 1.01 }}
                    >
                      <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                        <Key className="h-4 w-4" />
                        <span className="bg-gradient-to-r from-cyan-300 to-blue-200 bg-clip-text text-transparent">
                          Unique Access Token
                        </span>
                      </label>
                      <div className="relative">
                        <motion.input
                          type="text"
                          value={uniqueToken}
                          onChange={(e) => setUniqueToken(e.target.value)}
                          onFocus={() => setActiveInput("token")}
                          onBlur={() => setActiveInput("")}
                          placeholder="Enter your unique token"
                          className="w-full h-14 px-5 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 focus:bg-white/10 transition-all duration-300 backdrop-blur-sm"
                          required
                        />
                        {activeInput === "token" && (
                          <motion.div 
                            className="absolute inset-0 border-2 border-cyan-400 rounded-xl pointer-events-none"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                          />
                        )}
                      </div>
                    </motion.div>

                    {/* Password Input */}
                    <motion.div 
                      className="space-y-2"
                      whileHover={{ scale: 1.01 }}
                    >
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                          <Lock className="h-4 w-4" />
                          <span className="bg-gradient-to-r from-indigo-300 to-purple-200 bg-clip-text text-transparent">
                            Secure Password
                          </span>
                        </label>
                        <button
                          type="button"
                          className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <motion.input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          onFocus={() => setActiveInput("password")}
                          onBlur={() => setActiveInput("")}
                          placeholder="Enter your password"
                          className="w-full h-14 px-5 pr-14 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 focus:bg-white/10 transition-all duration-300 backdrop-blur-sm"
                          required
                        />
                        {activeInput === "password" && (
                          <motion.div 
                            className="absolute inset-0 border-2 border-indigo-400 rounded-xl pointer-events-none"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                          />
                        )}
                        <motion.button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                          whileTap={{ scale: 0.9 }}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </motion.button>
                      </div>
                    </motion.div>

                    {/* Submit Button */}
                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      className="w-full h-14 mt-8 bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 hover:from-blue-700 hover:via-cyan-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {/* Button Shine Effect */}
                      <motion.div 
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.6 }}
                      />
                      
                      {isLoading ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          >
                            <svg className="h-6 w-6" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                          </motion.div>
                          <span className="relative">Authenticating...</span>
                        </>
                      ) : (
                        <>
                          <span className="relative">Access Medical Dashboard</span>
                          <motion.div
                            className="relative"
                            animate={{ x: [0, 5, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            <ArrowRight className="h-5 w-5" />
                          </motion.div>
                        </>
                      )}
                    </motion.button>
                  </form>

                  {/* Enhanced Divider */}
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/10"></div>
                    </div>
                    <div className="relative flex justify-center">
                      <motion.div 
                        className="px-6 py-2 bg-slate-900/80 backdrop-blur-sm rounded-full border border-white/10"
                        whileHover={{ scale: 1.05 }}
                      >
                        <span className="text-sm text-slate-400">
                          New to Medinet+?
                        </span>
                      </motion.div>
                    </div>
                  </div>

                  {/* Register Button */}
                  <motion.button
                    type="button"
                    onClick={() => navigate("/doctor-register")}
                    className="w-full h-14 bg-gradient-to-b from-white/10 to-white/5 hover:from-white/20 hover:to-white/10 border border-white/20 hover:border-blue-400/50 text-white font-medium rounded-xl transition-all duration-300 group relative overflow-hidden"
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <motion.span 
                      className="relative flex items-center justify-center gap-2"
                      initial={{ opacity: 1 }}
                      whileHover={{ opacity: 0.9 }}
                    >
                      <Heart className="h-4 w-4" />
                      Create Healthcare Account
                      <motion.div
                        className="opacity-0 group-hover:opacity-100"
                        animate={{ x: [0, 3, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </motion.div>
                    </motion.span>
                  </motion.button>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/10 bg-black/20">
                  <div className="flex items-center justify-center gap-2">
                    <Shield className="h-4 w-4 text-emerald-400" />
                    <p className="text-center text-sm text-slate-400">
                      <span className="text-emerald-300">HIPAA Compliant</span> • End-to-End Encryption • 24/7 Security Monitoring
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Floating Icons */}
      <AnimatePresence>
        {[Brain, Activity, Heart].map((Icon, index) => (
          <motion.div
            key={index}
            className="absolute hidden lg:block"
            style={{
              top: `${20 + index * 25}%`,
              left: `${5 + index * 5}%`,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ 
              opacity: 0.1, 
              y: 0,
              rotate: [0, 10, -10, 0]
            }}
            transition={{
              duration: 4,
              delay: index * 0.5,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          >
            <Icon className="h-12 w-12 text-blue-400/30" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default DoctorLogin;