// PharmacySidebar.jsx
import React, { useState } from "react";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  User,
  Menu, 
  X,
  Pill
} from "lucide-react";
import { usePharmacyContext } from "./PharmacyContext";

const PharmacySidebar = () => {
  // Get state from context
  const { activeItem, setActiveItem } = usePharmacyContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Navigation items - pharmacy admin pages
  const navItems = [
    { 
      id: "Dashboard", 
      label: "Dashboard", 
      icon: <LayoutDashboard className="w-5 h-5" />,
      description: "Overview & Analytics"
    },
    { 
      id: "Product Booking", 
      label: "Product Booking", 
      icon: <ShoppingCart className="w-5 h-5" />,
      description: "Manage Orders"
    },
    { 
      id: "Product Update", 
      label: "Product Update", 
      icon: <Package className="w-5 h-5" />,
      description: "Inventory Management"
    },
    { 
      id: "Profile", 
      label: "Profile", 
      icon: <User className="w-5 h-5" />,
      description: "Pharmacy Settings"
    },
  ];

  return (
    <>
      {/* Mobile menu button - visible on small screens */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-xl bg-gradient-to-br from-[#e6f0fa] to-[#ccd9e8] text-[#2c3e6d] shadow-sm border border-[#b4c4da]"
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
          bg-gradient-to-b from-[#f0f5ff] to-[#e1eaf8]
          border-r border-[#b8c9e2]/50
          shadow-lg shadow-[#2c3e6d]/10
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Decorative soft gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#b8c9e2]/20 to-transparent pointer-events-none" />

        {/* Logo area - pharmacy themed */}
        <div className="relative px-6 pt-8 pb-6 mb-4 border-b border-[#b8c9e2]/40">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2c3e6d] to-[#1a2b4e] flex items-center justify-center shadow-md">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#2c3e6d] tracking-tight">Medinet+</h1>
              <p className="text-xs text-[#4a5f8a] mt-0.5">Pharmacy Admin</p>
            </div>
          </div>
        </div>

        {/* Navigation - pharmacy admin pages */}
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
                        ? "bg-gradient-to-r from-[#2c3e6d]/10 to-[#b8c9e2]/40 text-[#2c3e6d] font-medium shadow-sm"
                        : "text-[#4a5f8a] hover:bg-[#b8c9e2]/30 hover:text-[#2c3e6d]"
                    }
                  `}
                >
                  {/* Active indicator - subtle gradient bar */}
                  {activeItem === item.id && (
                    <span className="absolute left-0 w-1 h-8 bg-gradient-to-b from-[#2c3e6d] to-[#1a2b4e] rounded-r-full" />
                  )}
                  
                  {/* Icon with container */}
                  <span
                    className={`
                      flex items-center justify-center
                      transition-colors duration-200
                      ${activeItem === item.id 
                        ? "text-[#2c3e6d]" 
                        : "text-[#4a5f8a] group-hover:text-[#2c3e6d]"
                      }
                    `}
                  >
                    {item.icon}
                  </span>
                  
                  {/* Label and description */}
                  <div className="flex-1 text-left">
                    <span className="text-sm font-medium block">{item.label}</span>
                    <span className="text-[10px] text-[#4a5f8a] opacity-75 block mt-0.5">
                      {item.description}
                    </span>
                  </div>

                  {/* Soft active glow */}
                  {activeItem === item.id && (
                    <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2c3e6d]/5 to-transparent pointer-events-none" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Quick Stats - small info for pharmacy */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="px-6 py-4 border-t border-[#b8c9e2]/40">
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-white/50 rounded-lg p-2 text-center">
                <p className="text-[#2c3e6d] font-semibold text-sm">156</p>
                <p className="text-[10px] text-[#4a5f8a]">Products</p>
              </div>
              <div className="bg-white/50 rounded-lg p-2 text-center">
                <p className="text-[#2c3e6d] font-semibold text-sm">12</p>
                <p className="text-[10px] text-[#4a5f8a]">Low Stock</p>
              </div>
            </div>
            
            {/* Staff info */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#b8c9e2] to-[#9aafcc] flex items-center justify-center shadow-sm">
                <span className="text-[#2c3e6d] text-xs font-medium">JD</span>
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-[#2c3e6d]">John Doe, PharmD</p>
                <p className="text-[9px] text-[#4a5f8a]">Head Pharmacist</p>
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-[#2c3e6d] animate-pulse" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default PharmacySidebar;
