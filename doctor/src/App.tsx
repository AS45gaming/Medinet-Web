import { Toaster as Sonner } from "./ui/sonner";
import { TooltipProvider } from "./ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useParams } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { ProtectedRoute } from "../ProtectedRoute";
import { SocketProvider } from "../SocketContext";

import { createContext, useContext, useState } from "react";

// Doctor Pages
import DoctorPortalLoading from "./components/doctor/Doctor-animationpage";
import DoctorLogin from "./components/doctor/DoctorLogin";
import DoctorForgotPassword from "./components/doctor/DoctorForgotPassword";
import DoctorLanding from "./components/doctor/Doctor-home";
import DoctorProfile from "./components/doctor/Doctor-profile";
import DoctorService from "./components/doctor/Doctor-service";
import DoctorAbout from "./components/doctor/Doctor-about";
import AppointmentsRecive from "./components/doctor/AppointmentsRecivepage";
import Doctorregister from "./components/doctor/Doctor-register";
import DoctorAIChatbot from "./components/doctor/Doctor-chatbot";
import DoctorPortal from "./components/doctor/DoctorPortal.tsx";
import EPrescriptionPage from "./components/doctor/prescription-editor.tsx";
import DoctorDashboard from "./components/doctor/DoctorDashboard";



// Global Routes

import NotFound from "./components/doctor/NotFound.tsx";



// Auth Context
interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const queryClient = new QueryClient();

// Error Boundary UI
const ErrorFallback = ({ error }: { error: Error }) => (
  <div className="p-4 text-red-500 text-center">
    <h1>Error: {error.message}</h1>
    <p>Something went wrong. Please try again or contact support.</p>
  </div>
);

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = async (email: string, password: string) => {
    if (email === "test@example.com" && password === "password123") {
      setIsAuthenticated(true);
      return;
    }
    throw new Error("Invalid email or password");
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>

            <SocketProvider>
              <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Sonner />
                <Routes>
                  <Route path="/" element={<DoctorPortalLoading />} />

                  {/* Dynamic Routes */}
                  {allRoutes.map((route, index) =>
                    route.protected ? (
                      <Route key={index} element={<ProtectedRoute />}>
                        <Route path={route.path} element={route.element} />
                      </Route>
                    ) : (
                      <Route
                        key={index}
                        path={route.path}
                        element={route.element}
                      />
                    )
                  )}
                </Routes>
              </BrowserRouter>
            </SocketProvider>

          </TooltipProvider>
        </QueryClientProvider>
      </AuthContext.Provider>
    </ErrorBoundary>
  );
};

// Route Type
type AppRoute = {
  path: string;
  element: JSX.Element;
  protected?: boolean;
};

// Helper to extract doctorId from URL
const DoctorIdWrapper = ({ Component }: { Component: React.FC<{ doctorId: string }> }) => {
  const { doctorId } = useParams<{ doctorId: string }>();
  return <Component doctorId={doctorId || ''} />;
};

// Doctor Routes
const doctorRoutes: AppRoute[] = [
  // Public Routes (no authentication required)
  { path: "/doctor/login", element: <DoctorLogin /> },
  { path: "/doctor-forgot-password", element: <DoctorForgotPassword /> },
  { path: "/doctor-register", element: <Doctorregister /> },
  { path: "/doctor-about", element: <DoctorAbout /> },
  { path: "/doctor-services", element: <DoctorService /> },

  // Protected Routes (require doctorToken in localStorage)
  { path: "/doctor-landing", element: <DoctorLanding />, protected: true },
  { path: "/doctor-profile", element: <DoctorProfile />, protected: true },
  { path: "/doctor/dashboard/:doctorId", element: <DoctorIdWrapper Component={DoctorDashboard} />, protected: true },
  { path: "/doctor/appointments/:doctorId", element: <DoctorIdWrapper Component={AppointmentsRecive} />, protected: true },
  { path: "/Appointments-Recive", element: <DoctorIdWrapper Component={AppointmentsRecive} />, protected: true },
  { path: "/e-prescription", element: <EPrescriptionPage />, protected: true },
  { path: "/doctor-chatbot", element: <DoctorAIChatbot />, protected: true },
  { path: "/doctor-portal", element: <DoctorPortal />, protected: true },
];


// Combine All Routes
const allRoutes: AppRoute[] = [

  ...doctorRoutes,


  { path: "*", element: <NotFound /> },
];

export default App;
