// LaboratorySidebar.jsx
import React, { useState } from "react";
import { 
  LayoutDashboard, 
  FlaskConical,
  Users,
  UserRound,
  Menu, 
  X,
  FileText,
  Clock,
  Activity,
  Building2,
  Calendar,
  Settings,
  Bell
} from "lucide-react";

const clinicSidebar = () => {
  // State for active menu item and mobile toggle
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Navigation items - clinic admin pages
  const navItems = [
    { 
      id: "Dashboard", 
      label: "Dashboard", 
      icon: <LayoutDashboard className="w-5 h-5" />,
      description: "Overview & Statistics"
    },
    { 
      id: "Clinic Profile", 
      label: "Clinic Profile", 
      icon: <Building2 className="w-5 h-5" />,
      description: "Clinic Information & Settings"
    },
    { 
      id: "Doctor Management", 
      label: "Doctor Management", 
      icon: <UserRound className="w-5 h-5" />,
      description: "Manage Doctors & Specialists"
    },
    { 
      id: "Patient Management", 
      label: "Patient Management", 
      icon: <Users className="w-5 h-5" />,
      description: "Patient Records & History"
    },
  ];

  return (
    <>
      {/* Mobile menu button - visible on small screens */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-xl bg-gradient-to-br from-[#e8f0fe] to-[#d4e3fd] text-[#1e3a5f] shadow-sm border border-[#a3c0e8] hover:shadow-md transition-shadow"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay for mobile */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - fixed on left, full height */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 z-50
          bg-gradient-to-b from-[#f5f9ff] to-[#e8f1fe]
          border-r border-[#a3c0e8]/50
          shadow-lg shadow-[#1e3a5f]/10
          transition-transform duration-300 ease-in-out
          overflow-y-auto
          lg:translate-x-0
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Decorative soft gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#a3c0e8]/20 to-transparent pointer-events-none" />

        {/* Logo area - clinic admin themed */}
        <div className="relative px-6 pt-8 pb-6 mb-2 border-b border-[#a3c0e8]/50">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1e3a5f] to-[#2b4c7a] flex items-center justify-center shadow-md">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#1e3a5f] tracking-tight">Medinet+</h1>
              <p className="text-xs text-[#3a5a7a] mt-0.5 font-medium">Clinic Admin</p>
            </div>
          </div>
        </div>

        {/* Navigation - clinic admin menu items */}
        <nav className="relative px-4 py-4">
          <ul className="space-y-1.5">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    setActiveItem(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`
                    w-full flex items-start gap-3 px-4 py-3.5 rounded-xl
                    transition-all duration-200 group relative
                    ${
                      activeItem === item.id
                        ? "bg-gradient-to-r from-[#1e3a5f] to-[#2b4c7a] text-white font-medium shadow-md"
                        : "text-[#3a5a7a] hover:bg-white/70 hover:text-[#1e3a5f]"
                    }
                  `}
                >
                  {/* Active indicator - subtle gradient bar */}
                  {activeItem === item.id && (
                    <span className="absolute left-0 w-1 h-8 bg-white rounded-r-full" />
                  )}
                  
                  {/* Icon with container */}
                  <span
                    className={`
                      flex items-center justify-center
                      transition-colors duration-200
                      ${activeItem === item.id 
                        ? "text-white" 
                        : "text-[#3a5a7a] group-hover:text-[#1e3a5f]"
                      }
                    `}
                  >
                    {item.icon}
                  </span>
                  
                  {/* Label and description */}
                  <div className="flex-1 text-left">
                    <span className="text-sm font-medium block">{item.label}</span>
                    <span className={`text-[10px] ${activeItem === item.id ? 'text-white/80' : 'text-[#3a5a7a]'} opacity-75 block mt-0.5`}>
                      {item.description}
                    </span>
                  </div>

                  {/* Soft active glow */}
                  {activeItem === item.id && (
                    <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/10 to-transparent pointer-events-none" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Quick Actions */}
        <div className="relative px-4 py-3 mt-2">
          <button className="w-full px-4 py-2.5 bg-gradient-to-r from-[#1e3a5f] to-[#2b4c7a] text-white rounded-xl text-sm font-medium hover:shadow-lg transition-shadow flex items-center justify-center gap-2">
            <Calendar className="w-4 h-4" />
            New Appointment
          </button>
        </div>

        {/* Clinic Stats - clinic information */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="px-6 py-4 border-t border-[#a3c0e8]/50 bg-gradient-to-t from-[#e8f1fe]/80 to-transparent backdrop-blur-sm">
            {/* Quick clinic metrics */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-2 text-center border border-[#a3c0e8]/30 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-center gap-1 text-[#1e3a5f] mb-1">
                  <Users className="w-3 h-3" />
                  <span className="text-xs font-medium">Today</span>
                </div>
                <p className="text-[#1e3a5f] font-bold text-sm">42</p>
                <p className="text-[9px] text-[#3a5a7a] font-medium">Patients</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-2 text-center border border-[#a3c0e8]/30 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-center gap-1 text-[#1e3a5f] mb-1">
                  <UserRound className="w-3 h-3" />
                  <span className="text-xs font-medium">On Duty</span>
                </div>
                <p className="text-[#1e3a5f] font-bold text-sm">8</p>
                <p className="text-[9px] text-[#3a5a7a] font-medium">Doctors</p>
              </div>
            </div>
            
            {/* Additional clinic info */}
            <div className="space-y-2 mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-3 h-3 text-[#1e3a5f]" />
                <span className="text-[10px] text-[#3a5a7a]">
                  Status: <span className="text-[#1e3a5f] font-medium bg-green-100 px-1.5 py-0.5 rounded-full">Operational</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-[#1e3a5f]" />
                <span className="text-[10px] text-[#3a5a7a]">
                  Wait Time: <span className="text-[#1e3a5f] font-medium">12 mins</span>
                </span>
              </div>
            </div>
            
            {/* Staff info */}
            <div className="flex items-center gap-3 mt-2 pt-2 border-t border-[#a3c0e8]/30">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#2b4c7a] flex items-center justify-center shadow-sm">
                <span className="text-white text-xs font-bold">AD</span>
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold text-[#1e3a5f]">Dr. Admin</p>
                <p className="text-[9px] text-[#3a5a7a] font-medium">Clinic Administrator</p>
              </div>
              <div className="relative">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content area wrapper - to be used with the dashboard */}
      <div className="lg:ml-64 min-h-screen bg-[#f8fafd]">
        <div className="p-8">
          {/* Page Header */}
         

          
        </div>
      </div>

      {/* Subtle gradient decoration */}
      <div className="fixed bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-[#a3c0e8]/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
    </>
  );
};

export default clinicSidebar;