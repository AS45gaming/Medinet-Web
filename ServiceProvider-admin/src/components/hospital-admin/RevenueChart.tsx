import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface RevenueData {
  date: string;
  revenue: number;
  appointments: number;
  services: number;
}

interface RevenueChartProps {
  type: 'recent' | 'past';
  data?: RevenueData[];
  title: string;
  description: string;
}

const RevenueChart: React.FC<RevenueChartProps> = ({ type, data, title, description }) => {
  const [chartData, setChartData] = useState<RevenueData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Generate mock data for demonstration
  const generateMockData = (type: 'recent' | 'past'): RevenueData[] => {
    const data: RevenueData[] = [];
    const today = new Date();
    
    if (type === 'recent') {
      // Current day real-time data (24 hours in hourly intervals)
      for (let i = 0; i < 24; i++) {
        const hour = new Date(today);
        hour.setHours(i, 0, 0, 0);
        data.push({
          date: hour.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          revenue: Math.floor(Math.random() * 500) + 100, // Hourly revenue
          appointments: Math.floor(Math.random() * 5) + 1, // Hourly appointments
          services: Math.floor(Math.random() * 3) + 1 // Hourly services
        });
      }
    } else {
      // Last 30 days data
      for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        data.push({
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: Math.floor(Math.random() * 8000) + 2000,
          appointments: Math.floor(Math.random() * 30) + 10,
          services: Math.floor(Math.random() * 25) + 5
        });
      }
    }
    
    return data;
  };

  // Simulate real-time data updates
  useEffect(() => {
    const loadData = () => {
      setIsLoading(true);
      // Simulate API call delay
      setTimeout(() => {
        const mockData = generateMockData(type);
        setChartData(mockData);
        setIsLoading(false);
      }, 1000);
    };

    loadData();

    // Set up real-time updates - more frequent for current day
    const updateInterval = type === 'recent' ? 10000 : 30000; // 10 seconds for current day, 30 seconds for past
    
    const interval = setInterval(() => {
      const updatedData = generateMockData(type);
      setChartData(updatedData);
    }, updateInterval);

    return () => clearInterval(interval);
  }, [type]);

  // Color scheme for charts
  const colors = {
    revenue: '#3b82f6',
    appointments: '#10b981',
    services: '#f59e0b',
    background: '#f8fafc'
  };

  // Calculate total revenue
  const totalRevenue = chartData.reduce((sum, item) => sum + item.revenue, 0);
  const totalAppointments = chartData.reduce((sum, item) => sum + item.appointments, 0);

  if (isLoading) {
    return (
      <div className="h-64 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading revenue data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Chart Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-blue-600">${totalRevenue.toLocaleString()}</p>
          <p className="text-sm text-gray-500">
            {type === 'recent' ? 'Today\'s Revenue' : 'Total Revenue'}
          </p>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="bg-white rounded-lg p-4 shadow-sm border">
        <ResponsiveContainer width="100%" height={200}>
          {type === 'recent' ? (
            // Line chart for current day real-time data
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10 }}
                stroke="#6b7280"
                interval={2} // Show every 3rd hour label
              />
              <YAxis 
                tick={{ fontSize: 10 }}
                stroke="#6b7280"
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                labelStyle={{ color: '#374151', fontWeight: 'bold' }}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke={colors.revenue}
                strokeWidth={3}
                dot={{ fill: colors.revenue, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: colors.revenue, strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            // Area chart for past data
            <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.revenue} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={colors.revenue} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                stroke="#6b7280"
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                stroke="#6b7280"
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                labelStyle={{ color: '#374151', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke={colors.revenue} 
                fill="url(#revenueGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Appointments Chart */}
      <div className="bg-white rounded-lg p-4 shadow-sm border">
        <h4 className="text-sm font-medium text-gray-700 mb-3">
          {type === 'recent' ? 'Today\'s Appointments' : 'Appointments Trend'}
        </h4>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: type === 'recent' ? 8 : 10 }}
              stroke="#6b7280"
              interval={type === 'recent' ? 3 : 0} // Show every 4th hour for current day
            />
            <YAxis 
              tick={{ fontSize: 10 }}
              stroke="#6b7280"
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value: number) => [value, 'Appointments']}
              labelStyle={{ color: '#374151', fontWeight: 'bold' }}
            />
            <Bar 
              dataKey="appointments" 
              fill={colors.appointments}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700">
                {type === 'recent' ? 'Today\'s Revenue' : 'Total Revenue'}
              </p>
              <p className="text-xl font-bold text-blue-900">${totalRevenue.toLocaleString()}</p>
            </div>
            <div className="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm font-bold">$</span>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700">
                {type === 'recent' ? 'Today\'s Appointments' : 'Total Appointments'}
              </p>
              <p className="text-xl font-bold text-green-900">{totalAppointments}</p>
            </div>
            <div className="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center">
              <span className="text-green-600 text-sm font-bold">📅</span>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time indicator */}
      <div className="flex items-center justify-center text-xs text-gray-500">
        <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
        Real-time data updates every {type === 'recent' ? '10 seconds' : '30 seconds'}
      </div>
    </div>
  );
};

export default RevenueChart;
