import { Toaster as Sonner } from "./ui/sonner";
import { TooltipProvider } from "./ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { ProtectedRoute } from "../ProtectedRoute";
import { SocketProvider } from "../SocketContext";
import { ProfileProvider } from "./components/patient/services/ProfileContext";
import { LanguageProvider } from "./components/patient/store/LanguageContext";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

// Patient Routes
import MedinetLoadingPage from "./components/patient/login system/MedinetLoadingPage.tsx";
import Index from "./components/patient/Index";
import Services from "./components/patient/Services";
import NotFound from "./components/patient/pages/NotFound";
import Emergency from "./components/patient/pages/Emergency";
import Login from "./components/patient/login system/Login";
import Pharma from "./components/patient/pharma/pharamacypage";
import Contact from "./components/patient/pages/Contact";
import HealthBlogs from "./components/patient/pharmacy/HealthBlogs";
import HealthTips from "./components/patient/pharmacy/HealthTips";
import ReportUpload from "./components/patient/pages/ReportUpload";
import OnlineConsultation from "./components/patient/pages/OnlineConsultation";
import LabTestBooking from "./components/patient/pages/LabTestBooking";
import Mentalhealthhome from "./components/patient/mental-health/mentalhealth-section-sidebar";
import PatientLogin from "./components/patient/login system/PatientLogin";
import SurgeryPage from "./components/patient/pages/surgerypage";
import AI from "./components/patient/chatbot/ChatbotComponent";

import PillsManagement from "./components/patient/pages/PillsManagement.tsx";
import MyDashboard from "./components/patient/pages/mydashboard";
import MedicalEquipmentRentalPage from "./components/patient/pages/medical-Equipment-rental-page";
import BMICalculator from "./components/patient/pages/BMICalculator";
import PregnancyDueDateCalculator from "./components/patient/pages/PregnancyDueDateCalculator";
import PatientProfile from "./components/patient/pages/PatientProfile";
import DoctorFinder from "./components/patient/pages/Doctorfinder";
import BloodBankIndex from "./components/patient/pharmacy/blood-bank/bloodbankindex";
import MedicineFinder from "./components/patient/pharma/medicine-finder";

import EditProfilePage from "./components/patient/pages/editpage";
import PatientRegistration from "./components/patient/login system/patientregisterpage";
import ForgotPassword from "./components/patient/login system/forgetpasword.tsx";
import AboutPage from "./components/patient/login system/about";
import Howusepage from "./components/patient/login system/howusepage";
import PrimaryCareBooking from "./components/patient/pages/primerycare";
import HealthLibrary from "./components/patient/pages/healthlibray.tsx";
import DietPlanner from "./components/patient/pages/diet-planner";
import InsurancePortal from "./components/patient/pages/insurancepage";
import NursingFacilityPage from "./components/patient/pages/nurshing";
import PricingPage from "./components/patient/store/payment";
import BillingPage from "./components/patient/Insurance/billing.tsx";
import NotificationPage from "./components/patient/pages/NotificationPage";
import SettingsPage from "./components/patient/store/setting-page";

import DiseaseInfo from "./components/patient/pages/disease-info";
import HospitalInfo from "./components/patient/pharmacy/hospital-info";
import HospitalDetail from './components/patient/pharmacy/HospitalDetail';
import ClinicInfo from "./components/patient/pharmacy/clinic-info";

import ChildrenHealth from "./components/patient/pharmacy/ChildrenHealthPage";
import MenHealth from "./components/patient/pharmacy/MenHealthPage";
import WomenHealth from "./components/patient/pharmacy/WomenHealthPage";
import SeniorHealth from "./components/patient/pharmacy/SeniorHealthPage";
import FAQPage from "./LegalPages/FAQ";
import PrivacyPage from "./LegalPages/PrivacyPolicy";
import TermsPage from "./LegalPages/TermsAndConditions";
import PrescriptionUpload from "./components/patient/pharma/prescriptionUpload";
import PharmacyProfilePage from "./components/patient/pharma/PharmaProfilePage";
import Chronicdeseaselearnmore from "./components/patient/pages/ChronicDisease-Management-leranmore";
import Specilaziedtreatmentleartnmore from "./components/patient/pages/SpecializedTreatment-learn-more";
import Preventivecarelearnmore from "./components/patient/pages/PreventiveCare-morelearn";
import Specialties from "./components/patient/pharmacy/doctor-booking/DD-Specialties.tsx";
import MedicalNavigationfrom from "./components/patient/pharmacy/medical-navigation.tsx";

