import React, { useState } from 'react';
import { Plus, Search, Filter, FileText, Clock, CheckCircle, XCircle, AlertCircle, Calendar, IndianRupee } from 'lucide-react';

const Claims = () => {
  const [activeTab, setActiveTab] = useState('active');

  const claims = [
    {
      id: 'CLM-2024-001',
      provider: 'Apollo Munich',
      type: 'Hospitalization',
      amount: '₹85,000',
      claimedAmount: '₹78,500',
      date: '2024-01-15',
      status: 'Approved',
      hospital: 'Apollo Hospital, Delhi',
      description: 'Cardiac Surgery - Angioplasty'
    },
    {
      id: 'CLM-2024-002',
      provider: 'Star Health',
      type: 'OPD Treatment',
      amount: '₹12,500',
      claimedAmount: '₹10,000',
      date: '2024-01-20',
      status: 'Pending',
      hospital: 'Max Hospital, Mumbai',
      description: 'Diabetes Treatment and Consultation'
    },
    {
      id: 'CLM-2024-003',
      provider: 'ICICI Lombard',
      type: 'Emergency',
      amount: '₹45,000',
      claimedAmount: '₹42,000',
      date: '2024-01-08',
      status: 'Processing',
      hospital: 'Fortis Hospital, Bangalore',
      description: 'Emergency Treatment - Accident'
    },
    {
      id: 'CLM-2023-045',
      provider: 'HDFC ERGO',
      type: 'Dental',
      amount: '₹8,500',
      claimedAmount: '₹0',
      date: '2023-12-28',
      status: 'Rejected',
      hospital: 'Dental Care Center',
      description: 'Cosmetic Dental Procedure'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'Pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'Processing':
        return <AlertCircle className="w-5 h-5 text-blue-600" />;
      case 'Rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Processing':
        return 'bg-blue-100 text-blue-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredClaims = activeTab === 'active' 
    ? claims.filter(claim => ['Pending', 'Processing'].includes(claim.status))
    : claims;

  const claimStats = {
    total: claims.length,
    approved: claims.filter(c => c.status === 'Approved').length,
    pending: claims.filter(c => c.status === 'Pending').length,
    processing: claims.filter(c => c.status === 'Processing').length,
    totalClaimed: claims.reduce((sum, c) => sum + parseInt(c.claimedAmount.replace(/[₹,]/g, '')), 0)
  };

  return (
    <div className="p-6 space-y-8 bg-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Claims Management</h1>
          <p className="text-slate-600 mt-1">Track and manage your insurance claims</p>
        </div>
        <button className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
          <Plus size={20} />
          <span>File New Claim</span>
        </button>
      </div>

      {/* Claims Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Total Claims */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Total Claims</p>
              <p className="text-2xl font-bold text-slate-900">{claimStats.total}</p>
            </div>
            <FileText className="w-8 h-8 text-blue-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Approved */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Approved</p>
              <p className="text-2xl font-bold text-slate-900">{claimStats.approved}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Pending */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Pending</p>
              <p className="text-2xl font-bold text-slate-900">{claimStats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Processing */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Processing</p>
              <p className="text-2xl font-bold text-slate-900">{claimStats.processing}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-purple-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Total Claimed */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Total Claimed</p>
              <p className="text-2xl font-bold text-slate-900">₹{(claimStats.totalClaimed / 100000).toFixed(1)}L</p>
            </div>
            <IndianRupee className="w-8 h-8 text-indigo-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Search Bar */}
          <div className="lg:w-1/2">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Search Claims</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by claim ID, provider, hospital, or description..."
                className="pl-12 pr-4 py-3 w-full border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
              />
            </div>
          </div>

          {/* Filter Panel */}
          <div className="lg:w-1/2">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Filter Claims</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 z-10" />
                <select
                  className="pl-10 pr-4 py-3 w-full border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
                >
                  <option value="all">All Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 z-10" />
                <select
                  className="pl-10 pr-4 py-3 w-full border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
                >
                  <option value="all">All Types</option>
                  <option value="hospitalization">Hospitalization</option>
                  <option value="opd">OPD Treatment</option>
                  <option value="emergency">Emergency</option>
                  <option value="dental">Dental</option>
                </select>
              </div>
              
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 z-10" />
                <select
                  className="pl-10 pr-4 py-3 w-full border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-slate-700"
                >
                  <option value="all">All Dates</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                  <option value="last-month">Last Month</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* iOS Style Glass Morphism Slider */}
      <div className="flex justify-center">
        <div className="relative bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl p-1.5 shadow-2xl">
          <div className="flex relative">
            {/* Sliding Background */}
            <div 
              className={`absolute top-1.5 bottom-1.5 rounded-xl bg-gradient-to-r from-blue-500/30 to-indigo-500/30 backdrop-blur-lg border border-white/30 shadow-inner transition-all duration-500 ease-out ${
                activeTab === 'active' 
                  ? 'left-1.5 w-32' 
                  : 'left-36 w-24'
              }`}
            />
            
            {/* Active Claims Button */}
            <button
              onClick={() => setActiveTab('active')}
              className={`relative z-10 px-6 py-3 rounded-xl font-semibold transition-all duration-300 min-w-[120px] ${
                activeTab === 'active'
                  ? 'text-white drop-shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Active Claims
            </button>
            
            {/* All Claims Button */}
            <button
              onClick={() => setActiveTab('all')}
              className={`relative z-10 px-6 py-3 rounded-xl font-semibold transition-all duration-300 min-w-[120px] ${
                activeTab === 'all'
                  ? 'text-white drop-shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              All Claims
            </button>
          </div>
        </div>
      </div>

      {/* Claims List */}
      <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-50 border-b border-blue-100">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Claim ID</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Provider</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Type</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Hospital</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Amount</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Date</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Status</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100">
              {filteredClaims.map((claim) => (
                <tr key={claim.id} className="hover:bg-blue-50 transition-colors">
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-medium text-slate-900">{claim.id}</p>
                      <p className="text-sm text-slate-500">{claim.description}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-slate-700">{claim.provider}</td>
                  <td className="py-4 px-6">
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      {claim.type}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-700">{claim.hospital}</td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-semibold text-slate-900">{claim.amount}</p>
                      <p className="text-sm text-slate-500">Claimed: {claim.claimedAmount}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-slate-700">{claim.date}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(claim.status)}
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(claim.status)}`}>
                        {claim.status}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                        View Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Claim Process Guide */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">How to File a Claim</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-xl">1</span>
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Inform Provider</h3>
            <p className="text-slate-600 text-sm">Notify your insurance provider within 24 hours of treatment.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-xl">2</span>
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Submit Documents</h3>
            <p className="text-slate-600 text-sm">Upload all required medical documents and bills.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-xl">3</span>
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Verification</h3>
            <p className="text-slate-600 text-sm">Insurance company verifies your claim and documents.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-xl">4</span>
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Settlement</h3>
            <p className="text-slate-600 text-sm">Receive claim settlement within 7-15 business days.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Claims;