import React from "react";
import {
  Home,
  CreditCard,
  FileText,
  DollarSign,
  HelpCircle,
  Shield,
  Menu,
  X,
} from "lucide-react";

type ActiveSection =
  | "dashboard"
  | "policies"
  | "claims"
  | "billing"
  | "support";

interface SidebarProps {
  activeSection: ActiveSection;
  onSectionChange: (section: ActiveSection) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSectionChange,
}) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const navItems = [
    { icon: Home, label: "Dashboard", key: "dashboard" as ActiveSection },
    { icon: Shield, label: "My Policies", key: "policies" as ActiveSection },
    { icon: FileText, label: "Claims", key: "claims" as ActiveSection },
    { icon: DollarSign, label: "Billing", key: "billing" as ActiveSection },
    { icon: HelpCircle, label: "Support", key: "support" as ActiveSection },
  ];

  const handleSectionChange = (section: ActiveSection) => {
    onSectionChange(section);
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Top Bar with Hamburger and Title */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white shadow-md">
        <div className="flex items-center p-4">
          {/* Hamburger Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="w-12 h-12 bg-white rounded-xl shadow border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-all duration-300 hover:shadow-md"
          >
            {isMenuOpen ? <X className="w-6 h-6 text-gray-700" /> : <Menu className="w-6 h-6 text-gray-700" />}
          </button>
          
          {/* Dashboard Title */}
          <div className="ml-4 flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                MediNet<span className="text-2xl text-indigo-600">+</span>
              </h1>
              <p className="text-gray-600 text-sm">Insurance Portal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Dropdown Navigation Menu */}
      {isMenuOpen && (
        <div className="fixed top-20 left-4 z-40 bg-gradient-to-b from-indigo-600 to-purple-700 text-white rounded-xl shadow-2xl border border-indigo-500/30 min-w-[220px] animate-slideDown">
          {/* Navigation */}
          <nav className="p-3">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.key}>
                  <button
                    onClick={() => handleSectionChange(item.key)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                      activeSection === item.key
                        ? "bg-white/20 text-white shadow-lg"
                        : "text-indigo-200 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <item.icon size={18} />
                    <span className="font-medium text-sm">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>


          {/* Help Section */}
          
        </div>
      )}

      <style >{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slideDown {
          animation: slideDown 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
};

export default Sidebar;