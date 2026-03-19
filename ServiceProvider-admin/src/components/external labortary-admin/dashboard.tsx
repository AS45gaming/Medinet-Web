import React, { useState } from 'react';

const ClinicAdminDashboard = () => {
  // Mock data for summary cards
  const summaryData = {
    totalPatientsToday: 42,
    doctorsOnDuty: 8,
    consultationsCompleted: 28,
    pendingConsultations: 14,
    emergencyCases: 3
  };

  // Mock data for today's patient visits
  const [todayVisits, setTodayVisits] = useState([
    { id: 1, patientName: 'John Smith', visitTime: '09:00 AM', doctor: 'Dr. Sarah Johnson', visitType: 'Consultation', status: 'Checked In' },
    { id: 2, patientName: 'Emma Wilson', visitTime: '09:30 AM', doctor: 'Dr. Michael Chen', visitType: 'Follow-up', status: 'In Progress' },
    { id: 3, patientName: 'Robert Brown', visitTime: '10:00 AM', doctor: 'Dr. Emily Davis', visitType: 'Emergency', status: 'Urgent' },
    { id: 4, patientName: 'Lisa Anderson', visitTime: '10:30 AM', doctor: 'Dr. James Wilson', visitType: 'Consultation', status: 'Waiting' },
    { id: 5, patientName: 'David Taylor', visitTime: '11:00 AM', doctor: 'Dr. Sarah Johnson', visitType: 'Follow-up', status: 'Scheduled' },
    { id: 6, patientName: 'Maria Garcia', visitTime: '11:30 AM', doctor: 'Dr. Michael Chen', visitType: 'Consultation', status: 'Scheduled' },
    { id: 7, patientName: 'Thomas Lee', visitTime: '12:00 PM', doctor: 'Dr. Emily Davis', visitType: 'Emergency', status: 'Urgent' },
  ]);

  // Mock data for alerts and notifications
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'doctor', message: 'Dr. Sarah Johnson is running 30 minutes late', priority: 'medium', time: '5 min ago' },
    { id: 2, type: 'emergency', message: 'Emergency case - Patient Robert Brown requires immediate attention', priority: 'high', time: '2 min ago' },
    { id: 3, type: 'load', message: 'High patient load in waiting area - 12 patients waiting', priority: 'high', time: '10 min ago' },
    { id: 4, type: 'doctor', message: 'Dr. Michael Chen unavailable until 11:30 AM', priority: 'medium', time: '15 min ago' },
    { id: 5, type: 'load', message: 'Peak hours approaching - Additional staff recommended', priority: 'low', time: '30 min ago' },
  ]);

  // Mock data for upcoming visits
  const [upcomingVisits, setUpcomingVisits] = useState([
    { id: 1, patientName: 'Jennifer White', visitTime: '02:00 PM', doctor: 'Dr. Sarah Johnson' },
    { id: 2, patientName: 'William Clark', visitTime: '02:30 PM', doctor: 'Dr. Michael Chen' },
    { id: 3, patientName: 'Patricia Lewis', visitTime: '03:00 PM', doctor: 'Dr. Emily Davis' },
    { id: 4, patientName: 'Joseph Martin', visitTime: '03:30 PM', doctor: 'Dr. James Wilson' },
    { id: 5, patientName: 'Nancy Rodriguez', visitTime: '04:00 PM', doctor: 'Dr. Sarah Johnson' },
  ]);

  // Function to get status badge color
  const getStatusColor = (status) => {
    switch(status) {
      case 'Checked In': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Urgent': return 'bg-red-100 text-red-800';
      case 'Waiting': return 'bg-yellow-100 text-yellow-800';
      case 'Scheduled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Function to get alert badge color
  const getAlertPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'border-l-4 border-red-500 bg-red-50';
      case 'medium': return 'border-l-4 border-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-4 border-blue-500 bg-blue-50';
      default: return 'border-l-4 border-gray-500 bg-gray-50';
    }
  };

  // Function to get alert icon
  const getAlertIcon = (type) => {
    switch(type) {
      case 'doctor': return '👨‍⚕️';
      case 'emergency': return '🚨';
      case 'load': return '📊';
      default: return '📋';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Medinet+ Clinic Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, Dr. Admin | {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {/* Total Patients Today */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Patients Today</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{summaryData.totalPatientsToday}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <span className="text-2xl">👥</span>
            </div>
          </div>
        </div>

        {/* Doctors On Duty */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Doctors On Duty</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{summaryData.doctorsOnDuty}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <span className="text-2xl">👨‍⚕️</span>
            </div>
          </div>
        </div>

        {/* Consultations Completed */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Consultations Completed</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{summaryData.consultationsCompleted}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <span className="text-2xl">✅</span>
            </div>
          </div>
        </div>

        {/* Pending Consultations */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Pending Consultations</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{summaryData.pendingConsultations}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <span className="text-2xl">⏳</span>
            </div>
          </div>
        </div>

        {/* Emergency Cases */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Emergency Cases</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{summaryData.emergencyCases}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <span className="text-2xl">🚨</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Patient Visits Table - Takes 2/3 of the space on large screens */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Patient Visits</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visit Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Doctor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visit Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {todayVisits.map((visit) => (
                  <tr key={visit.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{visit.patientName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{visit.visitTime}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{visit.doctor}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        visit.visitType === 'Emergency' ? 'bg-red-100 text-red-800' :
                        visit.visitType === 'Follow-up' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {visit.visitType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(visit.status)}`}>
                        {visit.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column - Alerts and Upcoming Visits */}
        <div className="space-y-6">
          {/* Alerts & Notifications Panel */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Alerts & Notifications</h2>
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className={`p-4 rounded-lg ${getAlertPriorityColor(alert.priority)}`}>
                  <div className="flex items-start">
                    <span className="text-xl mr-3">{getAlertIcon(alert.type)}</span>
                    <div className="flex-1">
                      <p className="text-sm text-gray-800">{alert.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{alert.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Visits Panel */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Upcoming Visits</h2>
            <div className="space-y-3">
              {upcomingVisits.map((visit) => (
                <div key={visit.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition duration-150">
                  <div>
                    <p className="font-medium text-gray-800">{visit.patientName}</p>
                    <p className="text-sm text-gray-600">{visit.doctor}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {visit.visitTime}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Average Wait Time</p>
          <p className="text-lg font-bold text-gray-800">12 minutes</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Peak Hours Today</p>
          <p className="text-lg font-bold text-gray-800">10:00 AM - 2:00 PM</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Patient Satisfaction</p>
          <p className="text-lg font-bold text-gray-800">94% ⭐</p>
        </div>
      </div>
    </div>
  );
};

export default ClinicAdminDashboard;