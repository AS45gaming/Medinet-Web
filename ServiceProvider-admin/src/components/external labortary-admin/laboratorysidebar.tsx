// LaboratorySidebar.jsx
import React, { useState } from "react";
import { 
  LayoutDashboard, 
  FlaskConical,
  Users,
  UserRound,
  Menu, 
  X,
  Microscope,
  FileText,
  Clock,
  Activity
} from "lucide-react";

const LaboratorySidebar = () => {
  // State for active menu item and mobile toggle
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Navigation items - laboratory admin pages
  const navItems = [
    { 
      id: "Dashboard", 
      label: "Dashboard", 
      icon: <LayoutDashboard className="w-5 h-5" />,
      description: "Lab Overview & Stats"
    },
    { 
      id: "Lab Profile", 
      label: "Lab Profile", 
      icon: <Microscope className="w-5 h-5" />,
      description: "Lab Information & Settings"
    },
    { 
      id: "Doctor Management", 
      label: "Doctor Management", 
      icon: <UserRound className="w-5 h-5" />,
      description: "Manage Referring Doctors"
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
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-xl bg-gradient-to-br from-[#e0f0f5] to-[#c2d9e8] text-[#1a4b5e] shadow-sm border border-[#9fc5d9]"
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
          bg-gradient-to-b from-[#f0f9ff] to-[#d9ecfa]
          border-r border-[#77b5d9]/40
          shadow-lg shadow-[#1a4b5e]/10
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Decorative soft gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#77b5d9]/20 to-transparent pointer-events-none" />

        {/* Logo area - laboratory themed */}
        <div className="relative px-6 pt-8 pb-6 mb-4 border-b border-[#77b5d9]/40">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1a4b5e] to-[#0d3b4a] flex items-center justify-center shadow-md">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#1a4b5e] tracking-tight">Medinet+</h1>
              <p className="text-xs text-[#2d6b82] mt-0.5">Laboratory Admin</p>
            </div>
          </div>
        </div>

        {/* Navigation - laboratory admin pages */}
        <nav className="relative px-4 py-2">
          <ul className="space-y-1.5">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    setActiveItem(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`
                    w-full flex items-start gap-3 px-4 py-3 rounded-xl
                    transition-all duration-200 group relative
                    ${
                      activeItem === item.id
                        ? "bg-gradient-to-r from-[#1a4b5e]/10 to-[#77b5d9]/40 text-[#1a4b5e] font-medium shadow-sm"
                        : "text-[#2d6b82] hover:bg-[#77b5d9]/30 hover:text-[#1a4b5e]"
                    }
                  `}
                >
                  {/* Active indicator - subtle gradient bar */}
                  {activeItem === item.id && (
                    <span className="absolute left-0 w-1 h-8 bg-gradient-to-b from-[#1a4b5e] to-[#0d3b4a] rounded-r-full" />
                  )}
                  
                  {/* Icon with container */}
                  <span
                    className={`
                      flex items-center justify-center
                      transition-colors duration-200
                      ${activeItem === item.id 
                        ? "text-[#1a4b5e]" 
                        : "text-[#2d6b82] group-hover:text-[#1a4b5e]"
                      }
                    `}
                  >
                    {item.icon}
                  </span>
                  
                  {/* Label and description */}
                  <div className="flex-1 text-left">
                    <span className="text-sm font-medium block">{item.label}</span>
                    <span className="text-[10px] text-[#2d6b82] opacity-75 block mt-0.5">
                      {item.description}
                    </span>
                  </div>

                  {/* Soft active glow */}
                  {activeItem === item.id && (
                    <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#1a4b5e]/5 to-transparent pointer-events-none" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Lab Stats - laboratory information */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="px-6 py-4 border-t border-[#77b5d9]/40 bg-gradient-to-t from-[#d9ecfa]/50 to-transparent">
            {/* Quick lab metrics */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-2 text-center border border-[#77b5d9]/30">
                <div className="flex items-center justify-center gap-1 text-[#1a4b5e] mb-1">
                  <FileText className="w-3 h-3" />
                  <span className="text-xs font-medium">Today</span>
                </div>
                <p className="text-[#1a4b5e] font-semibold text-sm">156</p>
                <p className="text-[9px] text-[#2d6b82]">Tests</p>
              </div>
              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-2 text-center border border-[#77b5d9]/30">
                <div className="flex items-center justify-center gap-1 text-[#1a4b5e] mb-1">
                  <Clock className="w-3 h-3" />
                  <span className="text-xs font-medium">Pending</span>
                </div>
                <p className="text-[#1a4b5e] font-semibold text-sm">43</p>
                <p className="text-[9px] text-[#2d6b82]">Results</p>
              </div>
            </div>
            
            {/* Additional lab info */}
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-3 h-3 text-[#1a4b5e]" />
              <span className="text-[10px] text-[#2d6b82]">Equipment Status: <span className="text-[#1a4b5e] font-medium">All Operational</span></span>
            </div>
            
            {/* Staff info */}
            <div className="flex items-center gap-3 mt-2 pt-2 border-t border-[#77b5d9]/30">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#77b5d9] to-[#4f9bc1] flex items-center justify-center shadow-sm">
                <span className="text-white text-xs font-medium">DR</span>
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-[#1a4b5e]">Dr. Sarah Chen</p>
                <p className="text-[9px] text-[#2d6b82]">Lab Director</p>
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-[#1a4b5e] animate-pulse" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main content area wrapper - to be used with the dashboard */}
      <div className="lg:ml-64 min-h-screen bg-[#f5faff]">
        <div className="p-6">
          {/* Page Header */}
          <div className="mb-6">
            
          </div>

          
          
        </div>
      </div>

      {/* Subtle gradient decoration */}
      <div className="fixed bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-[#77b5d9]/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
    </>
  );
};

export default LaboratorySidebar;