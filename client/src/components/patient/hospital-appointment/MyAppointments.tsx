import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useSocket from '../../../hooks/useSocket';
import {
  Calendar,
  Clock,
  MapPin,
  Stethoscope,
  CreditCard,
  Wallet,
  QrCode,
  CheckCircle,
  XCircle,
  ClockIcon,
  Search,
  Download,
  Phone,
  Mail,
  AlertCircle,
  User,
  FileText,
  Trash2,
  ChevronDown,
  ChevronUp,
  Filter,
  ArrowLeft,
  Frown,
  Shield,
  Zap,
  Hospital,
  Share
} from 'lucide-react';

// UPDATED interfaces to match backend structure
interface Patient {
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
}

interface Doctor {
  id: string; // UPDATED: Changed to string for MongoDB ObjectIDs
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
  doctor: Doctor; // UPDATED: Now contains doctor details directly
  hospital: Hospital; // UPDATED: Now contains hospital details directly
  department: string;
  date: string;
  time: string;
  consultationType: 'in-person' | 'video' | 'audio';
  symptoms: string;
  payment: Payment;
  appointmentId: string;
  status: 'pending' | 'confirmed' | 'booked' | 'arrived' | 'in-queue' | 'consulting' | 'completed' | 'cancelled' | 'no-show';
  createdAt: string;
  updatedAt: string;
  qrCode?: string;
  qrCodeImage?: string;
  tokenNumber?: number;
  completedAt?: string;
  prescription?: {
    fileName: string;
    filePath: string;
    uploadedAt: string;
    notes?: string;
  };
}
// Centralized API base (works with Vite env or defaults to localhost)
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const MyAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [patientEmail, setPatientEmail] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [expandedAppointments, setExpandedAppointments] = useState<Set<string>>(new Set());
  const [cancellingAppointment, setCancellingAppointment] = useState<string | null>(null);
  const [showSearchForm, setShowSearchForm] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);
  const [queueStatusMap, setQueueStatusMap] = useState<Record<string, { currentToken: number, totalAppointments: number }>>({});

  // Socket.IO for real-time updates
  const socket = useSocket();


  // UPDATED: Fetch appointments from backend - now handles new structure
  const fetchAppointments = async (email: string = '', phone: string = '') => {
    try {
      setLoading(true);
      setError('');
      setHasSearched(true);

      const params = new URLSearchParams();
      if (email) params.append('patientEmail', email);
      if (phone) params.append('patientPhone', phone);

      console.log('Fetching appointments with params:', params.toString());
      const response = await fetch(`${API_BASE}/api/appointments?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      console.log('Backend response:', result);

      if (result.success) {
        const appointmentsData = result.data || [];
        console.log('Setting appointments:', appointmentsData);
        
        // Detailed logging of first appointment structure
        if (appointmentsData.length > 0) {
          console.log('📋 First appointment detailed structure:', appointmentsData[0]);
          console.log('👤 Patient data:', {
            name: appointmentsData[0].patient?.name,
            email: appointmentsData[0].patient?.email,
            phone: appointmentsData[0].patient?.phone,
            age: appointmentsData[0].patient?.age,
            gender: appointmentsData[0].patient?.gender
          });
        }
 
        const ownAppointments = appointmentsData.filter((apt: Appointment) => {
          const emailMatch = email
            ? apt.patient?.email?.toLowerCase() === email.toLowerCase().trim()
            : true;
          
          // Flexible phone match: Check if one ends with the other to handle leading 0s or prefixes
          const dbPhone = apt.patient?.phone?.trim() || '';
          const searchPhone = phone.trim();
          const phoneMatch = phone
            ? dbPhone.endsWith(searchPhone) || searchPhone.endsWith(dbPhone)
            : true;

          // If both provided, require both; otherwise require whichever was given
          return email && phone ? emailMatch && phoneMatch : emailMatch || phoneMatch;
        });

        if (ownAppointments.length < appointmentsData.length) {
          console.warn(`⚠️ Filtered out ${appointmentsData.length - ownAppointments.length} appointments that didn't match this patient`);
        }

        setAppointments(ownAppointments);
        setFilteredAppointments(ownAppointments);
        setShowSearchForm(false);
      } else {
        throw new Error(result.message || 'Failed to fetch appointments');
      }
    } catch (err: any) {
      console.error('Error fetching appointments:', err);
      setError(err.message || 'Failed to fetch appointments. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // UPDATED: Cancel appointment - now uses numeric doctor ID
  const cancelAppointment = async (appointmentId: string) => {
    if (!window.confirm('Are you sure you want to cancel this appointment? This action cannot be undone.')) {
      return;
    }

    try {
      setCancellingAppointment(appointmentId);


      const response = await fetch(`${API_BASE}/api/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'cancelled',
          cancellationReason: 'Cancelled by patient',
          cancelledBy: 'patient'
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setAppointments(prev => prev.map(apt =>
          apt._id === appointmentId
            ? { ...apt, status: 'cancelled' as const }
            : apt
        ));
      } else {
        throw new Error(result.message || 'Failed to cancel appointment');
      }
    } catch (err) {
      console.error('Cancel appointment error:', err);
      setError('Failed to cancel appointment. Please try again.');
    } finally {
      setCancellingAppointment(null);
    }
  };

  // Enhanced Socket.IO: Real-time appointment updates (QR code, status, etc.)
  useEffect(() => {
    if (!socket || !patientEmail) return;

    console.log('🔌 Setting up Socket.IO listeners for:', patientEmail);

    // Join patient-specific room
    socket.emit('join-patient-room', patientEmail);

    // Listen for appointment status updates (includes QR code)
    socket.on('APPOINTMENT_STATUS_UPDATED', (data: Appointment) => {
      console.log('📡 Received APPOINTMENT_STATUS_UPDATED:', data);

      // Update the appointment in state
      setAppointments(prev => prev.map(apt => {
        if (apt._id === data._id || apt.appointmentId === data.appointmentId) {
          console.log('✅ Updating appointment:', apt.appointmentId);
          return {
            ...apt,
            status: data.status,
            qrCode: data.qrCode,
            qrCodeImage: data.qrCodeImage,
            tokenNumber: data.tokenNumber,
            updatedAt: data.updatedAt
          };
        }
        return apt;
      }));

      // Show notification for QR code generation
      if (data.status === 'confirmed' && data.qrCodeImage) {
        // Show a more sophisticated notification instead of alert
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Appointment Confirmed!', {
            body: `Token #${data.tokenNumber} - Your QR code is ready`,
            icon: '/favicon.ico',
            tag: `appointment-${data.appointmentId}`
          });
        } else {
          alert(`✅ Your appointment has been confirmed! Token #${data.tokenNumber}\n\nYour QR code is now available. Check your appointment details.`);
        }
      }
    });

    // Listen for appointment completion
    socket.on('APPOINTMENT_COMPLETED', (data: Appointment) => {
      console.log('📡 Received APPOINTMENT_COMPLETED:', data);

      setAppointments(prev => prev.map(apt => {
        if (apt.appointmentId === data.appointmentId) {
          return { ...apt, status: 'completed', completedAt: data.completedAt };
        }
        return apt;
      }));

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Appointment Completed', {
          body: 'Your appointment has been successfully completed',
          icon: '/favicon.ico',
          tag: `appointment-${data.appointmentId}`
        });
      } else {
        alert('✅ Your appointment has been completed!');
      }
    });

    // Listen for QR code scan events (when hospital scans the QR)
    socket.on('QR_CODE_SCANNED', (data: { appointmentId: string, status: string, timestamp: string }) => {
      console.log('📡 Received QR_CODE_SCANNED:', data);

      setAppointments(prev => prev.map(apt => {
        if (apt.appointmentId === data.appointmentId) {
          return { ...apt, status: data.status as any };
        }
        return apt;
      }));

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('QR Code Scanned', {
          body: `Your appointment has been checked in - Status: ${data.status}`,
          icon: '/favicon.ico'
        });
      }
    });

    // Cleanup
    return () => {
      socket.off('APPOINTMENT_STATUS_UPDATED');
      socket.off('APPOINTMENT_COMPLETED');
      socket.off('QR_CODE_SCANNED');
    };
  }, [socket, patientEmail]);

  // Load appointments on component mount and request notification permission
  useEffect(() => {
    const savedEmail = localStorage.getItem('patientEmail');
    const savedPhone = localStorage.getItem('patientPhone');

    // Request notification permission for real-time updates
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        console.log('Notification permission:', permission);
      });
    }

    if (savedEmail && savedPhone) {
      setPatientEmail(savedEmail);
      setPatientPhone(savedPhone);
      fetchAppointments(savedEmail, savedPhone);
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Function to validate QR code data
  const validateQRCode = (appointment: Appointment) => {
    if (!appointment.qrCodeImage || !appointment.appointmentId) {
      return false;
    }
    
    // Additional validation for required fields
    const requiredFields = {
      appointmentId: appointment.appointmentId,
      patientName: appointment.patient.name,
      patientGender: appointment.patient.gender,
      doctorName: appointment.doctor.name,
      hospitalName: appointment.hospital.name,
      date: appointment.date,
      time: appointment.time,
      tokenNumber: appointment.tokenNumber
    };
    
    return Object.values(requiredFields).every(value => value !== undefined && value !== null && value !== '');
  };



  // Filter appointments
  useEffect(() => {
    let filtered = appointments;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(apt => apt.status === statusFilter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(apt =>
        apt.doctor?.name?.toLowerCase().includes(term) ||
        apt.hospital?.name?.toLowerCase().includes(term) ||
        apt.department?.toLowerCase().includes(term) ||
        apt.appointmentId?.toLowerCase().includes(term)
      );
    }

    setFilteredAppointments(filtered);
  }, [appointments, searchTerm, statusFilter]);

  // Fetch queue status for confirmed appointments
  useEffect(() => {
    const fetchQueueForAppointments = async () => {
      const confirmedAppointments = appointments.filter(apt => apt.status === 'confirmed');

      for (const apt of confirmedAppointments) {
        try {
          // Skip if we already have data and it's recent (optional optimization, but let's fetch fresh)
          const response = await fetch(`${API_BASE}/api/appointments/queue/status?doctorId=${apt.doctor.id}&date=${apt.date.split('T')[0]}&time=${encodeURIComponent(apt.time)}`);

          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              setQueueStatusMap(prev => ({
                ...prev,
                [apt._id]: result.data
              }));
            }
          }
        } catch (error) {
          console.error(`Error fetching queue status for appointment ${apt._id}:`, error);
        }
      }
    };

    if (appointments.length > 0) {
      fetchQueueForAppointments();
    }
  }, [appointments]);

  // Auto-refresh queue status every 30 seconds
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      const confirmedAppointments = appointments.filter(apt => apt.status === 'confirmed');

      if (confirmedAppointments.length > 0) {
        // Trigger re-render by updating a timestamp (this will cause the countdown to recalculate)
        setQueueStatusMap(prev => ({ ...prev }));
      }
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(refreshInterval);
  }, [appointments]);

  // Force UI update every 30 seconds for countdown timer and real-time status
  const [currentTime, setCurrentTime] = useState(Date.now());
  useEffect(() => {
    const timeUpdateInterval = setInterval(() => {
      setCurrentTime(Date.now());
      console.log('🕐 UI time updated:', new Date().toLocaleTimeString());

      // Check if any appointments are within 30 minutes and have Token #1
      const urgentAppointments = appointments.filter(apt => {
        if (apt.status === 'confirmed' && apt.tokenNumber === 1) {
          try {
            const timeStr = apt.time.split(' - ')[0];
            const appointmentDate = new Date(apt.date);
            const [time, period] = timeStr.split(' ');
            const [hours, minutes] = time.split(':').map(Number);

            let hour24 = hours;
            if (period === 'PM' && hours !== 12) hour24 += 12;
            if (period === 'AM' && hours === 12) hour24 = 0;

            appointmentDate.setHours(hour24, minutes, 0, 0);
            const diffMins = Math.floor((appointmentDate.getTime() - Date.now()) / 60000);

            return diffMins >= 0 && diffMins <= 30;
          } catch {
            return false;
          }
        }
        return false;
      });

      if (urgentAppointments.length > 0) {
        console.log('⚠️ Urgent appointments within 30 minutes:', urgentAppointments.length);
      }
    }, 30000); // Update every 30 seconds for more accurate countdown

    return () => clearInterval(timeUpdateInterval);
  }, [appointments]);

  // Log current time for debugging (use it to trigger re-renders)
  useEffect(() => {
    // This ensures components using getAppointmentTimeStatus re-render
  }, [currentTime]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientEmail && patientPhone) {
      localStorage.setItem('patientEmail', patientEmail);
      localStorage.setItem('patientPhone', patientPhone);
      fetchAppointments(patientEmail, patientPhone);
    } else {
      setError('Please enter both email and phone number');
    }
  };

  const toggleAppointmentDetails = (appointmentId: string) => {
    setExpandedAppointments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(appointmentId)) {
        newSet.delete(appointmentId);
      } else {
        newSet.add(appointmentId);
      }
      return newSet;
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-3 w-3 text-green-500" />;
      case 'pending':
        return <ClockIcon className="h-3 w-3 text-yellow-500" />;
      case 'cancelled':
        return <XCircle className="h-3 w-3 text-red-500" />;
      case 'completed':
        return <CheckCircle className="h-3 w-3 text-blue-500" />;
      case 'no-show':
        return <XCircle className="h-3 w-3 text-red-500" />;
      default:
        return <ClockIcon className="h-3 w-3 text-gray-500" />;
    }
  };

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
      case 'no-show':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'card':
        return <CreditCard className="h-3 w-3" />;
      case 'upi':
        return <QrCode className="h-3 w-3" />;
      case 'cash':
        return <Wallet className="h-3 w-3" />;
      default:
        return <Wallet className="h-3 w-3" />;
    }
  };

  const getPaymentColor = (method: string) => {
    switch (method) {
      case 'card':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'upi':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'cash':
        return 'bg-green-50 text-green-700 border-green-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getConsultationColor = (type: string) => {
    switch (type) {
      case 'in-person':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'video':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      case 'audio':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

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

  const formatTime = (timeString: string) => {
    return timeString;
  };

  const isUpcomingAppointment = (date: string, time: string) => {
    try {
      const appointmentDateTime = new Date(`${date}T${time}`);
      return appointmentDateTime > new Date();
    } catch {
      return false;
    }
  };

  // Get appointment status based on real-time
  const getAppointmentTimeStatus = (appointment: Appointment) => {
    try {
      // Parse appointment time (e.g., "10:00 AM - 11:00 AM")
      const timeStr = appointment.time.split(' - ')[0]; // Get start time
      const endTimeStr = appointment.time.split(' - ')[1]; // Get end time

      const appointmentDate = new Date(appointment.date);
      const [time, period] = timeStr.split(' ');
      const [hours, minutes] = time.split(':').map(Number);

      let hour24 = hours;
      if (period === 'PM' && hours !== 12) hour24 += 12;
      if (period === 'AM' && hours === 12) hour24 = 0;

      appointmentDate.setHours(hour24, minutes, 0, 0);

      // Parse end time
      const endDate = new Date(appointment.date);
      const [endTime, endPeriod] = endTimeStr.split(' ');
      const [endHours, endMinutes] = endTime.split(':').map(Number);

      let endHour24 = endHours;
      if (endPeriod === 'PM' && endHours !== 12) endHour24 += 12;
      if (endPeriod === 'AM' && endHours === 12) endHour24 = 0;

      endDate.setHours(endHour24, endMinutes, 0, 0);

      const now = new Date();
      const diffMs = appointmentDate.getTime() - now.getTime();
      const diffMins = Math.floor(diffMs / 60000);

      // Check if appointment has ended
      if (now > endDate) {
        return {
          status: 'ended',
          label: 'Appointment Ended',
          color: 'text-gray-500',
          bgColor: 'bg-gray-100',
          borderColor: 'border-gray-300',
          message: 'This appointment time has passed'
        };
      }

      // Check if appointment is in progress
      if (now >= appointmentDate && now <= endDate) {
        return {
          status: 'in-progress',
          label: 'In Progress',
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          borderColor: 'border-green-300',
          message: '🏥 Your appointment is currently in progress'
        };
      }

      // Check if appointment is starting very soon (within 5 minutes)
      if (diffMins > 0 && diffMins <= 5) {
        return {
          status: 'starting-soon',
          label: 'Starting Soon',
          color: 'text-orange-600',
          bgColor: 'bg-orange-100',
          borderColor: 'border-orange-300',
          message: `⏰ Starting in ${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'}`
        };
      }

      // Check if appointment is today and upcoming
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const aptDay = new Date(appointment.date);
      aptDay.setHours(0, 0, 0, 0);

      if (aptDay.getTime() === today.getTime() && diffMins > 5) {
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        const timeDisplay = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

        return {
          status: 'today',
          label: 'Today',
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
          borderColor: 'border-blue-300',
          message: `📅 Your appointment is today in ${timeDisplay}`
        };
      }

      // Upcoming appointment (future date)
      if (diffMins > 0) {
        const daysAway = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        return {
          status: 'upcoming',
          label: 'Upcoming',
          color: 'text-indigo-600',
          bgColor: 'bg-indigo-100',
          borderColor: 'border-indigo-300',
          message: `📆 Appointment in ${daysAway} ${daysAway === 1 ? 'day' : 'days'}`
        };
      }

      // Default fallback
      return {
        status: 'scheduled',
        label: 'Scheduled',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        borderColor: 'border-gray-300',
        message: ''
      };

    } catch (error) {
      console.error('Error parsing appointment time:', error);
      return {
        status: 'unknown',
        label: 'Scheduled',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        borderColor: 'border-gray-300',
        message: ''
      };
    }
  };

  // Calculate smart estimated wait time with enhanced countdown for Token #1
  const calculateEstimatedWaitTime = (appointment: Appointment, currentToken: number) => {
    const myToken = appointment.tokenNumber || 0;
    const tokensAhead = Math.max(0, myToken - currentToken);

    // Check if appointment time has actually arrived
    const isAppointmentTimeReached = () => {
      try {
        const timeStr = appointment.time.split(' - ')[0];
        const appointmentDate = new Date(appointment.date);
        const [time, period] = timeStr.split(' ');
        const [hours, minutes] = time.split(':').map(Number);

        let hour24 = hours;
        if (period === 'PM' && hours !== 12) hour24 += 12;
        if (period === 'AM' && hours === 12) hour24 = 0;

        appointmentDate.setHours(hour24, minutes, 0, 0);

        const now = new Date();
        // Consider "time reached" if within 30 minutes before appointment
        const diffMs = appointmentDate.getTime() - now.getTime();
        const diffMins = Math.floor(diffMs / 60000);

        return diffMins <= 30; // Time reached if within 30 minutes
      } catch {
        return false;
      }
    };

    // If it's my turn (I'm the current token) AND appointment time has arrived
    if (tokensAhead === 0 && isAppointmentTimeReached()) {
      return { minutes: 0, display: "Your turn now!", color: "text-green-600", urgent: true };
    }

    // If next in line and appointment time has arrived
    if (tokensAhead === 1 && isAppointmentTimeReached()) {
      return { minutes: 5, display: "~5 min", color: "text-orange-600", urgent: false };
    }

    // For token #1 (first in queue), calculate countdown to appointment time
    if (myToken === 1 && currentToken === 0) {
      try {
        // Parse appointment time (e.g., "10:00 AM - 11:00 AM")
        const timeStr = appointment.time.split(' - ')[0]; // Get start time
        const appointmentDate = new Date(appointment.date);
        const [time, period] = timeStr.split(' ');
        const [hours, minutes] = time.split(':').map(Number);

        let hour24 = hours;
        if (period === 'PM' && hours !== 12) hour24 += 12;
        if (period === 'AM' && hours === 12) hour24 = 0;

        appointmentDate.setHours(hour24, minutes, 0, 0);

        const now = new Date();
        const diffMs = appointmentDate.getTime() - now.getTime();
        const diffMins = Math.max(0, Math.floor(diffMs / 60000));
        const diffSecs = Math.max(0, Math.floor(diffMs / 1000));

        // Appointment time has arrived
        if (diffMins === 0 && diffSecs < 60) {
          return { minutes: 0, display: "🎯 Starting Now!", color: "text-green-600", urgent: true };
        }

        // Within 30 minutes - show live countdown
        if (diffMins > 0 && diffMins <= 30) {
          return {
            minutes: diffMins,
            display: `⏱️ ${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'}`,
            color: "text-orange-600",
            urgent: true,
            countdown: true
          };
        }

        // Less than 24 hours (same day or tomorrow)
        if (diffMins < 1440) { // 24 hours = 1440 minutes
          const hrs = Math.floor(diffMins / 60);
          const mins = diffMins % 60;

          // Check if it's today
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const aptDay = new Date(appointment.date);
          aptDay.setHours(0, 0, 0, 0);

          if (aptDay.getTime() === today.getTime()) {
            // Today
            if (hrs > 0) {
              return {
                minutes: diffMins,
                display: `📅 Today in ${hrs}h ${mins}m`,
                color: "text-blue-600",
                urgent: false
              };
            } else {
              return {
                minutes: diffMins,
                display: `📅 Today in ${mins} min`,
                color: "text-blue-600",
                urgent: false
              };
            }
          } else {
            // Tomorrow
            return {
              minutes: diffMins,
              display: `📅 Tomorrow at ${timeStr}`,
              color: "text-indigo-600",
              urgent: false
            };
          }
        }

        // More than 24 hours away
        // Fix: Check for NaN and handle invalid time calculations
        if (isNaN(diffMins) || diffMins <= 0) {
          return {
            minutes: 0,
            display: `📆 At ${timeStr}`,
            color: "text-gray-700",
            urgent: false
          };
        }

        const days = Math.floor(diffMins / 1440);
        
        // For same-day or next-day appointments, show hours/minutes instead of days
        if (days < 1) {
          const hrs = Math.floor(diffMins / 60);
          const mins = diffMins % 60;
          if (hrs > 0) {
            return {
              minutes: diffMins,
              display: `� In ${hrs}h ${mins}m`,
              color: "text-blue-600",
              urgent: false
            };
          } else {
            return {
              minutes: diffMins,
              display: `⏱️ In ${mins} min`,
              color: "text-orange-600",
              urgent: true
            };
          }
        }
        
        if (days === 1) {
          return {
            minutes: diffMins,
            display: `📆 Tomorrow at ${timeStr}`,
            color: "text-gray-700",
            urgent: false
          };
        } else {
          return {
            minutes: diffMins,
            display: `📆 In ${days} days at ${timeStr}`,
            color: "text-gray-700",
            urgent: false
          };
        }
      } catch (error) {
        console.error('Error calculating time:', error);
        return { minutes: 0, display: "Soon", color: "text-gray-700", urgent: false };
      }
    }

    // For other tokens, estimate based on 5 min per patient ahead
    const estimatedMins = tokensAhead * 5;

    if (estimatedMins < 60) {
      return {
        minutes: estimatedMins,
        display: `~${estimatedMins} min`,
        color: "text-gray-700",
        urgent: false
      };
    }

    const estimatedHours = Math.floor(estimatedMins / 60);
    const estimatedMinutes = estimatedMins % 60;
    return {
      minutes: estimatedMins,
      display: `~${estimatedHours}h ${estimatedMinutes}m`,
      color: "text-gray-700",
      urgent: false
    };
  };

  const downloadAppointmentDetails = (appointment: Appointment) => {
    const content = `
MEDICAL APPOINTMENT DETAILS
============================

APPOINTMENT ID: ${appointment.appointmentId}
STATUS: ${appointment.status.toUpperCase()}

PATIENT INFORMATION
-------------------
Name: ${appointment.patient.name}
Email: ${appointment.patient.email}
Phone: ${appointment.patient.phone}
Age: ${appointment.patient.age}
Gender: ${appointment.patient.gender}

APPOINTMENT DETAILS
-------------------
Doctor: ${appointment.doctor.name}
Specialization: ${appointment.doctor.specialization}
Qualifications: ${appointment.doctor.qualifications.join(', ')}
Department: ${appointment.department}
Hospital: ${appointment.hospital.name}
Address: ${appointment.hospital.address}, ${appointment.hospital.city}

Date: ${formatDate(appointment.date)}
Time: ${formatTime(appointment.time)}
Consultation Type: ${appointment.consultationType}
Consultation Fee: ₹${appointment.payment.amount}

SYMPTOMS / REASON
-----------------
${appointment.symptoms}

PAYMENT INFORMATION
-------------------
Method: ${appointment.payment.method.toUpperCase()}
Amount: ₹${appointment.payment.amount}
Status: ${appointment.payment.status}

BOOKING INFORMATION
-------------------
Booked on: ${new Date(appointment.createdAt).toLocaleString()}
Last updated: ${new Date(appointment.updatedAt).toLocaleString()}

Thank you for choosing our healthcare services!
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `appointment-${appointment.appointmentId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resetSearch = () => {
    setPatientEmail('');
    setPatientPhone('');
    setAppointments([]);
    setFilteredAppointments([]);
    setShowSearchForm(true);
    setHasSearched(false);
    setSearchTerm('');
    setStatusFilter('all');
    setExpandedAppointments(new Set());
    localStorage.removeItem('patientEmail');
    localStorage.removeItem('patientPhone');
  };

  // Automatically expand all appointments to show full details (including QR code) by default
  useEffect(() => {
    if (appointments.length > 0) {
      setExpandedAppointments(new Set(appointments.map((apt) => apt._id)));
    } else {
      setExpandedAppointments(new Set());
    }
  }, [appointments]);

  // Debug: Log appointments when they change
  useEffect(() => {
    if (appointments.length > 0) {
      console.log('Current appointments structure:', appointments);
      console.log('First appointment:', appointments[0]);
    }
  }, [appointments]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg font-medium">Loading your appointments...</p>
          <p className="text-gray-500 mt-2">Please wait while we fetch your medical records</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl shadow-lg">
                <Calendar className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  My Appointments
                </h1>
                <p className="text-gray-600 mt-1">Manage and track your medical appointments</p>
              </div>
            </div>
            <div className="flex gap-3">
              {!showSearchForm && (
                <button
                  onClick={resetSearch}
                  className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium shadow-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Search
                </button>
              )}
              <button
                onClick={() => {
                  if (patientEmail && patientPhone) {
                    fetchAppointments(patientEmail, patientPhone);
                  } else {
                    setError('Please search for appointments first');
                  }
                }}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
              <Link
                to="/patient-queue"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium flex items-center gap-2 shadow-lg shadow-blue-200"
              >
                <Calendar className="h-4 w-4" />
                QUEUE STATUS
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Patient Search Form */}
        {showSearchForm && (
          <div className="bg-white rounded-3xl shadow-xl border p-8 mb-8 max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <div className="bg-gradient-to-r from-blue-100 to-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Search className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Find Your Appointments</h2>
              <p className="text-gray-600 max-w-md mx-auto text-lg">
                Enter your registered email and phone number to view your medical appointments
              </p>
            </div>

            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-blue-600" />
                      Email Address *
                    </div>
                  </label>
                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    required
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white"
                    placeholder="your.email@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-green-600" />
                      Phone Number *
                    </div>
                  </label>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    required
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold flex items-center gap-3 shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300 transform hover:-translate-y-0.5"
                >
                  <Search className="h-5 w-5" />
                  Find My Appointments
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Error Message */}
        {
          error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )
        }

        {/* No Appointments Found */}
        {
          hasSearched && appointments.length === 0 && !loading && (
            <div className="bg-white rounded-3xl shadow-xl border p-12 text-center max-w-2xl mx-auto">
              <div className="bg-gradient-to-r from-gray-100 to-blue-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <Frown className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No Appointments Found</h3>
              <p className="text-gray-600 mb-2 text-lg">
                We couldn't find any appointments for the provided email and phone number.
              </p>
              <p className="text-gray-500 mb-8">
                Please check your details or book a new appointment.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={resetSearch}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold flex items-center gap-3 shadow-lg"
                >
                  <Search className="h-5 w-5" />
                  Search Again
                </button>
                <Link
                  to="/book-appointment"
                  className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-semibold flex items-center gap-3 shadow-lg"
                >
                  <Calendar className="h-5 w-5" />
                  Book First Appointment
                </Link>
              </div>
            </div>
          )
        }

        {/* Appointments Dashboard */}
        {
          appointments.length > 0 && (
            <>
              {/* Stats and Filters */}
              <div className="bg-white rounded-3xl shadow-xl border p-6 mb-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                  {/* Patient Info */}
                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-r from-blue-100 to-indigo-100 p-3 rounded-2xl shadow-sm">
                      <User className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-xl text-gray-900">{appointments[0]?.patient.name}</h3>
                      <div className="flex flex-wrap gap-3 text-sm text-gray-600 mt-1">
                        <span className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-lg">
                          <Mail className="h-3 w-3 text-blue-600" />
                          {appointments[0]?.patient.email}
                        </span>
                        <span className="flex items-center gap-2 bg-green-50 px-3 py-1 rounded-lg">
                          <Phone className="h-3 w-3 text-green-600" />
                          {appointments[0]?.patient.phone}
                        </span>
                        <span className="flex items-center gap-2 bg-purple-50 px-3 py-1 rounded-lg">
                          <User className="h-3 w-3 text-purple-600" />
                          {appointments[0]?.patient.age} yrs, {appointments[0]?.patient.gender}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex gap-4">
                    {[
                      { count: appointments.length, label: 'Total', color: 'text-blue-600', bg: 'bg-blue-100' },
                      { count: appointments.filter(a => a.status === 'confirmed').length, label: 'Confirmed', color: 'text-green-600', bg: 'bg-green-100' },
                      { count: appointments.filter(a => a.status === 'pending').length, label: 'Pending', color: 'text-yellow-600', bg: 'bg-yellow-100' },
                      { count: appointments.filter(a => a.status === 'completed').length, label: 'Completed', color: 'text-blue-600', bg: 'bg-blue-100' },
                      { count: appointments.filter(a => a.status === 'cancelled').length, label: 'Cancelled', color: 'text-red-600', bg: 'bg-red-100' }
                    ].map((stat, index) => (
                      <div key={index} className="text-center">
                        <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center mx-auto mb-1 shadow-sm`}>
                          <div className={`text-lg font-bold ${stat.color}`}>{stat.count}</div>
                        </div>
                        <div className="text-xs font-medium text-gray-600">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Search and Filter */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      placeholder="Search by doctor, hospital, department..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white text-sm"
                    />
                  </div>

                  <div className="flex gap-4">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white text-sm"
                    >
                      <option value="all">All Appointments</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="no-show">No Show</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Compact Appointments Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredAppointments.length === 0 ? (
                  <div className="col-span-full bg-white rounded-3xl shadow-xl border p-12 text-center">
                    <Filter className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-2xl font-semibold text-gray-900 mb-3">No matching appointments</h3>
                    <p className="text-gray-600 mb-6 text-lg">
                      No appointments match your current search criteria
                    </p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setStatusFilter('all');
                      }}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold"
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  filteredAppointments.map((appointment) => (
                    <div
                      key={appointment._id}
                      className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 overflow-hidden"
                    >
                      {/* Appointment Header */}
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold border ${getStatusColor(appointment.status)}`}>
                              {getStatusIcon(appointment.status)}
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </div>

                            {/* Real-time badge for Token #1 confirmed appointments */}
                            {appointment.status === 'confirmed' && appointment.tokenNumber === 1 && (() => {
                              const timeStatus = getAppointmentTimeStatus(appointment);
                              if (['today', 'starting-soon', 'in-progress'].includes(timeStatus.status)) {
                                return (
                                  <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold border ${timeStatus.borderColor} ${timeStatus.bgColor} ${timeStatus.color} ${timeStatus.status === 'in-progress' ? 'animate-pulse' : ''}`}>
                                    <span className="relative flex h-2 w-2">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-current"></span>
                                    </span>
                                    {timeStatus.label}
                                  </div>
                                );
                              }
                              return null;
                            })()}

                            <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                              {appointment.appointmentId}
                            </span>
                          </div>
                        </div>

                        {/* Doctor Info */}
                        <div className="mb-4">
                          <h3 className="font-bold text-lg text-gray-900 mb-1">
                            {appointment.doctor.name}
                          </h3>
                          <div className="flex items-center gap-2 text-gray-700 mb-2">
                            <Stethoscope className="h-3 w-3 text-blue-600" />
                            <span className="font-medium text-sm">{appointment.doctor.specialization}</span>
                          </div>

                          {/* Hospital Info - UPDATED: Now uses direct hospital data */}
                          <div className="flex items-start gap-2 text-gray-600 mb-3">
                            <Hospital className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm font-medium leading-tight">
                              {appointment.hospital.name}
                            </span>
                          </div>

                          {/* Qualifications */}
                          <div className="text-xs text-gray-500 mb-2">
                            {appointment.doctor.qualifications.slice(0, 2).join(', ')}
                            {appointment.doctor.qualifications.length > 2 && '...'}
                          </div>
                        </div>

                        {/* Date and Time */}
                        <div className="flex items-center gap-4 mb-4">
                          <div className="flex items-center gap-2 text-blue-700">
                            <Calendar className="h-4 w-4" />
                            <span className="font-semibold text-sm">{formatDate(appointment.date)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-green-700">
                            <Clock className="h-4 w-4" />
                            <span className="font-semibold text-sm">{appointment.time}</span>
                          </div>
                        </div>

                        {/* Real-Time Status for Token #1 Confirmed Appointments */}
                        {appointment.status === 'confirmed' && appointment.tokenNumber === 1 && (() => {
                          const timeStatus = getAppointmentTimeStatus(appointment);

                          // Always show for Token #1 to give context
                          return (
                            <div className={`mb-4 ${timeStatus.bgColor} border ${timeStatus.borderColor} rounded-xl p-3 ${timeStatus.status === 'in-progress' ? 'animate-pulse' : ''}`}>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className={`px-3 py-1 rounded-full text-xs font-bold border ${timeStatus.borderColor} ${timeStatus.color}`}>
                                    {timeStatus.label}
                                  </div>
                                  <div className={`text-sm font-semibold ${timeStatus.color}`}>
                                    {timeStatus.message}
                                  </div>
                                </div>

                                {/* Live indicator for urgent statuses */}
                                {['starting-soon', 'in-progress'].includes(timeStatus.status) && (
                                  <span className="flex items-center gap-1 text-xs font-bold text-red-600">
                                    <span className="relative flex h-2 w-2">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                    </span>
                                    URGENT
                                  </span>
                                )}
                              </div>

                              {/* Special alerts based on status */}
                              {timeStatus.status === 'starting-soon' && (
                                <div className="mt-3 text-sm text-orange-800 font-bold bg-white/50 rounded-lg p-3 border border-orange-300">
                                  ⚠️ Your appointment is starting soon! Please proceed to the hospital reception immediately.
                                </div>
                              )}

                              {timeStatus.status === 'in-progress' && (
                                <div className="mt-3 text-sm text-green-800 font-bold bg-white/50 rounded-lg p-3 border border-green-300">
                                  👨‍⚕️ Your appointment time has arrived! The doctor is ready to see you now.
                                </div>
                              )}

                              {timeStatus.status === 'today' && (
                                <div className="mt-3 text-xs text-blue-700 font-medium">
                                  📋 Reminder: Please arrive 10-15 minutes before your appointment time
                                </div>
                              )}

                              {timeStatus.status === 'ended' && (
                                <div className="mt-3 text-xs text-gray-600">
                                  📞 If you attended, the status will be updated to "Completed" shortly. If you missed it, please contact the hospital.
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Queue Status for Confirmed Appointments */}
                        {appointment.status === 'confirmed' && queueStatusMap[appointment._id] && (() => {
                          const waitInfo = calculateEstimatedWaitTime(appointment, queueStatusMap[appointment._id].currentToken);
                          const tokensAhead = Math.max(0, (appointment.tokenNumber || 0) - queueStatusMap[appointment._id].currentToken);
                          const isTokenOne = appointment.tokenNumber === 1;

                          return (
                            <div className="mb-4 bg-blue-50 rounded-xl p-3 border border-blue-100">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-blue-800 uppercase tracking-wider">
                                  {isTokenOne && waitInfo.countdown ? 'Live Countdown' : 'Live Queue Status'}
                                </span>
                                <span className="flex items-center gap-1 text-xs text-blue-600">
                                  <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                                  </span>
                                  Live
                                </span>
                              </div>

                              {/* For Token #1 with countdown, show larger countdown display */}
                              {isTokenOne && waitInfo.countdown && tokensAhead > 0 && (
                                <div className="mb-3 bg-gradient-to-r from-orange-100 via-yellow-100 to-orange-100 rounded-xl p-4 border-2 border-orange-300 animate-pulse">
                                  <div className="text-center">
                                    <div className="text-xs text-orange-800 font-bold uppercase tracking-wider mb-2">
                                      ⚡ Appointment Starting In
                                    </div>
                                    <div className="text-4xl font-black text-orange-600 mb-1">
                                      {waitInfo.display.replace('⏱️ ', '')}
                                    </div>
                                    <div className="text-xs text-orange-700 font-medium">
                                      Please arrive at the hospital now!
                                    </div>
                                  </div>
                                </div>
                              )}

                              <div className="flex items-center justify-between gap-2">
                                <div className="text-center flex-1">
                                  <div className="text-[10px] text-gray-500 mb-1 uppercase tracking-wide">Your Token</div>
                                  <div className="text-lg font-bold text-blue-700">#{appointment.tokenNumber || '-'}</div>
                                </div>

                                <div className="h-8 w-px bg-blue-200"></div>

                                <div className="text-center flex-1">
                                  <div className="text-[10px] text-gray-500 mb-1 uppercase tracking-wide">Current</div>
                                  <div className="text-lg font-bold text-green-600">#{queueStatusMap[appointment._id].currentToken}</div>
                                </div>

                                {/* Only show Est. Wait if not showing countdown above */}
                                {!(isTokenOne && waitInfo.countdown) && (
                                  <>
                                    <div className="h-8 w-px bg-blue-200"></div>
                                    <div className="text-center flex-1">
                                      <div className="text-[10px] text-gray-500 mb-1 uppercase tracking-wide">
                                        {waitInfo.minutes === 0 ? 'Status' : 'Est. Wait'}
                                      </div>
                                      <div className={`text-sm font-bold ${waitInfo.color}`}>
                                        {waitInfo.display.replace(/📅|📆|⏱️/g, '').trim()}
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>

                              {/* Progress Bar */}
                              {!waitInfo.countdown && (
                                <div className="mt-3">
                                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                                    <span>Progress</span>
                                    <span>
                                      {tokensAhead === 0 ? 'Your turn!' : `${tokensAhead} ${tokensAhead === 1 ? 'person' : 'people'} ahead`}
                                    </span>
                                  </div>
                                  <div className="w-full bg-blue-200 rounded-full h-1.5">
                                    <div
                                      className={`h-1.5 rounded-full transition-all duration-500 ${tokensAhead === 0 ? 'bg-green-600 animate-pulse' : 'bg-blue-600'}`}
                                      style={{
                                        width: `${Math.min(100, (queueStatusMap[appointment._id].currentToken / (appointment.tokenNumber || 1)) * 100)}%`
                                      }}
                                    ></div>
                                  </div>
                                </div>
                              )}

                              {/* Special message for token #1 when not in countdown mode */}
                              {isTokenOne && !waitInfo.countdown && !waitInfo.urgent && tokensAhead > 0 && (
                                <div className="mt-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-2">
                                  <p className="text-xs text-center text-blue-800 font-medium">
                                    🎯 You're Token #1! {waitInfo.display}
                                  </p>
                                </div>
                              )}

                              {/* Alert when turn is next */}
                              {tokensAhead === 1 && !isTokenOne && waitInfo.urgent && (
                                <div className="mt-2 bg-gradient-to-r from-orange-100 to-yellow-100 rounded-lg p-2 animate-pulse">
                                  <p className="text-xs text-center text-orange-800 font-medium">
                                    ⚡ You're next! Please be ready
                                  </p>
                                </div>
                              )}

                              {/* Alert when it's your turn - ONLY if appointment time has arrived */}
                              {tokensAhead === 0 && waitInfo.urgent && (
                                <div className="mt-2 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg p-2 animate-pulse">
                                  <p className="text-xs text-center text-green-800 font-bold">
                                    ✅ It's your turn! Please proceed to the doctor's room
                                  </p>
                                </div>
                              )}

                              {/* Show scheduled status if queue position is ready but time hasn't arrived */}
                              {tokensAhead === 0 && !waitInfo.urgent && isTokenOne && (
                                <div className="mt-2 bg-gradient-to-r from-indigo-100 to-blue-100 rounded-lg p-2">
                                  <p className="text-xs text-center text-indigo-800 font-medium">
                                    📅 You're first in queue! {waitInfo.display}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Payment and Consultation */}
                        <div className="flex items-center justify-between">
                          <div className="flex gap-2">
                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border ${getPaymentColor(appointment.payment.method)}`}>
                              {getPaymentIcon(appointment.payment.method)}
                              <span className="capitalize">{appointment.payment.method}</span>
                            </div>
                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border ${getConsultationColor(appointment.consultationType)}`}>
                              <Zap className="h-3 w-3" />
                              <span className="capitalize">{appointment.consultationType.replace('-', ' ')}</span>
                            </div>
                          </div>
                          <div className="text-lg font-bold text-green-600">
                            ₹{appointment.payment.amount}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="border-t border-gray-200 bg-gray-50 p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggleAppointmentDetails(appointment._id)}
                            className="flex-1 flex items-center justify-center gap-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-all duration-200 font-medium text-sm shadow-sm"
                          >
                            {expandedAppointments.has(appointment._id) ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                            Details
                          </button>

                          <button
                            onClick={() => downloadAppointmentDetails(appointment)}
                            className="flex items-center gap-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-all duration-200 font-medium text-sm shadow-sm border border-blue-100"
                          >
                            <Download className="h-3 w-3" />
                          </button>

                          {(appointment.status === 'pending' || appointment.status === 'confirmed') &&
                            isUpcomingAppointment(appointment.date, appointment.time) && (
                              <button
                                onClick={() => cancelAppointment(appointment._id)}
                                disabled={cancellingAppointment === appointment._id}
                                className="flex items-center gap-1 px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-all duration-200 font-medium text-sm shadow-sm border border-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {cancellingAppointment === appointment._id ? (
                                  <div className="animate-spin h-3 w-3 border-2 border-red-700 border-t-transparent rounded-full" />
                                ) : (
                                  <Trash2 className="h-3 w-3" />
                                )}
                              </button>
                            )}
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {expandedAppointments.has(appointment._id) && (
                        <div className="border-t border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50/30 p-4">
                          <div className="space-y-3">
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 text-sm">
                                <FileText className="h-3 w-3 text-blue-600" />
                                Appointment Details
                              </h4>
                              <div className="bg-white rounded-lg p-3 space-y-2 shadow-sm border text-xs">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Department:</span>
                                  <span className="font-semibold">{appointment.department}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Consultation:</span>
                                  <span className="font-semibold capitalize">{appointment.consultationType}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Payment Status:</span>
                                  <span className="font-semibold capitalize">{appointment.payment.status}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Booked On:</span>
                                  <span className="font-semibold">{new Date(appointment.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>

                            {/* QR Code Section - Only for confirmed appointments */}
                            {appointment.status === 'confirmed' && appointment.qrCodeImage && (
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 text-sm">
                                  <QrCode className="h-3 w-3 text-purple-600" />
                                  Your Appointment QR Code
                                  <span className="ml-auto">
                                    <span className="relative flex h-2 w-2">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                    </span>
                                  </span>
                                </h4>
                                <div className="bg-white rounded-lg p-4 shadow-sm border">
                                  <div className="flex flex-col items-center gap-3">
                                    {/* QR Code Image with validation indicator */}
                                    <div className="relative">
                                      <div className={`bg-white p-3 rounded-xl border-2 ${validateQRCode(appointment) ? 'border-green-300 shadow-lg' : 'border-purple-200 shadow-md'}`}>
                                        <img
                                          src={appointment.qrCodeImage}
                                          alt="Appointment QR Code"
                                          className="w-48 h-48"
                                        />
                                      </div>
                                      {validateQRCode(appointment) && (
                                        <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1">
                                          <CheckCircle className="h-4 w-4" />
                                        </div>
                                      )}
                                    </div>

                                    {/* Real-time Status Badge */}
                                    <div className="bg-gradient-to-r from-green-100 to-blue-100 px-4 py-2 rounded-full border border-green-200">
                                      <div className="text-center">
                                        <div className="text-xs text-green-700 font-medium mb-1">Scannable QR Code</div>
                                        <div className="text-sm font-bold text-green-900">
                                          {(() => {
                                            const timeStatus = getAppointmentTimeStatus(appointment);
                                            return timeStatus.status === 'in-progress' ? '🏥 Ready for Check-in' : 
                                                   timeStatus.status === 'starting-soon' ? '⏰ Be Ready Soon' : 
                                                   '📱 Shows Patient Details';
                                          })()}
                                        </div>
                                        <div className="text-xs text-green-600 mt-1">Patient info visible when scanned</div>
                                      </div>
                                    </div>

                                    {/* Token Number with enhanced display */}
                                    {appointment.tokenNumber && (
                                      <div className="bg-gradient-to-r from-purple-100 to-indigo-100 px-6 py-3 rounded-lg border border-purple-200 shadow-sm">
                                        <div className="text-center">
                                          <div className="text-xs text-purple-700 font-medium mb-1">Your Token Number</div>
                                          <div className="text-3xl font-black text-purple-900">#{appointment.tokenNumber}</div>
                                          <div className="text-xs text-purple-600 mt-1">
                                            {appointment.tokenNumber === 1 ? '🎯 First in Queue' : `Position #${appointment.tokenNumber}`}
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex gap-2 w-full">
                                      <button
                                        onClick={() => {
                                          const link = document.createElement('a');
                                          link.href = appointment.qrCodeImage!;
                                          link.download = `appointment-${appointment.appointmentId}-qr.png`;
                                          link.click();
                                        }}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 font-semibold text-sm shadow-md"
                                      >
                                        <Download className="h-4 w-4" />
                                        Download QR
                                      </button>
                                      
                                    
                                    </div>

                                    {/* Share functionality */}
                                    <button
                                      onClick={() => {
                                        if (navigator.share) {
                                          navigator.share({
                                            title: `Appointment - ${appointment.appointmentId}`,
                                            text: `My appointment token is #${appointment.tokenNumber} at ${appointment.hospital.name}`,
                                            url: window.location.href
                                          });
                                        } else {
                                          navigator.clipboard.writeText(`Appointment ID: ${appointment.appointmentId}, Token: #${appointment.tokenNumber}, Hospital: ${appointment.hospital.name}`);
                                          alert('Appointment details copied to clipboard!');
                                        }
                                      }}
                                      className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium text-sm"
                                    >
                                      <Share className="h-4 w-4" />
                                      Share Appointment
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Pending Confirmation Message */}
                            {appointment.status === 'pending' && (
                              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                <div className="flex items-start gap-2">
                                  <ClockIcon className="h-4 w-4 text-yellow-600 mt-0.5" />
                                  <div className="text-xs text-yellow-800">
                                    <p className="font-semibold mb-1">Waiting for Confirmation</p>
                                    <p className="text-yellow-700">Your QR code will be generated once the hospital confirms your appointment.</p>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Prescription Section - Only for completed appointments with prescriptions */}
                            {appointment.status === 'completed' && appointment.prescription && appointment.prescription.filePath && (
                              <div className="mb-4">
                                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 text-sm">
                                  <FileText className="h-3 w-3 text-emerald-600" />
                                  Prescription & Medical Records
                                </h4>
                                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 shadow-sm">
                                  <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                      <div className="bg-white p-2 rounded-lg shadow-sm">
                                        <FileText className="h-6 w-6 text-emerald-600" />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-sm font-bold text-gray-900 truncate max-w-[150px]">
                                          {appointment.prescription.fileName || 'Prescription Document'}
                                        </p>
                                        <p className="text-[10px] text-gray-500">
                                          Uploaded on {new Date(appointment.prescription.uploadedAt || appointment.updatedAt).toLocaleDateString()}
                                        </p>
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => {
                                        // Open prescription in new tab
                                        const filePath = appointment.prescription?.filePath.replace(/\\/g, '/');
                                        window.open(`${API_BASE}/${filePath}`, '_blank');
                                      }}
                                      className="flex-shrink-0 flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-200 font-semibold text-[10px] shadow-md"
                                    >
                                      <Download className="h-3 w-3" />
                                      View Document
                                    </button>
                                  </div>
                                  {appointment.prescription.notes && (
                                    <div className="mt-3 pt-2 border-t border-emerald-200">
                                      <p className="text-[9px] uppercase font-bold text-emerald-700 mb-0.5">Doctor's Notes:</p>
                                      <p className="text-xs text-gray-700 italic">"{appointment.prescription.notes}"</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            <div>
                              <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 text-sm">
                                <MapPin className="h-3 w-3 text-green-600" />
                                Hospital Info
                              </h4>
                              <div className="bg-white rounded-lg p-3 shadow-sm border text-xs">
                                <div className="mb-2">
                                  <div className="text-gray-600 mb-1">Address</div>
                                  <p className="font-semibold text-gray-900">
                                    {appointment.hospital.address}, {appointment.hospital.city}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {appointment.symptoms && appointment.symptoms !== 'Not specified' && (
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 text-sm">
                                  <Shield className="h-3 w-3 text-purple-600" />
                                  Symptoms
                                </h4>
                                <p className="text-gray-700 bg-white p-3 rounded-lg border shadow-sm text-xs leading-relaxed">
                                  {appointment.symptoms}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          )
        }
      </div >
    </div >
  );
};

export default MyAppointments;