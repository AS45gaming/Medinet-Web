import React, { useState, useContext } from "react";
import { LayoutDashboard, Users, CalendarClock, Menu, X } from "lucide-react";
import { useNursingContext } from "./NursingContext";

const NursingSidebar = () => {
  // Get state from context instead of local state
  const { activeItem, setActiveItem } = useNursingContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Navigation items - only the three required pages
  const navItems = [
    { id: "Dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: "Nursing Management", label: "Nursing Management", icon: <Users className="w-5 h-5" /> },
    { id: "Appointments", label: "Appointments", icon: <CalendarClock className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Mobile menu button - visible on small screens */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-xl bg-gradient-to-br from-[#e6f7f7] to-[#d1eae5] text-[#1e6b6b] shadow-sm border border-[#b8d8d0]"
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
          bg-gradient-to-b from-[#f0faf9] to-[#e6f3f0]
          border-r border-[#b8d8d0]/40
          shadow-lg shadow-[#2c9a9a]/5
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Decorative soft gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#b8d8d0]/10 to-transparent pointer-events-none" />

        {/* Logo area - simple medical mark */}
        <div className="relative px-6 pt-8 pb-6 mb-4 border-b border-[#b8d8d0]/30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2c9a9a] to-[#1e6b6b] flex items-center justify-center shadow-sm">
              <span className="text-white font-semibold text-lg">M+</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#1e6b6b] tracking-tight">Medinet+</h1>
              <p className="text-xs text-[#4f6f6f] mt-0.5">Nursing Admin</p>
            </div>
          </div>
        </div>

        {/* Navigation - only the three core items */}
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
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl
                    transition-all duration-200 group relative
                    ${
                      activeItem === item.id
                        ? "bg-gradient-to-r from-[#2c9a9a]/15 to-[#b8d8d0]/30 text-[#1e6b6b] font-medium shadow-sm"
                        : "text-[#4f6f6f] hover:bg-[#b8d8d0]/20 hover:text-[#1e6b6b]"
                    }
                  `}
                >
                  {/* Active indicator - subtle gradient bar */}
                  {activeItem === item.id && (
                    <span className="absolute left-0 w-1 h-6 bg-gradient-to-b from-[#2c9a9a] to-[#1e6b6b] rounded-r-full" />
                  )}
                  
                  {/* Icon with soft background on active */}
                  <span
                    className={`
                      transition-colors duration-200
                      ${activeItem === item.id ? "text-[#1e6b6b]" : "text-[#2c9a9a]/70 group-hover:text-[#1e6b6b]"}
                    `}
                  >
                    {item.icon}
                  </span>
                  
                  <span className="text-sm">{item.label}</span>

                  {/* Soft active glow */}
                  {activeItem === item.id && (
                    <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2c9a9a]/5 to-transparent pointer-events-none" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer - small staff info, keeps sidebar balanced */}
        <div className="absolute bottom-0 left-0 right-0 px-6 py-5 border-t border-[#b8d8d0]/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#b8d8d0] to-[#a0c8c0] flex items-center justify-center">
              <span className="text-[#1e6b6b] text-xs font-medium">RN</span>
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-[#1e6b6b]">Sarah Chen, RN</p>
              <p className="text-[10px] text-[#4f6f6f]">Medical-Surgical</p>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-[#2c9a9a] animate-pulse" />
          </div>
        </div>
      </aside>
    </>
  );
};

export default NursingSidebar;