import React, { useEffect, useState } from "react";
import { useServiceAuth, getDashboardRoute } from "../pages/ServiceAuthProvider";
import { useNavigate } from "react-router-dom";
import HospitalProviderDashboard from "../components/hospital-admin/pages/HospitalProviderDashboard";
import NursingAdmin from "../components/nursing-admin/home";
import PharmacyAdmin from "../components/pharmacy-admin/pharmacyhome";
import LABAdmin from "../components/external labortary-admin/lab-home";
import ClinicAdmin from "../components/clinic-admin/clinic-home";

const DynamicDashboard = () => {
  const { provider, isLoading, fetchProfile } = useServiceAuth();
  const navigate = useNavigate();
  const [dashboardReady, setDashboardReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      // If not logged in and not loading, redirect to login
      if (!isLoading && !provider) {
        const token = localStorage.getItem("sp_token") || localStorage.getItem("authToken");
        if (!token) {
          navigate("/service-provider-login", { replace: true });
          return;
        }
        // Token exists but provider not loaded yet — try to fetch
        await fetchProfile();
      }

      if (provider) {
        // Redirect to the specific dashboard route for this org type
        const route = getDashboardRoute(provider.organizationType);
        if (route !== "/service-provider-dashboard") {
          navigate(route, { replace: true });
          return;
        }
      }

      setDashboardReady(true);
    };

    init();
  }, [provider, isLoading, navigate, fetchProfile]);

  if (isLoading || !dashboardReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-400 border-t-transparent"></div>
          <p className="text-slate-400 text-sm animate-pulse">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!provider) {
    return null; // Will redirect via useEffect
  }

  // Fallback: Route to appropriate dashboard based on organization type
  switch (provider.organizationType) {
    case "hospital":
      return <HospitalProviderDashboard />;
    case "clinic":
      return <ClinicAdmin />;
    case "nursing":
      return <NursingAdmin />;
    case "pharmacy":
      return <PharmacyAdmin />;
    case "lab":
      return <LABAdmin />;
    default:
      console.warn("Unknown organization type:", provider.organizationType);
      return <HospitalProviderDashboard />;
  }
};

export default DynamicDashboard;
