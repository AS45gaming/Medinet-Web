import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiCalendar, FiMail, FiPhone, FiLock, FiEye, FiEyeOff, FiArrowRight, FiCheck, FiHeart, FiX } from 'react-icons/fi';
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import { motion, AnimatePresence } from 'framer-motion';
import { register, verify, resendVerification, googleLogin, facebookLogin } from '../services/authService';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

declare global {
  interface Window {
    google: any;
    FB: any;
    fbAsyncInit: () => void;
  }
}

interface RegisterPayload {
  fullName: string;
  email?: string;
  phone?: string;
  password: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Non-binary' | 'Other' | 'Prefer not to say';
}

type FormData = {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type VerificationInfo = {
  channel: 'email' | 'phone';
  masked: string;
};

const PatientRegistration = () => {
  const {
    register: formRegister,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<FormData>({
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      dateOfBirth: '',
      gender: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationInfo, setVerificationInfo] = useState<VerificationInfo | null>(null);
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'info' | 'success' }>({ text: '', type: 'info' });
  const [resendTimer, setResendTimer] = useState(0);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const navigate = useNavigate();
  const watchEmail = watch('email');
  const watchPhone = watch('phone');
  const watchPassword = watch('password');

  // ---- Resend timer -------------------------------------------------
  useEffect(() => {
    if (resendTimer > 0) {
      const id = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(id);
    }
  }, [resendTimer]);

  // ---- Form submit --------------------------------------------------
  const onSubmit = async (data: FormData) => {
    console.log('Submitting', data);
    if (!data.email?.trim() && !data.phone?.trim()) {
      setMessage({ text: 'Either email or phone is required', type: 'error' });
      return;
    }

    setIsSubmitting(true);
    setMessage({ text: '', type: 'info' });

    const payload: RegisterPayload = {
      fullName: data.fullName.trim(),
      email: data.email?.trim() || undefined,
      phone: data.phone?.trim() || undefined,
      password: data.password,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender as RegisterPayload['gender'],
    };
    console.log("payload", payload);

    try {
      const { data: resp } = await register(payload);
      console.log("response", resp);

      // Set verification info to show OTP screen
      setVerificationInfo({
        channel: resp.verificationChannel || (data.email ? 'email' : 'phone'),
        masked: resp.maskedValue || data.email || data.phone,
      });

      setMessage({
        text: resp.message || 'Registration successful! Please verify your OTP.',
        type: 'success',
      });

    } catch (err: any) {
      console.error("Registration error:", err);
      setMessage({
        text: err.response?.data?.message || err.message || 'Registration failed',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---- OTP verification --------------------------------------------
  const handleVerify = async () => {
    if (otp.length !== 6) {
      setMessage({ text: 'Enter a 6-digit OTP', type: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      // Send both channel & OTP
      const payload = {
        identifier: watchEmail?.trim() || watchPhone?.trim() || '',
        otp,
      };
      const response = await verify(payload);

      setVerificationInfo(null);
      setOtp('');
      setMessage({ text: response?.data?.message || 'Account verified successfully!', type: 'success' });
      setShowSuccessPopup(true);
    } catch (err: any) {
      console.error('Verify error:', err);
      setMessage({
        text: err.response?.data?.message || 'Invalid or expired OTP. Please try again.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  // ---- Resend OTP ---------------------------------------------------
  const handleResend = async () => {
    if (resendTimer > 0) return;

    try {
      // Prepare payload based on which contact method was used
      let payload;
      if (watchEmail?.trim()) {
        payload = { email: watchEmail.trim() };
      } else if (watchPhone?.trim()) {
        payload = { phone: watchPhone.trim() };
      } else {
        setMessage({
          text: 'No email or phone available for resend',
          type: 'error'
        });
        return;
      }

      await resendVerification(payload);
      setResendTimer(30);
      setMessage({
        text: 'New OTP has been sent. Please check your email or phone.',
        type: 'info'
      });

      // Clear any existing OTP
      setOtp('');

    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Failed to resend OTP. Please try again.',
        type: 'error',
      });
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
          console.log("Google SDK Initialized successfully (Register)");
        } catch (err) {
          console.error("Error initializing Google SDK (Register):", err);
        }
      }
    };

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
    setIsSubmitting(true);
    try {
      console.log("Received Google response (Register):", response);
      const decoded: any = jwtDecode(response.credential);
      console.log("Decoded Google Token (Register):", decoded);

      const result = await googleLogin({
        email: decoded.email,
        name: decoded.name,
        googleId: decoded.sub,
        profileImage: decoded.picture
      });

      if (result.data.token) {
        localStorage.setItem("token", result.data.token);
        setMessage({ text: "Google registration successful!", type: "success" });
        setTimeout(() => navigate("/"), 1200);
      }
    } catch (err: any) {
      console.error("Google logic error (Register):", err);
      setMessage({ text: err.response?.data?.message || err.message || "Google registration failed", type: "error" });
    } finally {
      setIsSubmitting(false);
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

      setIsSubmitting(true);

      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: googleId,
          scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
          callback: async (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              try {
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
                  setMessage({ text: "Google registration successful!", type: "success" });
                  setTimeout(() => navigate("/"), 1200);
                }
              } catch (err: any) {
                console.error("Error fetching Google register info:", err);
                setMessage({ text: "Failed to get user details from Google", type: "error" });
                setIsSubmitting(false);
              }
            } else {
              setIsSubmitting(false);
            }
          },
        });
        client.requestAccessToken();
      } catch (error) {
        setIsSubmitting(false);
        console.error("Popup error:", error);
        setMessage({ text: "Failed to open Google registration window", type: "error" });
      }
    } else {
      if (!window.FB) {
        setMessage({ text: "Facebook services not loaded. Please try again later.", type: "error" });
        return;
      }

      setIsSubmitting(true);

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
              setMessage({ text: err.message || "Facebook registration failed", type: "error" });
            } finally {
              setIsSubmitting(false);
            }
          });
        } else {
          setIsSubmitting(false);
          setMessage({ text: "Facebook login cancelled", type: "error" });
        }
      }, { scope: 'email,public_profile' });
    }
  };

  // ---- Close success popup ------------------------------------------
  const handleCloseSuccessPopup = () => {
    setShowSuccessPopup(false);
    console.log('Navigating to /patient/login');
    navigate('/patient/login');
  };

  // -------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Liquid Morphism Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Liquid blob 1 */}
        <motion.div
          className="absolute top-0 -left-20 w-[500px] h-[500px] rounded-full bg-gradient-to-r from-blue-400/20 to-cyan-400/20 blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, -50, 0],
            scale: [1, 1.2, 1],
            borderRadius: ["40% 60% 70% 30% / 40% 50% 60% 50%", "50% 50% 40% 60% / 60% 40% 50% 50%", "40% 60% 70% 30% / 40% 50% 60% 50%"],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Liquid blob 2 */}
        <motion.div
          className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-r from-purple-400/20 to-pink-400/20 blur-3xl"
          animate={{
            x: [0, -80, 0],
            y: [0, 60, 0],
            scale: [1, 1.3, 1],
            borderRadius: ["50% 50% 40% 60% / 50% 40% 60% 50%", "60% 40% 50% 50% / 40% 60% 50% 50%", "50% 50% 40% 60% / 50% 40% 60% 50%"],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Liquid blob 3 */}
        <motion.div
          className="absolute top-1/2 left-1/3 w-[400px] h-[400px] rounded-full bg-gradient-to-r from-amber-400/20 to-orange-400/20 blur-3xl"
          animate={{
            x: [-50, 50, -50],
            y: [-50, 50, -50],
            scale: [1, 1.4, 1],
            borderRadius: ["30% 70% 50% 50% / 30% 50% 70% 70%", "70% 30% 50% 50% / 70% 50% 30% 30%", "30% 70% 50% 50% / 30% 50% 70% 70%"],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Floating bubbles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white/10 backdrop-blur-sm"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              width: Math.random() * 150 + 50,
              height: Math.random() * 150 + 50,
            }}
            animate={{
              x: [null, Math.random() * window.innerWidth],
              y: [null, Math.random() * window.innerHeight],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: Math.random() * 30 + 30,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
        ))}
      </div>

      {/* Success Popup */}
      <AnimatePresence>
        {showSuccessPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative"
            >
              {/* Liquid morphism background for popup */}
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-3xl blur-2xl"></div>

              <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full mx-auto shadow-2xl border border-white/30">
                <div className="text-center">
                  <motion.div
                    className="w-24 h-24 mx-auto mb-6 relative"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full blur-xl opacity-50"></div>
                    <div className="relative w-full h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white shadow-2xl">
                      <FiCheck className="text-3xl" />
                    </div>
                  </motion.div>

                  <h3 className="text-2xl font-bold text-gray-800 mb-3">
                    Registration Successful!
                  </h3>

                  <p className="text-gray-600 mb-6">
                    Your account has been created successfully. You will be redirected to the login page shortly.
                  </p>

                  <div className="flex space-x-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCloseSuccessPopup}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all"
                    >
                      Go to Login
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowSuccessPopup(false)}
                      className="flex-1 border-2 border-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-xl hover:bg-gray-50 transition-all"
                    >
                      Stay Here
                    </motion.button>
                  </div>

                  <div className="mt-4">
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <motion.div
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full"
                        initial={{ width: '100%' }}
                        animate={{ width: '0%' }}
                        transition={{ duration: 3, ease: 'linear' }}
                        onAnimationComplete={handleCloseSuccessPopup}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Centered Logo Image */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex justify-center mb-8"
        >
          <div className="relative">
            {/* Liquid morphism background for logo */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-purple-500/30 rounded-full blur-3xl animate-pulse"></div>

            {/* Rotating ring */}
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-blue-400/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />

            {/* Main logo container */}
            <div className="relative w-32 h-32 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md rounded-3xl flex items-center justify-center shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500 p-4 overflow-hidden border border-white/20">
              {/* Logo Image */}
              <img
                src="/svg/logo.png"
                alt="Medinet+ Logo"
                className="w-full h-full object-contain drop-shadow-lg"
              />
            </div>
          </div>
        </motion.div>

        {/* Enhanced Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.h1
            className="text-5xl font-bold text-gray-900 mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Join Medinet+
            </span>
          </motion.h1>

          <motion.p
            className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Begin your journey to better healthcare with our secure digital platform
          </motion.p>

          <motion.div
            className="flex justify-center mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex space-x-2">
              {[1, 2, 3].map((item) => (
                <motion.div
                  key={item}
                  className="w-2 h-2 bg-blue-400 rounded-full"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: item * 0.3 }}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Benefits Sidebar with Liquid Morphism */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-1"
          >
            <div className="relative group">
              {/* Liquid morphism background */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 to-indigo-600/30 rounded-3xl blur-2xl group-hover:blur-3xl transition-all"></div>

              <div className="relative bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-2xl overflow-hidden backdrop-blur-xl border border-white/20">
                {/* Animated liquid waves */}
                <div className="absolute inset-0 opacity-20">
                  <div
                    className="absolute inset-0 bg-repeat"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 50 Q 25 45, 50 50 T 100 50' stroke='white' fill='none' stroke-width='1' /%3E%3C/svg%3E")`
                    }}
                  ></div>
                </div>

                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <span className="w-2 h-8 bg-white rounded-full mr-3"></span>
                  Why Join Medinet+?
                </h3>

                <div className="space-y-4">
                  {[
                    { icon: '👨‍⚕️', title: '24/7 Doctor Access' },
                    { icon: '📱', title: 'Digital Records' },
                    { icon: '💊', title: 'Smart Reminders' },
                    { icon: '🔒', title: 'HIPAA Compliant' },
                    { icon: '🏥', title: '100+ Specialties' }
                  ].map((benefit, index) => (
                    <motion.div
                      key={index}
                      className="flex items-center space-x-3 p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      whileHover={{ x: 10 }}
                    >
                      <div className="text-2xl flex-shrink-0">{benefit.icon}</div>
                      <div>
                        <h4 className="font-semibold text-white">{benefit.title}</h4>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  className="mt-6 p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  whileHover={{ scale: 1.05 }}
                >

                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Main Form - Increased width */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {/* ---------- VERIFICATION SCREEN ---------- */}
              {verificationInfo ? (
                <motion.div
                  key="verify"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="relative"
                >
                  {/* Liquid morphism background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-teal-500/20 rounded-3xl blur-2xl"></div>

                  <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/30">
                    <div className="p-8">
                      <div className="text-center mb-8">
                        <motion.div
                          className="w-24 h-24 mx-auto mb-4 relative"
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-teal-500 rounded-full blur-xl opacity-50"></div>
                          <div className="relative w-full h-full bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center text-white shadow-2xl">
                            <FiCheck className="text-3xl" />
                          </div>
                        </motion.div>

                        <h2 className="text-3xl font-bold text-gray-800 mb-2">
                          Verify Your Account
                        </h2>
                        <p className="text-gray-600">
                          We sent a 6-digit code to{' '}
                          <span className="font-semibold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                            {verificationInfo.masked}
                          </span>
                        </p>
                      </div>

                      <div className="space-y-6 max-w-sm mx-auto">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                            Enter Verification Code
                          </label>
                          <input
                            type="text"
                            value={otp}
                            onChange={(e) => {
                              const newOtp = e.target.value.replace(/\D/g, '').slice(0, 6);
                              console.log('OTP input changed:', newOtp);
                              setOtp(newOtp);
                            }}
                            className="w-full px-4 py-4 text-center text-2xl font-mono tracking-widest rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all bg-white/50 backdrop-blur-sm"
                            placeholder="000000"
                            maxLength={6}
                          />
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            console.log('Button clicked!');
                            handleVerify();
                          }}
                          disabled={otp.length !== 6 || isSubmitting}
                          className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-1000"></div>
                          {isSubmitting ? (
                            <span className="flex items-center justify-center">
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                              />
                              Verifying...
                            </span>
                          ) : (
                            'Verify Account'
                          )}
                        </motion.button>

                        <div className="text-center">
                          <button
                            onClick={handleResend}
                            disabled={resendTimer > 0}
                            className={`font-medium py-2 px-4 rounded-lg transition-all ${resendTimer > 0
                              ? 'text-gray-400 bg-gray-100'
                              : 'text-blue-600 bg-blue-50 hover:bg-blue-100'
                              }`}
                          >
                            {resendTimer > 0 ? `Resend code in ${resendTimer}s` : 'Resend verification code'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* ---------- REGISTRATION FORM ---------- */
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="relative"
                >
                  {/* Liquid morphism background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-2xl animate-pulse"></div>

                  <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/30">
                    <div className="p-8">
                      {/* Progress Steps with liquid morphism */}
                      <div className="flex justify-center mb-8">
                        <div className="flex items-center space-x-4">
                          {['Personal', 'Contact', 'Security'].map((step, index) => (
                            <div key={step} className="flex items-center">
                              <div className="relative">
                                <div className="absolute inset-0 bg-blue-500 rounded-full blur-md opacity-50"></div>
                                <div className="relative w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold shadow-lg">
                                  {index + 1}
                                </div>
                              </div>
                              <span className="ml-2 text-sm font-medium text-gray-700">{step}</span>
                              {index < 2 && (
                                <div className="w-16 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 mx-4 relative">
                                  <div className="absolute inset-0 bg-blue-500 blur-sm"></div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Message */}
                      {message.text && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`mb-6 p-4 rounded-xl border-l-4 backdrop-blur-sm ${message.type === 'error'
                            ? 'bg-red-50/90 border-red-500 text-red-700'
                            : message.type === 'success'
                              ? 'bg-green-50/90 border-green-500 text-green-700'
                              : 'bg-blue-50/90 border-blue-500 text-blue-700'
                            }`}
                        >
                          <div className="flex items-center">
                            <div className={`w-2 h-2 bg-red-500 rounded-full mr-3 ${message.type === 'error' ? 'bg-red-500' :
                              message.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                              }`} />
                            {message.text}
                          </div>
                        </motion.div>
                      )}

                      {/* ==== SOCIAL REGISTRATION ==== */}
                      <div className="mb-10 mt-4">
                        <div className="relative mb-8 text-center">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                          </div>
                          <span className="relative px-6 text-sm font-semibold text-gray-500 bg-white">
                            REGISTER WITH SOCIAL ACCOUNT
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={() => handleSocialLogin('google')}
                            className="flex items-center justify-center space-x-3 py-4 rounded-xl border-2 border-gray-100 bg-white hover:bg-gray-50 hover:border-blue-200 transition-all shadow-sm group"
                          >
                            <FcGoogle className="text-2xl group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-gray-700">Continue with Google</span>
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={() => handleSocialLogin('facebook')}
                            className="flex items-center justify-center space-x-3 py-4 rounded-xl border-2 border-[#1877F2] bg-[#1877F2] text-white hover:bg-[#166fe5] transition-all shadow-md group"
                          >
                            <FaFacebook className="text-2xl text-white group-hover:scale-110 transition-transform" />
                            <span className="font-bold">Continue with Facebook</span>
                          </motion.button>
                        </div>
                      </div>

                      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                        {/* ==== PERSONAL INFORMATION ==== */}
                        <div className="space-y-6">
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></div>
                            <h2 className="text-2xl font-bold text-gray-900">Personal Information</h2>
                          </div>

                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {/* Full Name */}
                            <div className="space-y-2">
                              <label className="block text-sm font-semibold text-gray-700">
                                Full Name <span className="text-red-500">*</span>
                              </label>
                              <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                                <input
                                  type="text"
                                  {...formRegister('fullName', {
                                    required: 'Full name is required',
                                    minLength: { value: 2, message: 'Minimum 2 characters' },
                                  })}
                                  className={`pl-11 w-full rounded-xl border-2 ${errors.fullName
                                    ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                                    : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                                    } py-3 transition-all bg-white/50 backdrop-blur-sm relative z-10`}
                                  placeholder="Enter your full name"
                                />
                                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg z-20" />
                              </div>
                              {errors.fullName && (
                                <p className="text-sm text-red-600 flex items-center">
                                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                  {errors.fullName.message}
                                </p>
                              )}
                            </div>

                            {/* Date of Birth */}
                            <div className="space-y-2">
                              <label className="block text-sm font-semibold text-gray-700">
                                Date of Birth <span className="text-red-500">*</span>
                              </label>
                              <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                                <input
                                  type="date"
                                  {...formRegister('dateOfBirth', {
                                    required: 'Date of birth is required',
                                    validate: v => new Date(v) <= new Date() || 'Cannot be future date',
                                  })}
                                  max={new Date().toISOString().split('T')[0]}
                                  className={`pl-11 w-full rounded-xl border-2 ${errors.dateOfBirth
                                    ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                                    : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                                    } py-3 transition-all bg-white/50 backdrop-blur-sm relative z-10`}
                                />
                                <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg z-20" />
                              </div>
                              {errors.dateOfBirth && (
                                <p className="text-sm text-red-600 flex items-center">
                                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                  {errors.dateOfBirth.message}
                                </p>
                              )}
                            </div>

                            {/* Gender */}
                            <div className="space-y-2">
                              <label className="block text-sm font-semibold text-gray-700">
                                Gender <span className="text-red-500">*</span>
                              </label>
                              <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                                <select
                                  {...formRegister('gender', { required: 'Please select your gender' })}
                                  className={`w-full rounded-xl border-2 ${errors.gender
                                    ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                                    : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                                    } py-3 px-4 transition-all bg-white/50 backdrop-blur-sm relative z-10`}
                                >
                                  <option value="">Select Gender</option>
                                  <option>Male</option>
                                  <option>Female</option>
                                  <option>Non-binary</option>
                                  <option>Other</option>
                                  <option>Prefer not to say</option>
                                </select>
                              </div>
                              {errors.gender && (
                                <p className="text-sm text-red-600 flex items-center">
                                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                  {errors.gender.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* ==== CONTACT & SECURITY ==== */}
                        <div className="space-y-6">
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-indigo-600 rounded-full"></div>
                            <h2 className="text-2xl font-bold text-gray-900">Contact & Security</h2>
                          </div>

                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            {/* Email */}
                            <div className="space-y-2">
                              <label className="block text-sm font-semibold text-gray-700">Email Address</label>
                              <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                                <input
                                  type="email"
                                  {...formRegister('email', {
                                    pattern: {
                                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                      message: 'Please enter a valid email address'
                                    },
                                  })}
                                  className={`pl-11 w-full rounded-xl border-2 ${errors.email
                                    ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                                    : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                                    } py-3 transition-all bg-white/50 backdrop-blur-sm relative z-10`}
                                  placeholder="your@email.com"
                                />
                                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg z-20" />
                              </div>
                              {errors.email && (
                                <p className="text-sm text-red-600 flex items-center">
                                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                  {errors.email.message}
                                </p>
                              )}
                            </div>

                            {/* Phone */}
                            <div className="space-y-2">
                              <label className="block text-sm font-semibold text-gray-700">Phone Number</label>
                              <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                                <input
                                  type="tel"
                                  {...formRegister('phone', {
                                    pattern: {
                                      value: /^[0-9]{10,15}$/,
                                      message: 'Please enter 10-15 digit phone number'
                                    },
                                  })}
                                  className={`pl-11 w-full rounded-xl border-2 ${errors.phone
                                    ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                                    : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                                    } py-3 transition-all bg-white/50 backdrop-blur-sm relative z-10`}
                                  placeholder="+1 (555) 000-0000"
                                />
                                <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg z-20" />
                              </div>
                              {errors.phone && (
                                <p className="text-sm text-red-600 flex items-center">
                                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                  {errors.phone.message}
                                </p>
                              )}
                            </div>
                            {/* Password */}
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                  Password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative group">
                                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                                  <input
                                    type={showPassword ? 'text' : 'password'}
                                    {...formRegister('password', {
                                      required: 'Password is required',
                                      minLength: { value: 8, message: 'Minimum 8 characters' },
                                      pattern: {
                                        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                                        message: 'Include uppercase, lowercase, number & special character',
                                      },
                                    })}
                                    className={`pl-11 pr-11 w-full rounded-xl border-2 ${errors.password
                                      ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                                      : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                                      } py-3 transition-all bg-white/50 backdrop-blur-sm relative z-10`}
                                    placeholder="Create secure password"
                                  />
                                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg z-20" />
                                  <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors z-20"
                                  >
                                    {showPassword ? <FiEyeOff className="text-lg" /> : <FiEye className="text-lg" />}
                                  </button>
                                </div>
                              </div>

                              {/* Password Suggestions & Strength */}
                              <div className="bg-white/40 backdrop-blur-md rounded-2xl p-4 border border-white/30 shadow-inner">
                                <div className="flex justify-between items-center mb-3">
                                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Security Strength</span>
                                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${(() => {
                                    const val = watchPassword || '';
                                    const strength = [
                                      val.length >= 8,
                                      /[A-Z]/.test(val),
                                      /[a-z]/.test(val),
                                      /\d/.test(val),
                                      /[@$!%*?&]/.test(val)
                                    ].filter(Boolean).length;
                                    if (strength <= 2) return 'bg-red-100 text-red-600';
                                    if (strength <= 4) return 'bg-amber-100 text-amber-600';
                                    return 'bg-emerald-100 text-emerald-600';
                                  })()}`}>
                                    {(() => {
                                      const val = watchPassword || '';
                                      const strength = [
                                        val.length >= 8,
                                        /[A-Z]/.test(val),
                                        /[a-z]/.test(val),
                                        /\d/.test(val),
                                        /[@$!%*?&]/.test(val)
                                      ].filter(Boolean).length;
                                      if (strength === 0) return 'Very Weak';
                                      if (strength <= 2) return 'Weak';
                                      if (strength <= 4) return 'Moderate';
                                      return 'Strong';
                                    })()}
                                  </span>
                                </div>

                                {/* Strength Bar */}
                                <div className="flex h-1.5 gap-1.5 mb-4">
                                  {[1, 2, 3, 4, 5].map((level) => {
                                    const val = watchPassword || '';
                                    const strength = [
                                      val.length >= 8,
                                      /[A-Z]/.test(val),
                                      /[a-z]/.test(val),
                                      /\d/.test(val),
                                      /[@$!%*?&]/.test(val)
                                    ].filter(Boolean).length;
                                    return (
                                      <div
                                        key={level}
                                        className={`flex-1 rounded-full transition-all duration-500 ${level <= strength
                                          ? strength <= 2 ? 'bg-red-500' : strength <= 4 ? 'bg-amber-500' : 'bg-emerald-500'
                                          : 'bg-gray-200'
                                          }`}
                                      />
                                    );
                                  })}
                                </div>

                                {/* Requirements Checklist */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                                  {[
                                    { label: '8+ Characters', met: (watchPassword || '').length >= 8 },
                                    { label: 'Upper Case', met: /[A-Z]/.test(watchPassword || '') },
                                    { label: 'Lower Case', met: /[a-z]/.test(watchPassword || '') },
                                    { label: 'Number', met: /\d/.test(watchPassword || '') },
                                    { label: 'Special Char (@$!%*?&)', met: /[@$!%*?&]/.test(watchPassword || '') },
                                  ].map((req, i) => (
                                    <div key={i} className="flex items-center text-[11px]">
                                      <div className={`w-4 h-4 rounded-full flex items-center justify-center mr-2 transition-colors duration-300 ${req.met ? 'bg-emerald-500' : 'bg-gray-200'
                                        }`}>
                                        <FiCheck className={`w-2.5 h-2.5 text-white transition-opacity duration-300 ${req.met ? 'opacity-100' : 'opacity-0'
                                          }`} />
                                      </div>
                                      <span className={`transition-colors duration-300 ${req.met ? 'text-emerald-700 font-medium' : 'text-gray-500'
                                        }`}>
                                        {req.label}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {errors.password && (
                                <p className="text-sm text-red-600 flex items-center bg-red-50 p-2 rounded-lg border border-red-100">
                                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                  {errors.password.message}
                                </p>
                              )}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-2">
                              <label className="block text-sm font-semibold text-gray-700">
                                Confirm Password <span className="text-red-500">*</span>
                              </label>
                              <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity"></div>
                                <input
                                  type={showConfirmPassword ? 'text' : 'password'}
                                  {...formRegister('confirmPassword', {
                                    required: 'Please confirm your password',
                                    validate: v => v === watchPassword || 'Passwords do not match',
                                  })}
                                  className={`pl-11 pr-11 w-full rounded-xl border-2 ${errors.confirmPassword
                                    ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                                    : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                                    } py-3 transition-all bg-white/50 backdrop-blur-sm relative z-10`}
                                  placeholder="Re-enter your password"
                                />
                                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg z-20" />
                                <button
                                  type="button"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors z-20"
                                >
                                  {showConfirmPassword ? <FiEyeOff className="text-lg" /> : <FiEye className="text-lg" />}
                                </button>
                              </div>
                              {errors.confirmPassword && (
                                <p className="text-sm text-red-600 flex items-center">
                                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                  {errors.confirmPassword.message}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Email-or-Phone warning */}
                          {!watchEmail?.trim() && !watchPhone?.trim() && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="p-4 bg-amber-50/90 backdrop-blur-sm border border-amber-200 rounded-xl"
                            >
                              <p className="text-amber-700 text-sm flex items-center">
                                <span className="w-3 h-3 bg-amber-500 rounded-full mr-3 animate-pulse"></span>
                                Please provide correct  email address and  phone number.
                              </p>
                            </motion.div>
                          )}
                        </div>

                        {/* ==== ACTION BUTTONS ==== */}
                        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-gray-200">
                          <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            href="/patient/login"
                            className="order-1 sm:order-1 w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 border-2 border-gray-300 rounded-xl text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all font-medium relative overflow-hidden group"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-gray-100 to-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <span className="relative">Already have an account?</span>
                            <span className="text-blue-600 font-semibold ml-2 relative">Sign In</span>
                          </motion.a>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={isSubmitting || !isValid || (!watchEmail?.trim() && !watchPhone?.trim())}
                            className="order-2 sm:order-2 w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center min-w-[200px] relative overflow-hidden group"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                            {isSubmitting ? (
                              <span className="flex items-center relative">
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3"
                                />
                                Creating Account...
                              </span>
                            ) : (
                              <>
                                <span className="relative">Create Account</span>
                                <FiArrowRight className="ml-3 text-lg relative" />
                              </>
                            )}
                          </motion.button>
                        </div>
                      </form>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientRegistration;