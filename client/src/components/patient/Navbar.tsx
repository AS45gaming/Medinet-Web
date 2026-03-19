
import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../patient/store/LanguageContext.tsx";
import SearchSection from "./search-system/SearchSection";
import logo from "/svg/logo.png";

import {
  Menu,
  BriefcaseMedical,
  X,
  Pill,
  UserCircle,
  LogIn,
  ShieldCheck,
  AlertCircle,
  TestTube,
  Ruler,
  Baby,
  Upload,
  ScanLine,
  MessageCircle,
  Stethoscope,
  Calendar,
  Droplets,
  Scissors,
  Building,
  BookOpen,
  Bell,
  ScrollText,
  Worm,
  ClipboardList,
  Building2,
  ChevronDown,
  ChevronUp,
  Wrench,
  Home,
  Heart,
  Sparkles,
  PawPrint,
} from "lucide-react";
import { Button } from "../../ui/button";


interface DropdownItem {
  to: string;
  icon: React.ElementType;
  text: string;
  description?: string;
}

interface MobileDropdownProps {
  title: string;
  items: DropdownItem[];
  onClose: () => void;
}

const MobileDropdown: React.FC<MobileDropdownProps> = ({
  title,
  items,
  onClose,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <motion.div className="w-full" layout>
      <motion.button
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center px-4 py-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-all duration-300 border border-blue-100"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <span className="font-semibold text-gray-800">{title}</span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-5 h-5 text-blue-600" />
        </motion.div>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="pl-4 space-y-2 mt-2 overflow-hidden"
          >
            {items.map((item, index) => (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.to}
                  className="flex items-center px-4 py-3 rounded-lg bg-white/80 backdrop-blur-sm hover:bg-blue-50 hover:shadow-md transition-all duration-300 group border border-transparent hover:border-blue-200"
                  onClick={onClose}
                >
                  <div className="p-2 rounded-lg bg-blue-100 group-hover:bg-blue-200 transition-colors duration-300 mr-3">
                    <item.icon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-800 group-hover:text-blue-700">
                      {item.text}
                    </div>
                    {item.description && (
                      <div className="text-xs text-gray-500 mt-1">
                        {item.description}
                      </div>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isMenuOpen]);

  const isActivePath = (path: string) => location.pathname === path;

  const navLinkClasses = (path: string) => {
    const baseClasses =
      "px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 relative group";
    return isActivePath(path)
      ? `${baseClasses} text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg`
      : `${baseClasses} text-gray-700 hover:text-blue-600 hover:bg-blue-50`;
  };

  const mobileNavLinkClasses = (path: string) => {
    const baseClasses =
      "flex items-center px-4 py-3 rounded-xl text-base font-medium transition-all duration-300 group";
    return isActivePath(path)
      ? `${baseClasses} text-blue-600 bg-blue-50 border border-blue-200 shadow-sm`
      : `${baseClasses} text-gray-700 hover:bg-blue-50 hover:text-blue-600`;
  };

  const menuVariants: any = {
    closed: {
      x: "100%",
      transition: {
        type: "spring",
        damping: 40,
        stiffness: 400,
      },
    },
    open: {
      x: 0,
      transition: {
        type: "spring",
        damping: 40,
        stiffness: 400,
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    closed: { opacity: 0, x: 50 },
    open: { opacity: 1, x: 0 },
  };

  return (
    <>
      <motion.header
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/90 border-b border-gray-200/50"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div
          className={`container mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-300 ${scrolled ? "py-2" : "py-3"
            }`}
        >
          <div className="flex items-center justify-between">
            {/* Logo */}
           <Link to="/home" aria-label="MediNet+ home" className="no-underline">
              <motion.div whileHover={{ scale:1.03 }} whileTap={{ scale: 0.97 }} className="flex items-center gap-2.5">
                <img
                  src={logo}
                  alt="MediNet+"
                  className="h-22 md:h-24 w-auto object-contain"
                />
              </motion.div>
            </Link>


            
            {/* searchbox */}
            <motion.div className="flex items-center flex-1 justify-center">
              <div className="w-full max-w-2xl">
                <SearchSection />
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Link to="/home" className={navLinkClasses("/home")}>
                  <Home className="w-4 h-4 inline mr-2" />
                  {t("nav", "home")}
                </Link>
              </motion.div>



              <motion.div
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Link
                  to="/patient-profile"
                  className={navLinkClasses("/patient-profile")}
                >
                  <UserCircle className="w-4 h-4 inline mr-2" />
                  {t("nav", "profile")}
                </Link>
              </motion.div>

              {/* Language Selector - Desktop */}
              <motion.div
                className="relative"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <button
                  onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border border-blue-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                  </svg>
                  {t("settings", "chooseLanguage") || "Choose Language"}
                  <svg className={`h-4 w-4 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isLangDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                    <button
                      onClick={() => { setLanguage('en'); setIsLangDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 hover:bg-blue-50 transition-colors flex items-center gap-3 ${language === 'en' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
                    >
                      <span className="text-xl">🇬🇧</span>
                      <span>English</span>
                      {language === 'en' && <span className="ml-auto text-blue-600">✓</span>}
                    </button>
                    <button
                      onClick={() => { setLanguage('or'); setIsLangDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 hover:bg-blue-50 transition-colors flex items-center gap-3 ${language === 'or' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
                    >
                      <span className="text-xl">🇮🇳</span>
                      <span>ଓଡ଼ିଆ (Odia)</span>
                      {language === 'or' && <span className="ml-auto text-blue-600">✓</span>}
                    </button>
                    <button
                      onClick={() => { setLanguage('te'); setIsLangDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 hover:bg-blue-50 transition-colors flex items-center gap-3 ${language === 'te' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'}`}
                    >
                      <span className="text-xl">🇮🇳</span>
                      <span>తెలుగు (Telugu)</span>
                      {language === 'te' && <span className="ml-auto text-blue-600">✓</span>}
                    </button>
                  </div>
                )}
              </motion.div>

              {/* Menu Toggle Button */}
              <motion.button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="relative p-3 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border border-blue-200 transition-all duration-300 group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Toggle menu"
              >
                <div className="relative w-6 h-6 flex items-center justify-center">
                  <motion.div
                    animate={isMenuOpen ? "open" : "closed"}
                    variants={{
                      closed: { rotate: 0 },
                      open: { rotate: 90 },
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    {isMenuOpen ? (
                      <X className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Menu className="w-5 h-5 text-blue-600" />
                    )}
                  </motion.div>
                </div>
                <motion.div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
              </motion.button>
            </nav>

            {/* Mobile Menu Toggle */}
            <motion.button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden relative p-3 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Toggle menu"
            >
              <div className="relative w-6 h-6 flex items-center justify-center">
                <motion.div
                  animate={isMenuOpen ? "open" : "closed"}
                  variants={{
                    closed: { rotate: 0 },
                    open: { rotate: 90 },
                  }}
                  transition={{ duration: 0.3 }}
                >
                  {isMenuOpen ? (
                    <X className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Menu className="w-5 h-5 text-blue-600" />
                  )}
                </motion.div>
              </div>
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Spacer for fixed navbar */}
      <div className="h-20 md:h-24"></div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
              onClick={() => setIsMenuOpen(false)}
            />

            <motion.div
              variants={menuVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="fixed right-0 top-0 h-full w-80 max-w-[90vw] z-[70] bg-gradient-to-b from-white to-blue-50/30 shadow-2xl border-l border-blue-200/50 backdrop-blur-xl overflow-y-auto"
            >
              <div className="p-6 space-y-6 h-full">
                {/* Header */}
                <motion.div
                  className="flex justify-between items-center pb-4 border-b border-blue-200/50"
                  variants={itemVariants}
                >
                  <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      {t("common", "menu") || "Menu"}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      {t("common", "exploreServices") || "Explore our services"}
                    </p>
                  </div>
                  <motion.button
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors duration-200"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="h-5 w-5 text-blue-600" />
                  </motion.button>
                </motion.div>

                {/* Quick Links */}
                <motion.div className="space-y-2" variants={itemVariants}>
                  <Link
                    to="/pharmacy-new"
                    className={mobileNavLinkClasses("/pharmacy-new")}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <BriefcaseMedical className="w-5 h-5 mr-3" />
                    {t("nav", "pharmacy")}
                  </Link>
                  <Link
                    to="/insurance-portal"
                    className={mobileNavLinkClasses("/insurance-portal")}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <ShieldCheck className="w-5 h-5 mr-3" />
                    {t("nav", "insurance")}
                  </Link>
                
                </motion.div>

                {/* Dropdown Sections */}
                <motion.div className="space-y-4" variants={itemVariants}>
                  <MobileDropdown
                    title="Health Tools"
                    items={[
                      {
                        to: "/emergency",
                        icon: AlertCircle,
                        text: "Emergency Services",
                        description: "24/7 emergency care",
                      },
                      {
                        to: "/PillsManagement",
                        icon: Pill,
                        text: "My Medications",
                        description: "View prescriptions",
                      },
                      {
                        to: "/lab-test-booking",
                        icon: TestTube,
                        text: "Lab Test Booking",
                        description: "Book diagnostic tests",
                      },
                      {
                        to: "/bmi-calculator",
                        icon: Ruler,
                        text: "BMI Calculator",
                        description: "Check your health score",
                      },
                      {
                        to: "/menstrual-cycle-calculator",
                        icon: Baby,
                        text: "Menstrual Cycle Calculator",
                        description: "Track menstrual health",
                      },
                      {
                        to: "/Equipment-Rental-Page",
                        icon: BriefcaseMedical,
                        text: "Equipment Rental",
                        description: "Medical equipment",
                      },
                    ]}
                    onClose={() => setIsMenuOpen(false)}
                  />

                  <MobileDropdown
                    title="Healthcare"
                    items={[
                      {
                        to: "/mental-health",
                        icon: MessageCircle,
                        text: "Mental Health",
                        description: "Therapy & counseling",
                      },
                      {
                        to: "/medical-booking",
                        icon: Calendar,
                        text: "Appointments",
                        description: "Nearby facilities",
                      },
                      {
                        to: "/blood-bank-success",
                        icon: Droplets,
                        text: "Blood Bank",
                        description: "Donate & request",
                      },
                      {
                        to: "/surgery",
                        icon: Scissors,
                        text: "Surgical Services",
                        description: "Surgical care",
                      },
                      {
                        to: "/nursing-facility",
                        icon: Building,
                        text: "Nursing Facilities",
                        description: "Care homes",
                      },
                      {
                        to: "/veterinary",
                        icon: PawPrint,
                        text: "Veterinary Care",
                        description: "Pet healthcare",
                      },
                    ]}
                    onClose={() => setIsMenuOpen(false)}
                  />

                  <MobileDropdown
                    title="Resources"
                    items={[
                      {
                        to: "/health-tips",
                        icon: Bell,
                        text: "Health Tips",
                        description: "Daily wellness tips",
                      },
                      {
                        to: "/health-library",
                        icon: ScrollText,
                        text: "Health Library",
                        description: "Medical information",
                      },
                      {
                        to: "/disease-info",
                        icon: Worm,
                        text: "Disease Info",
                        description: "Condition details",
                      },
                      {
                        to: "/diet-planner",
                        icon: ClipboardList,
                        text: "Diet Planner",
                        description: "Nutrition plans",
                      },
                    ]}
                    onClose={() => setIsMenuOpen(false)}
                  />
                </motion.div>



                {/* Auth Button */}
                <motion.div
                  className="pt-2"
                  variants={itemVariants}
                >
                  {localStorage.getItem("token") ? (
                    <Button
                      className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                      onClick={() => {
                        localStorage.removeItem("token");
                        navigate("/login");
                        setIsMenuOpen(false);
                      }}
                    >
                      <LogIn className="h-5 w-5" />
                      <span className="font-semibold">{t("nav", "logout")}</span>
                    </Button>
                  ) : (
                    <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                      <Button className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                        <LogIn className="h-5 w-5" />
                        <span className="font-semibold">{t("common", "login") || "Login"}</span>
                      </Button>
                    </Link>
                  )}
                </motion.div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;