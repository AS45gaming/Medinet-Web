import { useState } from "react";
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Stethoscope, 
  Phone, 
  ChevronLeft, 
  ChevronRight, 
  Video,
  Home
} from "lucide-react";
import { Link } from "react-router-dom"; 

type ActiveSection = "dashboard" | "doctors" | "consultations" | "services" | "contact" | "myAppointments" | "home";

interface SidebarProps {
  activeSection: ActiveSection;
  onSectionChange: (section: ActiveSection) => void;
}

const Sidebar = ({ activeSection, onSectionChange }: SidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "myAppointments", label: "My Appointments", icon: Calendar },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "doctors", label: "Doctors", icon: Users },
    { id: "consultations", label: "Consultations", icon: Video },
    { id: "services", label: "Services", icon: Stethoscope },
    { id: "contact", label: "Contact", icon: Phone },
  ];

  return (
    <div
      className={`bg-white border-r border-gray-200 transition-all duration-300 shadow-md ${
        isCollapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-8">
          {!isCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">APOLLO Hospital Bhubaneswar</span>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5 text-gray-600" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            )}
          </button>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <div key={item.id}>
                {item.id === "myAppointments" ? (
                  <Link to="/DD-my-appointment" className="block">
                    <div
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                        isActive
                          ? "bg-indigo-50 text-indigo-600 border-r-2 border-indigo-600"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {!isCollapsed && <span className="font-medium">{item.label}</span>}
                    </div>
                  </Link>
                ) : item.id === "home" ? (
                  <Link to="/hospital-info" className="block">
                    <div
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                        isActive
                          ? "bg-indigo-50 text-indigo-600 border-r-2 border-indigo-600"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {!isCollapsed && <span className="font-medium">{item.label}</span>}
                    </div>
                  </Link>
                ) : (
                  <button
                    onClick={() => onSectionChange(item.id as ActiveSection)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? "bg-indigo-50 text-indigo-600 border-r-2 border-indigo-600"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {!isCollapsed && <span className="font-medium">{item.label}</span>}
                  </button>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;