'use client';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Hospital, 
  Users, 
  DollarSign, 
  Shield, 
  MessageSquare, 
  Settings, 
  Menu, 
  X, 
  ChevronDown,
  ShieldAlert,
  LogOut 
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  submenu?: { id: string; label: string }[];
}

interface SidebarProps {
  activeModule: string;
  setActiveModule: (module: string) => void;
}

export default function Sidebar({ activeModule, setActiveModule }: SidebarProps) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);

  const handleLogout = () => {
    // Clear admin token and data
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    
    // Redirect to login
    navigate('/login');
  };

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    {
      id: 'hospitals',
      label: 'Hospital Management',
      icon: <Hospital size={20} />,
      submenu: [
        { id: 'hospitals-list', label: 'All Hospitals' },
        { id: 'hospitals-verify', label: 'Verification' },
        { id: 'hospitals-reports', label: 'Reports' },
      ],
    },
    {
      id: 'doctors',
      label: 'Doctor Management',
      icon: <Users size={20} />,
      submenu: [
        { id: 'doctors-list', label: 'All Doctors' },
        { id: 'doctors-requests', label: 'Requests' },
        { id: 'doctors-performance', label: 'Performance' },
      ],
    },
    { id: 'financial', label: 'Financial', icon: <DollarSign size={20} /> },
    { id: 'security', label: 'Security & Settings', icon: <Shield size={20} /> },
    { id: 'support', label: 'Support', icon: <MessageSquare size={20} /> },
    { id: 'alert', label: 'Alert', icon: <ShieldAlert size={20} /> },
    { id: 'network-security', label: 'Network Security', icon: <ShieldAlert size={20} /> },
  ];

  const toggleMenu = (itemId: string) => {
    setExpandedMenu(expandedMenu === itemId ? null : itemId);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-40 lg:hidden p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg hover:shadow-blue-500/50 transition-all"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside
        className={`${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed lg:static left-0 top-0 h-screen w-64 bg-gradient-to-b from-sidebar to-background border-r border-border transition-transform duration-300 ease-out lg:translate-x-0 z-30 flex flex-col`}
      >
        <div className="p-6 border-b border-border bg-gradient-to-r from-blue-500/10 to-purple-500/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <span className="text-white font-bold text-lg">M+</span>
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Medinet+</h1>
              <p className="text-xs text-muted-foreground">Super Admin</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navItems.map((item) => (
            <div key={item.id}>
              <button
                onClick={() => {
                  if (item.submenu) {
                    toggleMenu(item.id);
                  } else {
                    setActiveModule(item.id);
                    setIsOpen(false);
                  }
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${
                  activeModule === item.id
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30'
                    : 'text-foreground hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span className="font-medium">{item.label}</span>
                </div>
                {item.submenu && (
                  <ChevronDown
                    size={16}
                    className={`transition-transform ${expandedMenu === item.id ? 'rotate-180' : ''}`}
                  />
                )}
              </button>

              {item.submenu && expandedMenu === item.id && (
                <div className="ml-4 mt-1 space-y-1 border-l-2 border-blue-500/30 pl-3">
                  {item.submenu.map((subitem) => (
                    <button
                      key={subitem.id}
                      onClick={() => {
                        setActiveModule(subitem.id);
                        setIsOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded text-sm transition-all ${
                        activeModule === subitem.id
                          ? 'text-blue-400 font-medium bg-blue-500/10'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                      }`}
                    >
                      {subitem.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-border space-y-2">
          <button className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-foreground hover:bg-muted/50 transition-all">
            <div className="flex items-center gap-3">
              <Settings size={20} />
              <span className="font-medium">Admin Settings</span>
            </div>
          </button>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-all"
          >
            <div className="flex items-center gap-3">
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}