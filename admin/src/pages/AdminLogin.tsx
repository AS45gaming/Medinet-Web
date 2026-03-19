import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Mail, Lock, AlertCircle, Loader2, Eye, EyeOff, Key, ShieldCheck, Server, LockKeyhole, Building2, Cpu, Wifi, Database, Award } from 'lucide-react';
import axios from 'axios';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';


  // ORIGINAL BACKEND LOGIC - NO CHANGES
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      console.log('🔐 Attempting admin login...');
      const response = await axios.post(`${API_BASE_URL}/api/admin/login`, {
        email,
        password
      });

      console.log('✅ Login response:', response.data);

      if (response.data.success && response.data.token) {
        // Store token and admin data
        localStorage.setItem('adminToken', response.data.token);
        localStorage.setItem('adminData', JSON.stringify(response.data.admin));

        console.log('✅ Admin token stored successfully');

        // Navigate to dashboard
        navigate('/index');
      } else {
        setError('Login failed. Please try again.');
      }
    } catch (err: any) {
      console.error('❌ Login error:', err);

      let errorMessage = 'Login failed. Please try again.';

      if (err.response) {
        // Server responded with error
        errorMessage = err.response.data?.message || errorMessage;
        console.error('Server error:', err.response.data);

        if (err.response.status === 401) {
          errorMessage = 'Invalid email or password';
        } else if (err.response.status === 403) {
          errorMessage = 'Account is deactivated';
        }
      } else if (err.request) {
        // No response from server
        errorMessage = 'Cannot connect to server. Please ensure the backend is running.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden font-sans">

      {/* ============================================ */}
      {/* VIDEO BACKGROUND WITH REFINED OVERLAY */}
      {/* ============================================ */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover scale-105" // Slight scale for better edge coverage
        >
          <source src="/zenitsu-white.mp4" type="video/mp4" />
        </video>

        {/* Dynamic Black Theme Overlay - Smoother gradient for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80"></div>
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"></div> {/* Slight blur on the video itself */}
      </div>

      {/* ============================================ */}
      {/* PREMIUM GLASSMORPHISM LOGIN CONTAINER */}
      {/* ============================================ */}
      <div className="relative w-full max-w-2xl px-4 flex flex-col items-center">

        {/* Outer Glow / Halo Effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-cyan-500/10 rounded-full blur-[120px] -z-10 animate-pulse"></div>

        {/* Main Glass Card */}
        <div className="relative w-full bg-gradient-to-br from-white/[0.08] to-transparent backdrop-blur-3xl rounded-[3rem] border border-white/20 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden">

          {/* Internal Reflection / Shine */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.1] pointer-events-none"></div>

          {/* Animated Top Scanning Line */}
          <div className="h-1.5 w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 relative">
            <div className="absolute inset-0 bg-white/40 blur-sm animate-shimmer"></div>
          </div>

          <div className="p-12 md:p-16 relative z-10">

            {/* HEADER SECTION */}
            <div className="text-center mb-12">



              <h1 className="text-6xl font-black mb-4 tracking-tighter">
                <span className="text-white drop-shadow-md">Admin</span>
                <span className="text-cyan-400 ml-3 drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]">Portal</span>
              </h1>

              <div className="flex flex-col items-center gap-2">

                <div className="h-1 w-24 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="mb-8 bg-red-500/10 border-l-4 border-red-500 rounded-r-2xl p-5 animate-shake backdrop-blur-xl">
                <div className="flex items-center gap-4">
                  <AlertCircle className="text-red-500" size={24} />
                  <div>
                    <p className="text-red-100 text-sm font-black uppercase tracking-wider">Access Denied</p>
                    <p className="text-red-200/80 text-xs font-bold leading-none">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* LOGIN FORM */}
            <form onSubmit={handleLogin} className="space-y-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-white/50 uppercase tracking-[0.2em] ml-2">
                  Identity Signature
                </label>
                <div className="relative group">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ADMINISTRATOR EMAIL"
                    className="w-full px-8 py-6 bg-black/20 border border-white/10 rounded-2xl text-white text-lg placeholder-white/10 focus:outline-none focus:border-cyan-500/50 focus:ring-4 focus:ring-cyan-500/5 transition-all duration-300 font-bold tracking-wide"
                    required
                  />
                  <Mail className="absolute left-3 -translate-x-12 opacity-0 group-focus-within:translate-x-0 group-focus-within:opacity-100 transition-all duration-500 text-cyan-400" size={20} />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-white/50 uppercase tracking-[0.2em] ml-2">
                  Encryption Key
                </label>
                <div className="relative group">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-8 py-6 bg-black/20 border border-white/10 rounded-2xl text-white text-lg placeholder-white/10 focus:outline-none focus:border-cyan-500/50 focus:ring-4 focus:ring-cyan-500/5 transition-all duration-300 font-bold tracking-wide"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 text-white/30 hover:text-cyan-400 transition-colors"
                  >
                    {showPassword ? <EyeOff size={24} /> : <Eye size={24} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-6 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xl tracking-widest shadow-[0_0_30px_rgba(8,145,178,0.2)] hover:shadow-[0_0_40px_rgba(8,145,178,0.5)] transition-all duration-500 relative overflow-hidden group active:scale-95"
              >
                {/* Button Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                <div className="flex items-center justify-center gap-4">
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={28} />
                      <span>INITIALIZING...</span>
                    </>
                  ) : (
                    <>
                      <Key size={26} />
                      <span>SECURE LOGIN</span>
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    </>
                  )}
                </div>
              </button>
            </form>
          </div>


        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shimmer { animation: shimmer 3s infinite linear; }
        .animate-shake { animation: shake 0.5s ease-in-out; }
        .animate-spin-slow { animation: spin 8s linear infinite; }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

    </div>
  );
}
