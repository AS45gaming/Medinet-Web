import React, { useState } from 'react';
import { CreditCard, Download, Calendar, Filter, Search, TrendingUp, Menu, X, IndianRupee, Clock, AlertCircle, ChevronRight } from 'lucide-react';

const Billing = () => {
  const [filterStatus, setFilterStatus] = useState('all');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const billingHistory = [
    {
      id: '#INV-001',
      provider: 'Apollo Munich',
      date: '2024-01-01',
      amount: '₹12,000',
      status: 'Paid',
      dueDate: '2024-01-15',
      paymentMethod: 'UPI',
      type: 'Premium'
    },
    {
      id: '#INV-002',
      provider: 'Star Health',
      date: '2023-12-15',
      amount: '₹18,500',
      status: 'Paid',
      dueDate: '2023-12-30',
      paymentMethod: 'Credit Card',
      type: 'Premium'
    },
    {
      id: '#INV-003',
      provider: 'ICICI Lombard',
      date: '2023-11-20',
      amount: '₹15,200',
      status: 'Overdue',
      dueDate: '2023-12-05',
      paymentMethod: 'Pending',
      type: 'Premium'
    },
    {
      id: '#INV-004',
      provider: 'HDFC ERGO',
      date: '2023-10-10',
      amount: '₹8,500',
      status: 'Paid',
      dueDate: '2023-10-25',
      paymentMethod: 'Net Banking',
      type: 'Premium'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid':
        return 'text-emerald-700 bg-emerald-50 border border-emerald-200';
      case 'Pending':
        return 'text-amber-700 bg-amber-50 border border-amber-200';
      case 'Overdue':
        return 'text-rose-700 bg-rose-50 border border-rose-200';
      default:
        return 'text-slate-600 bg-slate-50 border border-slate-200';
    }
  };

  const filteredBills = filterStatus === 'all' 
    ? billingHistory 
    : billingHistory.filter(bill => bill.status.toLowerCase() === filterStatus);

  const billStats = {
    totalPaid: billingHistory.filter(b => b.status === 'Paid').reduce((sum, b) => sum + parseInt(b.amount.replace(/[₹,]/g, '')), 0),
    pending: billingHistory.filter(b => b.status === 'Pending').length,
    overdue: billingHistory.filter(b => b.status === 'Overdue').length
  };

  return (
    <div className="p-6 space-y-8 bg-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Billing & Payments</h1>
          <p className="text-slate-600 mt-1">View and manage your insurance payments</p>
        </div>
        <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2 shadow-sm">
          <CreditCard size={20} />
          <span>Make Payment</span>
        </button>
      </div>

      {/* Payment Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Paid */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Total Paid</p>
              <p className="text-2xl font-bold text-slate-900">₹{(billStats.totalPaid / 100000).toFixed(1)}L</p>
            </div>
            <IndianRupee className="w-8 h-8 text-emerald-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Pending Bills */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Pending Bills</p>
              <p className="text-2xl font-bold text-slate-900">{billStats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-amber-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Overdue */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Overdue</p>
              <p className="text-2xl font-bold text-slate-900">{billStats.overdue}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-rose-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>

        {/* Next Payment */}
        <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Next Payment</p>
              <p className="text-lg font-bold text-slate-900">Dec 15, 2024</p>
            </div>
            <ChevronRight className="w-8 h-8 text-blue-700 drop-shadow-lg filter brightness-110 contrast-125" />
          </div>
        </div>
      </div>

      {/* Glass Morphism Search and Filter Bar */}
      <div className="bg-white/80 backdrop-blur-xl border border-white/30 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Search Bar */}
          <div className="lg:w-1/2">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Search Billing History</h3>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by invoice, provider, or amount..."
                className="pl-12 pr-4 py-4 w-full border border-white/40 bg-white/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-slate-700 backdrop-blur-sm"
              />
            </div>
          </div>

          {/* Filter Panel */}
          <div className="lg:w-1/2">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Filter Payments</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 w-4 h-4 z-10" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="pl-12 pr-4 py-4 w-full border border-white/40 bg-white/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-slate-700 backdrop-blur-sm appearance-none"
                >
                  <option value="all">All Payments</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                </select>
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <ChevronRight className="w-4 h-4 text-slate-500 rotate-90" />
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
                  <option value="last-month">Last Month</option>
                </select>
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <ChevronRight className="w-4 h-4 text-slate-500 rotate-90" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Billing History */}
      <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
        <div className="p-6 border-b border-blue-100">
          <h2 className="text-xl font-semibold text-slate-900">Billing History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-50 border-b border-blue-100">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Invoice #</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Provider</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Date</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Amount</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Due Date</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Payment Method</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Status</th>
                <th className="text-left py-4 px-6 font-semibold text-slate-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100">
              {filteredBills.map((bill) => (
                <tr key={bill.id} className="hover:bg-blue-50 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-900">{bill.id}</td>
                  <td className="py-4 px-6 text-slate-700">{bill.provider}</td>
                  <td className="py-4 px-6 text-slate-700">{bill.date}</td>
                  <td className="py-4 px-6 font-semibold text-slate-900">{bill.amount}</td>
                  <td className="py-4 px-6 text-slate-700">{bill.dueDate}</td>
                  <td className="py-4 px-6 text-slate-700">{bill.paymentMethod}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(bill.status)}`}>
                      {bill.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-800 font-medium transition-colors">
                        View
                      </button>
                      <button className="text-slate-500 hover:text-slate-700 transition-colors">
                        <Download size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Accepted Payment Methods</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-sm border border-blue-100">
              <span className="text-2xl">💳</span>
            </div>
            <p className="font-medium text-slate-900">Credit Card</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-sm border border-blue-100">
              <span className="text-2xl">💳</span>
            </div>
            <p className="font-medium text-slate-900">Debit Card</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-sm border border-blue-100">
              <span className="text-2xl">📱</span>
            </div>
            <p className="font-medium text-slate-900">UPI</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-sm border border-blue-100">
              <span className="text-2xl">🏦</span>
            </div>
            <p className="font-medium text-slate-900">Net Banking</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Billing;