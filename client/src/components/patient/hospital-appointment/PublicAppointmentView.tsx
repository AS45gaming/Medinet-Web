import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Stethoscope,
  User,
  CreditCard,
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Phone,
  Mail,
  Hospital
} from 'lucide-react';

// API base URL
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

interface Patient {
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
}

interface Doctor {
  name: string;
  specialization: string;
  qualifications: string[];
}

interface HospitalInfo {
  name: string;
  address: string;
  city: string;
}

interface Payment {
  method: string;
  amount: number;
  status: string;
}

interface Appointment {
  _id: string;
  appointmentId: string;
  patient: Patient;
  doctor: Doctor;
  hospital: HospitalInfo;
  department: string;
  date: string;
  time: string;
  consultationType: string;
  symptoms: string;
  payment: Payment;
  status: string;
  tokenNumber?: number;
  createdAt: string;
  updatedAt: string;
}

const PublicAppointmentView: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchAppointment = async () => {
      if (!appointmentId) return;

      try {
        setLoading(true);
        
        // First try to get the HTML from the server endpoint
        const htmlResponse = await fetch(`${API_BASE}/api/appointments/public/${appointmentId}`);
        
        if (htmlResponse.ok) {
          // If we get HTML, we can redirect to the server page or parse it
          // For now, let's try the API endpoint as well
          const dataResponse = await fetch(`${API_BASE}/api/appointments?appointmentId=${appointmentId}`);
          
          if (dataResponse.ok) {
            const result = await dataResponse.json();
            if (result.success && result.data.length > 0) {
              setAppointment(result.data[0]);
            } else {
              // Show the server HTML page instead
              window.location.href = `${API_BASE}/api/appointments/public/${appointmentId}`;
              return;
            }
          } else {
            // Fallback to server HTML page
            window.location.href = `${API_BASE}/api/appointments/public/${appointmentId}`;
            return;
          }
        } else {
          if (htmlResponse.status === 404) {
            setError('Appointment not found');
          } else {
            setError('Failed to load appointment details');
          }
        }
      } catch (err) {
        console.error('Error fetching appointment:', err);
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [appointmentId]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg font-medium">Loading appointment details...</p>
        </div>
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-xl border p-8 max-w-md mx-auto text-center">
          <div className="bg-red-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Appointment Not Found</h1>
          <p className="text-gray-600 mb-6">
            {error || 'The appointment could not be found or may have been cancelled.'}
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all duration-200 font-semibold"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-3xl shadow-xl border overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white text-center">
            <div className="bg-white/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Medinet Appointment</h1>
            <div className="text-xl opacity-90 mb-4">ID: {appointment.appointmentId}</div>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border bg-white/20 border-white/30`}>
              {getStatusIcon(appointment.status)}
              {appointment.status.toUpperCase()}
            </div>
          </div>

          {/* Token Number */}
          {appointment.tokenNumber && (
            <div className="bg-gradient-to-r from-purple-100 to-indigo-100 p-6 text-center border-b">
              <div className="text-sm text-purple-700 font-medium mb-2">Your Token Number</div>
              <div className="text-5xl font-black text-purple-900 mb-2">#{appointment.tokenNumber}</div>
              <div className="text-sm text-purple-600">Please show this token at the reception</div>
            </div>
          )}

          <div className="p-8 space-y-8">
            {/* Patient Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-600" />
                Patient Information
              </h3>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Name</span>
                  <span className="font-semibold">{appointment.patient.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email</span>
                  <span className="font-semibold">{appointment.patient.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phone</span>
                  <span className="font-semibold">{appointment.patient.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Age & Gender</span>
                  <span className="font-semibold">{appointment.patient.age} years, {appointment.patient.gender}</span>
                </div>
              </div>
            </div>

            {/* Doctor Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-green-600" />
                Doctor Information
              </h3>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Doctor</span>
                  <span className="font-semibold">{appointment.doctor.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Specialization</span>
                  <span className="font-semibold">{appointment.doctor.specialization}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Department</span>
                  <span className="font-semibold">{appointment.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Qualifications</span>
                  <span className="font-semibold">{appointment.doctor.qualifications.join(', ')}</span>
                </div>
              </div>
            </div>

            {/* Appointment Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-purple-600" />
                Appointment Details
              </h3>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Date</span>
                  <span className="font-semibold">{formatDate(appointment.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time</span>
                  <span className="font-semibold">{appointment.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Consultation Type</span>
                  <span className="font-semibold capitalize">{appointment.consultationType.replace('-', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Consultation Fee</span>
                  <span className="font-semibold text-green-600">₹{appointment.payment.amount}</span>
                </div>
              </div>
            </div>

            {/* Hospital Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Hospital className="h-5 w-5 text-red-600" />
                Hospital Information
              </h3>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Hospital</span>
                  <span className="font-semibold">{appointment.hospital.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Address</span>
                  <span className="font-semibold text-right">{appointment.hospital.address}, {appointment.hospital.city}</span>
                </div>
              </div>
            </div>

            {/* Symptoms */}
            {appointment.symptoms && appointment.symptoms !== 'Not specified' && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-orange-600" />
                  Symptoms / Reason for Visit
                </h3>
                <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
                  <p className="text-gray-700 leading-relaxed">{appointment.symptoms}</p>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="text-center pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-2">
                <strong>Scanned on:</strong> {new Date().toLocaleString()}
              </p>
              <p className="text-xs text-gray-400">
                This is a secure Medinet appointment QR code verification
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicAppointmentView;
