import { useState, useEffect } from "react";
import {
  Heart,
  Mail,
  Phone,
  MapPin,
  Send,
  ArrowUp,
  Activity,
  Shield,
  Clock,
  Star,
  Users,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  ChevronRight,
  ChevronUp,
  Sparkles,
  Award,
  Globe,
  BookOpen,
  Calendar,
  FileText,
  HelpCircle,
  Home,
  Stethoscope,
  Pill,
  Microscope,
  HeartPulse,
  Brain,
  Building2,
  Ambulance,
  PhoneCall,
  MessageCircle,
  Newspaper,
  ShieldCheck,
  ChevronLeft,
  ChevronDown,
  X,
  Menu,
  Sun,
  Moon,
  Search,
  Filter,
  Bell,
  Settings,
  User,
  LogOut,
  CreditCard,
  Download,
  Upload,
  Share2,
  Copy,
  Check,
  AlertCircle,
  Info,
  XCircle,
  Play,
} from "lucide-react";

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = () => {
    if (!email.trim() || !email.includes("@")) return;

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 3000);
      setEmail("");
    }, 1000);
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="flex items-center bg-white rounded-full shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300">
        <input
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSubmit()}
          className="flex-1 px-5 py-3 text-sm bg-transparent rounded-l-full focus:outline-none text-gray-700 placeholder-gray-400"
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="px-5 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed mr-1 flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span className="hidden sm:inline">Sending...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Subscribe</span>
            </>
          )}
        </button>
      </div>

      {isSubmitted && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-green-50 text-green-700 text-sm rounded-lg shadow-lg border border-green-200 flex items-center gap-2">
          <Check className="h-4 w-4 text-green-600" />
          <span>✓ Successfully subscribed to our newsletter!</span>
        </div>
      )}
    </div>
  );
}

function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.pageYOffset > 500);
    };
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`fixed bottom-6 right-6 p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-110 hover:-translate-y-1 z-50 flex items-center gap-2 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0"
      }`}
    >
      <ArrowUp className="h-5 w-5" />
     
    </button>
  );
}

