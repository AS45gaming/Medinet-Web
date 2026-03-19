import React, { useState, useEffect } from "react";
import { useServiceAuth } from "../../pages/ServiceAuthProvider";
import { useNavigate, NavLink } from "react-router-dom";
import { Home, CalendarDays, Users, Stethoscope, FileText, Settings, LogOut, Menu, X, AlertCircle } from "lucide-react";
import axios from "axios";

interface DashboardStats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}

const ClinicAdmin = () => {
  const { provider, logout } = useServiceAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  });
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:4000`;

  useEffect(() => {
    const fetchProviderData = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/service-provider-login');
        return;
      }

      try {
        // Fetch provider profile from backend
        const response = await axios.get(`${API_URL}/api/services/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data.success) {
          console.log('Provider data fetched:', response.data.data);
          // Update provider context with fresh data
          // You might want to update the context here if needed
        }
      } catch (error: any) {
        console.error('Error fetching provider data:', error);
        if (error.response?.status === 401) {
          // Token expired or invalid, redirect to login
          localStorage.removeItem('authToken');
          localStorage.removeItem('service_provider');
          navigate('/service-provider-login');
        }
      }
    };

    const fetchDashboardStats = async () => {
      if (!provider?.organizationName) {
        setIsLoading(false);
        return;
      }

      try {
        setError("");
        console.log('🔄 Fetching clinic dashboard stats for:', provider.organizationName);

        const response = await axios.get(
          `${API_URL}/api/appointments/dashboard/stats/${encodeURIComponent(provider.organizationName)}`
        );

        if (response.data.success) {
          const apiStats = response.data.data;
          setStats({
            total: apiStats.totalAppointments || 0,
            pending: apiStats.pendingAppointments || 0,
            confirmed: apiStats.confirmedAppointments || 0,
            completed: apiStats.completedAppointments || 0,
            cancelled: apiStats.cancelledAppointments || 0,
          });
        }
      } catch (err: any) {
        console.error('❌ Error fetching clinic dashboard stats:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load dashboard stats');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProviderData();
    fetchDashboardStats();
  }, [navigate, provider]);

  const handleLogout = () => {
    logout();
    navigate("/service-provider-login");
  };

  const getOrganizationName = () => {
    const org = provider?.organizationName;
    if (org) return org;
    const email = provider?.email;
    if (email) return email.split("@")[0];
    return "Clinic";
  };

  const getOrganizationInitials = () => {
    const name = getOrganizationName();
    return name.slice(0, 2).toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-900 flex items-center justify-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-400 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-900 via-slate-900 to-black text-white">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-64" : "w-20"} bg-black/40 backdrop-blur-xl border-r border-slate-800 flex flex-col transition-all duration-300 relative z-50`}>
        <div className="h-16 flex items-center px-4 border-b border-slate-800 justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-400 font-bold flex-shrink-0">
              {getOrganizationInitials()}
            </div>
            {sidebarOpen && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-200 truncate">{getOrganizationName()}</p>
                <p className="text-xs text-slate-400 truncate">{provider?.email || "Clinic Admin"}</p>
              </div>
            )}
          </div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors flex-shrink-0">
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <nav className="p-2 space-y-1 text-slate-300 flex-1">
          <NavLink to="/service-provider-dashboard" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition hover:bg-slate-800 ${isActive ? "bg-slate-800 text-blue-400" : ""}`}>
            <Home className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="truncate">Dashboard</span>}
          </NavLink>
          <NavLink to={`/service-provider/${provider?.id}/appointments`} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition hover:bg-slate-800 ${isActive ? "bg-slate-800 text-blue-400" : ""}`}>
            <CalendarDays className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="truncate">Appointments</span>}
          </NavLink>
          <NavLink to={`/service-provider/${provider?.id}/patients`} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition hover:bg-slate-800 ${isActive ? "bg-slate-800 text-blue-400" : ""}`}>
            <Users className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="truncate">Patients</span>}
          </NavLink>
          <NavLink to={`/service-provider/${provider?.id}/doctors`} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition hover:bg-slate-800 ${isActive ? "bg-slate-800 text-blue-400" : ""}`}>
            <Stethoscope className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="truncate">Doctors</span>}
          </NavLink>
          <NavLink to={`/service-provider/${provider?.id}/settings`} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg transition hover:bg-slate-800 ${isActive ? "bg-slate-800 text-blue-400" : ""}`}>
            <Settings className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="truncate">Settings</span>}
          </NavLink>
        </nav>

        <div className="mt-auto p-2 border-t border-slate-800">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-rose-600/20 text-rose-400 transition">
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="truncate">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Dashboard */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Clinic Dashboard</h1>
            <p className="text-slate-400 mt-1">Welcome back, {getOrganizationName()}</p>
          </div>
          <div className="text-right">
            <p className="text-slate-400 text-sm">Logged in as</p>
            <p className="text-slate-200 font-medium">{provider?.email}</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-400" />
              <div>
                <h3 className="text-sm font-medium text-red-300">Error Loading Dashboard</h3>
                <p className="text-sm text-red-400 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="p-6 bg-slate-800/60 backdrop-blur-xl rounded-2xl shadow hover:scale-105 transition">
            <p className="text-sm text-slate-400">Total</p>
            <h2 className="text-2xl font-bold">{stats.total}</h2>
          </div>
          <div className="p-6 bg-yellow-500/20 text-yellow-400 rounded-2xl shadow hover:scale-105 transition">
            <p className="text-sm">Pending</p>
            <h2 className="text-2xl font-bold">{stats.pending}</h2>
          </div>
          <div className="p-6 bg-indigo-500/20 text-indigo-400 rounded-2xl shadow hover:scale-105 transition">
            <p className="text-sm">Confirmed</p>
            <h2 className="text-2xl font-bold">{stats.confirmed}</h2>
          </div>
          <div className="p-6 bg-emerald-500/20 text-emerald-400 rounded-2xl shadow hover:scale-105 transition">
            <p className="text-sm">Completed</p>
            <h2 className="text-2xl font-bold">{stats.completed}</h2>
          </div>
          <div className="p-6 bg-rose-500/20 text-rose-400 rounded-2xl shadow hover:scale-105 transition">
            <p className="text-sm">Cancelled</p>
            <h2 className="text-2xl font-bold">{stats.cancelled}</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow">
            <h2 className="text-lg font-semibold mb-4">Today's Appointments</h2>
            <div className="h-48 flex items-center justify-center text-slate-400">[Appointments List Placeholder]</div>
          </div>
          <div className="p-6 bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow">
            <h2 className="text-lg font-semibold mb-4">Patient Statistics</h2>
            <ul className="space-y-3">
              <li className="flex justify-between text-slate-300"><span>New Patients This Month</span><span className="text-blue-400">+24</span></li>
              <li className="flex justify-between text-slate-300"><span>Follow-up Visits</span><span className="text-emerald-400">+18</span></li>
              <li className="flex justify-between text-slate-300"><span>Cancellation Rate</span><span className="text-yellow-400">5.2%</span></li>
            </ul>
          </div>
        </div>

        {/* Provider Information Section */}
        <div className="mt-8 p-6 bg-slate-800/50 backdrop-blur-xl rounded-2xl shadow">
          <h2 className="text-lg font-semibold mb-4 text-blue-400">Organization Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-slate-400">Organization Name</p>
              <p className="text-base font-medium text-slate-200">{provider?.organizationName || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Organization Type</p>
              <p className="text-base font-medium text-slate-200 capitalize">{provider?.organizationType || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Work Role</p>
              <p className="text-base font-medium text-slate-200">{provider?.workRole || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Email</p>
              <p className="text-base font-medium text-slate-200">{provider?.email || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Phone</p>
              <p className="text-base font-medium text-slate-200">{provider?.phone || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Address</p>
              <p className="text-base font-medium text-slate-200">
                {provider?.address ? `${provider.address}, ${provider.city}, ${provider.state}` : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClinicAdmin;