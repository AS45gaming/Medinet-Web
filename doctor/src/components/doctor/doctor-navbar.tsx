import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Stethoscope, Heart } from 'lucide-react';
import logo from "/svg/logo.png";
import { motion } from "framer-motion";

const DoctorNavbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const location = useLocation();

  const isActivePath = (path: string) => location.pathname === path;

  const navLinkClasses = (path: string) =>
    isActivePath(path)
      ? 'text-wellify-600 hover:text-wellify-700 transition-colors duration-300 border-b-2 border-wellify-600 px-3 py-2 rounded-md text-sm font-medium'
      : 'text-gray-700 hover:text-wellify-600 transition-colors duration-300 px-3 py-2 rounded-md text-sm font-medium';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg bg-white/80 shadow-sm border-b border-gray-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            className="flex items-center"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <Link
              to="/doctor-landing"
              className="flex items-center"
              aria-label="MediNet+ Home"
              onMouseEnter={() => setHoveredLink("logo")}
              onMouseLeave={() => setHoveredLink(null)}
            >
              {/* Optimized Logo Container - Removed extra padding */}
              <div className="relative flex items-center justify-center">
                {/* Minimalist Hover Decoration - Adjusted to fit logo tightly */}
                <motion.div
                  className="absolute -inset-2 bg-gradient-to-br from-cyan-50/40 to-sky-50/40 rounded-lg opacity-0 group-hover:opacity-100"
                  initial={false}
                  animate={{
                    scale: hoveredLink === "logo" ? 1 : 0.95,
                    opacity: hoveredLink === "logo" ? 1 : 0,
                  }}
                  transition={{ duration: 0.2 }}
                />

                <motion.img
                  src={logo}
                  alt="MediNet+"
                  className="h-14 md:h-16 w-auto object-contain relative z-10 transition-all duration-300"
                  animate={{
                    scale: hoveredLink === "logo" ? 1.02 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            </Link>
          </motion.div>

          {/* Desktop Menu */}
          <nav className="hidden md:flex items-center space-x-4">
            <Link to="/doctor-landing" className={navLinkClasses('/doctor-landing')}>Home</Link>
            <Link to="/Appointments-Recive" className={navLinkClasses('/Appointments-Recive')}>Appointments</Link>
            <Link to="/doctor-about" className={navLinkClasses('/doctor-about')}>About</Link>
            <Link to="/doctor-profile" className={navLinkClasses('/doctor-profile')}>Profile</Link>
          </nav>

          {/* Doctor Badge */}
          <div className="hidden lg:flex items-center space-x-4">
            <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-accent-100 text-accent-600">
              <Stethoscope className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-gray-700">Doctor Portal</p>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 hover:text-wellify-600 focus:outline-none"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-2 space-y-1">
            <Link to="/doctor-landing" className={navLinkClasses('/doctor/landing')}>Home</Link>
            <Link to="/doctor-services" className={navLinkClasses('/doctor-services')}>Services</Link>
            <Link to="/doctor-about" className={navLinkClasses('/doctor-about')}>About</Link>
            <Link to="/doctor-contact" className={navLinkClasses('/doctor-contact')}>Contact</Link>
            <Link to="/doctor-learning" className={navLinkClasses('/doctor-learning')}>Learning</Link>
            <Link to="/doctor-profile" className={navLinkClasses('/doctor-profile')}>Profile</Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default DoctorNavbar;
