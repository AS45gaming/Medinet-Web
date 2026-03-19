import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useServiceAuth, getDashboardRoute } from '../pages/ServiceAuthProvider';
import { Shield, Eye, EyeOff, Mail, Lock, Key, ArrowRight, Stethoscope, HeartPulse, Brain, Activity, Cpu, Sparkles, ShieldCheck, Building2, Users, Clock } from 'lucide-react';

const ServiceProviderLogin = () => {
  const [loginData, setLoginData] = useState({ email: '', password: '', uniqueToken: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [activeInput, setActiveInput] = useState('');
  const { provider, login } = useServiceAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // If already logged in, redirect to the correct dashboard
  if (provider) {
    const redirectPath = getDashboardRoute(provider.organizationType);
    return <Navigate to={redirectPath} replace />;
  }

  const handleInputChange = (field: string, value: string) => {
    setLoginData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setLoginError('');

    if (!loginData.email || !loginData.password || !loginData.uniqueToken) {
      setLoginError('All fields are required.');
      setIsSubmitting(false);
      return;
    }

    // Trim all inputs to avoid whitespace issues
    const result = await login(
      loginData.email.trim(),
      loginData.password,
      loginData.uniqueToken.trim()
    );

    if (result.success) {
      // Dynamic redirect based on organizationType from backend
      const organizationType = result.data?.organizationType;
      const redirectPath = getDashboardRoute(organizationType);
      console.log('✅ Login successful, redirecting to:', redirectPath, '(orgType:', organizationType, ')');
      navigate(redirectPath, { replace: true });
    } else {
      setLoginError(result.error || 'Login failed. Please check your credentials.');
    }
    setIsSubmitting(false);
  };

  // Floating particles configuration
  const particles = Array.from({ length: 25 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 8,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-indigo-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Enhanced Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b22_1px,transparent_1px),linear-gradient(to_bottom,#1e293b22_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

        {/* Floating Particles */}
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-gradient-to-r from-purple-500/20 to-indigo-500/20"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              animation: `float ${particle.duration}s ease-in-out infinite ${particle.delay}s`,
            }}
          />
        ))}

        {/* Glowing Orbs */}
        <div className="absolute top-1/3 left-1/4 w-[40rem] h-[40rem] bg-gradient-to-r from-purple-600/10 to-indigo-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/4 w-[30rem] h-[30rem] bg-blue-600/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

        {/* Animated Medical Icons */}
        {[HeartPulse, Brain, Activity, Cpu].map((Icon, index) => (
          <div
            key={index}
            className="absolute opacity-5"
            style={{
              top: `${20 + index * 20}%`,
              left: `${index % 2 === 0 ? '10%' : '85%'}`,
            }}
          >
            <Icon className="w-24 h-24 text-white" />
          </div>
        ))}

        {/* Animated Scanning Line */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/5 to-transparent animate-scan"></div>
      </div>

      {/* Main Container */}
      <div className={`w-full max-w-6xl mx-auto relative z-10 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Branding & Features */}
          <div className="hidden lg:block space-y-12 p-8">
            <div className="space-y-8">
              {/* Logo Section */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="p-4 bg-gradient-to-br from-purple-500/20 to-indigo-600/20 backdrop-blur-xl rounded-2xl border border-purple-400/30 shadow-2xl">
                    <Shield className="h-10 w-10 text-purple-400" />
                  </div>
                  <div className="absolute -top-2 -right-2">
                    <Sparkles className="h-6 w-6 text-yellow-400 animate-spin-slow" />
                  </div>
                </div>
                <div>
                  <h1 className="text-5xl font-bold text-white mb-2">
                    <span className="bg-gradient-to-r from-purple-400 via-pink-300 to-indigo-300 bg-clip-text text-transparent">
                      MediNet+
                    </span>
                  </h1>
                  <p className="text-slate-400 text-sm font-medium">Healthcare Intelligence Platform</p>
                </div>
              </div>

              {/* Main Heading */}
              <div className="space-y-6">
                <h2 className="text-4xl font-bold text-white leading-tight">
                  Elevate Your
                  <span className="block bg-gradient-to-r from-purple-400 to-pink-300 bg-clip-text text-transparent">
                    Healthcare Services
                  </span>
                </h2>
                <p className="text-xl text-slate-300/90">
                  Advanced tools and insights for medical professionals to deliver exceptional patient care.
                </p>
              </div>
            </div>

            {/* Feature Grid */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: ShieldCheck, label: "HIPAA Compliant", desc: "Secure & Certified" },
                { icon: Users, label: "Multi-Provider", desc: "Team Management" },
                { icon: Clock, label: "24/7 Access", desc: "Always Available" },
                { icon: Building2, label: "Enterprise", desc: "Hospital Ready" },
              ].map((feature, index) => (
                <div
                  key={feature.label}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-purple-400/30 transition-all duration-300 group hover:scale-[1.02]"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg">
                      <feature.icon className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <div className="text-white font-medium text-sm">{feature.label}</div>
                      <div className="text-slate-400 text-xs">{feature.desc}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="flex justify-center">
            <div className="w-full max-w-md">
              {/* Glow Effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 rounded-3xl blur-xl opacity-30 animate-pulse"></div>

              {/* Main Card */}
              <div className="relative bg-gradient-to-br from-slate-900/90 to-slate-950/90 backdrop-blur-2xl rounded-3xl border border-white/20 shadow-2xl shadow-purple-500/10 overflow-hidden">
                {/* Animated Top Border */}
                <div className="h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                </div>

                {/* Header */}
                <div className="p-10 pb-8 text-center border-b border-white/10">
                  <div className="inline-flex flex-col items-center justify-center gap-4 mb-6">
                    <div className="p-4 bg-gradient-to-br from-purple-500/20 to-indigo-500/20 backdrop-blur-xl rounded-2xl border border-purple-400/30 shadow-xl">
                      <Stethoscope className="h-10 w-10 text-purple-400" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white mb-2">
                        <span className="bg-gradient-to-r from-purple-400 to-pink-300 bg-clip-text text-transparent">
                          Provider Portal
                        </span>
                      </h2>
                      <p className="text-slate-400">Secure authentication required</p>
                    </div>
                  </div>
                </div>

                {/* Form */}
                <div className="p-10 pt-8">
                  {loginError && (
                    <div className="mb-6 p-4 bg-gradient-to-r from-red-900/20 to-pink-900/20 border border-red-800/30 rounded-xl backdrop-blur-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        <p className="text-sm text-red-300">{loginError}</p>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleLogin} className="space-y-6">
                    {/* Email Input */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span className="bg-gradient-to-r from-purple-300 to-pink-200 bg-clip-text text-transparent">
                          Professional Email
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          placeholder="professional@medical.org"
                          value={loginData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          onFocus={() => setActiveInput('email')}
                          onBlur={() => setActiveInput('')}
                          required
                          className="w-full h-14 px-5 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 focus:bg-white/10 transition-all duration-300 backdrop-blur-sm"
                        />
                        {activeInput === 'email' && (
                          <div className="absolute inset-0 border-2 border-purple-400/50 rounded-xl pointer-events-none animate-pulse"></div>
                        )}
                      </div>
                    </div>

                    {/* Password Input */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        <span className="bg-gradient-to-r from-pink-300 to-purple-200 bg-clip-text text-transparent">
                          Secure Password
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Enter your password"
                          value={loginData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          onFocus={() => setActiveInput('password')}
                          onBlur={() => setActiveInput('')}
                          required
                          className="w-full h-14 px-5 pr-14 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 focus:bg-white/10 transition-all duration-300 backdrop-blur-sm"
                        />
                        {activeInput === 'password' && (
                          <div className="absolute inset-0 border-2 border-pink-400/50 rounded-xl pointer-events-none animate-pulse"></div>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-5 top-1/2 -translate-y-1/2 p-1 hover:bg-white/5 rounded-lg transition-colors"
                        >
                          {showPassword ?
                            <EyeOff className="h-5 w-5 text-slate-400" /> :
                            <Eye className="h-5 w-5 text-slate-400" />
                          }
                        </button>
                      </div>
                    </div>

                    {/* Unique Token Input */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                        <Key className="h-4 w-4" />
                        <span className="bg-gradient-to-r from-indigo-300 to-blue-200 bg-clip-text text-transparent">
                          Security Token
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Enter your unique token"
                          value={loginData.uniqueToken}
                          onChange={(e) => handleInputChange('uniqueToken', e.target.value)}
                          onFocus={() => setActiveInput('token')}
                          onBlur={() => setActiveInput('')}
                          required
                          className="w-full h-14 px-5 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 focus:bg-white/10 transition-all duration-300 backdrop-blur-sm"
                        />
                        {activeInput === 'token' && (
                          <div className="absolute inset-0 border-2 border-indigo-400/50 rounded-xl pointer-events-none animate-pulse"></div>
                        )}
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-14 mt-8 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 hover:from-purple-700 hover:via-pink-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                    >
                      {/* Shine Effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Authenticating...</span>
                        </>
                      ) : (
                        <>
                          <span>Access Provider Portal</span>
                          <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Register Link */}
                  <div className="text-center mt-8 pt-6 border-t border-white/10">
                    <p className="text-slate-400 text-sm">
                      <strong className="font-semibold text-slate-300">
                        Here to Register?
                      </strong>
                      <a
                        href="/service-provider-signup"
                        className="ml-2 text-purple-400 hover:text-pink-300 font-medium transition-colors duration-200 hover:underline"
                      >
                        Create Provider Account
                      </a>
                    </p>
                  </div>
                </div>

                {/* Security Footer */}
                <div className="px-6 py-4 bg-black/30 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Shield className="h-3 w-3" />
                      <span>End-to-End Encryption</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-slate-500">Secure Connection</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.3; }
          25% { transform: translateY(-20px) translateX(10px); opacity: 0.6; }
          50% { transform: translateY(-10px) translateX(-5px); opacity: 0.8; }
          75% { transform: translateY(-15px) translateX(5px); opacity: 0.5; }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        .animate-float { animation: float 20s ease-in-out infinite; }
        .animate-spin-slow { animation: spin-slow 20s linear infinite; }
        .animate-scan { animation: scan 4s linear infinite; }
        .animate-shimmer { animation: shimmer 2s infinite; }
        
        .feature-card {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default ServiceProviderLogin;