import PharmaCustomercare from "./components/patient/pharma/pharma-pages/pharma-Customer-Service";
import ReturnPolicy from "./components/patient/pharma/pharma-pages/Return-policy";
import SameDayDelivery from "./components/patient/pharma/pharma-pages/Same-Day-Delivery";
import Trackdelivery from "./components/patient/pharma/pharma-pages/track-delivery";
import FirstAidStore from "./components/patient/pharma/pharma-pages/first-aid-page";
import AllergyColdStore from "./components/patient/pharma/pharma-pages/AllergyColdStore-page";
import PersonVisitBooking from "./components/patient/pages/person-visit-booking";
import Currentcondition from "./components/patient/pages/current-condition";
import AppointmentManagement from "./components/patient/pages/Appointment-managment-page";

import DoctorInfo from "./components/patient/pharmacy/doctor-info.tsx";
import VisitHistory from "./components/patient/pages/visit-history";
import SkinHairCareStore from "./components/patient/pharma/pharma-pages/skinandhair";
import BabyProductsStore from "./components/patient/pharma/pharma-pages/babyproducts";
import PainReliefStore from "./components/patient/pharma/pharma-pages/painrelief";
import PersonalHygieneStore from "./components/patient/pharma/pharma-pages/personalhygiene";

// mental health routes
import MoodAnalysis from "./components/patient/mental-health/mood-analysis";
import MoodTracker from "./components/patient/mental-health/MoodTracker";
import MentalHealthResources from "./components/patient/mental-health/MentalHealthResources";
import AICounselingBot from "./components/patient/mental-health/AICounselingBot";
import MentalHealthReport from "./components/patient/mental-health/MentalHealthReports";
import MentalHealthProfessionals from "./components/patient/mental-health/MentalHealthProfessionals";
import MentalHealthdasboard from "./components/patient/mental-health/MentalHealthdasboard";
import MentalHealthconsultaion from "./components/patient/mental-health/MentalHealthConsultation";
import MentalHealthvoiceagent from "./components/patient/mental-health/mentalhealth-voice-agent";
import Community from "./components/patient/mental-health/mental-community";
import MentalHistory from "./components/patient/mental-health/MoodHistory";

// Specialist Department Routes
import Specialityindex from "./components/patient/pharmacy/doctor-booking/Specialties-index.tsx";
import AllSpecialties from "./components/patient/pharmacy/doctor-booking/AllSpecialties.tsx";
import SpecialtyDetail from "./components/patient/pharmacy/doctor-booking/SpecialtyDetail.tsx";
import SpecialityDoctorProfile from "./components/patient/pharmacy/doctor-booking/DoctorProfile.tsx";
import BookingPage from "./components/patient/pharmacy/doctor-booking/BookingPage.tsx";

import HospitalAppointmentBooking from './components/patient/hospital-appointment/AppointmentBooking.tsx';
import HospitalAppointmentConfirmation from './components/patient/hospital-appointment/AppointmentConfirmation';
import HospitalMyAppointments from './components/patient/hospital-appointment/MyAppointments';
import PublicAppointmentView from './components/patient/hospital-appointment/PublicAppointmentView';
import PatientQueueMonitoring from "./components/patient/hospital-appointment/PatientQueueManagement.tsx";

// Extra Links
import DDmyappointment from "./components/patient/pharmacy/hospitals-details/apollo/DD-MyAppointments";
import DDDashboard from "./components/patient/pharmacy/hospitals-details/apollo/DD-Dashboard";
import AppointmentBookingPage from "./components/patient/pharmacy/hospitals-details/apollo/AppointmentBooking";
import EmergencyBooking from "./components/patient/pharmacy/hospitals-details/apollo/Emergency-Booking";
import MedinetVideoCall from "./components/patient/pharmacy/MedinetVideoCall";
// Mock Authentication Context
interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const queryClient = new QueryClient();

// Error Boundary Fallback Component
const ErrorFallback = ({ error }: { error: Error }) => (
  <div className="p-4 text-red-500 text-center">
    <h1>Error: {error.message}</h1>
    <p>Something went wrong. Please try again or contact support.</p>
  </div>
);

const AnveNavigationListener = () => {
  const navigate = useNavigate();

  const allowedPaths = useMemo(
    () =>
      new Set<string>([
        // CORE SYSTEM
        "/home",
        "/patient/login",
        "/dashboard",
        "/patient-profile",
        "/settings",

        // MEDICAL SERVICES
        "/medical-booking",
        "/emergency",
        "/surgery",
        "/primary-care-booking",
        "/lab-test-booking",
        "/report-management",
        "/symptom-checker-dashboard",
        "/Equipment-Rental-Page",

        // PHARMACY & STORES
        "/pharmacy-new",
        "/Medicine-Finder-nav",
        "/Prescription-Upload",
        "/blood-bank-success",
        "/SkinHairCareStore",
        "/BabyProductsStore",
        "/First-Aid-store",

        // SPECIALIZED HEALTH
        "/mental-health",
        "/diet-planner",
        "/bmi-calculator",
        "/men-health",
        "/women-health",
        "/senior-health",
        "/children-health",

        // CONSULTATION
        "/Medinet-Video-Call",
        "/online-consultation",
        "/doctor-finder",
      ]),
    []
  );

  useEffect(() => {
    const handler = (event: Event) => {
      const ce = event as CustomEvent<{ path?: unknown }>;
      const path = typeof ce?.detail?.path === "string" ? ce.detail.path : "";
      if (!path) return;

      if (!allowedPaths.has(path)) {
        console.warn("[AnveNavigation] Blocked unknown path:", path);
        return;
      }

      console.log("[AnveNavigation] Navigating to:", path);
      navigate(path);
    };

    window.addEventListener("anve-navigation", handler as EventListener);
    return () => window.removeEventListener("anve-navigation", handler as EventListener);
  }, [allowedPaths, navigate]);

  return null;
};

const AnveVoiceWidgetLoader = () => {
  const location = useLocation();
  // The loading screen is displayed at the root path '/'
  const isLoading = location.pathname === '/';

  useEffect(() => {
    if (!isLoading) {
      const scriptId = 'anve-voice-script';
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://aaxlcyouksuljvmypyhy.supabase.co/functions/v1/voice-assistant-embed-js?embedId=ab9d9582-d89a-44b2-86cd-6eabcb5c09ab&position=bottom-right&theme=light';
        script.async = true;
        document.body.appendChild(script);
      }
    } else {
      // Clean up the script if we return to the loading screen
      const script = document.getElementById('anve-voice-script');
      if (script) script.remove();
      // Remove any previously rendered anve widget container just in case
      const widget = document.getElementById('anve-voice-widget');
      if (widget) widget.remove();
    }
  }, [isLoading]);

  return null;
};

const App = () => {
  // Mock authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = async (email: string, password: string) => {
    // Mock login logic (replace with your backend API call if needed)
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
            <LanguageProvider>
              <ProfileProvider>
                <SocketProvider>
                  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <Sonner />
                    <AnveNavigationListener />
                    <AnveVoiceWidgetLoader />
                    <Routes>
                      <Route path="/" element={<MedinetLoadingPage />} />

                      {allRoutes.map((route, index) => {
                        if (route.protected) {
                          return (
                            <Route key={index} element={<ProtectedRoute />}>
                              <Route path={route.path} element={route.element} />
                            </Route>
                          );
                        }
                        return (
                          <Route
                            key={index}
                            path={route.path}
                            element={route.element}
                          />
                        );
                      })}
                    </Routes>
                  </BrowserRouter>
                </SocketProvider>
              </ProfileProvider>
            </LanguageProvider>
          </TooltipProvider>
        </QueryClientProvider>
      </AuthContext.Provider>
    </ErrorBoundary>
  );
};


