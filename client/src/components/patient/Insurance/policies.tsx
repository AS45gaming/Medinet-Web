import React, { useState } from 'react';
import { Search, Plus, Filter, Calendar, Shield, AlertTriangle, IndianRupee } from 'lucide-react';
import InsuranceCard from '../../../components/patient/Insurance/Insurancecard';

const Policies = () => {
  const [filterStatus, setFilterStatus] = useState('all');

  const myPolicies = [
    {
      id: 1,
      provider: 'Apollo Munich',
      logo: 'AM',
      coverage: '₹5,00,000',
      premium: '₹12,000/year',
      expiry: 'Dec 15, 2024',
      status: 'Active' as const,
      members: 4
    },
    {
      id: 2,
      provider: 'Star Health',
      logo: 'SH',
      coverage: '₹10,00,000',
      premium: '₹18,500/year',
      expiry: 'Mar 22, 2024',
      status: 'Claimed' as const,
      members: 3
    },
    {
      id: 3,
      provider: 'HDFC ERGO',
      logo: 'HE',
      coverage: '₹3,00,000',
      premium: '₹8,500/year',
      expiry: 'Jan 10, 2024',
      status: 'Expired' as const,
      members: 2
    },
    {
      id: 4,
      provider: 'ICICI Lombard',
      logo: 'IL',
      coverage: '₹7,50,000',
      premium: '₹15,200/year',
      expiry: 'Nov 30, 2024',
      status: 'Active' as const,
      members: 5
    }
  ];

  const filteredPolicies = filterStatus === 'all' 
    ? myPolicies 
    : myPolicies.filter(policy => policy.status.toLowerCase() === filterStatus);

  const handlePolicyClick = (policy: any) => {
    console.log('Policy clicked:', policy);
  };

  const statusCounts = {
    active: myPolicies.filter(p => p.status === 'Active').length,
    claimed: myPolicies.filter(p => p.status === 'Claimed').length,
    expired: myPolicies.filter(p => p.status === 'Expired').length,
  };

  return (
    <div className="p-6 space-y-8 bg-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Policies</h1>
          <p className="text-slate-600 mt-1">Manage your confirmed and continuing insurance policies.</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
            <Plus size={20} />
            <span>Add New Policy</span>
          </button>
        </div>
      </div>

      {/* Glass Morphism Search and Filter Bar */}
      <div className="bg-white/80 backdrop-blur-xl border border-white/30 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Search Bar */}
          <div className="lg:w-1/2">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Search Policies</h3>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by provider, coverage, or policy details..."
                className="pl-12 pr-4 py-4 w-full border border-white/40 bg-white/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-slate-700 backdrop-blur-sm"
              />
            </div>
          </div>

          {/* Filter Panel */}
          <div className="lg:w-1/2">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Filter Policies</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 w-4 h-4 z-10" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="pl-12 pr-4 py-4 w-full border border-white/40 bg-white/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-slate-700 backdrop-blur-sm appearance-none"
                >
                  <option value="all">All Policies</option>
                  <option value="active">Active</option>
                  <option value="claimed">Claimed</option>
                  <option value="expired">Expired</option>
                </select>
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <Filter className="w-4 h-4 text-slate-500 rotate-90" />
                </div>
              </div>
              
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 w-4 h-4 z-10" />
                <select
                  className="pl-12 pr-4 py-4 w-full border border-white/40 bg-white/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-slate-700 backdrop-blur-sm appearance-none"
                >
                  <option value="all">All Dates</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                  <option value="expiring">Expiring Soon</option>
                </select>
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <Filter className="w-4 h-4 text-slate-500 rotate-90" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Policy Stats with 3D Icons */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Policies */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Total Policies</p>
              <p className="text-2xl font-bold text-slate-900">{myPolicies.length}</p>
            </div>
            <Shield className="w-8 h-8 text-blue-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Active Policies */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Active Policies</p>
              <p className="text-2xl font-bold text-slate-900">{statusCounts.active}</p>
            </div>
            <Shield className="w-8 h-8 text-emerald-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Claimed Policies */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Claimed Policies</p>
              <p className="text-2xl font-bold text-slate-900">{statusCounts.claimed}</p>
            </div>
            <IndianRupee className="w-8 h-8 text-amber-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Expired Policies */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Expired Policies</p>
              <p className="text-2xl font-bold text-slate-900">{statusCounts.expired}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-rose-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>
      </div>

      {/* Policies Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            {filterStatus === 'all' ? 'All Policies' : `${filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)} Policies`}
            <span className="ml-2 text-slate-500">({filteredPolicies.length})</span>
          </h2>
        </div>

        {filteredPolicies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPolicies.map((policy) => (
              <InsuranceCard
                key={policy.id}
                provider={policy.provider}
                logo={policy.logo}
                coverage={policy.coverage}
                premium={policy.premium}
                expiry={policy.expiry}
                status={policy.status}
                members={policy.members}
                onClick={() => handlePolicyClick(policy)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              No {filterStatus !== 'all' ? filterStatus : ''} policies found
            </h3>
            <p className="text-slate-600 mb-6">
              {filterStatus === 'all' 
                ? "You don't have any insurance policies yet." 
                : `You don't have any ${filterStatus} policies.`
              }
            </p>
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Browse Insurance Options
            </button>
          </div>
        )}
      </div>

      {/* Policy Management Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Policy Management Tips</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="text-white w-8 h-8" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Renewal Reminders</h3>
            <p className="text-slate-600 text-sm">Keep track of your policy renewal dates to avoid coverage gaps.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="text-white w-8 h-8" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Document Storage</h3>
            <p className="text-slate-600 text-sm">Keep digital copies of all your policy documents safe and accessible.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="text-white w-8 h-8" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Network Hospitals</h3>
            <p className="text-slate-600 text-sm">Stay updated with your insurance provider's network hospital list.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Policies;