const Footer = () => {
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const socialLinks = [
    {
      Icon: Facebook,
      href: "#",
      name: "Facebook",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      Icon: Twitter,
      href: "#",
      name: "Twitter",
      color: "text-sky-500",
      bg: "bg-sky-50",
    },
    {
      Icon: Instagram,
      href: "#",
      name: "Instagram",
      color: "text-pink-600",
      bg: "bg-pink-50",
    },
    {
      Icon: Linkedin,
      href: "#",
      name: "LinkedIn",
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      Icon: Youtube,
      href: "#",
      name: "YouTube",
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  const services = [
    { name: "AI Health Assistant", icon: Brain, href: "#" },
    { name: "Symptom Checker", icon: Activity, href: "#" },
    { name: "Mental Wellness", icon: Heart, href: "#" },
    { name: "Emergency Care", icon: Ambulance, href: "#" },
    { name: "Lab Reports", icon: Microscope, href: "#" },
    { name: "Medicine Delivery", icon: Pill, href: "#" },
    { name: "Doctor Consultation", icon: Stethoscope, href: "#" },
    { name: "Health Records", icon: FileText, href: "#" },
  ];

  const quickLinks = [
    { name: "About MediNet+", icon: Info, href: "#" },
    { name: "Find Doctors", icon: Users, href: "#" },
    { name: "Hospitals Near Me", icon: Building2, href: "#" },
    { name: "Health Blog", icon: BookOpen, href: "#" },
    { name: "FAQs", icon: HelpCircle, href: "#" },
    { name: "Contact Support", icon: PhoneCall, href: "#" },
    { name: "Privacy Policy", icon: ShieldCheck, href: "#" },
    { name: "Terms of Service", icon: FileText, href: "#" },
  ];

  const resources = [
    { name: "Health Articles", icon: Newspaper, href: "#" },
    { name: "Video Library", icon: Play, href: "#" },
    { name: "Webinars", icon: Calendar, href: "#" },
    { name: "Community Forum", icon: MessageCircle, href: "#" },
    { name: "Mobile App", icon: Download, href: "#" },
  ];

  const contactInfo = [
    {
      icon: Mail,
      value: "support@medinetplus.com",
      href: "mailto:support@medinetplus.com",
    },
    { icon: Phone, value: "+1 (888) 123-4567", href: "tel:+18881234567" },
    {
      icon: MapPin,
      value: "123 Health Avenue, Medical District, CA 94105",
      href: "#",
    },
    { icon: Globe, value: "www.medinetplus.com", href: "#" },
  ];

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <>
      <footer className="bg-gradient-to-b from-white to-gray-50 text-gray-700 border-t border-gray-200">
        {/* Stats Section */}

        {/* Main Footer Content */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Brand Section - 3 columns */}
            <div className="lg:col-span-3 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-gray-900">
                    MediNet<span className="text-blue-600">+</span>
                  </h2>
                </div>

                <p className="text-gray-500 leading-relaxed text-sm">
                  Revolutionizing healthcare with AI-powered solutions. Your
                  trusted partner for personalized medical assistance, 24/7.
                </p>

                {/* Trust badges */}
                <div className="flex items-center gap-3 pt-2"></div>
              </div>

              {/* Social Links */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  Connect With Us
                </h3>
                <div className="flex flex-wrap gap-2">
                  {socialLinks.map((social, index) => (
                    <a
                      key={index}
                      href={social.href}
                      onMouseEnter={() => setHoveredLink(social.name)}
                      onMouseLeave={() => setHoveredLink(null)}
                      className={`p-3 ${social.bg} rounded-xl hover:shadow-md transition-all transform hover:-translate-y-1`}
                      aria-label={social.name}
                    >
                      <social.Icon className={`h-5 w-5 ${social.color}`} />
                    </a>
                  ))}
                </div>
              </div>

              {/* Newsletter - Mobile Only */}
              <div className="lg:hidden">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  Stay Updated
                </h3>
                <NewsletterForm />
              </div>
            </div>

            {/* Links Sections - 9 columns */}
            <div className="lg:col-span-9">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Services - Desktop */}
                <div className="hidden md:block">
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                    Our Services
                  </h3>
                  <ul className="space-y-3">
                    {services.slice(0, 6).map((item, index) => (
                      <li key={index}>
                        <a
                          href={item.href}
                          className="text-gray-500 hover:text-blue-600 text-sm flex items-center gap-2 group"
                        >
                          <item.icon className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                          <span className="group-hover:translate-x-1 transition-transform">
                            {item.name}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quick Links - Desktop */}
                <div className="hidden md:block">
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                    Quick Links
                  </h3>
                  <ul className="space-y-3">
                    {quickLinks.slice(0, 6).map((item, index) => (
                      <li key={index}>
                        <a
                          href={item.href}
                          className="text-gray-500 hover:text-blue-600 text-sm flex items-center gap-2 group"
                        >
                          <item.icon className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                          <span className="group-hover:translate-x-1 transition-transform">
                            {item.name}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Resources & Contact - Desktop */}
                <div className="hidden md:block">
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                    Resources
                  </h3>
                  <ul className="space-y-3 mb-6">
                    {resources.map((item, index) => (
                      <li key={index}>
                        <a
                          href={item.href}
                          className="text-gray-500 hover:text-blue-600 text-sm flex items-center gap-2 group"
                        >
                          <item.icon className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
                          <span className="group-hover:translate-x-1 transition-transform">
                            {item.name}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>

                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                    Contact
                  </h3>
                  <ul className="space-y-3">
                    {contactInfo.map((item, index) => (
                      <li key={index}>
                        <a
                          href={item.href}
                          className="text-gray-500 hover:text-blue-600 text-sm flex items-center gap-2 group"
                        >
                          <item.icon className="h-4 w-4 text-gray-400 group-hover:text-blue-600 flex-shrink-0" />
                          <span className="group-hover:translate-x-1 transition-transform text-xs">
                            {item.value}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mobile Accordion Sections */}
                <div className="md:hidden space-y-4">
                  {/* Services Accordion */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => toggleSection("services")}
                      className="w-full px-4 py-3 bg-white flex items-center justify-between text-left"
                    >
                      <span className="font-semibold text-gray-900">
                        Our Services
                      </span>
                      {expandedSection === "services" ? (
                        <ChevronUp className="h-5 w-5 text-blue-600" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-blue-600" />
                      )}
                    </button>
                    {expandedSection === "services" && (
                      <div className="px-4 pb-3 bg-gray-50">
                        {services.map((item, index) => (
                          <a
                            key={index}
                            href={item.href}
                            className="block py-2 text-gray-600 hover:text-blue-600 text-sm"
                          >
                            {item.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Links Accordion */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => toggleSection("quick")}
                      className="w-full px-4 py-3 bg-white flex items-center justify-between text-left"
                    >
                      <span className="font-semibold text-gray-900">
                        Quick Links
                      </span>
                      {expandedSection === "quick" ? (
                        <ChevronUp className="h-5 w-5 text-blue-600" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-blue-600" />
                      )}
                    </button>
                    {expandedSection === "quick" && (
                      <div className="px-4 pb-3 bg-gray-50">
                        {quickLinks.map((item, index) => (
                          <a
                            key={index}
                            href={item.href}
                            className="block py-2 text-gray-600 hover:text-blue-600 text-sm"
                          >
                            {item.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Resources Accordion */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => toggleSection("resources")}
                      className="w-full px-4 py-3 bg-white flex items-center justify-between text-left"
                    >
                      <span className="font-semibold text-gray-900">
                        Resources
                      </span>
                      {expandedSection === "resources" ? (
                        <ChevronUp className="h-5 w-5 text-blue-600" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-blue-600" />
                      )}
                    </button>
                    {expandedSection === "resources" && (
                      <div className="px-4 pb-3 bg-gray-50">
                        {resources.map((item, index) => (
                          <a
                            key={index}
                            href={item.href}
                            className="block py-2 text-gray-600 hover:text-blue-600 text-sm"
                          >
                            {item.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Contact Info */}
                  <div className="border border-gray-200 rounded-xl p-4 bg-white">
                    <h3 className="font-semibold text-gray-900 mb-3">
                      Contact Info
                    </h3>
                    {contactInfo.map((item, index) => (
                      <a
                        key={index}
                        href={item.href}
                        className="flex items-start gap-3 py-2 text-gray-600 hover:text-blue-600 text-sm"
                      >
                        <item.icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <span>{item.value}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter - Desktop Only */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="hidden lg:flex items-center justify-between bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-8 border border-blue-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-600 rounded-full">
                <Mail className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Subscribe to our newsletter
                </h3>
                <p className="text-sm text-gray-600">
                  Get the latest health tips and updates delivered to your inbox
                </p>
              </div>
            </div>
            <NewsletterForm />
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} MediNet+. All rights reserved.
              </p>

              <div className="flex items-center gap-6">
                <a
                  href="#"
                  className="text-xs text-gray-500 hover:text-blue-600 transition-colors"
                >
                  Privacy
                </a>
                <a
                  href="#"
                  className="text-xs text-gray-500 hover:text-blue-600 transition-colors"
                >
                  Terms
                </a>
                <a
                  href="#"
                  className="text-xs text-gray-500 hover:text-blue-600 transition-colors"
                >
                  Cookies
                </a>
                <a
                  href="#"
                  className="text-xs text-gray-500 hover:text-blue-600 transition-colors"
                >
                  Accessibility
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <ScrollToTop />
    </>
  );
};

export default Footer;
