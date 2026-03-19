import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, TrendingUp, TrendingDown, Users, CreditCard, AlertCircle, Download, Filter, Calendar, ArrowUpRight, ArrowDownRight, Clock, CheckCircle, XCircle } from 'lucide-react';

const revenueData = [
  { month: 'Jan', subscriptions: 45000, payments: 32000, expenses: 18000 },
  { month: 'Feb', subscriptions: 52000, payments: 38000, expenses: 21000 },
  { month: 'Mar', subscriptions: 48000, payments: 35000, expenses: 19000 },
  { month: 'Apr', subscriptions: 61000, payments: 44000, expenses: 23000 },
  { month: 'May', subscriptions: 55000, payments: 40000, expenses: 20000 },
  { month: 'Jun', subscriptions: 67000, payments: 48000, expenses: 25000 },
];

const subscriptionTypes = [
  { name: 'Premium', value: 145, color: '#3b82f6' },
  { name: 'Standard', value: 78, color: '#8b5cf6' },
  { name: 'Basic', value: 24, color: '#06b6d4' },
];

const recentTransactions = [
  { id: 'TXN-001', doctor: 'Dr. Sarah Johnson', amount: 299, status: 'completed', date: '2 hours ago', type: 'subscription' },
  { id: 'TXN-002', doctor: 'Dr. Michael Chen', amount: 199, status: 'pending', date: '5 hours ago', type: 'payment' },
  { id: 'TXN-003', doctor: 'Dr. Emily Davis', amount: 399, status: 'completed', date: '1 day ago', type: 'subscription' },
  { id: 'TXN-004', doctor: 'Dr. James Wilson', amount: 299, status: 'failed', date: '1 day ago', type: 'payment' },
  { id: 'TXN-005', doctor: 'Dr. Lisa Anderson', amount: 199, status: 'completed', date: '2 days ago', type: 'subscription' },
];

const paymentMethods = [
  { method: 'Credit Card', count: 187, percentage: 75.7 },
  { method: 'Bank Transfer', count: 42, percentage: 17.0 },
  { method: 'PayPal', count: 18, percentage: 7.3 },
];

export default function SuperAdminFinancialDashboard() {
  const [timeRange, setTimeRange] = useState('6m');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-4 lg:p-8">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Financial Management</h1>
            <p className="text-slate-600 text-lg">Super Admin Financial Overview & Analytics</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 transition-all shadow-sm">
              <Calendar className="h-4 w-4" />
              <span>Last 6 months</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-700 transition-all shadow-sm">
              <Filter className="h-4 w-4" />
              <span>Filters</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 rounded-xl text-white font-medium shadow-lg shadow-blue-500/30 transition-all">
              <Download className="h-4 w-4" />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-blue-100 rounded-2xl p-6 hover:shadow-xl hover:shadow-blue-100/50 transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-50 rounded-xl group-hover:scale-110 transition-transform">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded-lg">
                <ArrowUpRight className="h-4 w-4" />
                <span>+15.3%</span>
              </div>
            </div>
            <p className="text-slate-600 text-sm mb-2">Total Revenue</p>
            <p className="text-3xl font-bold text-slate-900 mb-1">$328.5K</p>
            <p className="text-xs text-slate-500">+$42.1K from last month</p>
          </div>

          <div className="bg-white border border-purple-100 rounded-2xl p-6 hover:shadow-xl hover:shadow-purple-100/50 transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-purple-50 rounded-xl group-hover:scale-110 transition-transform">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div className="flex items-center gap-1 text-amber-600 text-sm font-medium bg-amber-50 px-2 py-1 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <span>42 pending</span>
              </div>
            </div>
            <p className="text-slate-600 text-sm mb-2">Pending Payments</p>
            <p className="text-3xl font-bold text-slate-900 mb-1">$45.2K</p>
            <p className="text-xs text-slate-500">Awaiting confirmation</p>
          </div>

          <div className="bg-white border border-green-100 rounded-2xl p-6 hover:shadow-xl hover:shadow-green-100/50 transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-green-50 rounded-xl group-hover:scale-110 transition-transform">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded-lg">
                <ArrowUpRight className="h-4 w-4" />
                <span>+4.8%</span>
              </div>
            </div>
            <p className="text-slate-600 text-sm mb-2">Active Subscriptions</p>
            <p className="text-3xl font-bold text-slate-900 mb-1">247</p>
            <p className="text-xs text-slate-500">+12 new this month</p>
          </div>

          <div className="bg-white border border-rose-100 rounded-2xl p-6 hover:shadow-xl hover:shadow-rose-100/50 transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-rose-50 rounded-xl group-hover:scale-110 transition-transform">
                <TrendingUp className="h-6 w-6 text-rose-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded-lg">
                <ArrowUpRight className="h-4 w-4" />
                <span>+8.2%</span>
              </div>
            </div>
            <p className="text-slate-600 text-sm mb-2">Net Profit</p>
            <p className="text-3xl font-bold text-slate-900 mb-1">$222.3K</p>
            <p className="text-xs text-slate-500">32% profit margin</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Trends */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Revenue & Expenses Trends</h2>
              <div className="flex gap-2">
                <button className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg font-medium">6M</button>
                <button className="px-3 py-1 text-sm bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors">1Y</button>
                <button className="px-3 py-1 text-sm bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors">All</button>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    color: '#0f172a',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Legend />
                <Bar dataKey="subscriptions" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="payments" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expenses" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Subscription Distribution */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Subscription Plans</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={subscriptionTypes}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {subscriptionTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    color: '#0f172a',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3 mt-4">
              {subscriptionTypes.map((type) => (
                <div key={type.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }}></div>
                    <span className="text-slate-600 text-sm">{type.name}</span>
                  </div>
                  <span className="text-slate-900 font-semibold">{type.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Transactions */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Recent Transactions</h2>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors">View All</button>
            </div>
            <div className="space-y-3">
              {recentTransactions.map((txn) => (
                <div key={txn.id} className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${
                      txn.status === 'completed' ? 'bg-green-100' :
                      txn.status === 'pending' ? 'bg-amber-100' :
                      'bg-rose-100'
                    }`}>
                      {txn.status === 'completed' ? <CheckCircle className="h-5 w-5 text-green-600" /> :
                       txn.status === 'pending' ? <Clock className="h-5 w-5 text-amber-600" /> :
                       <XCircle className="h-5 w-5 text-rose-600" />}
                    </div>
                    <div>
                      <p className="text-slate-900 font-medium">{txn.doctor}</p>
                      <p className="text-xs text-slate-500">{txn.id} • {txn.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-900 font-semibold">${txn.amount}</p>
                    <p className={`text-xs capitalize ${
                      txn.status === 'completed' ? 'text-green-600' :
                      txn.status === 'pending' ? 'text-amber-600' :
                      'text-rose-600'
                    }`}>{txn.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Payment Methods</h2>
            <div className="space-y-4">
              {paymentMethods.map((method) => (
                <div key={method.method} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 text-sm">{method.method}</span>
                    <span className="text-slate-900 font-semibold">{method.count}</span>
                  </div>
                  <div className="relative h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                      style={{ width: `${method.percentage}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-500">{method.percentage}% of total</p>
                </div>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-start gap-3">
                <CreditCard className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-900 mb-1">Payment Gateway Status</p>
                  <p className="text-xs text-slate-600">All payment systems operational</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}