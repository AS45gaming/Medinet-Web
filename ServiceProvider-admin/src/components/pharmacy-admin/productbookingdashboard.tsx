// ProductBookingDashboard.jsx
import React, { useState, useEffect } from 'react';

const ProductBookingDashboard = () => {
  // Mock data for today's bookings
  const initialBookings = [
    {
      id: 'BK-2024-001',
      patientName: 'John Smith',
      department: 'Cardiology Ward',
      medicines: [
        { name: 'Amoxicillin 500mg', quantity: 2 },
        { name: 'Lisinopril 10mg', quantity: 1 }
      ],
      quantity: 3,
      bookingTime: '08:30 AM',
      deliveryType: 'Ward Delivery',
      status: 'Pending',
      priority: 'High',
      deliveryAddress: 'Ward 3A, Bed 12',
      assignedStaff: 'Dr. James Wilson'
    },
    {
      id: 'BK-2024-002',
      patientName: 'Sarah Johnson',
      department: 'Outpatient',
      medicines: [
        { name: 'Metformin 500mg', quantity: 3 }
      ],
      quantity: 3,
      bookingTime: '09:15 AM',
      deliveryType: 'Pickup',
      status: 'Processing',
      priority: 'Medium',
      deliveryAddress: 'Pharmacy Counter',
      assignedStaff: 'Self Pickup'
    },
    {
      id: 'BK-2024-003',
      patientName: 'Michael Brown',
      department: 'Emergency',
      medicines: [
        { name: 'Albuterol Inhaler', quantity: 1 },
        { name: 'Prednisone 20mg', quantity: 2 }
      ],
      quantity: 3,
      bookingTime: '09:45 AM',
      deliveryType: 'Home Delivery',
      status: 'Ready',
      priority: 'High',
      deliveryAddress: '123 Main St, Apt 4B',
      assignedStaff: 'Mike Thompson'
    },
    {
      id: 'BK-2024-004',
      patientName: 'Emily Davis',
      department: 'Pediatrics',
      medicines: [
        { name: 'Amoxicillin Suspension', quantity: 1 },
        { name: 'Ibuprofen 100mg', quantity: 1 }
      ],
      quantity: 2,
      bookingTime: '10:00 AM',
      deliveryType: 'Ward Delivery',
      status: 'Delivered',
      priority: 'Medium',
      deliveryAddress: 'Ward 2B, Bed 5',
      assignedStaff: 'Nurse Rodriguez'
    },
    {
      id: 'BK-2024-005',
      patientName: 'Robert Wilson',
      department: 'Surgery',
      medicines: [
        { name: 'Ciprofloxacin 500mg', quantity: 2 },
        { name: 'Pain Relief Pack', quantity: 1 }
      ],
      quantity: 3,
      bookingTime: '10:30 AM',
      deliveryType: 'Home Delivery',
      status: 'Out for Delivery',
      priority: 'High',
      deliveryAddress: '456 Oak Avenue',
      assignedStaff: 'Sarah Chen'
    },
    {
      id: 'BK-2024-006',
      patientName: 'Lisa Anderson',
      department: 'Outpatient',
      medicines: [
        { name: 'Omeprazole 20mg', quantity: 2 }
      ],
      quantity: 2,
      bookingTime: '11:00 AM',
      deliveryType: 'Pickup',
      status: 'Cancelled',
      priority: 'Low',
      deliveryAddress: 'Pharmacy Counter',
      assignedStaff: 'Self Pickup'
    },
    {
      id: 'BK-2024-007',
      patientName: 'David Martinez',
      department: 'ICU',
      medicines: [
        { name: 'Atorvastatin 20mg', quantity: 1 },
        { name: 'Warfarin 5mg', quantity: 2 },
        { name: 'Lasix 40mg', quantity: 1 }
      ],
      quantity: 4,
      bookingTime: '11:30 AM',
      deliveryType: 'Ward Delivery',
      status: 'Pending',
      priority: 'Critical',
      deliveryAddress: 'ICU, Bed 8',
      assignedStaff: 'Dr. Emily Chen'
    },
    {
      id: 'BK-2024-008',
      patientName: 'Jennifer Lee',
      department: 'Maternity',
      medicines: [
        { name: 'Prenatal Vitamins', quantity: 1 },
        { name: 'Iron Supplements', quantity: 2 }
      ],
      quantity: 3,
      bookingTime: '12:15 PM',
      deliveryType: 'Home Delivery',
      status: 'Processing',
      priority: 'Medium',
      deliveryAddress: '789 Pine Street',
      assignedStaff: 'James Brown'
    }
  ];

  const [bookings, setBookings] = useState(initialBookings);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [timeFilter, setTimeFilter] = useState('All');

  // Get pending orders (status: Pending or Processing)
  const pendingOrders = bookings.filter(b => 
    b.status === 'Pending' || b.status === 'Processing'
  ).sort((a, b) => {
    const priorityOrder = { 'Critical': 1, 'High': 2, 'Medium': 3, 'Low': 4 };
    return (priorityOrder[a.priority] || 99) - (priorityOrder[b.priority] || 99);
  });

  // Get upcoming deliveries (status: Ready or Out for Delivery)
  const upcomingDeliveries = bookings.filter(b => 
    (b.status === 'Ready' || b.status === 'Out for Delivery') && 
    b.deliveryType !== 'Pickup'
  ).sort((a, b) => {
    // Sort by time (assuming bookingTime is in 12hr format)
    return a.bookingTime.localeCompare(b.bookingTime);
  });

  // Filter bookings for main table
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || booking.status === statusFilter;
    
    // Time filter logic (simplified for demo)
    let matchesTime = true;
    if (timeFilter === 'Morning') {
      matchesTime = booking.bookingTime < '12:00 PM';
    } else if (timeFilter === 'Afternoon') {
      matchesTime = booking.bookingTime >= '12:00 PM' && booking.bookingTime < '05:00 PM';
    } else if (timeFilter === 'Evening') {
      matchesTime = booking.bookingTime >= '05:00 PM';
    }
    
    return matchesSearch && matchesStatus && matchesTime;
  });

  // Get status color
  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Processing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Ready':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Out for Delivery':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'Critical':
        return 'bg-red-100 text-red-800';
      case 'High':
        return 'bg-orange-100 text-orange-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get delivery type icon
  const getDeliveryIcon = (type) => {
    switch(type) {
      case 'Home Delivery':
        return '🏠';
      case 'Ward Delivery':
        return '🏥';
      case 'Pickup':
        return '👤';
      default:
        return '📦';
    }
  };

  // Handle status update
  const updateBookingStatus = (bookingId, newStatus) => {
    setBookings(bookings.map(booking => 
      booking.id === bookingId ? { ...booking, status: newStatus } : booking
    ));
    setShowStatusModal(false);
    setSelectedBooking(null);
  };

  // Get status update options based on current status
  const getStatusOptions = (currentStatus) => {
    const statusFlow = {
      'Pending': ['Processing', 'Cancelled'],
      'Processing': ['Ready', 'Cancelled'],
      'Ready': ['Out for Delivery', 'Delivered', 'Cancelled'],
      'Out for Delivery': ['Delivered', 'Cancelled'],
      'Delivered': [],
      'Cancelled': []
    };
    return statusFlow[currentStatus] || [];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header with Stats */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl shadow-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-teal-100 text-sm">Today's Bookings</p>
                <p className="text-2xl font-bold">{bookings.length}</p>
              </div>
              <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl shadow-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm">Pending Orders</p>
                <p className="text-2xl font-bold">{pendingOrders.length}</p>
              </div>
              <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Out for Delivery</p>
                <p className="text-2xl font-bold">
                  {bookings.filter(b => b.status === 'Out for Delivery').length}
                </p>
              </div>
              <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"/>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Delivered Today</p>
                <p className="text-2xl font-bold">
                  {bookings.filter(b => b.status === 'Delivered').length}
                </p>
              </div>
              <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Pending Orders Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Pending Orders Panel */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border-l-4 border-yellow-500">
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-yellow-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-yellow-100 p-2 rounded-lg mr-3">
                      <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                    </div>
                    <h2 className="text-lg font-semibold text-gray-800">Pending Orders</h2>
                  </div>
                  <span className="bg-yellow-200 text-yellow-800 text-xs font-medium px-2.5 py-1 rounded-full">
                    {pendingOrders.length} waiting
                  </span>
                </div>
              </div>
              
              <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                {pendingOrders.length > 0 ? (
                  pendingOrders.map(order => (
                    <div key={order.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="text-xs font-mono text-gray-500">{order.id}</span>
                          <h3 className="font-semibold text-gray-800">{order.patientName}</h3>
                          <p className="text-sm text-gray-600">{order.department}</p>
                        </div>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${getPriorityColor(order.priority)}`}>
                          {order.priority}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">{order.bookingTime}</span>
                        <span className="text-xs text-gray-400">{order.medicines.length} items</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                        <button 
                          onClick={() => {
                            setSelectedBooking(order);
                            setShowStatusModal(true);
                          }}
                          className="text-xs text-teal-600 hover:text-teal-800 font-medium"
                        >
                          Update →
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <p>No pending orders</p>
                  </div>
                )}
              </div>
            </div>

            {/* Upcoming Deliveries Panel */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border-l-4 border-blue-500">
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4 border-b border-blue-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-blue-100 p-2 rounded-lg mr-3">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"/>
                      </svg>
                    </div>
                    <h2 className="text-lg font-semibold text-gray-800">Upcoming Deliveries</h2>
                  </div>
                  <span className="bg-blue-200 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full">
                    {upcomingDeliveries.length} scheduled
                  </span>
                </div>
              </div>
              
              <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                {upcomingDeliveries.length > 0 ? (
                  upcomingDeliveries.map(delivery => (
                    <div key={delivery.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center">
                            <span className="text-xs font-mono text-gray-500 mr-2">{delivery.id}</span>
                            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                              {delivery.bookingTime}
                            </span>
                          </div>
                          <h3 className="font-semibold text-gray-800 mt-1">{delivery.patientName}</h3>
                        </div>
                        <span className="text-2xl">{getDeliveryIcon(delivery.deliveryType)}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{delivery.deliveryAddress}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <svg className="w-4 h-4 text-gray-400 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                          </svg>
                          <span className="text-xs text-gray-600">{delivery.assignedStaff}</span>
                        </div>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${getStatusColor(delivery.status)}`}>
                          {delivery.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"/>
                    </svg>
                    <p>No upcoming deliveries</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Main Bookings Table */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Table Header with Filters */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
                  <h2 className="text-lg font-semibold text-gray-800">Today's Product Bookings</h2>
                  
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    {/* Search */}
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search patient or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 w-full"
                      />
                      <svg className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                      </svg>
                    </div>

                    {/* Status Filter */}
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    >
                      <option value="All">All Status</option>
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Ready">Ready</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>

                    {/* Time Filter */}
                    <select
                      value={timeFilter}
                      onChange={(e) => setTimeFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    >
                      <option value="All">All Times</option>
                      <option value="Morning">Morning</option>
                      <option value="Afternoon">Afternoon</option>
                      <option value="Evening">Evening</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Booking ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Patient/Department
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Medicines
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Delivery
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBookings.length > 0 ? (
                      filteredBookings.map((booking) => (
                        <tr 
                          key={booking.id} 
                          className={`hover:bg-gray-50 transition-colors ${
                            booking.priority === 'Critical' ? 'bg-red-50' : ''
                          }`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                            {booking.id}
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {booking.patientName}
                              </div>
                              <div className="text-xs text-gray-500">
                                {booking.department}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">
                              {booking.medicines.map((med, idx) => (
                                <div key={idx} className="text-xs">
                                  {med.name} <span className="text-gray-500">(x{med.quantity})</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {booking.bookingTime}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <span className="text-lg mr-1">{getDeliveryIcon(booking.deliveryType)}</span>
                              <span className="text-sm text-gray-600">{booking.deliveryType}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <button
                              onClick={() => {
                                setSelectedBooking(booking);
                                setShowStatusModal(true);
                              }}
                              className="text-teal-600 hover:text-teal-900 font-medium"
                            >
                              Update
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                          No bookings found matching your filters
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">
                    Showing <span className="font-medium">{filteredBookings.length}</span> of{' '}
                    <span className="font-medium">{bookings.length}</span> bookings
                  </span>
                  <div className="flex space-x-2">
                    <span className="inline-flex items-center px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                      ⏳ Pending
                    </span>
                    <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      ⚙️ Processing
                    </span>
                    <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      ✅ Ready
                    </span>
                    <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                      🚚 Out for Delivery
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Update Modal */}
        {showStatusModal && selectedBooking && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Update Booking Status</h3>
                <button
                  onClick={() => {
                    setShowStatusModal(false);
                    setSelectedBooking(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Booking ID: <span className="font-mono font-medium">{selectedBooking.id}</span></p>
                <p className="text-sm text-gray-600">Patient: <span className="font-medium">{selectedBooking.patientName}</span></p>
                <p className="text-sm text-gray-600">Current Status: 
                  <span className={`ml-2 px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(selectedBooking.status)}`}>
                    {selectedBooking.status}
                  </span>
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700 mb-2">Update to:</p>
                <div className="grid grid-cols-2 gap-2">
                  {getStatusOptions(selectedBooking.status).map(status => (
                    <button
                      key={status}
                      onClick={() => updateBookingStatus(selectedBooking.id, status)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        status === 'Cancelled' 
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {getStatusOptions(selectedBooking.status).length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  No further status updates available for this booking
                </p>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    setShowStatusModal(false);
                    setSelectedBooking(null);
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductBookingDashboard;