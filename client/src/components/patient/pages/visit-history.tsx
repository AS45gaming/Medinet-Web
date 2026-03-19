import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  User,
  Hospital,
  FileText,
  Download,
  Eye,
  ChevronDown,
  ArrowLeft,
  Filter,
  Search,
  Stethoscope,
  MapPin,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
  AlertCircle,
  Building,
  Activity,
  TrendingUp,
  RefreshCw
} from 'lucide-react';

interface Prescription {
  fileName: string;
  filePath: string;
  uploadedAt: string;
  uploadedBy: string;
  notes?: string;
}

interface Patient {
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
}

interface Doctor {
  id: number;
  name: string;
  specialization: string;
  qualifications: string[];
  consultationFee: number;
}

interface Hospital {
  name: string;
  address: string;
  city: string;
}

interface Payment {
  method: 'card' | 'upi' | 'cash';
  amount: number;
  status: string;
}

interface Appointment {
  _id: string;
  patient: Patient;
  doctor: Doctor;
  hospital: Hospital;
  department: string;
  date: string;
  time: string;
  consultationType: 'in-person' | 'video' | 'audio';
  symptoms: string;
  payment: Payment;
  appointmentId: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  prescription?: Prescription;
  createdAt: string;
  completedAt?: string;
}

interface VisitHistoryData {
  allAppointments: Appointment[];
  completedVisits: Appointment[];
  visitsWithPrescriptions: Appointment[];
  stats: {
    totalAppointments: number;
    completedVisits: number;
    upcomingAppointments: number;
    cancelledAppointments: number;
  };
}

