'use client';

import { Lock, Users, Key, Shield, Database, Eye, EyeOff, Download, Upload, RotateCcw, Trash2, Plus, Search, Filter, AlertTriangle, CheckCircle2, XCircle, Clock, Server, Network, Globe, HardDrive, Zap, Ban, UserX, ShieldAlert } from 'lucide-react';
import { useState } from 'react';

export default function SecuritySettings() {
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: true,
    loginMonitoring: true,
    sessionTimeout: true,
    ipWhitelist: false,
    auditLogging: true,
    dataEncryption: true,
    apiRateLimit: true,
    backupAuto: true
  });

  const [showApiKey, setShowApiKey] = useState(false);

  const adminUsers = [
    { 
      id: 1, 
      name: 'BIJAY', 
      email: 'asha.verma@medinet.com', 
      role: 'System Admin',  
      lastLogin: '2 hours ago', 
      status: 'active' 
    },
    { 
      id: 2, 
      name: 'Harsh', 
      email: 'm.rodriguez@medinet.com', 
      role: 'Security Admin', 
      lastLogin: '1 day ago', 
      status: 'active' 
    },
    { 
      id: 3, 
      name: 'James', 
      email: 'j.wilson@medinet.com', 
      role: 'Database Admin', 
      lastLogin: '3 days ago', 
      status: 'inactive' 
    },
    { 
      id: 4, 
      name: 'Lisa', 
      email: 'lisa.wang@medinet.com', 
      role: 'Network Admin', 
      lastLogin: '5 minutes ago', 
      status: 'active' 
    },
    { 
      id: 5, 
      name: 'Arjun', 
      email: 'arjun.mehta@medinet.com', 
      role: 'Support Admin', 
      lastLogin: '10 minutes ago', 
      status: 'active' 
    }
  ];

  const apiKeys = [
    { id: 1, name: 'Production API', key: 'sk_live_medinet_2024_secure_key_12345', created: 'Jan 15, 2024', lastUsed: '2 hours ago', status: 'active' },
    { id: 2, name: 'Development API', key: 'sk_test_medinet_dev_key_67890', created: 'Feb 1, 2024', lastUsed: '1 week ago', status: 'active' },
    { id: 3, name: 'Analytics Service', key: 'sk_analytics_medinet_45678', created: 'Dec 20, 2023', lastUsed: '1 month ago', status: 'revoked' },
  ];

  const backupHistory = [
    { id: 1, type: 'Full System', size: '2.4 GB', date: 'Today, 2:30 AM', status: 'completed' },
    { id: 2, type: 'Database Only', size: '1.1 GB', date: 'Yesterday, 2:30 AM', status: 'completed' },
    { id: 3, type: 'User Data', size: '856 MB', date: '2 days ago', status: 'completed' },
    { id: 4, type: 'System Files', size: '1.8 GB', date: '3 days ago', status: 'failed' },
  ];

  // 24 Hours Security Events Data
  const securityEvents24h = [
    { 
      id: 1, 
      event: 'Multiple Failed Login Attempts', 
      user: 'Unknown', 
      ip: '192.168.1.100', 
      time: '5 minutes ago', 
      severity: 'critical',
      type: 'brute_force',
      attempts: 15,
      action: 'IP Blocked',
      icon: Ban
    },
    { 
      id: 2, 
      event: 'Suspicious API Activity', 
      user: 'API Service', 
      ip: '103.21.244.0', 
      time: '2 hours ago', 
      severity: 'high',
      type: 'api_abuse',
      requests: 1200,
      action: 'Rate Limited',
      icon: Zap
    },
    { 
      id: 3, 
      event: 'Unauthorized Access Attempt', 
      user: 'External User', 
      ip: '203.0.113.45', 
      time: '4 hours ago', 
      severity: 'high',
      type: 'access_violation',
      resource: '/admin/database',
      action: 'Access Denied',
      icon: ShieldAlert
    },
    { 
      id: 4, 
      event: 'User Account Locked', 
      user: 'nurse.johnson', 
      ip: '192.168.1.25', 
      time: '6 hours ago', 
      severity: 'medium',
      type: 'account_lock',
      reason: 'Failed 2FA',
      action: 'Auto Locked',
      icon: UserX
    },
    { 
      id: 5, 
      event: 'Data Export Anomaly', 
      user: 'dr.smith', 
      ip: '192.168.1.80', 
      time: '8 hours ago', 
      severity: 'medium',
      type: 'data_export',
      records: 5000,
      action: 'Flagged for Review',
      icon: Download
    },
    { 
      id: 6, 
      event: 'Database Query Injection Attempt', 
      user: 'Unknown', 
      ip: '198.51.100.0', 
      time: '12 hours ago', 
      severity: 'critical',
      type: 'sql_injection',
      query: 'SELECT * FROM users',
      action: 'Blocked & Logged',
      icon: Database
    },
    { 
      id: 7, 
      event: 'New Admin User Added', 
      user: 'BIJAY', 
      ip: '192.168.1.50', 
      time: '18 hours ago', 
      severity: 'low',
      type: 'user_management',
      action: 'Approved',
      icon: Users
    },
    { 
      id: 8, 
      event: 'Backup Process Completed', 
      user: 'System', 
      ip: 'Local', 
      time: '20 hours ago', 
      severity: 'info',
      type: 'backup',
      size: '2.4 GB',
      action: 'Completed',
      icon: Database
    }
  ];

  const securitySummary = {
    critical: securityEvents24h.filter(e => e.severity === 'critical').length,
    high: securityEvents24h.filter(e => e.severity === 'high').length,
    medium: securityEvents24h.filter(e => e.severity === 'medium').length,
    low: securityEvents24h.filter(e => e.severity === 'low').length,
    info: securityEvents24h.filter(e => e.severity === 'info').length,
    total: securityEvents24h.length
  };

  const toggleSetting = (setting) => {
    setSecuritySettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50 border-green-200';
      case 'inactive': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'revoked': return 'text-red-600 bg-red-50 border-red-200';
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'failed': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-700 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'info': return 'text-slate-600 bg-slate-50 border-slate-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'high': return <ShieldAlert className="w-4 h-4 text-orange-600" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'low': return <Shield className="w-4 h-4 text-blue-600" />;
      case 'info': return <CheckCircle2 className="w-4 h-4 text-slate-600" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Security & Settings</h1>
          <p className="text-slate-600 mt-2 text-lg">Advanced security controls and system configuration</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-all duration-200 shadow-sm hover:shadow-md">
            <Download className="w-4 h-4" />
            Export Logs
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30">
            <Shield className="w-4 h-4" />
            Run Security Scan
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Active Sessions</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">24</p>
              <p className="text-green-600 text-sm font-medium mt-1">All secure</p>
            </div>
            <div className="p-3 bg-green-50 rounded-xl">
              <Users className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Security Score</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">98%</p>
              <p className="text-green-600 text-sm font-medium mt-1">Excellent</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl">
              <Shield className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Last Backup</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">2:30 AM</p>
              <p className="text-green-600 text-sm font-medium mt-1">Successful</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl">
              <Database className="text-purple-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Threats Blocked</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">1,247</p>
              <p className="text-green-600 text-sm font-medium mt-1">This month</p>
            </div>
            <div className="p-3 bg-red-50 rounded-xl">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Security Settings */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">Security Controls</h2>
              <p className="text-slate-600 mt-1">Manage system-wide security settings</p>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Authentication Settings */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-600" />
                  Authentication & Access
                </h3>
                <div className="space-y-3">
                  {[
                    { key: 'twoFactorAuth', label: 'Two-Factor Authentication', description: 'Require 2FA for all admin accounts' },
                    { key: 'loginMonitoring', label: 'Login Activity Monitoring', description: 'Track and alert on suspicious login attempts' },
                    { key: 'sessionTimeout', label: 'Session Timeout (30min)', description: 'Automatically log out inactive sessions' },
                    { key: 'ipWhitelist', label: 'IP Address Whitelist', description: 'Restrict access to specific IP ranges' },
                  ].map((setting) => (
                    <div key={setting.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div>
                        <p className="font-medium text-slate-900">{setting.label}</p>
                        <p className="text-sm text-slate-600 mt-1">{setting.description}</p>
                      </div>
                      <button
                        onClick={() => toggleSetting(setting.key)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          securitySettings[setting.key] ? 'bg-blue-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            securitySettings[setting.key] ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* System Security */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-600" />
                  System Security
                </h3>
                <div className="space-y-3">
                  {[
                    { key: 'auditLogging', label: 'Audit Logging', description: 'Record all system changes and access' },
                    { key: 'dataEncryption', label: 'Data Encryption at Rest', description: 'Encrypt all stored patient data' },
                    { key: 'apiRateLimit', label: 'API Rate Limiting', description: 'Prevent API abuse with rate limits' },
                    { key: 'backupAuto', label: 'Automatic Backups', description: 'Daily automated system backups' },
                  ].map((setting) => (
                    <div key={setting.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div>
                        <p className="font-medium text-slate-900">{setting.label}</p>
                        <p className="text-sm text-slate-600 mt-1">{setting.description}</p>
                      </div>
                      <button
                        onClick={() => toggleSetting(setting.key)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          securitySettings[setting.key] ? 'bg-green-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            securitySettings[setting.key] ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Security Events - 24 Hours Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Security Events - Last 24 Hours</h2>
                  <p className="text-slate-600 mt-1">Real-time security monitoring and threat detection</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock className="w-4 h-4" />
                  Last updated: 5 min ago
                </div>
              </div>
            </div>
            
            {/* Events Summary */}
            <div className="p-6 border-b border-slate-200">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center p-4 bg-red-50 rounded-xl border border-red-200">
                  <div className="text-2xl font-bold text-red-700">{securitySummary.critical}</div>
                  <div className="text-sm text-red-600 font-medium">Critical</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-xl border border-orange-200">
                  <div className="text-2xl font-bold text-orange-700">{securitySummary.high}</div>
                  <div className="text-sm text-orange-600 font-medium">High</div>
                </div>
                <div className="text-center p-4 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="text-2xl font-bold text-amber-700">{securitySummary.medium}</div>
                  <div className="text-sm text-amber-600 font-medium">Medium</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="text-2xl font-bold text-blue-700">{securitySummary.low}</div>
                  <div className="text-sm text-blue-600 font-medium">Low</div>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-2xl font-bold text-slate-700">{securitySummary.total}</div>
                  <div className="text-sm text-slate-600 font-medium">Total</div>
                </div>
              </div>
            </div>

            {/* Events List */}
            <div className="p-6">
              <div className="space-y-3">
                {securityEvents24h.map((event) => {
                  const EventIcon = event.icon;
                  return (
                    <div key={event.id} className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors group">
                      <div className={`p-2 rounded-lg ${getSeverityColor(event.severity)}`}>
                        <EventIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium text-slate-900">{event.event}</p>
                            <p className="text-sm text-slate-600 mt-1">
                              {event.user} • {event.ip} • {event.time}
                            </p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${getSeverityColor(event.severity)} whitespace-nowrap ml-2`}>
                            {event.severity}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-600">
                          {event.attempts && (
                            <span>Attempts: {event.attempts}</span>
                          )}
                          {event.requests && (
                            <span>Requests: {event.requests}</span>
                          )}
                          {event.records && (
                            <span>Records: {event.records}</span>
                          )}
                          {event.resource && (
                            <span>Resource: {event.resource}</span>
                          )}
                          {event.reason && (
                            <span>Reason: {event.reason}</span>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-slate-500">Action: {event.action}</span>
                          <button className="text-xs text-blue-600 hover:text-blue-700 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                            Investigate →
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* View All Button */}
              <div className="mt-6 text-center">
                <button className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium">
                  View All Security Events
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Admin Users, API Keys, Backup Status */}
        <div className="space-y-6">
          {/* Admin Users */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">Admin Users</h3>
                <button className="p-2 text-slate-600 hover:text-slate-800 transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              {adminUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{user.name}</p>
                    <p className="text-sm text-slate-600">{user.role}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(user.status)}`}>
                    {user.status}
                  </span>
                </div>
              ))}
              <button className="w-full mt-4 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium">
                Manage All Admins
              </button>
            </div>
          </div>

          {/* API Keys */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">API Keys</h3>
                <button className="p-2 text-slate-600 hover:text-slate-800 transition-colors">
                  <Key className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              {apiKeys.slice(0, 2).map((api) => (
                <div key={api.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-slate-900">{api.name}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(api.status)}`}>
                      {api.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-xs text-slate-600 font-mono bg-slate-100 px-2 py-1 rounded">
                      {showApiKey ? api.key : '••••••••••••••••••••••'}
                    </code>
                    <button
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="p-1 text-slate-600 hover:text-slate-800 transition-colors"
                    >
                      {showApiKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              ))}
              <button className="w-full mt-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium">
                Generate New Key
              </button>
            </div>
          </div>

          {/* Backup Status */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h3 className="font-semibold text-slate-900">Backup Status</h3>
            </div>
            <div className="p-6 space-y-4">
              {backupHistory.slice(0, 2).map((backup) => (
                <div key={backup.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div>
                    <p className="font-medium text-slate-900">{backup.type}</p>
                    <p className="text-sm text-slate-600">{backup.size} • {backup.date}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(backup.status)}`}>
                    {backup.status}
                  </span>
                </div>
              ))}
              <button className="w-full mt-2 px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2">
                <Database className="w-4 h-4" />
                Create Backup Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}