// Route type definition
type AppRoute = {
  path: string;
  element: JSX.Element;
  protected?: boolean;
};

// Route configurations
const patientRoutes: AppRoute[] = [
  { path: "/", element: <MedinetLoadingPage /> },
  { path: "/home", element: <Index /> },
  { path: "/login", element: <Login /> },
  { path: "/patient/login", element: <PatientLogin /> },
  { path: "/patient-register", element: <PatientRegistration /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/services", element: <Services /> },
  { path: "/mental-health", element: <Mentalhealthhome /> },
  { path: "/settings", element: <SettingsPage /> },
  { path: "/surgery", element: <SurgeryPage /> },


  {
    path: "/menstrual-cycle-calculator",
    element: <PregnancyDueDateCalculator />,
  },
  { path: "/Equipment-Rental-Page", element: <MedicalEquipmentRentalPage /> },
  { path: "/bmi-calculator", element: <BMICalculator /> },
  { path: "/primary-care-booking", element: <PrimaryCareBooking /> },
  { path: "/nursing-facility", element: <NursingFacilityPage /> },
  { path: "/pricing", element: <PricingPage selectedPlan={null} /> },
  { path: "/billing", element: <BillingPage /> },
  { path: "/how-to-use", element: <Howusepage /> },
  { path: "/insurance-portal", element: <InsurancePortal /> },
  { path: "/diet-planner", element: <DietPlanner /> },
  { path: "/health-library", element: <HealthLibrary /> },
  { path: "/emergency", element: <Emergency /> },
  { path: "/contact", element: <Contact /> },
  { path: "/pharmacy-new", element: <Pharma /> },
  { path: "/health-blogs", element: <HealthBlogs /> },
  { path: "/health-tips", element: <HealthTips /> },
  { path: "/report-management", element: <ReportUpload /> },

  { path: "/lab-test-booking", element: <LabTestBooking /> },
  { path: "/disease-info", element: <DiseaseInfo /> },

  { path: "/clinic-info", element: <ClinicInfo /> },
  { path: "/children-health", element: <ChildrenHealth /> },
  { path: "/men-health", element: <MenHealth /> },
  { path: "/women-health", element: <WomenHealth /> },
  { path: "/senior-health", element: <SeniorHealth /> },
  { path: "/dashboard", element: <MyDashboard /> },
  { path: "/edit-profile", element: <EditProfilePage /> },
  { path: "/about", element: <AboutPage /> },
  { path: "/patient-profile", element: <PatientProfile /> },
  { path: "/faq", element: <FAQPage /> },
  { path: "/privacy-policy", element: <PrivacyPage /> },
  { path: "/terms-and-conditions", element: <TermsPage /> },
  { path: "/Prescription-Upload", element: <PrescriptionUpload /> },
  { path: "/Chronic-desease-learn-more", element: <Chronicdeseaselearnmore /> },
  { path: "/Medicine-Finder-nav", element: <MedicineFinder /> },
  {
    path: "/Specilazied-learn-more",
    element: <Specilaziedtreatmentleartnmore />,
  },
  { path: "/medical-booking", element: <MedicalNavigationfrom /> },
  // { path: "/Person-Visit-Booking", element: <PersonVisitBooking /> },
  { path: "/medical-booking", element: <MedicalNavigationfrom /> },
  { path: "/PillsManagement", element: < PillsManagement /> },
  { path: "/SkinHairCareStore", element: < SkinHairCareStore /> },
  { path: "/BabyProductsStore", element: < BabyProductsStore /> },
  { path: "/PainReliefStore", element: < PainReliefStore /> },
  { path: "/PersonalHygieneStore", element: < PersonalHygieneStore /> },
  { path: "/Preventive-care-learn-more", element: <Preventivecarelearnmore /> },
  { path: "/pharmaProfile-page", element: <PharmacyProfilePage /> },
  { path: "/blood-bank-success", element: <BloodBankIndex /> },
  { path: "/Pharma-Customercare-support", element: <PharmaCustomercare /> },
  { path: "/Return-Policy", element: <ReturnPolicy /> },
  { path: "/Same-Day-Delivery", element: <SameDayDelivery /> },
  { path: "/Track-delivery", element: <Trackdelivery /> },
  { path: "/First-Aid-store", element: <FirstAidStore /> },
  { path: "/Allergy-cold-store", element: <AllergyColdStore /> },
  { path: "/symptom-checker-dashboard", element: <Currentcondition /> },
  { path: "/Appointment-Management-panel", element: <AppointmentManagement /> },

  { path: "/visit-history", element: <VisitHistory /> },

  // Specialist Department Routes
  { path: "/doctor-info", element: <DoctorInfo /> },
  { path: "/specialties", element: <Specialties /> },
  { path: "/specialties-index", element: <Specialityindex /> },
  { path: "/all-specialties", element: <AllSpecialties /> },
  { path: "/specialty/:slug", element: <SpecialtyDetail /> },
  { path: "/doctor/:id", element: <SpecialityDoctorProfile /> },
  { path: "/book/:id", element: <BookingPage /> },



  // Mental Health Routes

  { path: "/mood-analysis", element: <MoodAnalysis /> },
  { path: "/Mood-Tracker", element: <MoodTracker /> },
  { path: "/MentalHealth-Resources", element: <MentalHealthResources /> },
  { path: "/AI-Counseling-Bot", element: <AICounselingBot /> },
  { path: "/Mental-Health-Report", element: <MentalHealthReport /> },
  {
    path: "/Mental-Health-Professionals",
    element: <MentalHealthProfessionals />,
  },
  { path: "/Mental-Health-dasboard", element: <MentalHealthdasboard /> },
  { path: "/Mental-Health-consultaion", element: <MentalHealthconsultaion /> },
  { path: "/Mental-Health-voice-agent", element: <MentalHealthvoiceagent /> },
  { path: "/Community", element: <Community /> },
  { path: "/mood-history", element: <MentalHistory /> },
];

const hospitalandclinicRoutes: AppRoute[] = [
  { path: "/hospital-info", element: <HospitalInfo /> },
  { path: "/hospital/:slug", element: <HospitalDetail /> },
  { path: "/patient-queue", element: <PatientQueueMonitoring /> },
  { path: "/book-appointment/:doctorId", element: <AppointmentBookingPage /> },
  { path: "/DD-my-appointment", element: <DDmyappointment /> },
  { path: "/Apollo-Dashboard", element: <DDDashboard /> },
  { path: "/appointment-confirmation", element: <HospitalAppointmentConfirmation /> },
  { path: "/book-appointment", element: <HospitalAppointmentBooking /> },
  { path: "/my-appointments", element: <HospitalMyAppointments /> },
  { path: "/appointment/:appointmentId", element: <PublicAppointmentView /> },

  { path: "/emergency-booking", element: <EmergencyBooking /> },
];

const socketRoutes: AppRoute[] = [
  { path: "/online-consultation", element: <OnlineConsultation /> },
  { path: "/doctor-finder", element: <DoctorFinder /> },
  { path: "/notifications", element: <NotificationPage /> },
  { path: "/Medinet-Video-Call", element: <MedinetVideoCall /> },

  { path: "/chatbot", element: <AI />, protected: true },
];


const allRoutes: AppRoute[] = [
  ...patientRoutes,
  ...hospitalandclinicRoutes,

  ...socketRoutes,

  { path: "*", element: <NotFound /> },
];


export default App;
