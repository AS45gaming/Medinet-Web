import React, { ReactNode } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import ServiceProviderLogin from "./pages/ServiceProviderLogin.tsx";
import ServiceProviderSignup from "./pages/ServiceProviderSignup";
import HospitalProviderDashboard from "./components/hospital-admin/pages/HospitalProviderDashboard.tsx";
import AppointmentsPage from "./components/hospital-admin/pages/AppointmentsPage";
import DepartmentsPage from "./components/hospital-admin/pages/DepartmentsPage";
import AccountsPage from "./components/hospital-admin/pages/AccountsPage";
import LabTestManagement from "./components/laboratory/LabTestManagement";
import NotFound from "./pages/NotFound";
import PillsManagementProvider from "./pages/PillsManagementProvider";
import DynamicDashboard from "./components/DynamicDashboard";

import ProtectedRoute from "./components/hospital-admin/ProtectedRoute.tsx";
import { ServiceAuthProvider } from "./pages/ServiceAuthProvider.tsx";
import NursingAdmin from "./components/nursing-admin/home";
import PharmacyAdmin from "./components/pharmacy-admin/pharmacyhome.tsx"
import LABAdmin from "./components/external labortary-admin/lab-home.tsx"
import ClinicAdmin from"./components/clinic-admin/clinic-home.tsx"
import { Toaster } from "./ui/toaster";
import { Toaster as Sonner } from "./ui/sonner";
import { TooltipProvider } from "./ui/tooltip";
import  HospitalQueueSystem  from "./components/hospital-admin/pages/HospitalQueueSystem";
type AppRoute = {
  path: string;
  element: ReactNode;
  protected?: boolean;
};

const appRoutes: AppRoute[] = [
  { path: "/service-provider-login", element: <ServiceProviderLogin /> },
  { path: "/service-provider-signup", element: <ServiceProviderSignup /> },
  { path: "/service-provider-dashboard", element: <DynamicDashboard />, protected: true },
  { path: "/Hospital-dashboard", element: <HospitalProviderDashboard />, protected: true },
  { path: "/service-provider/:id/appointments", element: <AppointmentsPage />, protected: true },
  { path: "/service-provider/:id/departments", element: <DepartmentsPage />, protected: true },
  { path: "/service-provider/:id/accounts", element: <AccountsPage />, protected: true },
  { path: "/provider/pills-management", element: <PillsManagementProvider />, protected: true },
  { path: "/service-provider/:id/queue-system", element: <HospitalQueueSystem />, protected: true },
  { path: "/service-provider/:id/laboratory", element: <LabTestManagement />, protected: true },
  { path: "/Nursing-Admin", element: <NursingAdmin/>, protected: true },
  { path: "/Pharamacy-admin", element: <PharmacyAdmin/>, protected: true },
  { path: "/LAB-admin", element: <LABAdmin />, protected: true },
  { path: "/Clinic-admin", element: <ClinicAdmin/>, protected: true },
  { path: "*", element: <NotFound /> },
];

const App = () => {
  return (
    <ServiceAuthProvider>
      <TooltipProvider>
        <Router>
          <Routes>
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/service-provider-login" replace />} />

            {/* Dynamic routes */}
            {appRoutes.map(({ path, element, protected: isProtected }) => (
              <Route
                key={path}
                path={path}
                element={isProtected ? <ProtectedRoute>{element}</ProtectedRoute> : element}
              />
            ))}
          </Routes>
        </Router>

        {/* Global helpers */}
        <Toaster />
        <Sonner />
      </TooltipProvider>
    </ServiceAuthProvider>
  );
};

export default App;