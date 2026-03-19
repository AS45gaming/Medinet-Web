'use client';

import { MessageSquare, Ticket, AlertCircle, HelpCircle, Search, Plus, Filter, Download, TrendingUp, Users, Clock, CheckCircle2, XCircle, MessageCircle, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useState } from 'react';

export default function SupportCenter() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const tickets = [
    { 
      id: 1, 
      title: 'App Crash on Dashboard Load', 
      status: 'Open', 
      priority: 'High', 
      date: '2 hours ago',
      category: 'Bug Report',
      user: 'Dr. Sarah Johnson',
      department: 'Cardiology',
      messages: 5,
      lastActivity: '10 minutes ago'
    },
    { 
      id: 2, 
      title: 'Patient Data Sync Issue', 
      status: 'In Progress', 
      priority: 'High', 
      date: '1 day ago',
      category: 'Technical Issue',
      user: 'Nurse Mike Chen',
      department: 'Emergency',
      messages: 12,
      lastActivity: '1 hour ago'
    },
    { 
      id: 3, 
      title: 'New Feature: Lab Results Export', 
      status: 'Open', 
      priority: 'Medium', 
      date: '3 days ago',
      category: 'Feature Request',
      user: 'Dr. Robert Kim',
      department: 'Laboratory',
      messages: 3,
      lastActivity: '2 days ago'
    },
    { 
      id: 4, 
      title: 'Prescription Module Slow Loading', 
      status: 'Resolved', 
      priority: 'Medium', 
      date: '5 days ago',
      category: 'Performance',
      user: 'Pharmacist Lisa Wang',
      department: 'Pharmacy',
      messages: 8,
      lastActivity: '1 day ago'
    },
    { 
      id: 5, 
      title: 'Mobile App Login Issue', 
      status: 'Closed', 
      priority: 'Low', 
      date: '1 week ago',
      category: 'Authentication',
      user: 'Dr. James Wilson',
      department: 'Pediatrics',
      messages: 6,
      lastActivity: '3 days ago'
    },
  ];

  const stats = {
    openTickets: 12,
    bugReports: 5,
    userFeedback: 34,
    avgResponse: '2.3h',
    satisfaction: '94%',
    resolvedThisWeek: 28,
    urgentTickets: 3,
    feedbackPending: 12
  };

  const categories = [
    { name: 'All Tickets', value: 'all', count: 45 },
    { name: 'Open', value: 'open', count: 12 },
    { name: 'In Progress', value: 'progress', count: 8 },
    { name: 'Resolved', value: 'resolved', count: 15 },
    { name: 'Urgent', value: 'urgent', count: 3 },
  ];

  const filteredTickets = tickets.filter(ticket => {
    if (activeTab === 'all') return true;
    if (activeTab === 'open') return ticket.status === 'Open';
    if (activeTab === 'progress') return ticket.status === 'In Progress';
    if (activeTab === 'resolved') return ticket.status === 'Resolved';
    if (activeTab === 'urgent') return ticket.priority === 'High';
    return true;
  }).filter(ticket => 
    ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Open': return <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />;
      case 'In Progress': return <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />;
      case 'Resolved': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'Closed': return <XCircle className="w-4 h-4 text-gray-500" />;
      default: return <div className="w-2 h-2 bg-gray-500 rounded-full" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Support Center</h1>
          <p className="text-slate-600 mt-2 text-lg">Manage tickets, bugs, and user feedback across the platform</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-all duration-200 shadow-sm hover:shadow-md">
            <Download className="w-4 h-4" />
            Export Reports
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30">
            <Plus className="w-4 h-4" />
            New Ticket
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Open Tickets</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.openTickets}</p>
              <p className="text-green-600 text-sm font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                12% decrease
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl">
              <Ticket className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Bug Reports</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.bugReports}</p>
              <p className="text-red-600 text-sm font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                8% increase
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-xl">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">User Feedback</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.userFeedback}</p>
              <p className="text-green-600 text-sm font-medium mt-1 flex items-center gap-1">
                <ThumbsUp className="w-4 h-4" />
                94% positive
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-xl">
              <MessageSquare className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Avg Response Time</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.avgResponse}</p>
              <p className="text-blue-600 text-sm font-medium mt-1 flex items-center gap-1">
                <Clock className="w-4 h-4" />
                15% faster
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl">
              <HelpCircle className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="xl:col-span-1 space-y-6">
          {/* Search */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-4">Categories</h3>
            <div className="space-y-2">
              {categories.map((category) => (
                <button
                  key={category.value}
                  onClick={() => setActiveTab(category.value)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${
                    activeTab === category.value
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-medium">{category.name}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    activeTab === category.value
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {category.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg">
            <h3 className="font-semibold mb-4">Performance</h3>
            <div className="space-y-4">
              <div>
                <p className="text-blue-200 text-sm">Satisfaction Rate</p>
                <p className="text-2xl font-bold mt-1">{stats.satisfaction}</p>
              </div>
              <div>
                <p className="text-blue-200 text-sm">Resolved This Week</p>
                <p className="text-2xl font-bold mt-1">{stats.resolvedThisWeek}</p>
              </div>
              <div>
                <p className="text-blue-200 text-sm">Urgent Tickets</p>
                <p className="text-2xl font-bold mt-1">{stats.urgentTickets}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tickets List */}
        <div className="xl:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Support Tickets</h2>
                <div className="flex items-center gap-3">
                  <button className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-slate-800 transition-colors">
                    <Filter className="w-4 h-4" />
                    Filter
                  </button>
                </div>
              </div>
            </div>

            {/* Tickets */}
            <div className="divide-y divide-slate-200">
              {filteredTickets.map((ticket) => (
                <div key={ticket.id} className="p-6 hover:bg-slate-50 transition-all duration-200 group">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(ticket.status)}
                          <span className="text-sm font-medium text-slate-900">{ticket.title}</span>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          ticket.priority === 'High' ? 'bg-red-100 text-red-700' :
                          ticket.priority === 'Medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {ticket.priority}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-slate-600 mb-3">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {ticket.user}
                        </span>
                        <span>{ticket.department}</span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          {ticket.messages} messages
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span>{ticket.category}</span>
                          <span>•</span>
                          <span>{ticket.date}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            Last activity: {ticket.lastActivity}
                          </span>
                        </div>
                        
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback Summary */}
          <div className="mt-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Feedback Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <ThumbsUp className="w-5 h-5 text-green-600" />
                  <span className="font-semibold text-green-700">Positive</span>
                </div>
                <p className="text-green-600 text-sm">"The new dashboard is incredibly intuitive and has improved our workflow significantly."</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <MessageCircle className="w-5 h-5 text-amber-600" />
                  <span className="font-semibold text-amber-700">Suggestions</span>
                </div>
                <p className="text-amber-600 text-sm">"Could we add bulk actions for patient records? It would save a lot of time."</p>
              </div>
              <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                <div className="flex items-center gap-2 mb-2">
                  <ThumbsDown className="w-5 h-5 text-red-600" />
                  <span className="font-semibold text-red-700">Critical</span>
                </div>
                <p className="text-red-600 text-sm">"Prescription module crashes when adding multiple medications simultaneously."</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}