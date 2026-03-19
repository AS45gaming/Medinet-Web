import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Bell, X, Filter, CheckCircle, Clock, AlertTriangle, Droplets, User, Phone, Mail, MapPin, Hospital, Calendar } from 'lucide-react';
import axios from 'axios';

interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  type: 'message' | 'comment' | 'connect' | 'registration' | 'appointment' | 'medication' | 'lab_test' | 'vaccination' | 'blood_request' | 'donor_match';
  user?: {
    name: string;
    avatar?: string;
  };
  action?: {
    label: string;
    onClick: () => void;
  };
  priority?: 'low' | 'medium' | 'high';
  appointmentDate?: Date;
  donorMatchTime?: Date;
}

interface BloodRequest {
  _id: string;
  requestId: string;
  patientName: string;
  bloodType: string;
  unitsRequired: number;
  hospital: string;
  urgency: string;
  urgencyLabel: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  diagnosis?: string;
  additionalInfo?: string;
  status: string;
  timeRemaining: string;
  createdAt: string;
  location?: {
    city?: string;
    state?: string;
    country?: string;
  };
}

const NotificationPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [filter, setFilter] = useState<'all' | 'today' | 'yesterday' | 'weekly' | 'monthly'>('all');
  const [activeTab, setActiveTab] = useState<'notifications' | 'blood_requests'>('blood_requests');
  const [selectedRequest, setSelectedRequest] = useState<BloodRequest | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [donorForm, setDonorForm] = useState({
    donorName: '',
    donorEmail: '',
    donorPhone: '',
    donorBloodType: '',
    message: 'I am willing to donate blood and help save a life.'
  });
  const socketRef = useRef<Socket | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || 
                  import.meta.env.VITE_REACT_APP_API_URL || 
                  'http://localhost:4000';

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 
                      import.meta.env.VITE_API_URL || 
                      'http://localhost:4000';
    socketRef.current = io(socketUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current.on('connect', () => {
      setIsConnected(true);
      console.log('✅ Connected to notification server');
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
      console.log('❌ Disconnected from notification server');
    });

    // Listen for new blood request broadcasts
    socketRef.current.on('blood-request', (bloodRequestData: any) => {
      console.log('🩸 New blood request received:', bloodRequestData);
      
      // Add to notifications
      const notification: Notification = {
        id: bloodRequestData.id || Math.random().toString(36).substring(2, 9),
        title: bloodRequestData.title,
        message: bloodRequestData.message,
        timestamp: new Date(bloodRequestData.timestamp),
        isRead: false,
        type: 'blood_request',
        priority: bloodRequestData.priority || 'high',
        user: {
          name: bloodRequestData.data?.patientName || 'Patient',
        },
      };
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
      playNotificationSound();

      // Refresh blood requests list
      fetchBloodRequests();
    });

    // Listen for donor match notifications
    socketRef.current.on('donor-match', (data: any) => {
      console.log('✅ Donor match received:', data);
      const notification: Notification = {
        id: Math.random().toString(36).substring(2, 9),
        title: 'Donor Match Found!',
        message: `${data.data?.donorName} (${data.data?.donorBloodType}) is willing to donate blood. Contact: ${data.data?.donorPhone}`,
        timestamp: new Date(),
        isRead: false,
        type: 'donor_match',
        priority: 'high',
      };
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
      playNotificationSound();
    });

    fetchBloodRequests();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const fetchBloodRequests = async () => {
    try {
      setLoadingRequests(true);
      const response = await axios.get(`${API_URL}/api/blood-bank/requests`);
      if (response.data.success) {
        setBloodRequests(response.data.data);
        console.log(`📋 Loaded ${response.data.count} blood requests`);
      }
    } catch (error: any) {
      console.error('Error fetching blood requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  const openAcceptModal = (request: BloodRequest) => {
    setSelectedRequest(request);
    setDonorForm({
      ...donorForm,
      donorBloodType: request.bloodType // Pre-fill with requested blood type
    });
    setShowAcceptModal(true);
    setShowDetailsModal(false);
  };

  const handleAcceptRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedRequest) return;

    // Validate form
    if (!donorForm.donorName || !donorForm.donorEmail || !donorForm.donorPhone || !donorForm.donorBloodType) {
      alert('❌ Please fill in all required fields');
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert('Please login to confirm you as the donor.');
      return;
    }

    setIsAccepting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/blood-bank/requests/${selectedRequest._id}/accept`,
        donorForm,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        alert(`✅ Thank you ${donorForm.donorName}! Your offer has been sent to ${selectedRequest.patientName}. They will contact you at ${donorForm.donorPhone}.`);
        
        // Reset form
        setDonorForm({
          donorName: '',
          donorEmail: '',
          donorPhone: '',
          donorBloodType: '',
          message: 'I am willing to donate blood and help save a life.'
        });
        
        fetchBloodRequests(); // Refresh list
        setShowAcceptModal(false);
        setSelectedRequest(null);
      }
    } catch (error: any) {
      console.error('Error accepting blood request:', error);
      alert(`❌ Error: ${error.response?.data?.message || 'Failed to accept request'}`);
    } finally {
      setIsAccepting(false);
    }
  };

  const playNotificationSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTcIHWm98OScTgwNUKbj8LZjHAU7k9fyz3ksBSh+yPDdkUELFV+16OyoVRQKR6Dh8r5sIQYqgs/z24o4CBxqvfDlnE4MDlCm4/C2YxwFO5PX8s95LAUofsjw3ZFBCxVftejsqFUUCkeg4fK+bCEGKoLP89uKOAgcar3w5ZxODA5QpuPwtmMcBTuT1/LPeSwFKH7I8N2RQQsVX7Xo7KhVFApHoOHyvmwhBiqCz/PbijgIHGq98OWcTgwOUKbj8LZjHAU7k9fyz3ksBSh+yPDdkUELFV+16OyoVRQKR6Dh8r5sIQYqgs/z24o4CBxqvfDlnE4MDlCm4/C2YxwFO5PX8s95LAUofsjw3ZFBCxVftejsqFUUCkeg4fK+bCEGKoLP89uKOAgcar3w5ZxODA5QpuPwtmMcBTuT1/LPeSwFKH7I8N2RQQsVX7Xo7KhVFApHoOHyvmwhBiqCz/PbijgIHGq98OWcTgwOUKbj8LZjHAU7k9fyz3ksBSh+yPDdkUELFV+16OyoVRQKR6Dh8r5sIQYqgs/z24o4CBxqvfDlnE4MDlCm4/C2Yxw=');
    audio.play().catch(() => {});
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-500';
      case 'urgent': return 'bg-orange-500';
      case 'moderate': return 'bg-yellow-500';
      case 'planned': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'critical': return '🔴';
      case 'urgent': return '🟠';
      case 'moderate': return '🟡';
      case 'planned': return '🟢';
      default: return '⚪';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                  <Bell className="h-8 w-8" />
                  Notifications 
                </h1>
                <p className="text-blue-100 mt-2">
                  Stay updated with blood donation requests and system notifications
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}>
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-white animate-pulse' : 'bg-white'}`} />
                  <span className="text-white text-sm font-medium">
                    {isConnected ? 'Connected' : 'Offline'}
                  </span>
                </div>
                {unreadCount > 0 && (
                  <div className="bg-red-500 text-white px-4 py-2 rounded-full font-bold">
                    {unreadCount} New
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 px-6">
            <div className="flex gap-6">
              <button
                onClick={() => setActiveTab('blood_requests')}
                className={`py-4 px-6 font-semibold transition-colors relative ${
                  activeTab === 'blood_requests'
                    ? 'text-red-600 border-b-2 border-red-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Droplets className="h-5 w-5" />
                  Blood Requests
                  {bloodRequests.length > 0 && (
                    <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs font-bold">
                      {bloodRequests.length}
                    </span>
                  )}
                </div>
              </button>
              <button
                onClick={() => setActiveTab('notifications')}
                className={`py-4 px-6 font-semibold transition-colors relative ${
                  activeTab === 'notifications'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  All Notifications
                  {notifications.length > 0 && (
                    <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs font-bold">
                      {notifications.length}
                    </span>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'blood_requests' ? (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Active Blood Requests</h2>
                  <button
                    onClick={fetchBloodRequests}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Refresh
                  </button>
                </div>

                {loadingRequests ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading blood requests...</p>
                  </div>
                ) : bloodRequests.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-xl">
                    <Droplets className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No Active Blood Requests</h3>
                    <p className="text-gray-500">There are currently no pending blood donation requests.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bloodRequests.map((request) => (
                      <div
                        key={request._id}
                        className="bg-white border-2 border-gray-200 hover:border-red-400 rounded-xl p-6 shadow-md hover:shadow-xl transition-all cursor-pointer"
                      >
                        {/* Urgency Badge */}
                        <div className="flex items-center justify-between mb-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${getUrgencyColor(request.urgency)}`}>
                            {getUrgencyIcon(request.urgency)} {request.urgency.toUpperCase()}
                          </span>
                          <span className="text-xs text-gray-500 font-mono">{request.requestId}</span>
                        </div>

                        {/* Patient Info */}
                        <div className="space-y-3 mb-4">
                          <div className="flex items-center gap-3">
                            <div className="bg-red-100 p-2 rounded-full">
                              <User className="h-5 w-5 text-red-600" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Patient</p>
                              <p className="font-bold text-gray-900">{request.patientName}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="bg-red-100 p-2 rounded-full">
                              <Droplets className="h-5 w-5 text-red-600" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Blood Type</p>
                              <p className="text-2xl font-black text-red-600">{request.bloodType}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="bg-blue-100 p-2 rounded-full">
                              <Hospital className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Hospital</p>
                              <p className="font-semibold text-gray-700 text-sm">{request.hospital}</p>
                            </div>
                          </div>

                          <div className="bg-orange-50 border border-orange-200 rounded-lg p-2">
                            <p className="text-xs text-orange-700 font-semibold text-center">
                              <Clock className="h-3 w-3 inline mr-1" />
                              {request.timeRemaining}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-2">
                          <button
                            onClick={() => {
                              setSelectedRequest(request);
                              setShowDetailsModal(true);
                            }}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition-colors"
                          >
                            View Details
                          </button>
                          <button
                            onClick={() => openAcceptModal(request)}
                            disabled={isAccepting}
                            className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white py-2 rounded-lg font-semibold transition-colors disabled:opacity-50"
                          >
                            🩸 Accept & Donate
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">All Notifications</h2>
                {notifications.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-xl">
                    <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No Notifications</h3>
                    <p className="text-gray-500">You're all caught up!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          notification.isRead
                            ? 'bg-gray-50 border-gray-200'
                            : 'bg-blue-50 border-blue-300 shadow-md'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-full ${
                            notification.type === 'blood_request' ? 'bg-red-100' :
                            notification.type === 'donor_match' ? 'bg-green-100' :
                            'bg-blue-100'
                          }`}>
                            {notification.type === 'blood_request' ? (
                              <Droplets className="h-6 w-6 text-red-600" />
                            ) : notification.type === 'donor_match' ? (
                              <CheckCircle className="h-6 w-6 text-green-600" />
                            ) : (
                              <Bell className="h-6 w-6 text-blue-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 mb-1">{notification.title}</h3>
                            <p className="text-gray-600 text-sm mb-2">{notification.message}</p>
                            <p className="text-xs text-gray-400">
                              {new Date(notification.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-red-600 to-pink-600 px-6 py-4 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                <Droplets className="h-7 w-7" />
                Blood Request Details
              </h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-white hover:bg-white/20 p-2 rounded-full transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Urgency Alert */}
              <div className={`${getUrgencyColor(selectedRequest.urgency)} text-white px-4 py-3 rounded-xl flex items-center justify-between`}>
                <span className="font-bold text-lg">
                  {getUrgencyIcon(selectedRequest.urgency)} {selectedRequest.urgencyLabel}
                </span>
                <span className="text-sm opacity-90">{selectedRequest.timeRemaining}</span>
              </div>

              {/* Patient Information */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  Patient Information
                </h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500">Patient Name</p>
                    <p className="font-semibold text-gray-900">{selectedRequest.patientName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Blood Type</p>
                    <p className="font-bold text-red-600 text-2xl">{selectedRequest.bloodType}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Units Required</p>
                    <p className="font-semibold text-gray-900">{selectedRequest.unitsRequired} unit(s)</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Hospital</p>
                    <p className="font-semibold text-gray-900">{selectedRequest.hospital}</p>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-blue-50 rounded-xl p-4 space-y-3">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Phone className="h-5 w-5 text-green-600" />
                  Contact Information
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">Contact:</span>
                    <span className="font-semibold text-gray-900">{selectedRequest.contactName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">Phone:</span>
                    <a href={`tel:${selectedRequest.contactPhone}`} className="font-semibold text-blue-600 hover:underline">
                      {selectedRequest.contactPhone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">Email:</span>
                    <a href={`mailto:${selectedRequest.contactEmail}`} className="font-semibold text-blue-600 hover:underline">
                      {selectedRequest.contactEmail}
                    </a>
                  </div>
                </div>
              </div>

              {/* Medical Details */}
              {(selectedRequest.diagnosis || selectedRequest.additionalInfo) && (
                <div className="bg-yellow-50 rounded-xl p-4">
                  <h4 className="font-bold text-gray-900 mb-3">Medical Details</h4>
                  {selectedRequest.diagnosis && (
                    <div className="mb-2">
                      <p className="text-xs text-gray-500">Diagnosis:</p>
                      <p className="text-sm text-gray-700">{selectedRequest.diagnosis}</p>
                    </div>
                  )}
                  {selectedRequest.additionalInfo && (
                    <div>
                      <p className="text-xs text-gray-500">Additional Info:</p>
                      <p className="text-sm text-gray-700">{selectedRequest.additionalInfo}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Location */}
              {selectedRequest.location && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="h-4 w-4" />
                  <span>
                    {[selectedRequest.location.city, selectedRequest.location.state, selectedRequest.location.country]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => openAcceptModal(selectedRequest!)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <Droplets className="h-5 w-5" />
                  I Can Donate Blood
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accept Request Modal */}
      {showAcceptModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                <CheckCircle className="h-7 w-7" />
                Accept Blood Request
              </h3>
              <button
                onClick={() => {
                  setShowAcceptModal(false);
                  setSelectedRequest(null);
                }}
                className="text-white hover:bg-white/20 p-2 rounded-full transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAcceptRequest} className="p-6 space-y-4">
              {/* Request Summary */}
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-4">
                <p className="text-center text-red-900 font-bold text-lg mb-2">
                  🩸 You are offering to donate {selectedRequest.bloodType} blood
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-gray-600">Patient:</p>
                    <p className="font-semibold">{selectedRequest.patientName}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Hospital:</p>
                    <p className="font-semibold">{selectedRequest.hospital}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Units Needed:</p>
                    <p className="font-semibold">{selectedRequest.unitsRequired} unit(s)</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Urgency:</p>
                    <p className="font-semibold capitalize">{selectedRequest.urgency}</p>
                  </div>
                </div>
              </div>

              {/* Donor Information Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={donorForm.donorName}
                    onChange={(e) => setDonorForm({...donorForm, donorName: e.target.value})}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Your Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={donorForm.donorEmail}
                    onChange={(e) => setDonorForm({...donorForm, donorEmail: e.target.value})}
                    placeholder="your.email@example.com"
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Your Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={donorForm.donorPhone}
                    onChange={(e) => setDonorForm({...donorForm, donorPhone: e.target.value})}
                    placeholder="+1 (234) 567-8900"
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Confirm Your Blood Type *
                  </label>
                  <select
                    required
                    value={donorForm.donorBloodType}
                    onChange={(e) => setDonorForm({...donorForm, donorBloodType: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
                  >
                    <option value="">Select blood type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Message (Optional)
                  </label>
                  <textarea
                    value={donorForm.message}
                    onChange={(e) => setDonorForm({...donorForm, message: e.target.value})}
                    placeholder="Any message for the patient..."
                    rows={3}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Important Notice */}
              <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                <p className="text-xs text-yellow-900 font-semibold">
                  ⚠️ Important: By submitting this form, you confirm that you are willing to donate blood and your contact information will be shared with the patient's family. They will contact you directly to arrange the donation.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAcceptModal(false);
                    setSelectedRequest(null);
                  }}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAccepting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isAccepting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5" />
                      Confirm Donation
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPage;
