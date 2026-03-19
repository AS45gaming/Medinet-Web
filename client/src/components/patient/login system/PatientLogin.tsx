import { useState, useEffect } from "react";
import axios from "axios";
import { login, verify, resendVerification, googleLogin, facebookLogin } from "../services/authService";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMail,
  FiLock,
  FiPhone,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiUser,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import { BiCheckShield, BiErrorCircle } from "react-icons/bi";
import { IoMdClose } from "react-icons/io";
import { jwtDecode } from "jwt-decode";

declare global {
  interface Window {
    google: any;
    FB: any;
    fbAsyncInit: () => void;
  }
}

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("email");
  const [verificationStep, setVerificationStep] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [message, setMessage] = useState<{ text: string; type?: "error" | "success" | "info" }>({ text: "" });
  const navigate = useNavigate();

  // Timer for OTP resend
  useEffect(() => {
    if (timeLeft > 0 && verificationStep) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, verificationStep]);

  const validateIdentifier = (value: string, method: "email" | "phone") => {
    if (method === "email") {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }
    return /^[0-9]{10,15}$/.test(value.replace(/\D/g, ""));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!identifier || !password) {
      setMessage({ text: "Please fill in all required fields", type: "error" });
      return;
    }

    if (!validateIdentifier(identifier, loginMethod)) {
      setMessage({ text: `Please enter a valid ${loginMethod === "email" ? "email address" : "phone number"}`, type: "error" });
      return;
    }

    setIsLoading(true);
    setMessage({ text: "", type: undefined });

    try {
      const loginIdentifier = loginMethod === "phone" ? identifier.replace(/\D/g, "") : identifier.trim().toLowerCase();
      const response = await login({ identifier: loginIdentifier, password });

      if (response.data.requireVerification) {
        setVerificationStep(true);
        setTimeLeft(30);
        setMessage({
          text: `Please verify your account. OTP sent to ${response.data.masked}`,
          type: "info",
        });
        return;
      }

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        setMessage({ text: "Login successful! Redirecting...", type: "success" });
        setTimeout(() => navigate("/"), 1200);
      }
    } catch (error: any) {
      console.error("Login error:", error.response?.data || error.message);
      setMessage({
        text: error.response?.data?.message || "Login failed. Please check your credentials.",
        type: "error"
      });
    } finally {
      setIsLoading(false);
    }
  };


  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode || verificationCode.length !== 6) {
      setMessage({ text: "Please enter a valid 6-digit OTP", type: "error" });
      return;
    }
    setIsLoading(true);
    setMessage({ text: "", type: undefined });
    try {
      // Send both identifier and OTP
      const payload = {
        identifier: loginMethod === "phone" ? identifier.replace(/\D/g, "") : identifier.trim().toLowerCase(),
        otp: verificationCode,
      };
      const response = await verify(payload);
      setMessage({ text: response?.data?.message || "Verification successful! Redirecting...", type: "success" });
      setTimeout(() => navigate("/services"), 1500);
    } catch (error: any) {
      console.error("Verification error:", error.response?.data || error.message);
      setMessage({ text: error.response?.data?.message || "Verification failed. Please try again.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const resendCode = async () => {
    setIsLoading(true);
    setMessage({ text: "", type: undefined });
    try {
      const payload = loginMethod === "email" ? { email: identifier } : { phone: identifier.replace(/\D/g, "") };
      await resendVerification(payload);
      setTimeLeft(30); // Reset timer
      setMessage({ text: `New OTP sent to your ${loginMethod}`, type: "info" });
    } catch (error: any) {
      console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Resend OTP error:`, error.response?.data || error.message);
      setMessage({ text: error.response?.data?.message || "Failed to resend OTP.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initialize Facebook SDK
    window.fbAsyncInit = function () {
      window.FB.init({
        appId: import.meta.env.VITE_FACEBOOK_APP_ID,
        cookie: true,
        xfbml: true,
        version: 'v18.0'
      });
    };

    // Initialize Google SDK
    const initGoogle = () => {
      if (window.google && import.meta.env.VITE_GOOGLE_CLIENT_ID) {
        try {
          window.google.accounts.id.initialize({
            client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
            callback: handleGoogleResponse,
            auto_select: false,
            cancel_on_tap_outside: true
          });
          console.log("Google SDK Initialized successfully");
        } catch (err) {
          console.error("Error initializing Google SDK:", err);
        }
      }
    };

    // Check if google is already loaded, otherwise wait for it
    if (window.google) {
      initGoogle();
    } else {
      const interval = setInterval(() => {
        if (window.google) {
          initGoogle();
          clearInterval(interval);
        }
      }, 500);
      return () => clearInterval(interval);
    }
  }, []);

  const handleGoogleResponse = async (response: any) => {
    setIsLoading(true);
    try {
      console.log("Received Google response:", response);
      const decoded: any = jwtDecode(response.credential);
      console.log("Decoded Google Token:", decoded);

      const result = await googleLogin({
        email: decoded.email,
        name: decoded.name,
        googleId: decoded.sub,
        profileImage: decoded.picture
      });

      if (result.data.token) {
        localStorage.setItem("token", result.data.token);
        setMessage({ text: "Google login successful!", type: "success" });
        setTimeout(() => navigate("/"), 1200);
      }
    } catch (err: any) {
      console.error("Google logic error:", err);
      setMessage({ text: err.response?.data?.message || err.message || "Google authentication failed", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    const googleId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const fbId = import.meta.env.VITE_FACEBOOK_APP_ID;

    if (provider === 'google' && (!googleId || googleId.includes("your-google-client-id"))) {
      setMessage({
        text: "Google Client ID not configured. Please update your .env file with a real Client ID.",
        type: "error"
      });
      return;
    }

    if (provider === 'facebook' && (!fbId || fbId === "your-facebook-app-id")) {
      setMessage({
        text: "Facebook App ID not configured. Please update your .env file with a real App ID.",
        type: "error"
      });
      return;
    }

    if (provider === 'google') {
      if (!window.google) {
        setMessage({ text: "Google service is still loading. Please wait 2 seconds and try again.", type: "error" });
        return;
      }

      setIsLoading(true);

      try {
        // Use OAuth2 Token Client for a reliable popup window
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: googleId,
          scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
          callback: async (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              try {
                // Fetch the real user info from Google using the access token
                const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                });

                const result = await googleLogin({
                  email: userInfo.data.email,
                  name: userInfo.data.name,
                  googleId: userInfo.data.sub,
                  profileImage: userInfo.data.picture
                });

                if (result.data.token) {
                  localStorage.setItem("token", result.data.token);
                  setMessage({ text: "Google login successful!", type: "success" });
                  setTimeout(() => navigate("/"), 1200);
                }
              } catch (err: any) {
                console.error("Error fetching Google user info:", err);
                setMessage({ text: "Failed to get user details from Google", type: "error" });
                setIsLoading(false);
              }
            } else {
              setIsLoading(false);
            }
          },
        });
        client.requestAccessToken();
      } catch (error) {
        setIsLoading(false);
        console.error("Popup error:", error);
        setMessage({ text: "Failed to open Google login window", type: "error" });
      }
    } else {
      if (!window.FB) {
        setMessage({ text: "Facebook services not loaded. Please try again later.", type: "error" });
        return;
      }

      setIsLoading(true);

      window.FB.login((response: any) => {
        if (response.authResponse) {
          window.FB.api('/me', { fields: 'name,email,picture' }, async (userData: any) => {
            try {
              const result = await facebookLogin({
                email: userData.email,
                name: userData.name,
                facebookId: userData.id,
                profileImage: userData.picture?.data?.url
              });

              if (result.data.token) {
                localStorage.setItem("token", result.data.token);
                setMessage({ text: "Facebook login successful!", type: "success" });
                setTimeout(() => navigate("/"), 1200);
              }
            } catch (err: any) {
              setMessage({ text: err.message || "Facebook authentication failed", type: "error" });
            } finally {
              setIsLoading(false);
            }
          });
        } else {
          setIsLoading(false);
          setMessage({ text: "Facebook login cancelled", type: "error" });
        }
      }, { scope: 'email,public_profile' });
    }
  };

  // Liquid morphism background animation
  const liquidBackground = (
    <div className="absolute inset-0 overflow-hidden">
      {/* Liquid blobs */}
      <motion.div
        className="absolute top-0 -left-20 w-96 h-96 rounded-full mix-blend-multiply filter blur-xl opacity-70"
        animate={{
          x: [0, 100, 0],
          y: [0, -50, 0],
          scale: [1, 1.2, 1],
          borderRadius: ["40% 60% 70% 30% / 40% 50% 60% 50%", "50% 50% 40% 60% / 60% 40% 50% 50%", "40% 60% 70% 30% / 40% 50% 60% 50%"],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background: "linear-gradient(120deg, #60a5fa, #34d399)",
        }}
      />
      <motion.div
        className="absolute bottom-0 right-0 w-80 h-80 rounded-full mix-blend-multiply filter blur-xl opacity-70"
        animate={{
          x: [0, -80, 0],
          y: [0, 60, 0],
          scale: [1, 1.3, 1],
          borderRadius: ["50% 50% 40% 60% / 50% 40% 60% 50%", "60% 40% 50% 50% / 40% 60% 50% 50%", "50% 50% 40% 60% / 50% 40% 60% 50%"],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background: "linear-gradient(220deg, #8b5cf6, #3b82f6)",
        }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 w-72 h-72 rounded-full mix-blend-multiply filter blur-xl opacity-70"
        animate={{
          x: [-50, 50, -50],
          y: [-50, 50, -50],
          scale: [1, 1.4, 1],
          borderRadius: ["30% 70% 50% 50% / 30% 50% 70% 70%", "70% 30% 50% 50% / 70% 50% 30% 30%", "30% 70% 50% 50% / 30% 50% 70% 70%"],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background: "linear-gradient(300deg, #f472b6, #38bdf8)",
        }}
      />
    </div>
  );

  // Floating bubbles animation
  const floatingBubbles = (
    <div className="absolute inset-0 overflow-hidden">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white/10 backdrop-blur-sm"
          initial={{
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            width: Math.random() * 100 + 50,
            height: Math.random() * 100 + 50,
          }}
          animate={{
            x: [null, Math.random() * window.innerWidth],
            y: [null, Math.random() * window.innerHeight],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: Math.random() * 20 + 20,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        />
      ))}
    </div>
  );

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${isDarkMode
        ? "dark bg-gray-900"
        : "bg-gradient-to-br from-blue-50 to-indigo-50"
        }`}
    >
      {/* Liquid morphism background */}
      <div className="absolute inset-0 z-0">
        {liquidBackground}
        {floatingBubbles}
      </div>

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 py-12 flex flex-col lg:flex-row items-center justify-center min-h-screen">
        {/* Left side - Branding and features with glass morphism */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:w-1/2 mb-12 lg:mb-0 lg:pr-12 px-4"
        >
          <div className="relative group">
            {/* Liquid morphism background for logo */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-teal-400/20 rounded-3xl blur-3xl group-hover:blur-2xl transition-all duration-500"></div>

            <div className="relative flex items-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl blur-lg opacity-50 group-hover:opacity-70 transition-opacity"></div>
                <div className="relative w-20 h-20 bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl flex items-center justify-center shadow-2xl">
                  <FiUser className="text-white text-3xl" />
                </div>
              </div>
              <h1 className="ml-4 text-4xl font-bold bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
                MediNet+
              </h1>
            </div>

            <motion.h1
              className="text-4xl md:text-5xl font-bold mb-6 leading-tight"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
                Secure
              </span>{" "}
              <span className="dark:text-white text-gray-800">Health</span>{" "}
              <span className="bg-gradient-to-r from-teal-500 to-blue-600 bg-clip-text text-transparent">
                Access
              </span>
            </motion.h1>

            <motion.p
              className={`text-xl mb-8 ${isDarkMode ? "text-gray-300" : "text-gray-600"
                }`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Your personalized healthcare portal with advanced security and
              seamless experience.
            </motion.p>

            <motion.div
              className="space-y-4"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              {[
                "End-to-end encrypted data",
                "Real-time health monitoring",
                "Multi-factor security",
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  className="relative group"
                  whileHover={{ x: 10 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-teal-400/10 rounded-xl blur-xl group-hover:blur-lg transition-all"></div>
                  <div className="relative flex items-center bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500/20 to-teal-500/20 flex items-center justify-center mr-3">
                      <BiCheckShield className="text-2xl text-blue-600 dark:text-blue-400" />
                    </div>
                    <span
                      className={`text-lg font-medium ${isDarkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                    >
                      {feature}
                    </span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Right side - Login form with liquid morphism card */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:w-1/2 max-w-md w-full"
        >
          <div className="relative group">
            {/* Liquid morphism background effects */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-teal-500 rounded-3xl blur-xl opacity-30 group-hover:opacity-50 transition duration-500"></div>

            {/* Liquid blob animations */}
            <motion.div
              className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-r from-blue-400/20 to-teal-400/20 blur-3xl"
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 90, 0],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <motion.div
              className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full bg-gradient-to-r from-purple-400/20 to-pink-400/20 blur-3xl"
              animate={{
                scale: [1.2, 1, 1.2],
                rotate: [90, 0, 90],
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Main card with glass morphism */}
            <div
              className={`relative backdrop-blur-xl rounded-3xl overflow-hidden transition-all duration-300 ${isDarkMode
                ? "bg-gray-800/30"
                : "bg-white/30"
                } border border-white/20 shadow-2xl`}
            >
              {/* Liquid interior gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-white/10"></div>

              <div className="relative p-8">
                <AnimatePresence mode="wait">
                  {!verificationStep ? (
                    <motion.div
                      key="login-form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="flex justify-between items-center mb-8">
                        <h2 className={`text-3xl font-light ${isDarkMode ? "text-white" : "text-gray-800"
                          }`}>
                          Patient Login
                        </h2>
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-teal-400 rounded-full blur-md"></div>
                          <div className="relative w-14 h-14 bg-gradient-to-r from-blue-500 to-teal-400 rounded-full flex items-center justify-center text-white shadow-xl">
                            <FiUser className="text-xl" />
                          </div>
                        </div>
                      </div>

                      {/* Message alert with liquid effect */}
                      {message.text && (
                        <motion.div
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`relative mb-6 p-4 rounded-xl overflow-hidden backdrop-blur-sm ${message.type === "error"
                            ? "bg-red-500/10 border border-red-500/20"
                            : message.type === "success"
                              ? "bg-green-500/10 border border-green-500/20"
                              : "bg-blue-500/10 border border-blue-500/20"
                            }`}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
                          <div className="relative flex items-center">
                            {message.type === "error" ? (
                              <BiErrorCircle className="mr-2 text-lg text-red-500" />
                            ) : (
                              <BiCheckShield className="mr-2 text-lg text-green-500" />
                            )}
                            <span className={`flex-1 ${isDarkMode ? "text-gray-200" : "text-gray-700"
                              }`}>
                              {message.text}
                            </span>
                            <button
                              onClick={() =>
                                setMessage({ text: "", type: undefined })
                              }
                              className="ml-auto text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                            >
                              <IoMdClose />
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {/* Login method selector with liquid effect */}
                      <div className={`relative mb-6 p-1 rounded-xl ${isDarkMode ? "bg-gray-700/50" : "bg-gray-100/50"
                        } backdrop-blur-sm`}>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-teal-500/10 rounded-xl"></div>
                        <div className="relative flex">
                          {[
                            { value: "email", icon: <FiMail />, label: "Email" },
                            { value: "phone", icon: <FiPhone />, label: "Phone" },
                          ].map((method) => (
                            <button
                              key={method.value}
                              onClick={() => {
                                setLoginMethod(method.value as "email" | "phone");
                                setIdentifier("");
                              }}
                              className={`flex-1 py-3 flex items-center justify-center space-x-2 rounded-lg transition-all duration-300 ${loginMethod === method.value
                                ? "bg-gradient-to-r from-blue-500 to-teal-400 text-white shadow-lg"
                                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                                }`}
                            >
                              {method.icon}
                              <span>{method.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <form onSubmit={handleLogin} className="space-y-6">
                        {/* Identifier input with liquid effect */}
                        <div className="relative group">
                          <label
                            htmlFor="identifier"
                            className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"
                              }`}
                          >
                            {loginMethod === "email"
                              ? "Email Address"
                              : "Phone Number"}
                          </label>
                          <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-teal-500 rounded-lg blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                            <div className="relative flex items-center">
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 dark:text-gray-400">
                                {loginMethod === "email" ? <FiMail /> : <FiPhone />}
                              </div>
                              <input
                                type={loginMethod === "email" ? "email" : "tel"}
                                id="identifier"
                                value={identifier}
                                onChange={(e) => {
                                  if (loginMethod === "phone") {
                                    const digitsOnly = e.target.value.replace(/\D/g, '');
                                    if (digitsOnly.length <= 15) {
                                      setIdentifier(digitsOnly);
                                    }
                                  } else {
                                    setIdentifier(e.target.value);
                                  }
                                }}
                                className={`w-full pl-10 pr-4 py-4 rounded-xl backdrop-blur-sm ${isDarkMode
                                  ? "bg-gray-700/50 text-white border-gray-600/50"
                                  : "bg-white/50 text-gray-900 border-gray-300/50"
                                  } border focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all`}
                                placeholder={
                                  loginMethod === "email"
                                    ? "your@email.com"
                                    : "1234567890 (10-15 digits)"
                                }
                                required
                              />
                            </div>
                          </div>
                        </div>

                        {/* Password input with liquid effect */}
                        <div className="relative group">
                          <label
                            htmlFor="password"
                            className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"
                              }`}
                          >
                            Password
                          </label>
                          <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-teal-500 rounded-lg blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                            <div className="relative flex items-center">
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 dark:text-gray-400">
                                <FiLock />
                              </div>
                              <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`w-full pl-10 pr-10 py-4 rounded-xl backdrop-blur-sm ${isDarkMode
                                  ? "bg-gray-700/50 text-white border-gray-600/50"
                                  : "bg-white/50 text-gray-900 border-gray-300/50"
                                  } border focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all`}
                                placeholder="••••••••"
                                required
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                              >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                              </button>
                            </div>
                          </div>
                          <div className="flex justify-end mt-2">
                            <Link
                              to="/forgot-password"
                              className="text-sm text-blue-500 hover:text-blue-700 dark:hover:text-blue-400 font-medium transition-colors"
                            >
                              Forgot Password?
                            </Link>
                          </div>
                        </div>

                        {/* Submit button with liquid effect */}
                        <motion.button
                          type="submit"
                          disabled={isLoading || !identifier || !password}
                          className="relative w-full group"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity"></div>
                          <div className="relative py-4 px-4 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-medium rounded-xl transition-all duration-300 shadow-xl flex items-center justify-center disabled:opacity-50 overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                            <span className="relative">
                              {isLoading ? "Authenticating..." : "Continue"}
                            </span>
                            {!isLoading && <FiArrowRight className="ml-2 relative" />}
                          </div>
                        </motion.button>
                      </form>

                      {/* Social Login Divider */}
                      <div className="relative my-8 text-center">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-300/30"></div>
                        </div>
                        <span className={`relative px-4 text-sm font-medium ${isDarkMode ? "bg-gray-800 text-gray-400" : "bg-white text-gray-500"
                          }`}>
                          OR CONTINUE WITH
                        </span>
                      </div>

                      {/* Social Login Buttons */}
                      <div className="grid grid-cols-2 gap-4">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleSocialLogin('google')}
                          className={`flex items-center justify-center space-x-2 py-4 rounded-xl border transition-all ${isDarkMode
                            ? "bg-gray-700/50 border-gray-600/50 text-white hover:bg-gray-700"
                            : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                            } shadow-sm group`}
                        >
                          <FcGoogle className="text-2xl group-hover:scale-110 transition-transform" />
                          <span className="font-semibold">Google</span>
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleSocialLogin('facebook')}
                          className={`flex items-center justify-center space-x-2 py-4 rounded-xl border transition-all ${isDarkMode
                            ? "bg-gray-700/50 border-gray-600/50 text-white hover:bg-gray-700"
                            : "bg-[#1877F2] border-[#1877F2] text-white hover:bg-[#166fe5]"
                            } shadow-sm group`}
                        >
                          <FaFacebook className={`text-2xl group-hover:scale-110 transition-transform ${isDarkMode ? "text-[#1877F2]" : "text-white"}`} />
                          <span className="font-semibold">Facebook</span>
                        </motion.button>
                      </div>

                      {/* Register link */}
                      <motion.div
                        className={`text-center mt-8 ${isDarkMode ? "text-gray-400" : "text-gray-600"
                          }`}
                        whileHover={{ scale: 1.05 }}
                      >
                        Don't have an account?{" "}
                        <Link
                          to="/patient-register"
                          className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-400 font-medium transition-colors"
                        >
                          Register now
                        </Link>
                      </motion.div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="verification-form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="flex justify-between items-center mb-8">
                        <h2 className={`text-3xl font-light ${isDarkMode ? "text-white" : "text-gray-800"
                          }`}>
                          Verify Identity
                        </h2>
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-teal-400 rounded-full blur-md"></div>
                          <div className="relative w-14 h-14 bg-gradient-to-r from-blue-500 to-teal-400 rounded-full flex items-center justify-center text-white shadow-xl">
                            <BiCheckShield className="text-xl" />
                          </div>
                        </div>
                      </div>

                      <p
                        className={`text-center mb-8 ${isDarkMode ? "text-gray-300" : "text-gray-600"
                          }`}
                      >
                        We've sent a 6-digit verification code to{" "}
                        <span className="font-medium text-transparent bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text">
                          {identifier}
                        </span>
                      </p>

                      {message.text && (
                        <motion.div
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`relative mb-6 p-4 rounded-xl overflow-hidden backdrop-blur-sm ${message.type === "error"
                            ? "bg-red-500/10 border border-red-500/20"
                            : message.type === "success"
                              ? "bg-green-500/10 border border-green-500/20"
                              : "bg-blue-500/10 border border-blue-500/20"
                            }`}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
                          <div className="relative flex items-center">
                            {message.type === "error" ? (
                              <BiErrorCircle className="mr-2 text-lg text-red-500" />
                            ) : (
                              <BiCheckShield className="mr-2 text-lg text-green-500" />
                            )}
                            <span className={`flex-1 ${isDarkMode ? "text-gray-200" : "text-gray-700"
                              }`}>
                              {message.text}
                            </span>
                            <button
                              onClick={() =>
                                setMessage({ text: "", type: undefined })
                              }
                              className="ml-auto text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                            >
                              <IoMdClose />
                            </button>
                          </div>
                        </motion.div>
                      )}

                      <form onSubmit={handleVerification} className="space-y-6">
                        {/* OTP input with liquid effect */}
                        <div className="relative group">
                          <label
                            htmlFor="verificationCode"
                            className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"
                              }`}
                          >
                            Verification Code
                          </label>
                          <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-teal-500 rounded-lg blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                            <div className="relative">
                              <input
                                type="text"
                                id="verificationCode"
                                value={verificationCode}
                                onChange={(e) =>
                                  setVerificationCode(
                                    e.target.value.replace(/\D/g, "").slice(0, 6)
                                  )
                                }
                                className={`w-full px-4 py-4 rounded-xl backdrop-blur-sm text-center tracking-widest font-mono text-2xl ${isDarkMode
                                  ? "bg-gray-700/50 text-white border-gray-600/50"
                                  : "bg-white/50 text-gray-900 border-gray-300/50"
                                  } border focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all`}
                                placeholder="• • • • • •"
                                maxLength={6}
                                required
                              />
                            </div>
                          </div>
                          <div className="text-center mt-4">
                            {timeLeft > 0 ? (
                              <span
                                className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"
                                  }`}
                              >
                                Resend code in <span className="text-blue-500 font-mono">{timeLeft}s</span>
                              </span>
                            ) : (
                              <motion.button
                                type="button"
                                onClick={resendCode}
                                className="relative group inline-block"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-teal-500 rounded-lg blur opacity-50"></div>
                                <span className="relative px-6 py-2 text-sm text-blue-500 hover:text-blue-700 dark:hover:text-blue-400 font-medium">
                                  Resend Code
                                </span>
                              </motion.button>
                            )}
                          </div>
                        </div>

                        {/* Verify button with liquid effect */}
                        <motion.button
                          type="submit"
                          disabled={isLoading || verificationCode.length !== 6}
                          className="relative w-full group"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity"></div>
                          <div className="relative py-4 px-4 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-medium rounded-xl transition-all duration-300 shadow-xl flex items-center justify-center disabled:opacity-50 overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                            <span className="relative">
                              {isLoading ? "Verifying..." : "Verify & Continue"}
                            </span>
                            {!isLoading && <FiArrowRight className="ml-2 relative" />}
                          </div>
                        </motion.button>
                      </form>

                      {/* Back to login link */}
                      <div className="text-center mt-6">
                        <motion.button
                          onClick={() => {
                            setVerificationStep(false);
                            setVerificationCode("");
                            setTimeLeft(30);
                          }}
                          className="relative group inline-block"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <span className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-400 font-medium transition-colors">
                            ← Back to login
                          </span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Dark mode toggle with liquid effect */}
      <motion.button
        onClick={() => setIsDarkMode(!isDarkMode)}
        className="fixed bottom-6 right-6 z-20 group"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-teal-500 rounded-full blur-xl opacity-50 group-hover:opacity-70 transition-opacity"></div>
        <div className={`relative p-4 rounded-full shadow-xl backdrop-blur-sm ${isDarkMode
          ? "bg-gray-800/50 text-yellow-300"
          : "bg-white/50 text-gray-800"
          }`}>
          {isDarkMode ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </div>
      </motion.button>

      {/* Global styles for animations */}
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
        
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
      `}</style>
    </div>
  );
};

export default Login;