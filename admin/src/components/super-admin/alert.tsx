'use client';

import { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Bell, 
  X, 
  Check, 
  Filter, 
  Search, 
  ChevronDown, 
  MessageCircle,
  MapPin,
  Users,
  Activity,
  Skull,
  Wifi,
  WifiOff,
  RefreshCw,
  AlertCircle,
  Phone,
  Mail,
  Droplet,
  Calendar
} from 'lucide-react';
import { useOutbreakAlerts } from '../../hooks/useOutbreakAlerts';
import axios from 'axios';

type Alert = {
  id: number | string;
  alertId?: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  time: string;
  timestamp: number;
  desc: string;
  dismissed: boolean;
  resolved: boolean;
  location: string;
  affectedUsers: number;
  source: string;
  type: 'health' | 'security' | 'system' | 'emergency';
  disease?: string;
  riskLevel?: string;
  state?: string;
  district?: string;
  recommendations?: string[];
  // Emergency alert specific fields
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  bloodType?: string;
  urgencyLevel?: string;
  emergencyDetails?: string;
  hospitalName?: string;
  requiredUnits?: number;
  status?: string;
  _id?: string;
  createdAt?: string;
};

type SecurityAlertsProps = {
  onBack?: () => void;
};

export default function Alerts({ onBack }: SecurityAlertsProps) {
  // Use the real-time outbreak alerts hook
  const { 
    alerts: liveAlerts, 
    isConnected, 
    isLoading: liveLoading,
    error: liveError,
    refreshAlerts,
    dismissAlert: dismissLiveAlert,
    resolveAlert: resolveLiveAlert
  } = useOutbreakAlerts(true);

  const [emergencyAlerts, setEmergencyAlerts] = useState<Alert[]>([]);
  const [loadingEmergencyAlerts, setLoadingEmergencyAlerts] = useState(false);
  const [emergencyAlertError, setEmergencyAlertError] = useState<string | null>(null);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

  const [staticAlerts, setStaticAlerts] = useState<Alert[]>([



    {
      id: 1,
      title: 'Dengue Outbreak in Delhi',
      severity: 'critical' as const,
      time: '15m ago',
      timestamp: Date.now() - 900000,
      desc: 'Major Dengue outbreak reported in Delhi. 156 confirmed cases in last 48 hours with 12 hospitalizations. Health department on high alert.',
      dismissed: false,
      resolved: false,
      location: 'Delhi, North Delhi District',
      affectedUsers: 156,
      source: 'National Centre for Disease Control',
      type: 'health',
      disease: 'Dengue Fever',
      riskLevel: 'Critical',
      state: 'Delhi',
      district: 'North Delhi',
      recommendations: ['Emergency fogging drives', 'Hospital bed capacity increased', 'Public awareness campaigns', 'Rapid response teams deployed']
    },
    {
      id: 2,
      title: 'Malaria Spike in Mumbai',
      severity: 'high' as const,
      time: '30m ago',
      timestamp: Date.now() - 1800000,
      desc: 'Significant Malaria outbreak in Mumbai suburbs. 89 cases reported from Malad and Kandivali areas. Vector control measures intensified.',
      dismissed: false,
      resolved: false,
      location: 'Mumbai, Maharashtra - Western Suburbs',
      affectedUsers: 89,
      source: 'Brihanmumbai Municipal Corporation',
      type: 'health',
      disease: 'Malaria',
      riskLevel: 'High',
      state: 'Maharashtra',
      district: 'Mumbai Suburban',
      recommendations: ['Mosquito net distribution', 'Medical camps in affected areas', 'Water logging removal', 'Community health worker mobilization']
    },
    {
      id: 3,
      title: 'COVID-19 Cluster in Bangalore',
      severity: 'high' as const,
      time: '1h ago',
      timestamp: Date.now() - 3600000,
      desc: 'New COVID-19 cluster detected in Whitefield area. 67 active cases with increasing hospitalization rate. Testing centers overwhelmed.',
      dismissed: false,
      resolved: false,
      location: 'Bangalore, Karnataka - Whitefield',
      affectedUsers: 67,
      source: 'Karnataka Health Department',
      type: 'health',
      disease: 'COVID-19',
      riskLevel: 'High',
      state: 'Karnataka',
      district: 'Bangalore Urban',
      recommendations: ['Testing capacity expansion', 'Vaccination drive acceleration', 'Travel restrictions consideration', 'Hospital preparedness review']
    },
    {
      id: 4,
      title: 'Cholera Outbreak in Kolkata',
      severity: 'critical' as const,
      time: '2h ago',
      timestamp: Date.now() - 7200000,
      desc: 'Cholera outbreak declared in Kolkata slum areas. 142 cases reported with 8 fatalities. Water contamination suspected.',
      dismissed: false,
      resolved: false,
      location: 'Kolkata, West Bengal - Slum Areas',
      affectedUsers: 142,
      source: 'West Bengal Health Department',
      type: 'health',
      disease: 'Cholera',
      riskLevel: 'Critical',
      state: 'West Bengal',
      district: 'Kolkata',
      recommendations: ['Emergency water purification', 'Oral rehydration centers', 'Sanitation drive', 'Medical emergency teams deployment']
    },
    {
      id: 5,
      title: 'Japanese Encephalitis in Gorakhpur',
      severity: 'high' as const,
      time: '3h ago',
      timestamp: Date.now() - 10800000,
      desc: 'Japanese Encephalitis outbreak in Gorakhpur rural areas. 45 cases with 6 critical. Children most affected.',
      dismissed: false,
      resolved: false,
      location: 'Gorakhpur, Uttar Pradesh',
      affectedUsers: 45,
      source: 'UP Health Department',
      type: 'health',
      disease: 'Japanese Encephalitis',
      riskLevel: 'High',
      state: 'Uttar Pradesh',
      district: 'Gorakhpur',
      recommendations: ['Vaccination campaign', 'Mosquito control in rural areas', 'Pediatric care strengthening', 'Public awareness about symptoms']
    },
    {
      id: 6,
      title: 'Swine Flu in Hyderabad',
      severity: 'medium' as const,
      time: '4h ago',
      timestamp: Date.now() - 14400000,
      desc: 'H1N1 (Swine Flu) cases rising in Hyderabad. 34 confirmed cases with increasing trend in last week.',
      dismissed: false,
      resolved: false,
      location: 'Hyderabad, Telangana',
      affectedUsers: 34,
      source: 'Telangana Health Department',
      type: 'health',
      disease: 'Swine Flu (H1N1)',
      riskLevel: 'Medium',
      state: 'Telangana',
      district: 'Hyderabad',
      recommendations: ['Isolation facilities readiness', 'Antiviral stock review', 'High-risk group monitoring', 'Hospital infection control']
    },
    {
      id: 7,
      title: 'Dengue in Chennai',
      severity: 'high' as const,
      time: '5h ago',
      timestamp: Date.now() - 18000000,
      desc: 'Dengue cases surge in Chennai. 78 cases reported from Adyar and T Nagar areas. Corporation intensifies preventive measures.',
      dismissed: false,
      resolved: false,
      location: 'Chennai, Tamil Nadu',
      affectedUsers: 78,
      source: 'Greater Chennai Corporation',
      type: 'health',
      disease: 'Dengue Fever',
      riskLevel: 'High',
      state: 'Tamil Nadu',
      district: 'Chennai',
      recommendations: ['Source reduction activities', 'Fever clinics establishment', 'Blood testing facilities', 'Public cooperation appeals']
    },
    {
      id: 8,
      title: 'Multiple Failed Logins - Admin System',
      severity: 'high' as const,
      time: '10m ago',
      timestamp: Date.now() - 600000,
      desc: 'Multiple failed login attempts detected on admin account from IP 103.216.182.100. Immediate action required.',
      dismissed: false,
      resolved: false,
      location: 'System Server - Mumbai Data Center',
      affectedUsers: 1,
      source: 'Authentication System',
      type: 'security'
    },
    {
      id: 9,
      title: 'Leptospirosis in Mumbai Monsoon',
      severity: 'medium' as const,
      time: '6h ago',
      timestamp: Date.now() - 21600000,
      desc: 'Leptospirosis cases reported after heavy rains in Mumbai. 23 cases with 2 critical. Flood-affected areas most vulnerable.',
      dismissed: false,
      resolved: false,
      location: 'Mumbai, Maharashtra - Low-lying Areas',
      affectedUsers: 23,
      source: 'Public Health Department',
      type: 'health',
      disease: 'Leptospirosis',
      riskLevel: 'Medium',
      state: 'Maharashtra',
      district: 'Mumbai City',
      recommendations: ['Antibiotic prophylaxis', 'Rodent control measures', 'Flood water drainage', 'Early symptom awareness']
    },
    {
      id: 10,
      title: 'Typhoid in Pune Water Supply',
      severity: 'high' as const,
      time: '7h ago',
      timestamp: Date.now() - 25200000,
      desc: 'Typhoid outbreak linked to contaminated water supply in Pune. 56 cases reported from various residential areas.',
      dismissed: false,
      resolved: false,
      location: 'Pune, Maharashtra',
      affectedUsers: 56,
      source: 'Pune Municipal Corporation',
      type: 'health',
      disease: 'Typhoid',
      riskLevel: 'High',
      state: 'Maharashtra',
      district: 'Pune',
      recommendations: ['Water quality testing', 'Emergency water supply', 'Vaccination campaigns', 'Food safety inspections']
    }
  ]);

  // Fetch emergency alerts from backend
  const fetchEmergencyAlerts = async () => {
    setLoadingEmergencyAlerts(true);
    setEmergencyAlertError(null);
    
    try {
      const token = localStorage.getItem('adminToken');
      
      // Debug logging
      console.log('🔍 Fetching emergency alerts...');
      console.log('📍 API URL:', `${API_BASE_URL}/api/emergency-alerts/admin/all`);
      console.log('🔑 Token exists:', !!token);
      
      if (!token) {
        const errorMsg = 'No admin token found. Please login as admin.';
        console.error('❌', errorMsg);
        setEmergencyAlertError(errorMsg);
        return;
      }

      const response = await axios.get(
        `${API_BASE_URL}/api/emergency-alerts/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log('✅ Emergency alerts response:', response.data);

      if (response.data.success) {
        // Transform emergency alerts to match Alert type
        const transformed = response.data.data.map((alert: any) => ({
          id: alert._id,
          _id: alert._id,
          alertId: alert._id,
          title: `Emergency Blood Request - ${alert.bloodType}`,
          severity: alert.urgencyLevel as 'critical' | 'high' | 'medium',
          time: getTimeAgo(alert.createdAt),
          timestamp: new Date(alert.createdAt).getTime(),
          desc: alert.emergencyDetails,
          dismissed: alert.dismissed || false,
          resolved: alert.resolved || false,
          location: alert.location,
          affectedUsers: 1,
          source: `Patient: ${alert.patientName}`,
          type: 'emergency' as const,
          patientName: alert.patientName,
          patientEmail: alert.patientEmail,
          patientPhone: alert.patientPhone,
          bloodType: alert.bloodType,
          urgencyLevel: alert.urgencyLevel,
          emergencyDetails: alert.emergencyDetails,
          hospitalName: alert.hospitalName,
          requiredUnits: alert.requiredUnits,
          status: alert.status,
          createdAt: alert.createdAt
        }));
        
        console.log(`📋 Loaded ${transformed.length} emergency alerts`);
        setEmergencyAlerts(transformed);
        setEmergencyAlertError(null);
      } else {
        const errorMsg = 'Failed to fetch emergency alerts: Invalid response';
        console.error('❌', errorMsg);
        setEmergencyAlertError(errorMsg);
      }
    } catch (error: any) {
      console.error('❌ Error fetching emergency alerts:', error);
      
      let errorMsg = 'Failed to fetch emergency alerts';
      
      if (error.response) {
        // Server responded with error
        errorMsg = error.response.data?.message || `Server error: ${error.response.status}`;
        console.error('Server response:', error.response.data);
        
        if (error.response.status === 401) {
          errorMsg = 'Authentication failed. Please login again as admin.';
        } else if (error.response.status === 403) {
          errorMsg = 'Access denied. Admin permissions required.';
        }
      } else if (error.request) {
        // Request made but no response
        errorMsg = 'Cannot connect to server. Is the backend running on port 4000?';
        console.error('No response received from:', error.config?.url);
      } else {
        // Error setting up request
        errorMsg = error.message || 'Unknown error occurred';
      }
      
      setEmergencyAlertError(errorMsg);
    } finally {
      setLoadingEmergencyAlerts(false);
    }
  };

  // Helper function to get time ago
  const getTimeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // Fetch emergency alerts on mount
  useEffect(() => {
    fetchEmergencyAlerts();
  }, []);

  // Merge live alerts with static alerts and emergency alerts
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    // Combine all alert sources
    const combined = [
      ...emergencyAlerts,
      ...liveAlerts.map(alert => ({
        ...alert,
        id: alert.id || alert.alertId || Math.random()
      })),
      ...staticAlerts
    ];
    
    // Remove duplicates based on title or ID
    const unique = combined.filter((alert, index, self) =>
      index === self.findIndex((a) => 
        (a.id && a.id === alert.id) || a.title === alert.title
      )
    );
    
    setAlerts(unique);
  }, [liveAlerts, staticAlerts, emergencyAlerts]);

  const [filterSeverity, setFilterSeverity] = useState<'all' | 'high' | 'medium' | 'low' | 'critical'>('all');
  const [filterType, setFilterType] = useState<'all' | 'security' | 'health' | 'system' | 'emergency'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDismissed, setShowDismissed] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<number | string | null>(null);
  const [chatbotQuery, setChatbotQuery] = useState('');
  const [chatbotOpen, setChatbotOpen] = useState(false);

  const severityStyles: Record<'high' | 'medium' | 'low' | 'critical', string> = {
    critical: 'text-red-600 bg-red-500/10 border-red-500/30',
    high: 'text-red-500 bg-red-500/10 border-red-500/30',
    medium: 'text-amber-500 bg-amber-500/10 border-amber-500/30',
    low: 'text-blue-500 bg-blue-500/10 border-blue-500/30',
  };

  const severityIcon: Record<'high' | 'medium' | 'low' | 'critical', JSX.Element> = {
    critical: <Skull size={18} />,
    high: <ShieldAlert size={18} />,
    medium: <AlertTriangle size={18} />,
    low: <Bell size={18} />,
  };

  const typeStyles: Record<'security' | 'health' | 'system' | 'emergency', string> = {
    security: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    health: 'text-red-500 bg-red-500/10 border-red-500/20',
    system: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    emergency: 'text-red-600 bg-red-600/20 border-red-600/30',
  };

  const dismissAlert = async (id: number | string) => {
    const alert = alerts.find(a => a.id === id);
    
    if (alert?.type === 'emergency' && alert._id) {
      // This is an emergency alert
      try {
        const token = localStorage.getItem('adminToken');
        await axios.put(
          `${API_BASE_URL}/api/emergency-alerts/admin/${alert._id}/dismiss`,
          { reason: 'Dismissed by admin' },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        fetchEmergencyAlerts(); // Refresh
      } catch (error) {
        console.error('Failed to dismiss emergency alert:', error);
      }
    } else if (alert?.alertId) {
      // This is a live alert from the backend
      try {
        await dismissLiveAlert(alert.alertId);
      } catch (error) {
        console.error('Failed to dismiss live alert:', error);
      }
    } else {
      // This is a static alert
      setStaticAlerts(staticAlerts.map(a => a.id === id ? { ...a, dismissed: true } : a));
    }
  };

  const resolveAlert = async (id: number | string) => {
    const alert = alerts.find(a => a.id === id);
    
    if (alert?.type === 'emergency' && alert._id) {
      // This is an emergency alert
      try {
        const token = localStorage.getItem('adminToken');
        await axios.put(
          `${API_BASE_URL}/api/emergency-alerts/admin/${alert._id}/resolve`,
          { message: 'Emergency alert resolved by admin' },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        fetchEmergencyAlerts(); // Refresh
      } catch (error) {
        console.error('Failed to resolve emergency alert:', error);
      }
    } else if (alert?.alertId) {
      // This is a live alert from the backend
      try {
        await resolveLiveAlert(alert.alertId);
      } catch (error) {
        console.error('Failed to resolve live alert:', error);
      }
    } else {
      // This is a static alert
      setStaticAlerts(staticAlerts.map(a => a.id === id ? { ...a, resolved: true } : a));
    }
  };

  const acceptEmergencyAlert = async (id: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(
        `${API_BASE_URL}/api/emergency-alerts/admin/${id}/accept`,
        { message: 'Emergency alert accepted. We are processing your request.' },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      fetchEmergencyAlerts(); // Refresh
    } catch (error) {
      console.error('Failed to accept emergency alert:', error);
    }
  };

  const filteredAlerts = alerts
    .filter(a => showDismissed || !a.dismissed)
    .filter(a => filterSeverity === 'all' || a.severity === filterSeverity)
    .filter(a => filterType === 'all' || a.type === filterType)
    .filter(a => 
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.type === 'health' && a.disease?.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  const stats = {
    total: alerts.filter(a => !a.dismissed).length,
    critical: alerts.filter(a => a.severity === 'critical' && !a.dismissed).length,
    high: alerts.filter(a => a.severity === 'high' && !a.dismissed).length,
    medium: alerts.filter(a => a.severity === 'medium' && !a.dismissed).length,
    low: alerts.filter(a => a.severity === 'low' && !a.dismissed).length,
    health: alerts.filter(a => a.type === 'health' && !a.dismissed).length,
    security: alerts.filter(a => a.type === 'security' && !a.dismissed).length,
    emergency: alerts.filter(a => a.type === 'emergency' && !a.dismissed).length,
  };

  const selectedAlertData = alerts.find(a => a.id === selectedAlert);

  // Chatbot functionality
  const handleChatbotQuery = () => {
    if (!chatbotQuery.trim()) return;

    const lowerQuery = chatbotQuery.toLowerCase();
    
    // Search for disease-related queries
    const diseaseAlerts = alerts.filter(alert => 
      alert.type === 'health' && 
      (alert.disease?.toLowerCase().includes(lowerQuery) ||
       alert.location.toLowerCase().includes(lowerQuery) ||
       alert.desc.toLowerCase().includes(lowerQuery))
    );

    if (diseaseAlerts.length > 0) {
      const alert = diseaseAlerts[0];
      setSelectedAlert(alert.id);
      // Scroll to the alert
      setTimeout(() => {
        document.getElementById(`alert-${alert.id}`)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
    
    setChatbotQuery('');
  };

  const quickQueries = [
    "Show dengue outbreaks",
    "COVID-19 alerts",
    "Critical health alerts",
    "Recent security issues"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 shadow-sm">
              <ShieldAlert className="text-red-500" size={28} />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-900"> Health Alerts Center</h2>
              <p className="text-sm text-slate-600 mt-1">Monitor, investigate, and respond to security and health events across your platform</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Connection Status */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${
              isConnected 
                ? 'bg-green-500/10 text-green-600 border border-green-500/20' 
                : 'bg-red-500/10 text-red-600 border border-red-500/20'
            }`}>
              {isConnected ? (
                <>
                  <Wifi size={16} />
                  <span className="text-sm font-medium">Live</span>
                </>
              ) : (
                <>
                  <WifiOff size={16} />
                  <span className="text-sm font-medium">Offline</span>
                </>
              )}
            </div>

            {/* Refresh Button */}
            <button
              onClick={() => {
                refreshAlerts();
                fetchEmergencyAlerts();
              }}
              disabled={liveLoading || loadingEmergencyAlerts}
              className="p-3 bg-white border border-slate-200 hover:border-slate-300 text-slate-900 rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-50"
              title="Refresh all alerts"
            >
              <RefreshCw size={20} className={liveLoading || loadingEmergencyAlerts ? 'animate-spin' : ''} />
            </button>

            {onBack && (
              <button 
                onClick={onBack}
                className="px-6 py-3 bg-white border border-slate-200 hover:border-slate-300 text-slate-900 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center gap-2"
              >
                <ChevronDown size={16} className="rotate-90" />
                Back to Dashboard
              </button>
            )}
            <button
              onClick={() => setChatbotOpen(!chatbotOpen)}
              className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all shadow-sm hover:shadow-md"
            >
              <MessageCircle size={20} />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
          {[
            { label: 'Total Alerts', count: stats.total, color: 'slate', bg: 'bg-white' },
            { label: 'Emergency', count: stats.emergency, color: 'red', bg: 'bg-red-600/10' },
            { label: 'Critical', count: stats.critical, color: 'red', bg: 'bg-red-500/5' },
            { label: 'High Priority', count: stats.high, color: 'red', bg: 'bg-red-500/5' },
            { label: 'Health Alerts', count: stats.health, color: 'red', bg: 'bg-red-500/5' },
            { label: 'Security', count: stats.security, color: 'purple', bg: 'bg-purple-500/5' },
            { label: 'Medium', count: stats.medium, color: 'amber', bg: 'bg-amber-500/5' },
          ].map((stat) => (
            <div 
              key={stat.label}
              className={`${stat.bg} border border-slate-200 rounded-xl p-4 shadow-sm`}
            >
              <p className="text-slate-600 text-xs font-medium">{stat.label}</p>
              <p className={`text-2xl font-bold text-${stat.color}-500 mt-1`}>
                {stat.count}
              </p>
            </div>
          ))}
        </div>

        {/* Error Messages */}
        {liveError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="text-red-500" size={20} />
              <div>
                <p className="text-sm font-medium text-red-800">Failed to connect to live alert system</p>
                <p className="text-xs text-red-600 mt-1">{liveError}</p>
              </div>
            </div>
          </div>
        )}

        {/* Emergency Alert Error Message */}
        {emergencyAlertError && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="text-orange-500" size={20} />
              <div className="flex-1">
                <p className="text-sm font-medium text-orange-800">Failed to load emergency alerts</p>
                <p className="text-xs text-orange-600 mt-1">{emergencyAlertError}</p>
              </div>
              <button
                onClick={fetchEmergencyAlerts}
                className="px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Emergency Alerts Loading Indicator */}
        {loadingEmergencyAlerts && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-3">
              <RefreshCw className="text-blue-500 animate-spin" size={20} />
              <p className="text-sm font-medium text-blue-800">Loading emergency alerts...</p>
            </div>
          </div>
        )}

        {/* Chatbot Panel */}
        {chatbotOpen && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <MessageCircle className="text-blue-500" size={24} />
              <h3 className="text-lg font-semibold text-slate-900">Alert Search Assistant</h3>
            </div>
            <div className="space-y-3">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Search for disease outbreaks, locations, or alert types..."
                  value={chatbotQuery}
                  onChange={(e) => setChatbotQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleChatbotQuery()}
                  className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
                <button
                  onClick={handleChatbotQuery}
                  className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors font-medium"
                >
                  Search
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {quickQueries.map((query, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setChatbotQuery(query);
                      setTimeout(handleChatbotQuery, 100);
                    }}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm transition-colors"
                  >
                    {query}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Alerts List */}
          <div className="xl:col-span-2 space-y-6">
            {/* Filters and Search */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search alerts by disease, location, or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>

                {/* Severity Filter */}
                <div className="relative">
                  <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <select
                    value={filterSeverity}
                    onChange={(e) => setFilterSeverity(e.target.value as any)}
                    className="pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 appearance-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
                  >
                    <option value="all">All Severities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
                </div>

                {/* Type Filter */}
                <div className="relative">
                  <Activity className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                    className="pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 appearance-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
                  >
                    <option value="all">All Types</option>
                    <option value="emergency">Emergency Alerts</option>
                    <option value="health">Health Alerts</option>
                    <option value="security">Security</option>
                    <option value="system">System</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
                </div>
              </div>

              {/* Show Dismissed Toggle */}
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={showDismissed}
                  onChange={(e) => setShowDismissed(e.target.checked)}
                  className="w-5 h-5 accent-blue-500 rounded"
                />
                <span className="text-slate-900 text-sm font-medium">Show Dismissed Alerts</span>
              </label>
            </div>

            {/* Alerts List */}
            <div className="space-y-4">
              {filteredAlerts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
                  <ShieldAlert className="mx-auto text-slate-300 mb-4" size={48} />
                  <p className="text-slate-600 text-lg font-medium">No alerts found</p>
                  <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters</p>
                </div>
              ) : (
                filteredAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    id={`alert-${alert.id}`}
                    onClick={() => setSelectedAlert(alert.id)}
                    className={`bg-white border rounded-xl p-6 shadow-sm transition-all cursor-pointer hover:shadow-md ${
                      selectedAlert === alert.id 
                        ? 'ring-2 ring-blue-500 border-blue-500' 
                        : alert.dismissed 
                          ? 'bg-slate-50 border-slate-200 opacity-60' 
                          : 'border-slate-200'
                    } ${alert.resolved ? 'ring-2 ring-green-500/50' : ''}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg border ${severityStyles[alert.severity]}`}>
                        {severityIcon[alert.severity]}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap mb-2">
                              <h3 className="font-semibold text-slate-900 text-lg">{alert.title}</h3>
                              {alert.resolved && (
                                <span className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-green-600 text-sm font-medium">
                                  Resolved
                                </span>
                              )}
                              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${severityStyles[alert.severity]}`}>
                                {alert.severity} priority
                              </span>
                              {alert.type && (
                                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${typeStyles[alert.type]}`}>
                                  {alert.type}
                                </span>
                              )}
                            </div>
                            <p className="text-slate-600 mb-3">{alert.desc}</p>
                            <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
                              <span className="flex items-center gap-1">
                                <Bell size={16} />
                                {alert.time}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin size={16} />
                                {alert.location}
                              </span>
                              {alert.affectedUsers > 0 && (
                                <span className="flex items-center gap-1">
                                  <Users size={16} />
                                  {alert.affectedUsers} affected
                                </span>
                              )}
                              {alert.disease && (
                                <span className="flex items-center gap-1 px-2 py-1 bg-red-500/10 text-red-700 rounded text-xs font-medium">
                                  {alert.disease}
                                </span>
                              )}
                              {alert.bloodType && (
                                <span className="flex items-center gap-1 px-2 py-1 bg-red-600/10 text-red-800 rounded text-xs font-medium">
                                  <Droplet size={14} />
                                  {alert.bloodType}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {alert.type === 'emergency' && alert._id && alert.status === 'pending' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  acceptEmergencyAlert(alert._id!);
                                }}
                                className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium"
                                title="Accept emergency alert"
                              >
                                Accept
                              </button>
                            )}
                            {!alert.resolved && !alert.dismissed && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  resolveAlert(alert.id);
                                }}
                                className="p-2 hover:bg-green-500/20 rounded-lg transition-colors group"
                                title="Mark as resolved"
                              >
                                <Check size={20} className="text-slate-400 group-hover:text-green-500" />
                              </button>
                            )}
                            {!alert.dismissed && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  dismissAlert(alert.id);
                                }}
                                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors group"
                                title="Dismiss alert"
                              >
                                <X size={20} className="text-slate-400 group-hover:text-red-500" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column - Alert Details */}
          <div className="space-y-6">
            {/* Alert Details Panel */}
            {selectedAlertData ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm sticky top-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-3 rounded-lg border ${severityStyles[selectedAlertData.severity]}`}>
                    {severityIcon[selectedAlertData.severity]}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-xl">{selectedAlertData.title}</h3>
                    <p className="text-slate-600 text-sm">Alert Details & Actions</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Description</label>
                    <p className="text-slate-600 mt-1">{selectedAlertData.desc}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Severity</label>
                      <p className={`mt-1 font-medium ${
                        selectedAlertData.severity === 'critical' ? 'text-red-600' :
                        selectedAlertData.severity === 'high' ? 'text-red-500' : 
                        selectedAlertData.severity === 'medium' ? 'text-amber-500' : 'text-blue-500'
                      }`}>
                        {selectedAlertData.severity.charAt(0).toUpperCase() + selectedAlertData.severity.slice(1)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700">Time</label>
                      <p className="text-slate-600 mt-1">{selectedAlertData.time}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-700">Source</label>
                      <p className="text-slate-600 mt-1">{selectedAlertData.source}</p>
                    </div>
                    {selectedAlertData.disease && (
                      <>
                        <div>
                          <label className="text-sm font-medium text-slate-700">Disease</label>
                          <p className="text-red-600 font-medium mt-1">{selectedAlertData.disease}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-700">Affected People</label>
                          <p className="text-slate-600 mt-1">{selectedAlertData.affectedUsers} cases</p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Emergency Alert Patient Details */}
                  {selectedAlertData.type === 'emergency' && (
                    <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-4 border border-red-200">
                      <div className="flex items-center gap-2 mb-3">
                        <Droplet className="w-4 h-4 text-red-600" />
                        <label className="text-sm font-semibold text-red-900">Emergency Blood Request Details</label>
                      </div>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <span className="text-xs font-medium text-red-700">Blood Type:</span>
                            <p className="text-sm text-slate-800 font-bold mt-0.5">{selectedAlertData.bloodType}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-red-700">Urgency:</span>
                            <p className="text-sm text-slate-800 font-bold mt-0.5 capitalize">{selectedAlertData.urgencyLevel}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-red-700">Required Units:</span>
                            <p className="text-sm text-slate-800 mt-0.5">{selectedAlertData.requiredUnits || 1}</p>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-red-700">Status:</span>
                            <p className="text-sm text-slate-800 mt-0.5 capitalize">{selectedAlertData.status || 'pending'}</p>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-red-200">
                          <span className="text-xs font-medium text-red-700">Patient Contact:</span>
                          <div className="mt-2 space-y-1">
                            <p className="text-sm text-slate-800 flex items-center gap-2">
                              <Users size={14} />
                              {selectedAlertData.patientName}
                            </p>
                            <p className="text-sm text-slate-800 flex items-center gap-2">
                              <Phone size={14} />
                              {selectedAlertData.patientPhone}
                            </p>
                            <p className="text-sm text-slate-800 flex items-center gap-2">
                              <Mail size={14} />
                              {selectedAlertData.patientEmail}
                            </p>
                          </div>
                        </div>
                        {selectedAlertData.hospitalName && (
                          <div className="pt-2 border-t border-red-200">
                            <span className="text-xs font-medium text-red-700">Hospital:</span>
                            <p className="text-sm text-slate-800 mt-0.5">{selectedAlertData.hospitalName}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Location Details Section */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <label className="text-sm font-semibold text-blue-900">Location Details</label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedAlertData.location && (
                        <div className="col-span-2">
                          <span className="text-xs font-medium text-blue-700">Area:</span>
                          <p className="text-sm text-slate-800 font-medium mt-0.5">{selectedAlertData.location}</p>
                        </div>
                      )}
                      {selectedAlertData.district && (
                        <div>
                          <span className="text-xs font-medium text-blue-700">District:</span>
                          <p className="text-sm text-slate-800 mt-0.5">{selectedAlertData.district}</p>
                        </div>
                      )}
                      {selectedAlertData.state && (
                        <div>
                          <span className="text-xs font-medium text-blue-700">State:</span>
                          <p className="text-sm text-slate-800 mt-0.5">{selectedAlertData.state}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedAlertData.recommendations && (
                    <div>
                      <label className="text-sm font-medium text-slate-700">Recommended Actions</label>
                      <ul className="mt-2 space-y-1">
                        {selectedAlertData.recommendations.map((rec, index) => (
                          <li key={index} className="text-slate-600 text-sm flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-200">
                    <label className="text-sm font-medium text-slate-700 mb-3 block">Quick Actions</label>
                    <div className="flex flex-col gap-3">
                      {selectedAlertData.type === 'emergency' && selectedAlertData._id && selectedAlertData.status === 'pending' && (
                        <button
                          onClick={() => acceptEmergencyAlert(selectedAlertData._id!)}
                          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors font-medium"
                        >
                          Accept Emergency Alert
                        </button>
                      )}
                      <div className="flex gap-3">
                        {!selectedAlertData.resolved && (
                          <button
                            onClick={() => resolveAlert(selectedAlertData.id)}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors font-medium"
                          >
                            Mark Resolved
                          </button>
                        )}
                        {!selectedAlertData.dismissed && (
                          <button
                            onClick={() => dismissAlert(selectedAlertData.id)}
                            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition-colors font-medium"
                          >
                            Dismiss Alert
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
                <ShieldAlert className="mx-auto text-slate-300 mb-4" size={48} />
                <p className="text-slate-600 font-medium">Select an alert to view details</p>
                <p className="text-slate-400 text-sm mt-1">Click on any alert from the list to see detailed information and take action</p>
              </div>
            )}

            {/* Health Alert Tips */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h4 className="font-semibold text-red-900 mb-3">Health Alert Protocol</h4>
              <ul className="space-y-2 text-sm text-red-700">
                <li>• Immediately notify public health authorities</li>
                <li>• Activate emergency response teams</li>
                <li>• Deploy medical supplies to affected areas</li>
                <li>• Issue public health advisories</li>
                <li>• Monitor case progression hourly</li>
              </ul>
            </div>

            {/* Security Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h4 className="font-semibold text-blue-900 mb-3">Security Tips</h4>
              <ul className="space-y-2 text-sm text-blue-700">
                <li>• Regularly review access logs for unusual patterns</li>
                <li>• Enable multi-factor authentication for all admin accounts</li>
                <li>• Keep all systems updated with latest security patches</li>
                <li>• Conduct regular security awareness training</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}