const VisitHistory: React.FC = () => {
  const navigate = useNavigate();
  
  // State
  const [visitHistory, setVisitHistory] = useState<VisitHistoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedVisit, setExpandedVisit] = useState<string | null>(null);
  
  // Manual input state for when localStorage is empty
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualPhone, setManualPhone] = useState('');
  const [manualEmail, setManualEmail] = useState('');

  // Get API URL
  const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_REACT_APP_API_URL ||
    `http://${window.location.hostname}:4000`;

  // Fetch visit history function
  const fetchVisitHistory = async () => {
    try {
      setLoading(true);
      setError('');

      // Get patient info from localStorage - check multiple sources
      let patientInfo: any = {};
      
      console.log('🔍 Checking localStorage for patient info...');
      console.log('📋 Available localStorage keys:', Object.keys(localStorage));
      
      // Strategy 1: Try to get from 'patient' key
      const storedPatient = localStorage.getItem('patient');
      if (storedPatient && storedPatient !== '{}') {
        try {
          patientInfo = JSON.parse(storedPatient);
          console.log('✅ Found patient data in "patient" key:', patientInfo);
        } catch (e) {
          console.warn('⚠️ Failed to parse "patient" data');
        }
      }
      
      // Strategy 2: Try 'user' key if patient key is empty
      if (!patientInfo.phone && !patientInfo.email) {
        const storedUser = localStorage.getItem('user');
        if (storedUser && storedUser !== '{}') {
          try {
            const userData = JSON.parse(storedUser);
            patientInfo = {
              phone: userData.phone || userData.phoneNumber,
              email: userData.email
            };
            console.log('✅ Found patient data in "user" key:', patientInfo);
          } catch (e) {
            console.warn('⚠️ Failed to parse "user" data');
          }
        }
      }
      
      // Strategy 3: Try 'patientDetails' key
      if (!patientInfo.phone && !patientInfo.email) {
        const patientDetails = localStorage.getItem('patientDetails');
        if (patientDetails && patientDetails !== '{}') {
          try {
            const details = JSON.parse(patientDetails);
            patientInfo = {
              phone: details.phone || details.phoneNumber,
              email: details.email
            };
            console.log('✅ Found patient data in "patientDetails" key:', patientInfo);
          } catch (e) {
            console.warn('⚠️ Failed to parse "patientDetails" data');
          }
        }
      }
      
      // Strategy 4: Try direct keys 'patientPhone' and 'patientEmail'
      if (!patientInfo.phone && !patientInfo.email) {
        const phone = localStorage.getItem('patientPhone');
        const email = localStorage.getItem('patientEmail');
        
        if (phone || email) {
          patientInfo = {
            phone: phone || undefined,
            email: email || undefined
          };
          console.log('✅ Found patient data in direct keys:', patientInfo);
        }
      }
      
      // Strategy 5: Try ProfileContext data
      if (!patientInfo.phone && !patientInfo.email) {
        const profileData = localStorage.getItem('profileData');
        if (profileData && profileData !== '{}') {
          try {
            const profile = JSON.parse(profileData);
            patientInfo = {
              phone: profile.phone || profile.phoneNumber,
              email: profile.email
            };
            console.log('✅ Found patient data in "profileData" key:', patientInfo);
          } catch (e) {
            console.warn('⚠️ Failed to parse "profileData" data');
          }
        }
      }
      
      // Final check: Do we have at least phone or email?
      if (!patientInfo.phone && !patientInfo.email) {
        console.error('❌ No patient info found in localStorage after checking all strategies');
        console.log('📋 All localStorage data:', {
          patient: localStorage.getItem('patient'),
          user: localStorage.getItem('user'),
          patientDetails: localStorage.getItem('patientDetails'),
          patientPhone: localStorage.getItem('patientPhone'),
          patientEmail: localStorage.getItem('patientEmail'),
          profileData: localStorage.getItem('profileData')
        });
        
        // Show manual input form instead of error
        setShowManualInput(true);
        setLoading(false);
        return;
      }

      console.log('🔄 Fetching visit history for:', {
        phone: patientInfo.phone || 'Not provided',
        email: patientInfo.email || 'Not provided'
      });

      const params = new URLSearchParams();
      if (patientInfo.phone) params.append('patientPhone', patientInfo.phone);
      if (patientInfo.email) params.append('patientEmail', patientInfo.email);

      console.log('📡 API Request:', `${API_BASE_URL}/api/appointments/patient/visit-history?${params.toString()}`);

      const response = await fetch(
        `${API_BASE_URL}/api/appointments/patient/visit-history?${params.toString()}`
      );

      console.log('📡 Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Server error response:', errorText);
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      console.log('📡 Response data:', result);

      if (result.success) {
        console.log('✅ Visit history fetched successfully:', {
          total: result.data.allAppointments?.length || 0,
          completed: result.data.completedVisits?.length || 0,
          withPrescriptions: result.data.visitsWithPrescriptions?.length || 0
        });
        setVisitHistory(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch visit history');
      }
    } catch (err: any) {
      console.error('❌ Error fetching visit history:', err);
      setError(`Failed to load visit history: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchVisitHistory();
  }, []);

  // Auto-refresh every 30 seconds to catch new prescriptions
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing visit history...');
      fetchVisitHistory();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Filter appointments - ONLY show appointments with prescriptions
  const filteredAppointments = visitHistory?.visitsWithPrescriptions.filter(apt => {
    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        apt.doctor?.name?.toLowerCase().includes(term) ||
        apt.hospital?.name?.toLowerCase().includes(term) ||
        apt.appointmentId?.toLowerCase().includes(term) ||
        apt.department?.toLowerCase().includes(term);
      
      if (!matchesSearch) return false;
    }

    return true;
  }) || [];

  // Format date
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  // Download prescription
  const downloadPrescription = async (prescription: Prescription) => {
    try {
      console.log('📥 Downloading prescription:', {
        fileName: prescription.fileName,
        filePath: prescription.filePath
      });

      // Construct the full URL
      const fileUrl = `${API_BASE_URL}/${prescription.filePath.replace(/\\/g, '/')}`;
      console.log('📥 Download URL:', fileUrl);

      const response = await fetch(fileUrl);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = prescription.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      console.log('✅ Prescription downloaded successfully');
    } catch (error) {
      console.error('❌ Error downloading prescription:', error);
      alert('Failed to download prescription. Please try again.');
    }
  };

  // Toggle expanded visit
  const toggleExpanded = (appointmentId: string) => {
    setExpandedVisit(prev => prev === appointmentId ? null : appointmentId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg font-medium">Loading visit history...</p>
          <p className="text-gray-500">Please wait</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 pb-10">
      {/* Header */}
      <div className="bg-white shadow-lg border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back
            </button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <FileText className="h-8 w-8 text-green-600" />
                My Prescription History
              </h1>
              <p className="text-gray-600 mt-1">View and download your uploaded prescriptions</p>
            </div>
            <button
              onClick={() => {
                console.log('🔄 Manual refresh triggered');
                fetchVisitHistory();
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-red-800 mb-2">Unable to Load Visit History</h3>
                <p className="text-sm text-red-700 mb-4">{error}</p>
                
                <div className="bg-white rounded-lg p-4 mb-4 border border-red-200">
                  <p className="text-sm font-medium text-gray-900 mb-2">📋 How to view your visit history:</p>
                  <ul className="text-sm text-gray-700 space-y-2 ml-4">
                    <li>✓ Book an appointment first through the appointment booking system</li>
                    <li>✓ Your email and phone will be automatically saved</li>
                    <li>✓ After booking, refresh this page to see your appointments</li>
                  </ul>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={() => navigate('/book-appointment')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Calendar className="h-4 w-4" />
                    Book Appointment
                  </button>
                  
                  <button
                    onClick={() => {
                      // Test with sample data
                      const sampleData = {
                        name: 'Test Patient',
                        email: 'patient@example.com',
                        phone: '1234567890'
                      };
                      localStorage.setItem('patient', JSON.stringify(sampleData));
                      localStorage.setItem('patientEmail', sampleData.email);
                      localStorage.setItem('patientPhone', sampleData.phone);
                      alert('Sample patient data saved! Click Refresh to try again.');
                    }}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                  >
                    <User className="h-4 w-4" />
                    Test with Sample Data
                  </button>
                  
                  <button
                    onClick={() => {
                      console.log('🔄 Retrying fetch...');
                      fetchVisitHistory();
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Retry
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards - Only show prescriptions */}
        {visitHistory && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-md border-2 border-transparent hover:border-orange-300 transition-all duration-300 p-6 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Prescriptions</p>
                  <p className="text-3xl font-bold text-orange-600 mt-1">
                    {visitHistory.visitsWithPrescriptions.length}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Uploaded by hospital</p>
                </div>
                <div className="bg-gradient-to-br from-orange-100 to-orange-200 p-3 rounded-lg">
                  <FileText className="h-8 w-8 text-orange-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md border-2 border-transparent hover:border-blue-300 transition-all duration-300 p-6 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Recent Visits</p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">
                    {visitHistory.completedVisits.length}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Completed appointments</p>
                </div>
                <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-3 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="bg-white rounded-xl shadow-md border p-6 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search by doctor, hospital, or appointment ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Appointments List */}
        {filteredAppointments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md border p-12 text-center">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Prescriptions Found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm 
                ? 'No prescriptions match your search criteria'
                : 'You don\'t have any prescriptions uploaded yet'}
            </p>
            <button
              onClick={() => navigate('/hospital-info')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
            >
              <Calendar className="h-5 w-5" />
              Book an Appointment
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment._id}
                className="bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:border-blue-300 transition-all duration-300 overflow-hidden"
              >
                {/* Appointment Header */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-blue-600 text-white p-2 rounded-lg">
                          <Stethoscope className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            {appointment.doctor?.name || 'Doctor'}
                          </h3>
                          <p className="text-sm text-blue-600 font-medium">
                            {appointment.doctor?.specialization || appointment.department}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Building className="h-4 w-4 text-purple-600" />
                          <span>{appointment.hospital?.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-700">
                          <Calendar className="h-4 w-4 text-green-600" />
                          <span>{formatDate(appointment.date)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-700">
                          <Clock className="h-4 w-4 text-orange-600" />
                          <span>{appointment.time}</span>
                        </div>
                      </div>
                    </div>

                    <div className={`px-4 py-2 rounded-full border flex items-center gap-2 ${getStatusColor(appointment.status)}`}>
                      {getStatusIcon(appointment.status)}
                      <span className="text-sm font-semibold capitalize">{appointment.status}</span>
                    </div>
                  </div>
                </div>

                {/* Appointment Details */}
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Appointment ID</p>
                      <p className="font-mono text-sm font-bold text-gray-900 bg-gray-100 px-3 py-2 rounded">
                        {appointment.appointmentId}
                      </p>
                    </div>
                    
                    {appointment.hospital?.address && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Hospital Location</p>
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                          <p className="text-sm text-gray-700">
                            {appointment.hospital.address}
                            {appointment.hospital.city && `, ${appointment.hospital.city}`}
                          </p>
                        </div>
                      </div>
                    )}

                    {appointment.symptoms && appointment.symptoms !== 'Not specified' && (
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-600 mb-1">Symptoms/Reason</p>
                        <p className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded">
                          {appointment.symptoms}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Prescription Section */}
                  {appointment.prescription && (
                    <div className="border-t pt-6">
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="bg-green-600 text-white p-3 rounded-lg">
                              <FileText className="h-6 w-6" />
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 text-lg">Prescription Available</h4>
                              <p className="text-sm text-gray-600">
                                Uploaded on {new Date(appointment.prescription.uploadedAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="bg-white rounded-lg p-4 mb-4 border">
                          <div className="flex items-center gap-3">
                            <FileText className="h-8 w-8 text-green-600" />
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{appointment.prescription.fileName}</p>
                              {appointment.prescription.notes && (
                                <p className="text-sm text-gray-600 mt-1">{appointment.prescription.notes}</p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => {
                              const fileUrl = `${API_BASE_URL}/${appointment.prescription.filePath.replace(/\\/g, '/')}`;
                              window.open(fileUrl, '_blank');
                            }}
                            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-medium"
                          >
                            <Eye className="h-5 w-5" />
                            View Prescription
                          </button>
                          
                          <button
                            onClick={() => downloadPrescription(appointment.prescription)}
                            className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 font-medium"
                          >
                            <Download className="h-5 w-5" />
                            Download
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Additional Details Toggle */}
                  {expandedVisit === appointment._id && (
                    <div className="mt-6 pt-6 border-t space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600 mb-1">Consultation Type</p>
                          <p className="font-medium capitalize">{appointment.consultationType}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Payment Method</p>
                          <p className="font-medium capitalize">{appointment.payment?.method}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">Consultation Fee</p>
                          <p className="font-medium text-green-600">₹{appointment.payment?.amount}</p>
                        </div>
                      </div>

                      {appointment.doctor?.qualifications && (
                        <div>
                          <p className="text-gray-600 mb-1 text-sm">Doctor Qualifications</p>
                          <p className="font-medium text-sm">
                            {appointment.doctor.qualifications.join(', ')}
                          </p>
                        </div>
                      )}

                      {appointment.completedAt && (
                        <div>
                          <p className="text-gray-600 mb-1 text-sm">Completed At</p>
                          <p className="font-medium text-sm">
                            {new Date(appointment.completedAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Expand/Collapse Button */}
                  <button
                    onClick={() => toggleExpanded(appointment._id)}
                    className="mt-4 w-full py-2 text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    {expandedVisit === appointment._id ? (
                      <>
                        Show Less
                        <ChevronDown className="h-4 w-4 rotate-180 transition-transform" />
                      </>
                    ) : (
                      <>
                        Show More Details
                        <ChevronDown className="h-4 w-4 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Count */}
        {filteredAppointments.length > 0 && (
          <div className="mt-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-full shadow-md border-2 border-green-200">
              <FileText className="h-4 w-4 text-green-600" />
              <span className="text-sm text-gray-700">
                Showing <span className="font-bold text-green-600">{filteredAppointments.length}</span> prescription{filteredAppointments.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisitHistory;
