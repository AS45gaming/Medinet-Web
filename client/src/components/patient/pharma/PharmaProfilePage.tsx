import { useState, useEffect } from 'react';
import { FiUser, FiPackage, FiClock, FiMapPin, FiCreditCard, FiSettings, FiLogOut, FiShoppingCart, FiPhone, FiMail, FiBell, FiShield, FiDownload, FiEdit, FiChevronRight, FiStar, FiTrendingUp } from 'react-icons/fi';
import { BsCheckCircleFill, BsTruck, BsBoxSeam } from 'react-icons/bs';
import { MdMedicalServices, MdLocalPharmacy, MdVerified } from 'react-icons/md';
import axios from 'axios';
import { API_ENDPOINTS } from '../../../config/api';
import { useToast } from '../../../hooks/use-toast';

const PharmacyProfilePage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [prescriptionUploaded, setPrescriptionUploaded] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const user = {
    name: "plaban mohanty",
    email: "rickymohanty2005@gmail.com",
    phone: "+91 8260808949",
    membership: "Gold Member",
    points: 1250,
    joinedDate: "15 Jan 2021",
    avatar: "PM",
    nextTierPoints: 500,
    totalOrders: orders.length,
    savings: 3450
  };

  // Fetch orders from API
  useEffect(() => {
    fetchOrders();
    
    // Check if URL has hash for direct tab navigation
    const hash = window.location.hash.replace('#', '');
    if (hash && ['overview', 'orders', 'prescriptions', 'addresses', 'payments', 'settings'].includes(hash)) {
      setActiveTab(hash);
    }
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        console.log('No authentication token found');
        setOrders([]);
        setLoading(false);
        return;
      }

      const response = await axios.get(API_ENDPOINTS.pharmacy.getOrders, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        // Transform orders to match UI format
        const transformedOrders = (response.data.orders || []).map(order => ({
          id: order._id || order.id,
          date: new Date(order.createdAt || order.created_at || Date.now()).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          }),
          status: mapOrderStatus(order.status),
          items: (order.items || []).map(item => ({
            name: item.name || 'Item',
            quantity: item.quantity || 1,
            price: item.price || 0
          })),
          total: order.total ?? 0,
          deliveryDate: calculateDeliveryDate(order.createdAt || Date.now()),
          trackingId: `TRK-${(order._id || '').toString().substring(0, 8).toUpperCase()}`,
          paymentMethod: order.paymentProvider || 'N/A',
          paymentStatus: order.paymentStatus || 'pending',
          customer: order.customer
        }));

        setOrders(transformedOrders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 401) {
        toast({
          title: "Authentication Required",
          description: "Please log in to view your orders.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Map database status to UI status
  const mapOrderStatus = (status) => {
    const normalized = (status || '').toLowerCase();
    const statusMap = {
      'pending': 'Processing',
      'confirmed': 'Processing',
      'processing': 'Processing',
      'packing': 'Packed',
      'packed': 'Packed',
      'shipped': 'In Transit',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };
    return statusMap[normalized] || 'Processing';
  };

  // Calculate expected delivery date (3-5 days from order)
  const calculateDeliveryDate = (orderDate) => {
    const date = new Date(orderDate);
    date.setDate(date.getDate() + 4); // Add 4 days
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const prescriptions = [
    {
      id: "RX-45678",
      doctor: "Dr. Anjali Mehta",
      specialty: "General Physician",
      date: "10 May 2023",
      items: ["Paracetamol 500mg", "Azithromycin 250mg"],
      status: "Filled",
      validTill: "10 Aug 2023"
    },
    {
      id: "RX-45231",
      doctor: "Dr. Rajiv Malhotra",
      specialty: "Cardiologist",
      date: "3 May 2023",
      items: ["Cetirizine 10mg", "Omeprazole 20mg"],
      status: "Pending",
      validTill: "3 Aug 2023"
    }
  ];

  const addresses = [
    {
      id: 1,
      type: "Home",
      name: "Rahul Sharma",
      address: "12-B, Green Park Apartments, MG Road, Bangalore - 560001",
      phone: "+91 98765 43210",
      isDefault: true
    },
    {
      id: 2,
      type: "Work",
      name: "Rahul Sharma",
      address: "Tech Park, Tower B, Floor 8, Whitefield, Bangalore - 560066",
      phone: "+91 98765 43210",
      isDefault: false
    }
  ];

  const notifications = [
    { id: 1, text: "Order #ORD-78945 has been delivered", time: "2 hours ago", unread: true },
    { id: 2, text: "Your prescription RX-45231 is ready", time: "1 day ago", unread: true },
    { id: 3, text: "You earned 50 reward points!", time: "3 days ago", unread: false }
  ];

  const handlePrescriptionUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPrescriptionUploaded(false);
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          setPrescriptionUploaded(true);
        }
      }, 200);
    }
  };

  const renderOrderStatus = (status) => {
    const statusConfig = {
      "Delivered": { icon: BsCheckCircleFill, color: "text-green-600", bg: "bg-green-50" },
      "In Transit": { icon: BsTruck, color: "text-blue-600", bg: "bg-blue-50" },
      "Processing": { icon: FiClock, color: "text-yellow-600", bg: "bg-yellow-50" },
      "Packed": { icon: BsBoxSeam, color: "text-purple-600", bg: "bg-purple-50" },
      "Cancelled": { icon: FiClock, color: "text-red-600", bg: "bg-red-50" }
    };
    
    const config = statusConfig[status] || { icon: FiClock, color: "text-gray-600", bg: "bg-gray-50" };
    const Icon = config.icon;
    
    return (
      <span className={`flex items-center ${config.color} px-3 py-1 ${config.bg} rounded-full text-sm font-medium`}>
        <Icon className="mr-2" /> {status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Enhanced Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
            
             
            </div>
             <button 
                onClick={() => window.location.href = '/patient-profile'}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors mr-2"
                title="Back to Patient Profile"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/>
                </svg>
              </button>
           
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Enhanced Sidebar */}
          <div className="lg:w-80">
            {/* Profile Card */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
              <div className="bg-gradient-to-r from-blue-600 to-blue-400 px-6 pt-8 pb-16 relative">
                <div className="absolute top-4 right-4">
                  <button className="p-2 bg-white/20 backdrop-blur-sm rounded-lg text-white hover:bg-white/30 transition-colors">
                    <FiEdit />
                  </button>
                </div>
              </div>
              
              <div className="px-6 pb-6 -mt-12">
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-xl border-4 border-white">
                    {user.avatar}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 mt-4">{user.name}</h2>
                  <p className="text-gray-600 text-sm">{user.email}</p>
                  <div className="mt-3 px-4 py-1.5 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white rounded-full text-sm font-medium flex items-center">
                    <MdVerified className="mr-1" />
                    {user.membership}
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-700 flex items-center">
                      <FiStar className="mr-2 text-yellow-500" />
                      Reward Points
                    </span>
                    <span className="font-bold text-blue-600">{user.points}</span>
                  </div>
                  
                  <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-gray-700">Total Savings</span>
                      <span className="font-bold text-green-600">₹{user.savings}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-700">Total Orders</span>
                      <span className="font-bold text-gray-800">{user.totalOrders}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-600">Next Tier: Platinum</span>
                      <span className="text-xs font-medium text-blue-600">{user.nextTierPoints} pts away</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full" style={{ width: '71%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Menu */}
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <nav className="space-y-1">
                {[
                  { id: 'overview', icon: FiTrendingUp, label: 'Overview', color: 'blue' },
                  { id: 'orders', icon: FiPackage, label: 'My Orders', color: 'purple' },
                  { id: 'prescriptions', icon: MdMedicalServices, label: 'Prescriptions', color: 'green' },
                  { id: 'addresses', icon: FiMapPin, label: 'Addresses', color: 'orange' },
                  { id: 'payments', icon: FiCreditCard, label: 'Payments', color: 'pink' },
                  { id: 'settings', icon: FiSettings, label: 'Settings', color: 'gray' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center justify-between w-full px-4 py-3 rounded-xl transition-all ${
                      activeTab === item.id
                        ? `bg-gradient-to-r from-${item.color}-50 to-${item.color}-100 text-${item.color}-700 shadow-md`
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <item.icon className="mr-3 text-lg" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <FiChevronRight className={activeTab === item.id ? 'opacity-100' : 'opacity-0'} />
                  </button>
                ))}
              </nav>

              <div className="mt-4 pt-4 border-t border-gray-200">
               
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Welcome back, {user.name}! 👋</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white">
                      <FiPackage className="text-3xl mb-3 opacity-80" />
                      <p className="text-sm opacity-90">Active Orders</p>
                      <p className="text-3xl font-bold">{orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-5 text-white">
                      <MdMedicalServices className="text-3xl mb-3 opacity-80" />
                      <p className="text-sm opacity-90">Prescriptions</p>
                      <p className="text-3xl font-bold">{prescriptions.length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-5 text-white">
                      <FiStar className="text-3xl mb-3 opacity-80" />
                      <p className="text-sm opacity-90">Reward Points</p>
                      <p className="text-3xl font-bold">{user.points}</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-5 border-l-4 border-blue-500">
                    <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                      <FiBell className="mr-2 text-blue-600" />
                      Quick Actions
                    </h3>
                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <button className="px-4 py-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow text-left">
                        <MdMedicalServices className="text-xl text-blue-600 mb-1" />
                        <p className="text-sm font-medium">Upload Prescription</p>
                      </button>
                      <button className="px-4 py-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow text-left">
                        <FiShoppingCart className="text-xl text-green-600 mb-1" />
                        <p className="text-sm font-medium">Order Medicines</p>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {orders.slice(0, 2).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FiPackage className="text-blue-600 text-xl" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{order.id}</p>
                            <p className="text-sm text-gray-600">{order.date}</p>
                          </div>
                        </div>
                        {renderOrderStatus(order.status)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">My Orders</h2>
                  <button 
                    onClick={fetchOrders}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                  >
                    <FiDownload className="mr-2" />
                    Refresh Orders
                  </button>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="ml-4 text-gray-600">Loading your orders...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <FiPackage className="mx-auto text-6xl text-gray-300 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Orders Yet</h3>
                    <p className="text-gray-600 mb-6">You haven't placed any orders yet. Start shopping now!</p>
                    <button 
                      onClick={() => window.location.href = '/pharmacy'}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Browse Medicines
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                    <div key={order.id} className="border-2 border-gray-100 rounded-xl p-6 hover:shadow-xl hover:border-blue-200 transition-all">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-5">
                        <div>
                          <h3 className="text-lg font-bold text-gray-800">{order.id}</h3>
                          <p className="text-sm text-gray-500 mt-1">Placed on {order.date}</p>
                        </div>
                        {renderOrderStatus(order.status)}
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                          <FiPackage className="mr-2" />
                          Order Items
                        </h4>
                        <ul className="space-y-2">
                          {order.items.map((item, index) => (
                            <li key={index} className="flex justify-between items-center">
                              <span className="text-gray-700">{item.name} <span className="text-gray-500">× {item.quantity}</span></span>
                              <span className="font-semibold text-gray-800">₹{item.price * item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-gray-200">
                        <div className="mb-3 sm:mb-0">
                          <p className="text-sm text-gray-600 flex items-center mb-1">
                            <FiClock className="mr-2" />
                            Delivery: {order.deliveryDate}
                          </p>
                          <p className="text-sm text-gray-600 flex items-center mb-1">
                            <FiCreditCard className="mr-2" />
                            Payment: {order.paymentMethod} • {order.paymentStatus}
                          </p>
                          <p className="text-sm text-gray-600 flex items-center">
                            <BsTruck className="mr-2" />
                            Tracking: {order.trackingId}
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-sm text-gray-600">Total Amount</p>
                          <p className="text-2xl font-bold text-gray-800">₹{order.total}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 pt-4 mt-4 border-t border-gray-200">
                        <button className="px-5 py-2 border-2 border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                          Track Order
                        </button>
                        <button className="px-5 py-2 border-2 border-blue-600 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors">
                          View Invoice
                        </button>
                        <button className="px-5 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-shadow">
                          Reorder
                        </button>
                      </div>
                    </div>
                  ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'prescriptions' && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">My Prescriptions</h2>
                  <label htmlFor="prescription-upload" className="cursor-pointer">
                    <div className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:shadow-lg transition-shadow flex items-center">
                      <MdMedicalServices className="mr-2" />
                      Upload New
                    </div>
                  </label>
                </div>

                <div className="border-2 border-dashed border-blue-300 rounded-xl p-8 text-center mb-8 bg-gradient-to-br from-blue-50 to-green-50">
                  <input 
                    type="file" 
                    id="prescription-upload" 
                    className="hidden" 
                    onChange={handlePrescriptionUpload}
                    accept="image/*,.pdf"
                  />
                  {!prescriptionUploaded ? (
                    <>
                      <MdMedicalServices className="mx-auto text-5xl text-blue-500 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">Upload Your Prescription</h3>
                      <p className="text-gray-600 mb-2">Drag & drop or click to browse</p>
                      <p className="text-sm text-gray-500 mb-4">Supports JPG, PNG, PDF (Max 5MB)</p>
                      {uploadProgress > 0 && uploadProgress < 100 && (
                        <div className="mt-4 max-w-md mx-auto">
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                          </div>
                          <p className="text-sm text-gray-600 mt-2 font-medium">Uploading... {uploadProgress}%</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div>
                      <BsCheckCircleFill className="mx-auto text-5xl text-green-500 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">Upload Successful!</h3>
                      <p className="text-gray-600">Our pharmacist will verify and contact you shortly.</p>
                    </div>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Prescriptions</h3>
                <div className="grid gap-4">
                  {prescriptions.map((prescription) => (
                    <div key={prescription.id} className="border-2 border-gray-100 rounded-xl p-5 hover:shadow-xl hover:border-green-200 transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-bold text-gray-800 text-lg">{prescription.id}</h4>
                          <p className="text-sm text-gray-600 mt-1">
                            <strong>Dr. {prescription.doctor.split(' ')[1]} {prescription.doctor.split(' ')[2]}</strong> • {prescription.specialty}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Issued: {prescription.date} • Valid till: {prescription.validTill}
                          </p>
                        </div>
                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          prescription.status === 'Filled' 
                            ? 'bg-green-100 text-green-700 border-2 border-green-200' 
                            : 'bg-yellow-100 text-yellow-700 border-2 border-yellow-200'
                        }`}>
                          {prescription.status}
                        </span>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <h5 className="text-sm font-semibold text-gray-700 mb-2">Prescribed Medicines:</h5>
                        <ul className="space-y-1">
                          {prescription.items.map((item, index) => (
                            <li key={index} className="flex items-center text-sm text-gray-700">
                              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="flex gap-3">
                        <button className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                          Download
                        </button>
                        <button className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-shadow">
                          Order Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">My Addresses</h2>
                  <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-lg transition-shadow flex items-center">
                    <FiMapPin className="mr-2" />
                    Add New
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {addresses.map((address) => (
                    <div 
                      key={address.id} 
                      className={`border-2 rounded-xl p-6 hover:shadow-xl transition-all ${
                        address.isDefault 
                          ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100' 
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-gray-800 text-lg flex items-center">
                            <FiMapPin className="mr-2 text-blue-600" />
                            {address.type}
                          </h3>
                          {address.isDefault && (
                            <span className="inline-block mt-2 px-3 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold">
                              Default Address
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <p className="text-gray-700 font-medium">{address.name}</p>
                        <p className="text-gray-600 text-sm leading-relaxed">{address.address}</p>
                        <p className="text-gray-600 text-sm flex items-center">
                          <FiPhone className="mr-2" />
                          {address.phone}
                        </p>
                      </div>
                      
                      <div className="flex gap-2 pt-4 border-t border-gray-200">
                        <button className="flex-1 px-3 py-2 text-blue-600 border border-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors">
                          <FiEdit className="inline mr-1" />
                          Edit
                        </button>
                        {!address.isDefault && (
                          <button className="flex-1 px-3 py-2 text-green-600 border border-green-600 rounded-lg text-sm font-medium hover:bg-green-50 transition-colors">
                            Set Default
                          </button>
                        )}
                        <button className="px-3 py-2 text-red-600 border border-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Payment Methods</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="border-2 border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-lg transition-all">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mr-4 shadow-md">
                          <FiCreditCard className="text-white text-2xl" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Credit/Debit Card</h3>
                          <p className="text-sm text-gray-600 mt-1">VISA •••• •••• •••• 4242</p>
                          <p className="text-xs text-gray-500 mt-1">Expires 12/25</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 text-red-600 border border-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="border-2 border-gray-200 rounded-xl p-5 hover:border-green-300 hover:shadow-lg transition-all">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mr-4 shadow-md">
                          <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
                            <path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z"/>
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">UPI Payment</h3>
                          <p className="text-sm text-gray-600 mt-1">rahul.sharma@upi</p>
                          <p className="text-xs text-gray-500 mt-1">Linked to HDFC Bank</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 text-red-600 border border-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mr-4 shadow-md">
                          <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Wallet</h3>
                          <p className="text-sm text-gray-600 mt-1">Paytm Wallet</p>
                          <p className="text-xs text-gray-500 mt-1">Balance: ₹850</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 text-red-600 border border-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                <button className="w-full px-4 py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center">
                  <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                  </svg>
                  <span className="font-medium text-gray-700">Add New Payment Method</span>
                </button>

                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl border-l-4 border-blue-500">
                  <div className="flex items-start">
                    <FiShield className="text-blue-600 text-xl mr-3 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-1">Secure Payments</h4>
                      <p className="text-sm text-gray-600">All your payment information is encrypted and stored securely. We never share your details with third parties.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Account Settings</h2>
                  
                  <div className="space-y-5">
                    <div className="border-b border-gray-200 pb-5">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                      <input 
                        type="text" 
                        defaultValue={user.name}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="border-b border-gray-200 pb-5">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                      <input 
                        type="email" 
                        defaultValue={user.email}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="border-b border-gray-200 pb-5">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                      <input 
                        type="tel" 
                        defaultValue={user.phone}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-lg transition-shadow font-medium">
                        Save Changes
                      </button>
                      <button className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Notification Preferences</h3>
                  
                  <div className="space-y-4">
                    {[
                      { label: 'Order Updates', description: 'Get notified about your order status' },
                      { label: 'Promotional Emails', description: 'Receive offers and discounts' },
                      { label: 'Prescription Reminders', description: 'Reminders for prescription refills' },
                      { label: 'SMS Notifications', description: 'Receive updates via SMS' }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div>
                          <h4 className="font-medium text-gray-800">{item.label}</h4>
                          <p className="text-sm text-gray-600">{item.description}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Security</h3>
                  
                  <div className="space-y-4">
                    <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center">
                        <FiShield className="text-blue-600 text-xl mr-3" />
                        <div className="text-left">
                          <h4 className="font-medium text-gray-800">Change Password</h4>
                          <p className="text-sm text-gray-600">Update your password regularly</p>
                        </div>
                      </div>
                      <FiChevronRight className="text-gray-400" />
                    </button>

                    <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center">
                        <FiShield className="text-green-600 text-xl mr-3" />
                        <div className="text-left">
                          <h4 className="font-medium text-gray-800">Two-Factor Authentication</h4>
                          <p className="text-sm text-gray-600">Add an extra layer of security</p>
                        </div>
                      </div>
                      <FiChevronRight className="text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      
    </div>
  );
};

export default PharmacyProfilePage;