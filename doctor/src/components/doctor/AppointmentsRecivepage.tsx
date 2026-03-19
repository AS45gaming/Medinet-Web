import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Send,
  X,
  User,
  Loader2,
  Video,
  Check,
  AlertCircle,
  MessageSquare,
  Moon,
  Sun,
  Calendar,
  Clock,
  Users,
  FileText,
  Phone,
  Stethoscope,
  Pill,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "../doctor/Doctor-footer";
import Navbar from "../doctor/doctor-navbar";
import { io, Socket } from 'socket.io-client';

// Interfaces
interface PatientInfo {
  _id?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  age?: number;
  gender?: string;
  email?: string;
  phone?: string;
}

interface Appointment {
  _id: string;
  doctorId: string;
  patientId: string;
  patient?: PatientInfo;
  reasonForVisit: string;
  appointmentDate: string;
  appointmentTime: string;
  type: "general" | "follow-up" | "video";
  status: "pending" | "confirmed" | "cancelled" | "completed";
  paymentMethod: string;
  amount: number;
  tokenNumber?: number;
  bookingId?: string;
  createdAt: string;
  updatedAt: string;
}

interface ChatMessage {
  id: string;
  sender: string;
  body: string;
  timestamp: number;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  appointments: Appointment[];
}

// QueueAppointment interface extension
interface QueueAppointment extends Appointment {
  queueNumber: number;
}

const AppointmentsRecive: React.FC<{ doctorId: string }> = ({ doctorId }) => {
  // State management
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const { doctorId: paramDoctorId } = useParams<{ doctorId: string }>();

  // Resolve the actual doctorId to use
  const resolvedDoctorId = useMemo(() => {
    // Priority: Prop -> Params -> LocalStorage
    if (doctorId && typeof doctorId === 'string' && doctorId.trim() !== "") {
      return doctorId;
    }

    if (paramDoctorId && paramDoctorId.trim() !== "") {
      return paramDoctorId;
    }

    const storedInfo = localStorage.getItem('doctorInfo');
    if (storedInfo) {
      try {
        const info = JSON.parse(storedInfo);
        const id = info.id || info._id || "";
        if (id) {
          console.log('[AppointmentsRecive] Found doctorId in localStorage:', id);
          return id;
        }
      } catch (e) {
        console.error('[AppointmentsRecive] Error parsing doctorInfo:', e);
      }
    }

    console.warn('[AppointmentsRecive] No valid doctorId found in any source');
    return "";
  }, [doctorId, paramDoctorId]);

  const [activeTab, setActiveTab] = useState<"management" | "queue">(
    "management"
  );
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [queueDate, setQueueDate] = useState<Date>(new Date());

  // Modal states
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showVideoCallModal, setShowVideoCallModal] = useState<boolean>(false);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [showActionModal, setShowActionModal] = useState<boolean>(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<string | null>(
    null
  );
  
  // State for completion modal
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [selectedAppointmentForCompletion, setSelectedAppointmentForCompletion] = useState<Appointment | null>(null);
  const [completionData, setCompletionData] = useState({
    diagnosis: '',
    prescription: { medicines: [], instructions: '' },
    notes: ''
  });
  const [cancelReason, setCancelReason] = useState<string>("");

  // Video call states
  const [cameraAccess, setCameraAccess] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>("");
  const [callStatus, setCallStatus] = useState<
    "connecting" | "connected" | "failed"
  >("connecting");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState<string>("");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Resolve doctor name from localStorage
  const doctorName = useMemo(() => {
    const storedInfo = localStorage.getItem('doctorInfo');
    if (storedInfo) {
      try {
        const info = JSON.parse(storedInfo);
        return `Dr. ${info.firstName} ${info.lastName}`;
      } catch (e) {
        return "Doctor";
      }
    }
    return "Doctor";
  }, []);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  // Fetch appointments - using real API
  const fetchAppointments = useCallback(async () => {
    if (!resolvedDoctorId) {
      console.error('[AppointmentsRecive] Cannot fetch: resolvedDoctorId is empty');
      return;
    }

    try {
      setLoading(true);
      setError("");

      console.log(`[AppointmentsRecive] Fetching bookings for doctor: ${resolvedDoctorId}`);
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      const endpoint = `${apiUrl}/api/doctor-bookings/doctor/${resolvedDoctorId}`;
      console.log(`[AppointmentsRecive] Calling endpoint: ${endpoint}`);

      const response = await fetch(endpoint);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[AppointmentsRecive] API error (${response.status}):`, errorText);
        throw new Error(`Failed to fetch: ${response.statusText}`);
      }

      const res = await response.json();
      console.log('[AppointmentsRecive] Raw API Response:', res);

      if (res.success && Array.isArray(res.data)) {
        // Transform API data to match the interface
        const transformedAppointments = res.data.map((apt: any) => {
          // Handle date conversion
          let appointmentDate = apt.appointmentDate;
          if (typeof appointmentDate === 'string') {
            // Ensure the date is in ISO format
            if (!appointmentDate.includes('T')) {
              appointmentDate = new Date(appointmentDate).toISOString();
            }
          } else if (appointmentDate instanceof Date) {
            appointmentDate = appointmentDate.toISOString();
          }

          // Determine appointment type
          let appointmentType = 'general';
          if (apt.type) {
            appointmentType = apt.type;
          } else if (apt.consultationType) {
            appointmentType = apt.consultationType === 'video' ? 'video' :
              apt.consultationType === 'follow-up' ? 'follow-up' : 'general';
          }

          return {
            _id: apt._id || apt.id || `booking_${Date.now()}_${Math.random()}`,
            doctorId: apt.doctorId || resolvedDoctorId,
            patientId: apt.patientId || apt.patient?.email || apt.patient?.phone || 'unknown',
            patient: {
              _id: apt.patient?._id || apt.patient?.email || apt.patient?.phone || 'unknown',
              name: apt.patient?.name || 'Anonymous Patient',
              firstName: apt.patient?.firstName || apt.patient?.name?.split(' ')[0] || 'Patient',
              lastName: apt.patient?.lastName || apt.patient?.name?.split(' ')?.slice(1).join(' ') || '',
              age: apt.patient?.age || 0,
              gender: apt.patient?.gender || 'Not specified',
              email: apt.patient?.email || '',
              phone: apt.patient?.phone || '',
            },
            reasonForVisit: apt.reasonForVisit || apt.symptoms || apt.notes || 'General consultation',
            appointmentDate: appointmentDate,
            appointmentTime: apt.appointmentTime || '09:00 AM',
            type: appointmentType,
            status: apt.status || 'pending',
            paymentMethod: apt.paymentMethod || apt.payment?.method || 'cash',
            amount: apt.amount || apt.payment?.amount || 0,
            tokenNumber: apt.tokenNumber,
            bookingId: apt.bookingId || apt._id,
            createdAt: apt.createdAt || new Date().toISOString(),
            updatedAt: apt.updatedAt || new Date().toISOString(),
          };
        });

        console.log('[AppointmentsRecive] Transformed appointments:', transformedAppointments);
        setAppointments(transformedAppointments);
        setMessage(`Loaded ${transformedAppointments.length} appointments successfully`);
      } else {
        console.warn('[AppointmentsRecive] No data array in response:', res);
        setAppointments([]);
        setMessage('No appointments found');
      }
    } catch (error: any) {
      console.error("Error fetching appointments:", error);
      setError(error.message || "Failed to load appointments.");
    } finally {
      setLoading(false);
    }
  }, [resolvedDoctorId]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Socket.IO initialization
  useEffect(() => {
    if (!resolvedDoctorId) return;

    const token = localStorage.getItem('doctorToken');
    if (!token) {
      console.warn('[AppointmentsRecive] No authentication token found');
      return;
    }

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    const socket = io(apiUrl, {
      auth: {
        token: token
      }
    });

    socketRef.current = socket;

    // Socket event handlers
    socket.on('connect', () => {
      console.log('[AppointmentsRecive] Connected to server');
      setMessage('Connected to real-time services');
    });

    socket.on('disconnect', () => {
      console.log('[AppointmentsRecive] Disconnected from server');
      setMessage('Disconnected from real-time services');
    });

    socket.on('error', (error) => {
      console.error('[AppointmentsRecive] Socket error:', error);
      setError(error.message || 'Connection error');
    });

    socket.on('appointment_action_notification', (data) => {
      console.log('[AppointmentsRecive] Appointment action notification:', data);
      setMessage(`Action performed: ${data.action} by ${data.senderName}`);
      // Refresh appointments to get latest status
      fetchAppointments();
    });

    socket.on('incoming_audio_call', (data) => {
      console.log('[AppointmentsRecive] Incoming audio call:', data);
      setMessage(`Incoming audio call from ${data.doctorName}`);
      // TODO: Show incoming call modal
    });

    socket.on('incoming_video_call', (data) => {
      console.log('[AppointmentsRecive] Incoming video call:', data);
      setMessage(`Incoming video call from ${data.doctorName}`);
      // TODO: Show incoming call modal
    });

    socket.on('chat_message', (data) => {
      console.log('[AppointmentsRecive] Chat message received:', data);
      // TODO: Handle incoming messages
    });

    socket.on('call_accepted', (data) => {
      console.log('[AppointmentsRecive] Call accepted:', data);
      setMessage('Call accepted - Connecting...');
      // TODO: Handle call acceptance
    });

    socket.on('call_rejected', (data) => {
      console.log('[AppointmentsRecive] Call rejected:', data);
      setMessage('Call was rejected');
      // TODO: Handle call rejection
    });

    socket.on('call_ended', (data) => {
      console.log('[AppointmentsRecive] Call ended:', data);
      setMessage(`Call ended (Duration: ${data.duration}s)`);
      // TODO: Handle call ending
    });

    socket.on('call_disconnected', (data) => {
      console.log('[AppointmentsRecive] Call disconnected:', data);
      setMessage(`Call disconnected: ${data.reason}`);
      // TODO: Handle call disconnection
    });

    return () => {
      socket.disconnect();
    };
  }, [resolvedDoctorId, fetchAppointments]);

  // Calendar generation
  const generateCalendar = useCallback((): CalendarDay[] => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const endDate = new Date(lastDay);
    endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()));

    const calendar: CalendarDay[] = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const date = new Date(currentDate);
      const dayAppointments = appointments.filter((appt) => {
        const apptDate = new Date(appt.appointmentDate);
        return apptDate.toDateString() === date.toDateString();
      });

      calendar.push({
        date: new Date(date),
        isCurrentMonth: date.getMonth() === month,
        isToday: date.toDateString() === new Date().toDateString(),
        appointments: dayAppointments,
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return calendar;
  }, [currentMonth, appointments]);

  // Queue management
  const todaysQueue = useMemo((): QueueAppointment[] => {
    return appointments
      .filter((appt) => {
        const apptDate = new Date(appt.appointmentDate);
        return (
          apptDate.toDateString() === queueDate.toDateString() &&
          appt.status === "confirmed"
        );
      })
      .sort(
        (a, b) =>
          new Date(a.appointmentDate).getTime() -
          new Date(b.appointmentDate).getTime()
      )
      .map((appt, index) => ({
        ...appt,
        queueNumber: index + 1,
      }));
  }, [appointments, queueDate]);

  const selectedDayAppointments = useMemo(() => {
    return appointments.filter((appt) => {
      const apptDate = new Date(appt.appointmentDate);
      return apptDate.toDateString() === selectedDate.toDateString();
    });
  }, [appointments, selectedDate]);

  // Navigation functions
  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const prevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  // Helper functions
  const getPatientName = useCallback((appt: Appointment): string => {
    const patient = appt.patient;
    return patient
      ? patient.name ||
      (patient.firstName && patient.lastName
        ? `${patient.firstName} ${patient.lastName}`
        : "Not specified")
      : "Not specified";
  }, []);

  const getAppointmentTypeBadge = (type: string) => {
    const config = {
      general: { color: "blue", icon: Stethoscope, label: "General" },
      "follow-up": { color: "green", icon: Users, label: "Follow-up" },
      video: { color: "purple", icon: Video, label: "Video" },
    };

    const {
      color,
      icon: Icon,
      label,
    } = config[type as keyof typeof config] || config.general;

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 dark:bg-${color}-900 text-${color}-800 dark:text-${color}-200`}
      >
        <Icon className="w-3 h-3 mr-1" />
        {label}
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { color: "yellow", label: "Pending" },
      confirmed: { color: "green", label: "Confirmed" },
      cancelled: { color: "red", label: "Cancelled" },
      completed: { color: "gray", label: "Completed" },
    };

    const { color, label } =
      config[status as keyof typeof config] || config.pending;

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 dark:bg-${color}-900 text-${color}-800 dark:text-${color}-200`}
      >
        {label}
      </span>
    );
  };

  // Update medicine in prescription
  const updateMedicine = (index: number, field: string, value: string) => {
    setCompletionData(prev => ({
      ...prev,
      prescription: {
        ...prev.prescription,
        medicines: prev.prescription.medicines.map((med, i) => 
          i === index ? { ...med, [field]: value } : med
        )
      }
    }));
  };

  // Remove medicine from prescription
  const removeMedicine = (index: number) => {
    setCompletionData(prev => ({
      ...prev,
      prescription: {
        ...prev.prescription,
        medicines: prev.prescription.medicines.filter((_, i) => i !== index)
      }
    }));
  };

  // Format date function
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Modal animation variants
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 }
  };

  // Open completion modal
  const openCompletionModal = (appointment: Appointment) => {
    setSelectedAppointmentForCompletion(appointment);
    setShowCompletionModal(true);
  };

  // Add medicine to prescription
  const addMedicine = () => {
    setCompletionData(prev => ({
      ...prev,
      prescription: {
        ...prev.prescription,
        medicines: [...prev.prescription.medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }]
      }
    }));
  };

  const handleConfirm = useCallback(async (appointmentId: string) => {
    try {
      setMessage("");

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      // Call API to update appointment status
      const response = await fetch(`${apiUrl}/api/doctor-bookings/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'confirmed',
          cancelledBy: 'doctor'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to confirm appointment');
      }

      const data = await response.json();

      if (data.success) {
        // Update local state
        setAppointments((prev) =>
          prev.map((appt) =>
            appt._id === appointmentId
              ? { ...appt, status: "confirmed" as const }
              : appt
          )
        );
        setMessage("Appointment confirmed successfully");
        
        // Update appointment history via socket
        if (socketRef.current) {
          socketRef.current.emit('appointment_action', {
            appointmentId: appointmentId,
            action: 'confirm',
            details: {
              confirmedBy: 'doctor',
              timestamp: new Date().toISOString()
            }
          });
        }
      } else {
        throw new Error(data.message || 'Failed to confirm appointment');
      }
    } catch (error) {
      console.error("Error confirming appointment:", error);
      setMessage("Failed to confirm appointment");
      // Fallback to local state update
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === appointmentId
            ? { ...appt, status: "confirmed" as const }
            : appt
        )
      );
    }
  }, []);

  const openCancelModal = useCallback((appointmentId: string) => {
    setAppointmentToCancel(appointmentId);
    setShowCancelModal(true);
  }, []);

  const handleCancel = useCallback(async (appointmentToCancel: string) => {
    try {
      setMessage("");

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      // Call API to update appointment status
      const response = await fetch(`${apiUrl}/api/doctor-bookings/${appointmentToCancel}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'cancelled',
          cancelledBy: 'doctor',
          cancellationReason: 'Cancelled by doctor'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to cancel appointment');
      }

      const data = await response.json();

      if (data.success) {
        // Update local state
        setAppointments((prev) =>
          prev.map((appt) =>
            appt._id === appointmentToCancel
              ? { ...appt, status: "cancelled" as const }
              : appt
          )
        );
        setMessage("Appointment cancelled successfully");
        setShowCancelModal(false);
        
        // Update appointment history via socket
        if (socketRef.current) {
          socketRef.current.emit('appointment_action', {
            appointmentId: appointmentToCancel,
            action: 'cancel',
            details: {
              cancelledBy: 'doctor',
              reason: 'Cancelled by doctor',
              timestamp: new Date().toISOString()
            }
          });
        }
      } else {
        throw new Error(data.message || 'Failed to cancel appointment');
      }
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      setMessage("Failed to cancel appointment");
      // Fallback to local state update
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === appointmentToCancel
            ? { ...appt, status: "cancelled" as const }
            : appt
        )
      );
    }
  }, []);

  // Audio call handler
  const handleAudioCall = useCallback(
    async (appointmentId: string, patientName: string) => {
      const appointment = appointments.find(
        (appt) => appt._id === appointmentId
      );
      if (!appointment || appointment.status !== "confirmed") {
        setMessage(
          "Audio calls are only available for confirmed appointments."
        );
        return;
      }

      setSelectedAppointment(appointment);
      setMessage(`Initiating audio call with ${patientName}`);
      
      // Emit socket event for audio call
      if (socketRef.current) {
        socketRef.current.emit('initiate_audio_call', {
          appointmentId: appointmentId
        });
        
        // Also update appointment history
        socketRef.current.emit('appointment_action', {
          appointmentId: appointmentId,
          action: 'audio_call',
          details: {
            initiatedBy: 'doctor',
            timestamp: new Date().toISOString()
          }
        });
      }
    },
    [appointments]
  );

  // Message handler
  const handleMessage = useCallback(
    async (appointmentId: string, patientName: string) => {
      const appointment = appointments.find(
        (appt) => appt._id === appointmentId
      );
      if (!appointment) {
        setMessage("Appointment not found.");
        return;
      }

      setSelectedAppointment(appointment);
      setMessage(`Opening message chat with ${patientName}`);
      
      // Update appointment history for message action
      if (socketRef.current) {
        socketRef.current.emit('appointment_action', {
          appointmentId: appointmentId,
          action: 'message',
          details: {
            initiatedBy: 'doctor',
            timestamp: new Date().toISOString()
          }
        });
      }
      
      // TODO: Open chat modal
      console.log("Message chat initiated for appointment:", appointmentId);
    },
    [appointments]
  );

  // Video call handlers
  const initWebRTC = useCallback(async (appointmentId: string) => {
    try {
      setCameraError("");
      // Mock WebRTC initialization
      setCameraAccess(true);
      setCallStatus("connected");
      setMessage("Video call simulation started - This is a demo");
    } catch (error) {
      console.error("Error initializing WebRTC:", error);
      setCameraError("Video call simulation failed");
      setCameraAccess(false);
      setCallStatus("failed");
    }
  }, []);

  const handleVideoCall = useCallback(
    async (appointmentId: string, patientName: string) => {
      const appointment = appointments.find(
        (appt) => appt._id === appointmentId
      );
      if (!appointment || appointment.status !== "confirmed") {
        setMessage(
          "Video calls are only available for confirmed appointments."
        );
        return;
      }

      setSelectedAppointment(appointment);
      setMessage(`Initiating video call with ${patientName}`);
      setShowVideoCallModal(true);
      setCallStatus("connecting");
      setChatMessages([]);

      // Emit socket event for video call
      if (socketRef.current) {
        socketRef.current.emit('initiate_video_call', {
          appointmentId: appointmentId
        });
        
        // Also update appointment history
        socketRef.current.emit('appointment_action', {
          appointmentId: appointmentId,
          action: 'video_call',
          details: {
            initiatedBy: 'doctor',
            timestamp: new Date().toISOString()
          }
        });
      }

      await initWebRTC(appointmentId);
    },
    [appointments, initWebRTC]
  );

  const sendMessage = useCallback(() => {
    if (!newMessage.trim() || !selectedAppointment) return;

    const message: ChatMessage = {
      id: `${Date.now()}-${doctorId}`,
      sender: `doctor_${doctorId}`,
      body: newMessage,
      timestamp: Date.now(),
    };

    setChatMessages((prev) => [...prev, message]);
    setNewMessage("");
  }, [newMessage, selectedAppointment, doctorId]);

  const stopVideoCall = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    if (videoRef.current) videoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;

    setCameraAccess(false);
    setShowVideoCallModal(false);
    setChatMessages([]);
    setSelectedAppointment(null);
    setMessage("Video call ended.");
  }, [selectedAppointment]);

  // Update appointment handler - Move to history
  const handleUpdateAppointment = useCallback(async (appointmentId: string) => {
    try {
      setMessage("");

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      
      const requestBody = {
        diagnosis: completionData.diagnosis,
        prescription: completionData.prescription,
        notes: completionData.notes
      };
      
      console.log('Sending completion request:', requestBody);
      
      // Call API to complete appointment and move to history
      const response = await fetch(`${apiUrl}/api/doctor-bookings/${appointmentId}/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error response:', errorData);
        throw new Error(errorData.message || 'Failed to complete appointment');
      }

      const data = await response.json();
      console.log('Success response:', data);

      if (data.success) {
        // Remove appointment from local state
        setAppointments((prev) =>
          prev.filter((appt) => appt._id !== appointmentId)
        );
        setMessage("Appointment completed and moved to history successfully");
        setShowCompletionModal(false);
        setCompletionData({ diagnosis: '', prescription: { medicines: [], instructions: '' }, notes: '' });
        
        // Update appointment history via socket
        if (socketRef.current) {
          socketRef.current.emit('appointment_action', {
            appointmentId: appointmentId,
            action: 'complete',
            details: {
              completedBy: 'doctor',
              timestamp: new Date().toISOString(),
              movedToHistory: true,
              diagnosis: completionData.diagnosis,
              prescription: completionData.prescription,
              notes: completionData.notes
            }
          });
        }
        
        // Refresh appointments to get updated list
        fetchAppointments();
      } else {
        throw new Error(data.message || 'Failed to complete appointment');
      }
    } catch (error) {
      console.error("Error completing appointment:", error);
      setMessage("Failed to complete appointment");
    }
  }, [completionData, fetchAppointments]);

  // Effects
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
    document.documentElement.classList.toggle("dark");
  };

  // Calendar component with reduced size
  const CalendarGrid = () => {
    const calendarDays = generateCalendar();

    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {currentMonth.toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={prevMonth}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentMonth(new Date())}
              className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-lg"
            >
              Today
            </button>
            <button
              onClick={nextMonth}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-0.5 mb-1">
          {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
            <div
              key={day}
              className="p-1 text-center text-xs font-medium text-gray-500 dark:text-gray-400"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {calendarDays.map((day, index) => (
            <div
              key={index}
              className={`min-h-12 p-1 border rounded-md cursor-pointer transition-all text-xs ${day.isToday
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                : "border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700"
                } ${!day.isCurrentMonth ? "opacity-40" : ""}`}
              onClick={() => setSelectedDate(day.date)}
            >
              <div className="flex justify-between items-start">
                <span
                  className={`font-medium ${day.isToday
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-900 dark:text-gray-100"
                    }`}
                >
                  {day.date.getDate()}
                </span>
                {day.appointments.length > 0 && (
                  <span className="bg-blue-500 text-white rounded-full w-3 h-3 flex items-center justify-center text-[8px]">
                    {day.appointments.length}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Appointment Card Component
  const AppointmentCard = ({
    appointment,
    showActions = true,
  }: {
    appointment: Appointment;
    showActions?: boolean;
  }) => (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 hover:shadow-md transition-shadow"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 dark:text-gray-100 text-sm">
              {getPatientName(appointment)}
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {appointment.patient?.age} years, {appointment.patient?.gender}
            </p>
          </div>
        </div>
        <div className="flex space-x-1">
          {getAppointmentTypeBadge(appointment.type)}
          {getStatusBadge(appointment.status)}
        </div>
      </div>

      <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-400">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Clock className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              {appointment.appointmentTime}
            </span>
          </div>
          {appointment.tokenNumber && (
            <div className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-md font-black text-[10px] border border-amber-200 dark:border-amber-800">
              TOKEN #{appointment.tokenNumber}
            </div>
          )}
        </div>
        <div className="flex items-center bg-gray-50 dark:bg-gray-900/50 p-1.5 rounded-md mt-1 italic">
          <FileText className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
          <span className="truncate">{appointment.reasonForVisit}</span>
        </div>
        {appointment.bookingId && (
          <div className="text-[10px] text-gray-400 mt-1 flex items-center">
            <span className="opacity-70">Ref: {appointment.bookingId}</span>
          </div>
        )}
      </div>

      {showActions && (
        <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-200 dark:border-gray-700">
          <div className="flex space-x-1">
            {appointment.status !== "confirmed" &&
              appointment.status !== "completed" && (
                <button
                  onClick={() => handleConfirm(appointment._id)}
                  className="px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600 transition-colors"
                >
                  Confirm
                </button>
              )}
            <button
              onClick={() => openCancelModal(appointment._id)}
              className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors"
            >
              Cancel
            </button>
          </div>
          <button
            onClick={() => {
              setSelectedAppointment(appointment);
              setShowDetailModal(true);
            }}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs"
          >
            Details
          </button>
        </div>
      )}
    </motion.div>
  );

  // Queue Card Component with enhanced click functionality
  const QueueCard = ({ appointment }: { appointment: QueueAppointment }) => {
    const handleCardClick = () => {
      setSelectedAppointment(appointment);
      setShowActionModal(true);
    };
    
    return (
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 hover:shadow-md transition-shadow cursor-pointer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={handleCardClick}
      >
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <span className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                {appointment.queueNumber}
              </span>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                {getPatientName(appointment)}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {appointment.patient?.age} years, {appointment.patient?.gender}
              </p>
            </div>
          </div>
          {getAppointmentTypeBadge(appointment.type)}
        </div>

        <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400 mb-3">
          <div className="flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            Scheduled: {" "}
            {new Date(appointment.appointmentDate).toLocaleTimeString()}
          </div>
          <div className="flex items-center">
            <FileText className="w-3 h-3 mr-1" />
            <span className="truncate">{appointment.reasonForVisit}</span>
          </div>
        </div>

        <div className="text-center text-xs text-blue-600 dark:text-blue-400 font-medium">
          Click for actions
        </div>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 dark:text-blue-400 mx-auto" />
          <p className="mt-4 text-gray-700 dark:text-gray-300 text-sm font-medium">
            Loading appointments...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div
        className={`min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 p-4 ${isDarkMode ? "dark" : ""
          }`}
      >
        <div className="max-w-7xl mx-auto mt-20 px-4">
          {/* Header Section - Enhanced Design */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md rounded-2xl shadow-xl p-6 mb-8 border border-white/20 dark:border-gray-700/30">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3">
                  <Stethoscope className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
                    Welcome back, {doctorName}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="flex items-center px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-xs font-bold">
                      Portal: {resolvedDoctorId.substring(0, 8)}...
                    </span>
                    <span className="flex items-center px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full text-xs font-bold">
                      Live Status
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={fetchAppointments}
                  className="px-6 py-2.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 flex items-center shadow-md transition-all duration-300 font-bold active:scale-95 group"
                >
                  <RefreshCw className="w-5 h-5 mr-2 group-hover:rotate-180 transition-transform duration-500" />
                  Sync Schedule
                </button>
                <button
                  onClick={toggleDarkMode}
                  className="px-3 py-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 flex items-center shadow-sm text-sm"
                >
                  {isDarkMode ? (
                    <Sun className="w-4 h-4 mr-1" />
                  ) : (
                    <Moon className="w-4 h-4 mr-1" />
                  )}
                  {isDarkMode ? "Light" : "Dark"}
                </button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg mt-4">
              <button
                onClick={() => setActiveTab("management")}
                className={`flex-1 py-1 px-3 rounded-md text-xs font-medium transition-all ${activeTab === "management"
                  ? "bg-white dark:bg-gray-600 shadow-sm text-gray-900 dark:text-gray-100"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
              >
                <Calendar className="w-3 h-3 inline mr-1" />
                Management
              </button>
              <button
                onClick={() => setActiveTab("queue")}
                className={`flex-1 py-1 px-3 rounded-md text-xs font-medium transition-all ${activeTab === "queue"
                  ? "bg-white dark:bg-gray-600 shadow-sm text-gray-900 dark:text-gray-100"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
              >
                <Users className="w-3 h-3 inline mr-1" />
                Queue
              </button>
            </div>
          </div>

          {message && (
            <motion.div
              className="bg-blue-50 dark:bg-blue-900 text-blue-800 dark:text-blue-200 p-3 mb-4 rounded-xl border border-blue-200 dark:border-blue-700 flex justify-between items-center text-sm"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <span>{message}</span>
              <button
                onClick={() => setMessage("")}
                className="text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-100 font-bold"
              >
                ×
              </button>
            </motion.div>
          )}

          {error && (
            <motion.div
              className="bg-red-50 dark:bg-red-900 text-red-800 dark:text-red-200 p-3 mb-4 rounded-xl border border-red-200 dark:border-red-700 text-sm"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {error}
            </motion.div>
          )}

          {/* Management Panel */}
          {activeTab === "management" && (
            <div className="space-y-4">
              <CalendarGrid />

              {/* Selected Day Appointments */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Appointments for {selectedDate.toLocaleDateString()}
                  </h2>
                  <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full text-xs">
                    {selectedDayAppointments.length} appointments
                  </span>
                </div>

                {selectedDayAppointments.length === 0 ? (
                  <div className="text-center py-6">
                    <Calendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      No appointments scheduled for this date
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {selectedDayAppointments.map((appointment) => (
                      <AppointmentCard
                        key={appointment._id}
                        appointment={appointment}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Queue Panel */}
          {activeTab === "queue" && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      Today's Patient Queue
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      Real-time appointment queue management
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-600 dark:text-gray-400">
                      Date:
                    </label>
                    <input
                      type="date"
                      value={queueDate.toISOString().split("T")[0]}
                      onChange={(e) => setQueueDate(new Date(e.target.value))}
                      className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                    />
                  </div>
                </div>

                {todaysQueue.length === 0 ? (
                  <div className="text-center py-6">
                    <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      No patients in queue for selected date
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {todaysQueue.map((queueItem) => (
                      <QueueCard key={queueItem._id} appointment={queueItem} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Patient Action Modal */}
          <AnimatePresence>
            {showActionModal && selectedAppointment && (
              <motion.div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-md w-full">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      Patient Actions
                    </h3>
                    <button
                      onClick={() => setShowActionModal(false)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-gray-100">
                          {getPatientName(selectedAppointment)}
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {selectedAppointment.patient?.age} years, {selectedAppointment.patient?.gender}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      {/* Audio Call Button */}
                      <button
                        onClick={() => {
                          handleAudioCall(selectedAppointment._id, getPatientName(selectedAppointment));
                          setShowActionModal(false);
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                      >
                        <Phone className="w-6 h-6 text-green-600 dark:text-green-400 mb-2" />
                        <span className="text-sm font-medium text-green-700 dark:text-green-300">Audio Call</span>
                      </button>
                      
                      {/* Video Call Button */}
                      <button
                        onClick={() => {
                          handleVideoCall(selectedAppointment._id, getPatientName(selectedAppointment));
                          setShowActionModal(false);
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                      >
                        <Video className="w-6 h-6 text-purple-600 dark:text-purple-400 mb-2" />
                        <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Video Call</span>
                      </button>
                      
                      {/* Message Button */}
                      <button
                        onClick={() => {
                          handleMessage(selectedAppointment._id, getPatientName(selectedAppointment));
                          setShowActionModal(false);
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                      >
                        <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-2" />
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Message</span>
                      </button>
                      
                      {/* Prescription Button */}
                      <button
                        onClick={() => {
                          window.location.href = "/e-prescription";
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors"
                      >
                        <Pill className="w-6 h-6 text-amber-600 dark:text-amber-400 mb-2" />
                        <span className="text-sm font-medium text-amber-700 dark:text-amber-300">Prescription</span>
                      </button>
                      
                      {/* Confirm Button */}
                      {selectedAppointment.status !== "confirmed" && selectedAppointment.status !== "completed" && (
                        <button
                          onClick={() => {
                            handleConfirm(selectedAppointment._id);
                            setShowActionModal(false);
                          }}
                          className="flex flex-col items-center justify-center p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors"
                        >
                          <Check className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-2" />
                          <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Confirm</span>
                        </button>
                      )}
                      
                      {/* Update Button */}
                      <button
                        onClick={() => {
                          openCompletionModal(selectedAppointment);
                          setShowActionModal(false);
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
                      >
                        <RefreshCw className="w-6 h-6 text-indigo-600 dark:text-indigo-400 mb-2" />
                        <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">Update</span>
                      </button>
                      
                      {/* Cancel Button */}
                      <button
                        onClick={() => {
                          openCancelModal(selectedAppointment._id);
                          setShowActionModal(false);
                        }}
                        className="flex flex-col items-center justify-center p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                      >
                        <X className="w-6 h-6 text-red-600 dark:text-red-400 mb-2" />
                        <span className="text-sm font-medium text-red-700 dark:text-red-300">Cancel</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Appointment Detail Modal */}
          <AnimatePresence>
            {showDetailModal && selectedAppointment && (
              <motion.div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      Appointment Details
                    </h3>
                    <button
                      onClick={() => setShowDetailModal(false)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                          Patient Information
                        </h4>
                        <div className="space-y-2">
                          <p className="text-sm">
                            <span className="font-medium">Name:</span>{" "}
                            {getPatientName(selectedAppointment)}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Age:</span>{" "}
                            {selectedAppointment.patient?.age ||
                              "Not specified"}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Gender:</span>{" "}
                            {selectedAppointment.patient?.gender ||
                              "Not specified"}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Email:</span>{" "}
                            {selectedAppointment.patient?.email ||
                              "Not specified"}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Phone:</span>{" "}
                            {selectedAppointment.patient?.phone ||
                              "Not specified"}
                          </p>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                          Appointment Details
                        </h4>
                        <div className="space-y-2">
                          <p className="text-sm">
                            <span className="font-medium">Date & Time:</span>{" "}
                            {formatDate(selectedAppointment.appointmentDate)}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Type:</span>{" "}
                            {selectedAppointment.type || "Not specified"}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Status:</span>
                            <span
                              className={`ml-1 px-2 py-0.5 rounded-full text-xs font-medium ${selectedAppointment.status === "confirmed"
                                ? "bg-green-100 dark:bg-green-700 text-green-800 dark:text-green-200"
                                : selectedAppointment.status === "pending"
                                  ? "bg-yellow-100 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-200"
                                  : selectedAppointment.status === "cancelled"
                                    ? "bg-red-100 dark:bg-red-700 text-red-800 dark:text-red-200"
                                    : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                                }`}
                            >
                              {selectedAppointment.status}
                            </span>
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Reason:</span>{" "}
                            {selectedAppointment.reasonForVisit ||
                              "Not specified"}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Payment:</span>{" "}
                            {selectedAppointment.paymentMethod} $
                            {selectedAppointment.amount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 rounded-b-xl flex justify-end space-x-3">
                    <button
                      onClick={() => setShowDetailModal(false)}
                      className="px-4 py-2 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-500"
                    >
                      Close
                    </button>
                    {selectedAppointment.status !== "confirmed" &&
                      selectedAppointment.status !== "completed" && (
                        <button
                          onClick={() => {
                            handleConfirm(selectedAppointment._id);
                            setShowDetailModal(false);
                          }}
                          className="px-4 py-2 bg-green-600 dark:bg-green-700 text-white rounded-lg hover:bg-green-700 dark:hover:bg-green-800"
                        >
                          Confirm Appointment
                        </button>
                      )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cancel Appointment Modal */}
          <AnimatePresence>
            {showCancelModal && (
              <motion.div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-md w-full">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      Cancel Appointment
                    </h3>
                  </div>
                  <div className="p-6">
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Are you sure you want to cancel this appointment? Please
                      provide a reason:
                    </p>
                    <textarea
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Reason for cancellation"
                      className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      rows={3}
                    />
                  </div>
                  <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 rounded-b-xl flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setShowCancelModal(false);
                        setAppointmentToCancel(null);
                        setCancelReason("");
                      }}
                      className="px-4 py-2 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => appointmentToCancel && handleCancel(appointmentToCancel)}
                      disabled={!cancelReason.trim()}
                      className={`px-4 py-2 text-white rounded-lg ${cancelReason.trim()
                        ? "bg-red-600 dark:bg-red-700 hover:bg-red-700 dark:hover:bg-red-800"
                        : "bg-red-400 dark:bg-red-500 cursor-not-allowed"
                        }`}
                    >
                      Confirm Cancellation
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Appointment Completion Modal */}
          <AnimatePresence>
            {showCompletionModal && selectedAppointmentForCompletion && (
              <motion.div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      Complete Appointment
                    </h3>
                    <button
                      onClick={() => setShowCompletionModal(false)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Patient: <span className="font-medium">{getPatientName(selectedAppointmentForCompletion)}</span>
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Date: <span className="font-medium">{formatDate(selectedAppointmentForCompletion.appointmentDate)}</span>
                      </p>
                    </div>

                    {/* Diagnosis */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Diagnosis
                      </label>
                      <textarea
                        value={completionData.diagnosis}
                        onChange={(e) => setCompletionData(prev => ({ ...prev, diagnosis: e.target.value }))}
                        placeholder="Enter diagnosis..."
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        rows={3}
                      />
                    </div>

                  

                    {/* Notes */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Notes
                      </label>
                      <textarea
                        value={completionData.notes}
                        onChange={(e) => setCompletionData(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Additional notes..."
                        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        rows={3}
                      />
                    </div>
                  </div>
                  <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 rounded-b-xl flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setShowCompletionModal(false);
                        setCompletionData({ diagnosis: '', prescription: { medicines: [], instructions: '' }, notes: '' });
                      }}
                      className="px-4 py-2 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => selectedAppointmentForCompletion && handleUpdateAppointment(selectedAppointmentForCompletion._id)}
                      className="px-4 py-2 bg-green-600 dark:bg-green-700 text-white rounded-lg hover:bg-green-700 dark:hover:bg-green-800"
                    >
                      Complete Appointment
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Video Call Modal */}
          <AnimatePresence>
            {showVideoCallModal && (
              <motion.div
                className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50"
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-6xl h-5/6 flex flex-col">
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      Video Consultation
                    </h3>
                    <div className="flex items-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium mr-2 ${callStatus === "connected"
                          ? "bg-green-100 dark:bg-green-700 text-green-800 dark:text-green-200"
                          : callStatus === "connecting"
                            ? "bg-yellow-100 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-200"
                            : "bg-red-100 dark:bg-red-700 text-red-800 dark:text-red-200"
                          }`}
                      >
                        {callStatus.toUpperCase()}
                      </span>
                      <button
                        onClick={stopVideoCall}
                        className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col md:flex-row p-4 gap-4">
                    {/* Video Section */}
                    <div className="flex-1 flex flex-col gap-4">
                      <div className="flex-1 bg-black rounded-lg overflow-hidden relative">
                        <video
                          ref={remoteVideoRef}
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        {callStatus === "connecting" && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                            <div className="text-white text-center">
                              <Loader2 className="h-12 w-12 animate-spin mx-auto mb-2" />
                              <p>Connecting to patient...</p>
                            </div>
                          </div>
                        )}
                        {cameraError && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                            <div className="text-white text-center">
                              <AlertCircle className="h-12 w-12 mx-auto mb-2" />
                              <p>{cameraError}</p>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="h-32 bg-gray-800 rounded-lg overflow-hidden">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex justify-center space-x-4">
                        <button
                          onClick={stopVideoCall}
                          className="p-3 bg-red-500 dark:bg-red-600 text-white rounded-full hover:bg-red-600 dark:hover:bg-red-700"
                        >
                          <X className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                    {/* Chat Section */}
                    <div className="w-full md:w-80 bg-gray-50 dark:bg-gray-700 rounded-lg flex flex-col">
                      <div className="p-3 border-b border-gray-200 dark:border-gray-600">
                        <h4 className="font-medium text-gray-900 dark:text-gray-100">
                          Chat
                        </h4>
                      </div>
                      <div
                        ref={chatContainerRef}
                        className="flex-1 p-3 overflow-y-auto"
                      >
                        {chatMessages.length === 0 ? (
                          <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                            No messages yet
                          </p>
                        ) : (
                          chatMessages.map((msg) => (
                            <div
                              key={msg.id}
                              className={`mb-3 ${msg.sender === `doctor_${doctorId}`
                                ? "text-right"
                                : ""
                                }`}
                            >
                              <div
                                className={`inline-block p-2 rounded-lg ${msg.sender === `doctor_${doctorId}`
                                  ? "bg-blue-100 dark:bg-blue-600 text-blue-900 dark:text-blue-100"
                                  : "bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-100"
                                  }`}
                              >
                                <p className="text-sm">{msg.body}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {new Date(msg.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      <div className="p-3 border-t border-gray-200 dark:border-gray-600">
                        <div className="flex">
                          <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyPress={(e) =>
                              e.key === "Enter" && sendMessage()
                            }
                            placeholder="Type a message..."
                            className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-l-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                          />
                          <button
                            onClick={sendMessage}
                            className="px-4 bg-blue-600 dark:bg-blue-700 text-white rounded-r-lg hover:bg-blue-700 dark:hover:bg-blue-800"
                          >
                            <Send className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 rounded-b-xl flex justify-between">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Secure video consultation
                    </p>
                    <button
                      onClick={stopVideoCall}
                      className="px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-800"
                    >
                      End Call
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AppointmentsRecive;
