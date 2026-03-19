import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, User, CheckCircle, MessageSquare, QrCode, Video, Stethoscope, Brain, Building, Search, ArrowLeft, Download, Home, Users, Phone, Mail, FileText, Share2, Printer, Eye, X, Filter, MoreVertical, Bell, Star, Camera, RefreshCw, AlertCircle, Pill, Activity, Heart, CalendarClock, BellRing, Repeat, Plus, Trash2, Edit, Zap, TrendingUp, AlertTriangle as WarningIcon } from 'lucide-react';
import { Link } from "react-router-dom";
import axios from 'axios';
import { getProfile } from '../services/authService';
import aiReminderService, { AIAnalysis, SmartReminder, PatientInsights } from '../../../services/aiReminderService.ts';

interface Appointment {
  _id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  category: 'doctor' | 'mental-health' | 'chatbot';
  date: string;
  timePeriod: string;
  type: 'in-person' | 'virtual';
  status: 'confirmed' | 'completed' | 'cancelled' | 'pending';
  patient: {
    name: string;
    phone: string;
    address?: string;
    notes?: string;
  };
  payment: {
    method: string;
    amount: number;
    status: string;
    transactionId?: string;
  };
  qrCode?: string;
  bookingMethod:   'direct-doctor' | 'mental-health-platform' | 'chatbot-referral';
  location: {
    name: string;
    type: 'personal-clinic' | 'home-visit' | 'virtual';
    address?: string;
  };
  bookingId?: string;
}

// New interfaces for reminder system
interface MedicineReminder {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  times: string[];
  startDate: string;
  endDate?: string;
  status: 'active' | 'paused' | 'completed';
  instructions?: string;
  stock?: number;
  refillReminder?: boolean;
  refillThreshold?: number;
  prescribedBy?: string;
  appointmentId?: string;
}

interface HealthCheckupSchedule {
  id: string;
  checkupType: string;
  description: string;
  frequency: 'monthly' | 'quarterly' | 'half-yearly' | 'yearly' | 'one-time';
  lastDone?: string;
  nextDue: string;
  status: 'upcoming' | 'overdue' | 'completed' | 'scheduled';
  doctorName?: string;
  location?: string;
  instructions?: string;
  appointmentId?: string;
  reminderDays: number[]; // Days before to remind
}

interface AppointmentReminder {
  id: string;
  appointmentId: string;
  reminderTime: string; // When to remind (e.g., "1 day before", "2 hours before")
  reminderMethod: 'push' | 'email' | 'sms' | 'all';
  status: 'pending' | 'sent' | 'acknowledged';
  sentAt?: string;
}

// Generate booking ID function
const generateBookingId = (): string => {
  return "BK" + Math.random().toString(36).substr(2, 9).toUpperCase();
};

// Helper function to convert time string to 24-hour format
// Handles multiple formats:
//   "10:00 AM"       → 12-hour with AM/PM
//   "10:00 AM - 11:00 AM" → 12-hour range
//   "10:00"          → already 24-hour
//   "10:00-11:00"    → 24-hour range (from backend DoctorBooking)
const convertTo24Hour = (timeStr: string): string => {
  try {
    if (!timeStr || typeof timeStr !== 'string') return '00:00';

    // Trim the input
    const trimmed = timeStr.trim();

    // Check if it contains AM or PM (12-hour format)
    const hasAmPm = /am|pm/i.test(trimmed);

    if (hasAmPm) {
      // 12-hour format: "10:00 AM" or "2:30 PM"
      const [time, modifier] = trimmed.split(' ');
      if (!time || !modifier) return '00:00';

      let [hours, minutes] = time.split(':');
      if (!hours || !minutes) return '00:00';

      let hoursNum = parseInt(hours, 10);

      if (modifier.toUpperCase() === 'PM' && hoursNum !== 12) {
        hoursNum += 12;
      } else if (modifier.toUpperCase() === 'AM' && hoursNum === 12) {
        hoursNum = 0;
      }

      return `${hoursNum.toString().padStart(2, '0')}:${minutes}`;
    } else {
      // Already 24-hour format: "10:00" or "10:00-11:00" or "14:30"
      // Extract just the HH:MM part (handles ranges with dash)
      const match = trimmed.match(/^(\d{1,2}):(\d{2})/);
      if (match) {
        const hours = parseInt(match[1], 10);
        const minutes = match[2];
        return `${hours.toString().padStart(2, '0')}:${minutes}`;
      }
      return '00:00';
    }
  } catch (error) {
    console.error('Error converting time to 24-hour format:', error, timeStr);
    return '00:00';
  }
};

const AppointmentManagement: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [selectedCategory, setSelectedCategory] = useState<'all'  | 'doctor' | 'mental-health' | 'chatbot'>('all');
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [messageContent, setMessageContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [patientPhone, setPatientPhone] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'doctor' | 'specialty'>('date');

  // New state for reminder system
  const [showReminderPanel, setShowReminderPanel] = useState(false);
  const [activeReminderTab, setActiveReminderTab] = useState<'medicines' | 'appointments' | 'checkups'>('appointments');

  // AI Reminder state
  const [smartReminders, setSmartReminders] = useState<SmartReminder[]>([]);
  const [aiInsights, setAiInsights] = useState<PatientInsights | null>(null);
  const [aiServiceAvailable, setAiServiceAvailable] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);

  // Medicine reminders state
  const [medicineReminders, setMedicineReminders] = useState<MedicineReminder[]>([
    {
      id: 'med1',
      medicineName: 'Amoxicillin',
      dosage: '500mg',
      frequency: 'daily',
      times: ['08:00', '20:00'],
      startDate: '2024-01-15',
      endDate: '2024-02-15',
      status: 'active',
      instructions: 'Take with food',
      stock: 20,
      refillReminder: true,
      refillThreshold: 5,
      prescribedBy: 'Dr. Sarah Johnson'
    },
    {
      id: 'med2',
      medicineName: 'Lisinopril',
      dosage: '10mg',
      frequency: 'daily',
      times: ['09:00'],
      startDate: '2024-01-01',
      status: 'active',
      instructions: 'Take in morning',
      stock: 15,
      refillReminder: true,
      refillThreshold: 7,
      prescribedBy: 'Dr. Michael Chen'
    },
    {
      id: 'med3',
      medicineName: 'Metformin',
      dosage: '850mg',
      frequency: 'daily',
      times: ['08:00', '13:00', '19:00'],
      startDate: '2024-02-01',
      status: 'active',
      instructions: 'Take with meals',
      stock: 45,
      refillReminder: true,
      refillThreshold: 10,
      prescribedBy: 'Dr. Emily Rodriguez'
    }
  ]);

  // Health checkup schedules state
  const [checkupSchedules, setCheckupSchedules] = useState<HealthCheckupSchedule[]>([
    {
      id: 'check1',
      checkupType: 'Annual Physical Examination',
      description: 'Comprehensive annual health checkup',
      frequency: 'yearly',
      lastDone: '2023-03-15',
      nextDue: '2024-03-15',
      status: 'upcoming',
      doctorName: 'Dr. James Wilson',
      location: 'City General Hospital',
      instructions: 'Fast for 12 hours before blood work',
      reminderDays: [7, 1]
    },
    {
      id: 'check2',
      checkupType: 'Blood Pressure Monitoring',
      description: 'Regular BP check',
      frequency: 'monthly',
      lastDone: '2024-02-10',
      nextDue: '2024-03-10',
      status: 'upcoming',
      doctorName: 'Dr. Lisa Brown',
      location: 'Heart Care Clinic',
      reminderDays: [3, 1]
    },
    {
      id: 'check3',
      checkupType: 'Diabetes Screening',
      description: 'HbA1c and blood glucose test',
      frequency: 'quarterly',
      lastDone: '2023-12-05',
      nextDue: '2024-03-05',
      status: 'overdue',
      doctorName: 'Dr. Robert Taylor',
      location: 'Diabetes Care Center',
      instructions: 'Fast for 8 hours before test',
      reminderDays: [5, 2, 1]
    }
  ]);

  // Appointment reminders state
  const [appointmentReminders, setAppointmentReminders] = useState<AppointmentReminder[]>([]);

  // New state for adding/editing reminders
  const [showAddMedicineModal, setShowAddMedicineModal] = useState(false);
  const [showAddCheckupModal, setShowAddCheckupModal] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<MedicineReminder | null>(null);
  const [editingCheckup, setEditingCheckup] = useState<HealthCheckupSchedule | null>(null);

  // New medicine form state
  const [medicineForm, setMedicineForm] = useState<Partial<MedicineReminder>>({
    medicineName: '',
    dosage: '',
    frequency: 'daily',
    times: ['09:00'],
    startDate: new Date().toISOString().split('T')[0],
    status: 'active',
    instructions: '',
    stock: 30,
    refillReminder: true,
    refillThreshold: 5
  });

  // New checkup form state
  const [checkupForm, setCheckupForm] = useState<Partial<HealthCheckupSchedule>>({
    checkupType: '',
    description: '',
    frequency: 'yearly',
    nextDue: '',
    status: 'scheduled',
    reminderDays: [7, 1]
  });

  // Generate QR code data only for in-person appointments
  const generateQRCodeData = (appointment: Appointment): string => {
    const qrData = {
      appointmentId: appointment._id,
      bookingId: appointment.bookingId,
      doctorName: appointment.doctorName,
      patientName: appointment.patient.name,
      date: appointment.date,
      time: appointment.timePeriod,
      location: appointment.location.name,
      type: appointment.type
    };
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify(qrData))}`;
  };

  // Helper function to check if appointment is upcoming
  const isAppointmentUpcoming = (appointment: Appointment): boolean => {
    try {
      // Guard: if date or timePeriod is missing, cannot be upcoming
      if (!appointment?.date || !appointment?.timePeriod) return false;
      if (!appointment?.status) return false;

      const timeStart = appointment.timePeriod.split(' - ')[0];
      const time24Hour = convertTo24Hour(timeStart);
      const appointmentDateTime = new Date(`${appointment.date}T${time24Hour}:00`);
      const now = new Date();

      // Guard: invalid date
      if (isNaN(appointmentDateTime.getTime())) return false;

      return appointmentDateTime > now && appointment.status === 'confirmed';
    } catch (error) {
      console.error('Error checking if appointment is upcoming:', error, appointment);
      return false;
    }
  };

  // Helper function to check if appointment is past
  const isAppointmentPast = (appointment: Appointment): boolean => {
    try {
      // Guard: if status is missing, check by date only
      if (!appointment?.status) return false;
      if (appointment.status === 'cancelled') return false;
      if (appointment.status === 'completed') return true;

      // Guard: if date or timePeriod is missing, treat as past
      if (!appointment?.date || !appointment?.timePeriod) return true;

      const timeStart = appointment.timePeriod.split(' - ')[0];
      const time24Hour = convertTo24Hour(timeStart);
      const appointmentDateTime = new Date(`${appointment.date}T${time24Hour}:00`);
      const now = new Date();

      // Guard: invalid date
      if (isNaN(appointmentDateTime.getTime())) return true;

      return appointmentDateTime <= now;
    } catch (error) {
      console.error('Error checking if appointment is past:', error, appointment);
      return false;
    }
  };

  // Fetch patient profile to get phone number
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getProfile();
        if (response.data && response.data.phone) {
          setPatientPhone(response.data.phone);
        } else {
          setError("Patient profile not found or phone number missing.");
          setLoading(false);
        }
      } catch (err: any) {
        console.error("Error fetching patient profile:", err);
        setError("Please login to view your appointments.");
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Fetch real appointments from database
  const fetchRealAppointments = async (phone: string) => {
    try {
      setLoading(true);
      setError(null);

      const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      const response = await axios.get(`${BASE_URL.replace(/\/+$/, '')}/api/appointments-sync/patient/${phone}`);

      if (response.data && response.data.success) {
        const dbAppointments = response.data.data.map((app: any) => {
          // Normalize fields that may be missing from different booking sources
          const normalized = {
            ...app,
            // Ensure status always has a valid value
            status: app.status || 'confirmed',
            // Ensure doctorName always exists
            doctorName: app.doctorName || app.doctor?.name || 'Unknown Doctor',
            // Ensure specialty always exists
            specialty: app.specialty || app.doctor?.specialization || 'General',
            // Ensure date always exists (DoctorBooking uses appointmentDate)
            date: app.date || (app.appointmentDate ? new Date(app.appointmentDate).toISOString().split('T')[0] : ''),
            // Ensure timePeriod always exists (DoctorBooking uses appointmentTime)
            timePeriod: app.timePeriod || app.appointmentTime || '',
            // Ensure location always exists
            location: app.location || { name: app.clinicName || 'Clinic', type: 'clinic', address: '' },
            // Ensure patient always exists
            patient: app.patient || { name: 'Patient', phone: '', address: '' },
            // Ensure payment always exists
            payment: app.payment || { method: 'cash', amount: 0, status: 'completed' },
            // Ensure category always exists
            category: app.category || 'doctor',
            // Ensure type always exists
            type: app.type || 'in-person',
          };
          // Generate QR only for in-person appointments with valid location
          if (normalized.type === 'in-person' && !normalized.qrCode && normalized.location?.name) {
            normalized.qrCode = generateQRCodeData(normalized);
          }
          return normalized;
        });

        setAppointments(dbAppointments);
        localStorage.setItem('userAppointments', JSON.stringify(dbAppointments));
      }
    } catch (err: any) {
      console.error("Error fetching appointments:", err);
      setError("Failed to sync with database. Showing cached data if available.");

      const stored = localStorage.getItem('userAppointments');
      if (stored) {
        setAppointments(JSON.parse(stored));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (patientPhone) {
      fetchRealAppointments(patientPhone);
    }
  }, [patientPhone]);

  // New useEffect to generate appointment reminders
  useEffect(() => {
    if (appointments.length > 0) {
      // Use a Map to ensure unique appointment IDs
      const uniqueAppointmentsMap = new Map();
      appointments.forEach(app => {
        if (app._id && app.status === 'confirmed') {
          uniqueAppointmentsMap.set(app._id, app);
        }
      });

      const reminders = Array.from(uniqueAppointmentsMap.values()).map(app => ({
        id: `reminder-${app._id}`,
        appointmentId: app._id,
        reminderTime: '1 day before',
        reminderMethod: 'all' as const,
        status: 'pending' as const
      }));
      setAppointmentReminders(reminders);
    }
  }, [appointments]);

  // AI Service Health Check
  useEffect(() => {
    const checkAIService = async () => {
      try {
        const isAvailable = await aiReminderService.checkServiceHealth();
        setAiServiceAvailable(isAvailable);
        if (isAvailable && patientPhone) {
          await loadAIData();
        }
      } catch (error) {
        console.error('AI service health check failed:', error);
        setAiServiceAvailable(false);
      }
    };

    checkAIService();
  }, [patientPhone]);

  // Load AI data
  const loadAIData = async () => {
    if (!patientPhone || !aiServiceAvailable) return;

    try {
      setLoadingAI(true);

      // Get upcoming smart reminders
      const remindersData = await aiReminderService.getUpcomingReminders(patientPhone, 48);
      setSmartReminders(remindersData.reminders);

      // Get patient insights
      const insightsData = await aiReminderService.getPatientInsights(patientPhone);
      setAiInsights(insightsData);

    } catch (error) {
      console.error('Error loading AI data:', error);
    } finally {
      setLoadingAI(false);
    }
  };

  // Create AI reminder for appointment
  const createAIReminder = async (appointment: Appointment) => {
    if (!patientPhone || !aiServiceAvailable) return;

    try {
      setLoadingAI(true);

      const reminderResponse = await aiReminderService.createSmartReminder(
        appointment,
        patientPhone
      );

      // Refresh reminders
      await loadAIData();

      alert(`✅ AI Reminder Created: ${reminderResponse.message}\n\nRisk Level: ${aiReminderService.getRiskLevelText(reminderResponse.ai_analysis.predicted_no_show_probability)}\n\nRecommendations:\n${reminderResponse.recommendations.map(r => `• ${r}`).join('\n')}`);

    } catch (error: any) {
      console.error('Error creating AI reminder:', error);
      alert(`❌ Failed to create AI reminder: ${error.message}`);
    } finally {
      setLoadingAI(false);
    }
  };

  // Analyze medicine with AI
  const analyzeMedicineWithAI = async (medicine: MedicineReminder) => {
    if (!patientPhone || !aiServiceAvailable) return;

    try {
      setLoadingAI(true);

      const analysis = await aiReminderService.analyzeMedicineAdherence(
        medicine,
        patientPhone
      );

      alert(`🧠 AI Medicine Analysis\n\nAdherence Risk: ${(analysis.adherence_risk_score * 100).toFixed(1)}%\nOptimal Frequency: ${analysis.optimal_reminder_frequency}\n\nPersonalized Tips:\n${analysis.personalized_tips.map(tip => `• ${tip}`).join('\n')}`);

    } catch (error: any) {
      console.error('Error analyzing medicine:', error);
      alert(`❌ Failed to analyze medicine: ${error.message}`);
    } finally {
      setLoadingAI(false);
    }
  };

  // Update reminder status
  const updateReminderStatus = async (reminderId: string, status: string) => {
    if (!aiServiceAvailable) return;

    try {
      await aiReminderService.updateReminderStatus(reminderId, status);
      await loadAIData(); // Refresh data
    } catch (error: any) {
      console.error('Error updating reminder status:', error);
      alert(`❌ Failed to update reminder: ${error.message}`);
    }
  };

  // Filter and sort appointments
  const filteredAppointments = appointments
    .filter((appointment) => {
      const isUpcoming = activeTab === 'upcoming' && isAppointmentUpcoming(appointment);
      const isPast = activeTab === 'past' && isAppointmentPast(appointment);
      const isCancelled = activeTab === 'cancelled' && (appointment.status || '').toLowerCase() === 'cancelled';

      const categoryMatch = selectedCategory === 'all' || appointment.category === selectedCategory;

      // Safe search: use optional chaining + fallback empty string to avoid toLowerCase() on undefined
      const lowerSearch = searchTerm.toLowerCase();
      const searchMatch = !searchTerm ||
        (appointment.doctorName || '').toLowerCase().includes(lowerSearch) ||
        (appointment.specialty || '').toLowerCase().includes(lowerSearch) ||
        (appointment.location?.name || '').toLowerCase().includes(lowerSearch);

      return (isUpcoming || isPast || isCancelled) && categoryMatch && searchMatch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'doctor':
          return (a.doctorName || '').localeCompare(b.doctorName || '');
        case 'specialty':
          return (a.specialty || '').localeCompare(b.specialty || '');
        case 'date':
        default:
          if (activeTab === 'upcoming') {
            return new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime();
          } else {
            return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
          }
      }
    });

  // Count functions for stats
  const getUpcomingCount = () => {
    return appointments.filter(isAppointmentUpcoming).length;
  };

  const getPastCount = () => {
    return appointments.filter(isAppointmentPast).length;
  };

  const getCancelledCount = () => {
    return appointments.filter(a => a.status === 'cancelled').length;
  };

  // New functions for medicine reminders
  const getUpcomingMedicines = () => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

    return medicineReminders
      .filter(med => med.status === 'active')
      .map(med => {
        const nextDose = med.times.find(time => time > currentTimeString) || med.times[0];
        return {
          ...med,
          nextDose,
          timeUntil: getTimeUntilDose(nextDose)
        };
      })
      .sort((a, b) => (a.nextDose || '').localeCompare(b.nextDose || ''));
  };

  const getTimeUntilDose = (doseTime: string): string => {
    const now = new Date();
    const [hours, minutes] = doseTime.split(':').map(Number);
    const doseDateTime = new Date();
    doseDateTime.setHours(hours, minutes, 0);

    if (doseDateTime < now) {
      doseDateTime.setDate(doseDateTime.getDate() + 1);
    }

    const diffMs = doseDateTime.getTime() - now.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffHrs > 0) {
      return `in ${diffHrs}h ${diffMins}m`;
    } else {
      return `in ${diffMins}m`;
    }
  };

  const handleTakeMedicine = (medicineId: string) => {
    setMedicineReminders(prev =>
      prev.map(med => {
        if (med.id === medicineId && med.stock) {
          const newStock = med.stock - 1;
          if (newStock <= (med.refillThreshold || 0) && med.refillReminder) {
            alert(`⚠️ Low stock alert: ${med.medicineName} - Only ${newStock} doses remaining. Please refill soon.`);
          }
          return { ...med, stock: newStock };
        }
        return med;
      })
    );
  };

  const handleDeleteMedicine = (medicineId: string) => {
    if (window.confirm('Are you sure you want to delete this medicine reminder?')) {
      setMedicineReminders(prev => prev.filter(med => med.id !== medicineId));
    }
  };

  const handleAddMedicine = () => {
    if (!medicineForm.medicineName || !medicineForm.dosage || !medicineForm.times?.length) {
      alert('Please fill all required fields');
      return;
    }

    const newMedicine: MedicineReminder = {
      id: `med${Date.now()}`,
      medicineName: medicineForm.medicineName,
      dosage: medicineForm.dosage,
      frequency: medicineForm.frequency as any,
      times: medicineForm.times,
      startDate: medicineForm.startDate || new Date().toISOString().split('T')[0],
      endDate: medicineForm.endDate,
      status: 'active',
      instructions: medicineForm.instructions,
      stock: medicineForm.stock,
      refillReminder: medicineForm.refillReminder,
      refillThreshold: medicineForm.refillThreshold,
      prescribedBy: medicineForm.prescribedBy
    };

    setMedicineReminders(prev => [...prev, newMedicine]);
    setShowAddMedicineModal(false);
    setMedicineForm({
      medicineName: '',
      dosage: '',
      frequency: 'daily',
      times: ['09:00'],
      startDate: new Date().toISOString().split('T')[0],
      status: 'active',
      instructions: '',
      stock: 30,
      refillReminder: true,
      refillThreshold: 5
    });
  };

  // New functions for health checkups
  const getOverdueCheckups = () => {
    const today = new Date().toISOString().split('T')[0];
    return checkupSchedules.filter(c => c.nextDue < today && c.status !== 'completed');
  };

  const getUpcomingCheckups = () => {
    const today = new Date().toISOString().split('T')[0];
    return checkupSchedules.filter(c => c.nextDue >= today && c.status !== 'completed');
  };

  const handleAddCheckup = () => {
    if (!checkupForm.checkupType || !checkupForm.nextDue) {
      alert('Please fill all required fields');
      return;
    }

    const newCheckup: HealthCheckupSchedule = {
      id: `check${Date.now()}`,
      checkupType: checkupForm.checkupType,
      description: checkupForm.description || '',
      frequency: checkupForm.frequency as any,
      nextDue: checkupForm.nextDue,
      status: 'scheduled',
      doctorName: checkupForm.doctorName,
      location: checkupForm.location,
      instructions: checkupForm.instructions,
      reminderDays: checkupForm.reminderDays || [7, 1]
    };

    setCheckupSchedules(prev => [...prev, newCheckup]);
    setShowAddCheckupModal(false);
    setCheckupForm({
      checkupType: '',
      description: '',
      frequency: 'yearly',
      nextDue: '',
      status: 'scheduled',
      reminderDays: [7, 1]
    });
  };

  const handleCompleteCheckup = (checkupId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setCheckupSchedules(prev =>
      prev.map(c => {
        if (c.id === checkupId) {
          let nextDue = '';
          const currentDate = new Date(today);

          switch (c.frequency) {
            case 'monthly':
              currentDate.setMonth(currentDate.getMonth() + 1);
              break;
            case 'quarterly':
              currentDate.setMonth(currentDate.getMonth() + 3);
              break;
            case 'half-yearly':
              currentDate.setMonth(currentDate.getMonth() + 6);
              break;
            case 'yearly':
              currentDate.setFullYear(currentDate.getFullYear() + 1);
              break;
            default:
              currentDate.setMonth(currentDate.getMonth() + 1);
          }

          nextDue = currentDate.toISOString().split('T')[0];

          return {
            ...c,
            lastDone: today,
            nextDue,
            status: 'scheduled'
          };
        }
        return c;
      })
    );
    alert('Checkup marked as completed! Next checkup scheduled.');
  };

  const handleDeleteCheckup = (checkupId: string) => {
    if (window.confirm('Are you sure you want to delete this checkup schedule?')) {
      setCheckupSchedules(prev => prev.filter(c => c.id !== checkupId));
    }
  };

  // Handle actions
  const handleReschedule = async (appointment: Appointment) => {
    alert(`Rescheduling appointment with ${appointment.doctorName}`);
  };

  const handleCancel = async (appointment: Appointment) => {
    if (window.confirm(`Are you sure you want to cancel your appointment with ${appointment.doctorName}?`)) {
      try {
        const updatedAppointment = { ...appointment, status: 'cancelled' as const };

        setAppointments((prev) =>
          prev.map((a) => (a._id === appointment._id ? updatedAppointment : a))
        );

        const storedAppointments = JSON.parse(localStorage.getItem('userAppointments') || '[]');
        const updatedStoredAppointments = storedAppointments.map((a: Appointment) =>
          a._id === appointment._id ? updatedAppointment : a
        );
        localStorage.setItem('userAppointments', JSON.stringify(updatedStoredAppointments));

        alert('Appointment cancelled successfully.');
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        alert('Failed to cancel appointment. Please try again.');
      }
    }
  };

  const handleSendMessage = async () => {
    if (!selectedAppointment) return;
    try {
      setTimeout(() => {
        setShowMessageModal(false);
        setMessageContent('');
        alert('Message sent successfully.');
      }, 1000);
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  const handleShowQRCode = (appointment: Appointment) => {
    if (appointment.type === 'virtual') {
      alert('QR code is only available for in-person appointments');
      return;
    }
    setSelectedAppointment(appointment);
    setShowQRModal(true);
  };

  const handleDownloadQR = (appointment: Appointment) => {
    if (!appointment.qrCode) return;

    const link = document.createElement('a');
    link.href = appointment.qrCode;
    link.download = `appointment-qr-${appointment._id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareQR = async (appointment: Appointment) => {
    if (!appointment.qrCode) return;

    if (navigator.share) {
      try {
        const response = await fetch(appointment.qrCode);
        const blob = await response.blob();
        const file = new File([blob], `appointment-qr-${appointment._id}.png`, { type: 'image/png' });

        await navigator.share({
          title: `Appointment QR Code - ${appointment.doctorName}`,
          text: `Appointment with ${appointment.doctorName} on ${appointment.date} at ${appointment.timePeriod}`,
          files: [file]
        });
      } catch (error) {
        console.error('Error sharing QR code:', error);
        alert('Failed to share QR code. You can download it instead.');
      }
    } else {
      alert('Web Share API not supported in your browser. You can download the QR code instead.');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
   
      case 'doctor': return <Stethoscope className="w-4 h-4" />;
      case 'mental-health': return <Brain className="w-4 h-4" />;
      case 'chatbot': return <MessageSquare className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const getLocationIcon = (locationType: string) => {
    switch (locationType) {
    
      case 'clinic': return <Users className="w-4 h-4" />;
      case 'personal-clinic': return <Home className="w-4 h-4" />;
      case 'home-visit': return <MapPin className="w-4 h-4" />;
      case 'virtual': return <Video className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  const getBookingMethodText = (method: string) => {
    switch (method) {
     
      case 'direct-doctor': return 'Direct Doctor';
      case 'mental-health-platform': return 'Mental Health Platform';
      case 'chatbot-referral': return 'Chatbot Referral';
      default: return method;
    }
  };

  const getLocationTypeText = (type: string) => {
    switch (type) {
    
      case 'clinic': return 'Medical Clinic';
      case 'personal-clinic': return 'Private Clinic';
      case 'home-visit': return 'Home Visit';
      case 'virtual': return 'Virtual Consultation';
      default: return type;
    }
  };

  const getDaysUntilAppointment = (date: string, timePeriod: string): string => {
    try {
      const timeStart = timePeriod.split(' - ')[0];
      const time24Hour = convertTo24Hour(timeStart);
      const appointmentDateTime = new Date(`${date}T${time24Hour}:00`);
      const now = new Date();
      const timeDiff = appointmentDateTime.getTime() - now.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

      if (daysDiff === 0) {
        const hoursDiff = Math.ceil(timeDiff / (1000 * 3600));
        if (hoursDiff <= 0) return 'Today';
        return `In ${hoursDiff} hour${hoursDiff !== 1 ? 's' : ''}`;
      }
      if (daysDiff === 1) return 'Tomorrow';
      if (daysDiff > 1) return `In ${daysDiff} days`;
      if (daysDiff === -1) return 'Yesterday';
      if (daysDiff < -1) return `${Math.abs(daysDiff)} days ago`;
      return 'Today';
    } catch (error) {
      console.error('Error calculating days until appointment:', error);
      return 'Date error';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Category configuration
  const categories = [
    { id: 'all', name: 'All Appointments', icon: Calendar, color: 'bg-gradient-to-r from-gray-500 to-gray-600', count: appointments.length },
    { id: 'doctor', name: 'Doctor Consultations', icon: Stethoscope, color: 'bg-gradient-to-r from-green-500 to-green-600', count: appointments.filter(a => a.category === 'doctor').length },
    { id: 'mental-health', name: 'Mental Health', icon: Brain, color: 'bg-gradient-to-r from-purple-500 to-purple-600', count: appointments.filter(a => a.category === 'mental-health').length },
    { id: 'chatbot', name: 'Chatbot Referrals', icon: MessageSquare, color: 'bg-gradient-to-r from-orange-500 to-orange-600', count: appointments.filter(a => a.category === 'chatbot').length }
  ];

  if (loading && !appointments.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Syncing your medical records...</p>
          <p className="text-gray-500 text-sm">Fetching real-time data from MediNet servers</p>
        </div>
      </div>
    );
  }

  if (error && !appointments.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sync Error</h2>
          <p className="text-gray-600 mb-8">{error}</p>
          <div className="flex flex-col gap-3">
            <Link
              to="/login"
              className="py-3 px-6 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              Login Now
            </Link>
            <button
              onClick={() => window.location.reload()}
              className="py-3 px-6 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
            >
              Retry Sync
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Enhanced Header with Reminder Toggle */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-center space-x-4">
              <Link
                to="/patient-profile"
                className="flex items-center text-gray-600 hover:text-gray-900 transition-all duration-200 p-3 rounded-2xl hover:bg-gray-100 group"
              >
                <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                <span className="font-medium">Back to Profile</span>
              </Link>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  My Appointments
                </h1>
                <div className="flex items-center mt-1 text-sm text-gray-500">
                  <RefreshCw className={`w-3 h-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
                  {loading ? 'Syncing...' : 'Real-time sync active'}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              {/* AI Assistant Button */}
              {aiServiceAvailable && (
                <button
                  onClick={() => setShowAIPanel(!showAIPanel)}
                  className={`relative px-6 py-3 rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center group ${showAIPanel
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-purple-500'
                    }`}
                >
                  <Zap className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                  AI Assistant
                  {smartReminders.length > 0 && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-purple-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                      {smartReminders.length}
                    </span>
                  )}
                </button>
              )}

              {/* Reminder Toggle Button */}
              <button
                onClick={() => setShowReminderPanel(!showReminderPanel)}
                className={`relative px-6 py-3 rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center group ${showReminderPanel
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                  : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-orange-500'
                  }`}
              >
                <BellRing className="w-5 h-5 mr-2 group-hover:animate-bounce" />
                Reminders
                {(medicineReminders.filter(m => m.status === 'active').length > 0 || getOverdueCheckups().length > 0) && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                    {medicineReminders.filter(m => m.status === 'active').length + getOverdueCheckups().length}
                  </span>
                )}
              </button>

              <div className="relative flex-1 lg:flex-none">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search doctors, specialties, locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full lg:w-80 pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200"
                />
              </div>
              <button
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center group"
                onClick={() => (window.location.href = "/medical-booking")}
              >
                <Calendar className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                New Appointment
              </button>

              <button
                className="bg-white border-2 border-gray-200 hover:border-blue-500 text-gray-700 px-4 py-3 rounded-2xl font-semibold shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center group text-sm"
                onClick={() => patientPhone && fetchRealAppointments(patientPhone)}
                title="Force refresh from database"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Sync
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* AI Assistant Panel */}
        {showAIPanel && aiServiceAvailable && (
          <div className="mb-8 bg-white rounded-3xl shadow-2xl border-2 border-purple-200 overflow-hidden animate-slideDown">
            {/* AI Header */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold flex items-center">
                  <Zap className="w-6 h-6 mr-3" />
                  AI Health Assistant
                </h2>
                <button
                  onClick={() => setShowAIPanel(false)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* AI Status */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse mr-2"></div>
                  <span className="text-sm">AI Service Active</span>
                </div>
                {aiInsights && (
                  <div className="text-sm">
                    Average No-Show Risk: {(aiInsights.average_no_show_risk * 100).toFixed(1)}%
                  </div>
                )}
              </div>
            </div>

            {/* AI Content */}
            <div className="p-6 max-h-96 overflow-y-auto">
              {loadingAI ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-600 border-t-transparent"></div>
                  <span className="ml-3 text-gray-600">AI is analyzing your health data...</span>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* AI Insights */}
                  {aiInsights && (
                    <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                        Your Health Insights
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">{aiInsights.total_reminders}</div>
                          <div className="text-sm text-gray-600">Total Reminders</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600">{aiInsights.high_risk_appointments}</div>
                          <div className="text-sm text-gray-600">High Risk</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">{(aiInsights.average_no_show_risk * 100).toFixed(0)}%</div>
                          <div className="text-sm text-gray-600">Avg Risk</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">{aiInsights.most_common_appointment_type || 'N/A'}</div>
                          <div className="text-sm text-gray-600">Common Type</div>
                        </div>
                      </div>

                      {aiInsights.recommendations.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium text-gray-900 mb-2">AI Recommendations:</h4>
                          <ul className="space-y-1">
                            {aiInsights.recommendations.map((rec, index) => (
                              <li key={index} className="text-sm text-gray-600 flex items-start">
                                <span className="text-purple-600 mr-2">•</span>
                                {rec}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Smart Reminders */}
                  {smartReminders.length > 0 && (
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                        <Brain className="w-5 h-5 mr-2 text-purple-600" />
                        AI-Optimized Reminders
                      </h3>
                      <div className="space-y-3">
                        {smartReminders.slice(0, 3).map((reminder) => (
                          <div key={reminder.id} className="bg-white rounded-lg p-3 border border-purple-100">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{reminder.title}</h4>
                                <p className="text-sm text-gray-600 mt-1">{reminder.description}</p>

                                {reminder.ai_analysis && (
                                  <div className="mt-2 flex items-center space-x-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${aiReminderService.getRiskLevelColor(reminder.ai_analysis.predicted_no_show_probability)}`}>
                                      {aiReminderService.getRiskLevelText(reminder.ai_analysis.predicted_no_show_probability)}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      Risk: {(reminder.ai_analysis.predicted_no_show_probability * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-col items-end space-y-2">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${aiReminderService.getPriorityColor(reminder.priority)}`}>
                                  {reminder.priority}
                                </span>
                                <button
                                  onClick={() => updateReminderStatus(reminder.id, 'acknowledged')}
                                  className="text-xs text-purple-600 hover:text-purple-700 font-medium"
                                >
                                  Acknowledge
                                </button>
                              </div>
                            </div>

                            {reminder.ai_analysis && reminder.ai_analysis.optimal_reminder_timing.length > 0 && (
                              <div className="mt-3 text-xs text-gray-500">
                                <span className="font-medium">Optimal timing:</span> {reminder.ai_analysis.optimal_reminder_timing.join(', ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Actions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() => {
                        const upcomingAppointments = appointments.filter(isAppointmentUpcoming);
                        if (upcomingAppointments.length > 0) {
                          createAIReminder(upcomingAppointments[0]);
                        } else {
                          alert('No upcoming appointments to analyze');
                        }
                      }}
                      className="bg-purple-600 text-white rounded-xl p-4 hover:bg-purple-700 transition-colors flex items-center justify-center"
                    >
                      <Zap className="w-5 h-5 mr-2" />
                      Analyze Next Appointment
                    </button>

                    <button
                      onClick={() => {
                        if (medicineReminders.length > 0) {
                          analyzeMedicineWithAI(medicineReminders[0]);
                        } else {
                          alert('No medicine reminders to analyze');
                        }
                      }}
                      className="bg-pink-600 text-white rounded-xl p-4 hover:bg-pink-700 transition-colors flex items-center justify-center"
                    >
                      <Pill className="w-5 h-5 mr-2" />
                      Analyze Medicine Adherence
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reminder Panel */}
        {showReminderPanel && (
          <div className="mb-8 bg-white rounded-3xl shadow-2xl border-2 border-orange-200 overflow-hidden animate-slideDown">
            {/* Reminder Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold flex items-center">
                  <BellRing className="w-6 h-6 mr-3" />
                  Appointment & Health Reminders
                </h2>
                <button
                  onClick={() => setShowReminderPanel(false)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Reminder Tabs */}
              <div className="flex space-x-2 overflow-x-auto pb-2">
                {[
                  { id: 'appointments', label: 'Appointments', icon: CalendarClock, count: appointmentReminders.length },
                  { id: 'medicines', label: 'Medicines', icon: Pill, count: medicineReminders.filter(m => m.status === 'active').length },
                  { id: 'checkups', label: 'Health Checkups', icon: Activity, count: getUpcomingCheckups().length + getOverdueCheckups().length }
                ].map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveReminderTab(tab.id as any)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 ${activeReminderTab === tab.id
                        ? 'bg-white text-orange-600 shadow-lg'
                        : 'bg-white/20 text-white hover:bg-white/30'
                        }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-medium whitespace-nowrap">{tab.label}</span>
                      <span className="text-xs bg-white/30 px-2 py-0.5 rounded-full">
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reminder Content */}
            <div className="p-6 max-h-96 overflow-y-auto">
              {/* Appointment Reminders */}
              {activeReminderTab === 'appointments' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <CalendarClock className="w-5 h-5 mr-2 text-orange-600" />
                    Upcoming Appointment Reminders
                  </h3>
                  {appointmentReminders.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No upcoming appointment reminders</p>
                  ) : (
                    appointmentReminders.map(reminder => {
                      const appointment = appointments.find(a => a._id === reminder.appointmentId);
                      if (!appointment) return null;

                      const daysUntil = getDaysUntilAppointment(appointment.date, appointment.timePeriod);

                      return (
                        <div key={reminder.id} className="bg-orange-50 rounded-xl p-4 border border-orange-200">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-gray-900">{appointment.doctorName}</p>
                              <p className="text-sm text-gray-600">{appointment.specialty}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm">
                                <span className="flex items-center text-gray-500">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  {new Date(appointment.date).toLocaleDateString()}
                                </span>
                                <span className="flex items-center text-gray-500">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {appointment.timePeriod}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${daysUntil.includes('Today') ? 'bg-green-100 text-green-700' :
                                daysUntil.includes('Tomorrow') ? 'bg-blue-100 text-blue-700' :
                                  'bg-orange-100 text-orange-700'
                                }`}>
                                {daysUntil}
                              </span>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-600">
                              <Bell className="w-4 h-4 mr-1 text-orange-600" />
                              Reminder set for: {reminder.reminderTime}
                            </div>
                            <button className="text-sm text-orange-600 hover:text-orange-700 font-medium">
                              Snooze
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Medicine Reminders */}
              {activeReminderTab === 'medicines' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Pill className="w-5 h-5 mr-2 text-orange-600" />
                      Medicine Reminders
                    </h3>
                    <button
                      onClick={() => setShowAddMedicineModal(true)}
                      className="px-3 py-1.5 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors flex items-center"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Medicine
                    </button>
                  </div>

                  {medicineReminders.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No medicine reminders set</p>
                  ) : (
                    getUpcomingMedicines().map(med => (
                      <div key={med.id} className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center flex-wrap gap-2">
                              <h4 className="font-semibold text-gray-900">{med.medicineName}</h4>
                              <span className="text-sm text-gray-500">{med.dosage}</span>
                              <span className={`px-2 py-0.5 text-xs rounded-full ${(med.stock || 0) <= (med.refillThreshold || 0)
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                                }`}>
                                {med.stock} left
                              </span>
                            </div>

                            <p className="text-sm text-gray-600 mt-1">
                              {med.instructions || 'Take as prescribed'}
                            </p>

                            <div className="flex items-center mt-2 space-x-4">
                              <span className="text-xs text-gray-500 flex items-center">
                                <Repeat className="w-3 h-3 mr-1" />
                                {med.frequency}
                              </span>
                              <span className="text-xs text-gray-500 flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                Next: {med.nextDose} ({med.timeUntil})
                              </span>
                            </div>

                            {med.prescribedBy && (
                              <p className="text-xs text-gray-500 mt-1">
                                👨‍⚕️ Prescribed by: {med.prescribedBy}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-col items-end space-y-2">
                            {/* AI Analysis Button */}
                            {aiServiceAvailable && (
                              <button
                                onClick={() => analyzeMedicineWithAI(med)}
                                disabled={loadingAI}
                                className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Zap className="w-4 h-4 mr-1" />
                                AI
                              </button>
                            )}
                            <button
                              onClick={() => handleTakeMedicine(med.id)}
                              className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors flex items-center"
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Take
                            </button>
                            <button
                              onClick={() => handleDeleteMedicine(med.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Health Checkup Reminders */}
              {activeReminderTab === 'checkups' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Activity className="w-5 h-5 mr-2 text-orange-600" />
                      Health Checkup Schedule
                    </h3>
                    <button
                      onClick={() => setShowAddCheckupModal(true)}
                      className="px-3 py-1.5 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors flex items-center"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Checkup
                    </button>
                  </div>

                  {/* Overdue Checkups */}
                  {getOverdueCheckups().length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-red-600 mb-2 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        Overdue Checkups
                      </h4>
                      {getOverdueCheckups().map(checkup => (
                        <div key={checkup.id} className="bg-red-50 rounded-xl p-4 border border-red-200 mb-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h5 className="font-semibold text-gray-900">{checkup.checkupType}</h5>
                              <p className="text-sm text-gray-600">{checkup.description}</p>
                              <div className="flex items-center mt-2 text-sm">
                                <Calendar className="w-4 h-4 mr-1 text-red-600" />
                                <span className="text-red-600 font-medium">
                                  Due: {new Date(checkup.nextDue).toLocaleDateString()}
                                </span>
                              </div>
                              {checkup.instructions && (
                                <p className="text-xs text-gray-500 mt-2">
                                  📝 {checkup.instructions}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-end space-y-2">
                              <button
                                onClick={() => handleCompleteCheckup(checkup.id)}
                                className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                              >
                                Mark Done
                              </button>
                              <button
                                onClick={() => handleDeleteCheckup(checkup.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Upcoming Checkups */}
                  {getUpcomingCheckups().map(checkup => (
                    <div key={checkup.id} className="bg-white rounded-xl p-4 border border-gray-200">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{checkup.checkupType}</h4>
                          <p className="text-sm text-gray-600">{checkup.description}</p>

                          <div className="grid grid-cols-2 gap-2 mt-2">
                            <div className="flex items-center text-sm text-gray-500">
                              <Calendar className="w-4 h-4 mr-1" />
                              Next: {new Date(checkup.nextDue).toLocaleDateString()}
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <Clock className="w-4 h-4 mr-1" />
                              {checkup.frequency}
                            </div>
                          </div>

                          {checkup.instructions && (
                            <p className="text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded">
                              📝 {checkup.instructions}
                            </p>
                          )}

                          {checkup.doctorName && (
                            <p className="text-xs text-gray-500 mt-1">
                              👨‍⚕️ {checkup.doctorName} {checkup.location && `• ${checkup.location}`}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-end space-y-2">
                          <button
                            onClick={() => handleCompleteCheckup(checkup.id)}
                            className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                          >
                            Complete
                          </button>
                          <button
                            onClick={() => handleDeleteCheckup(checkup.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Total Appointments</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{appointments.length}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Calendar className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Upcoming</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {getUpcomingCount()}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Completed</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {getPastCount()}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">Cancelled</p>
                <p className="text-3xl font-bold text-red-600 mt-2">
                  {getCancelledCount()}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg">
                <X className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Category Filter */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Appointment Categories</h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <button
                  onClick={() => setFilterOpen(!filterOpen)}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <Filter className="w-4 h-4" />
                  <span>Sort: {sortBy.charAt(0).toUpperCase() + sortBy.slice(1)}</span>
                </button>
                {filterOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-10">
                    <div className="p-2">
                      <button
                        onClick={() => { setSortBy('date'); setFilterOpen(false); }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        Sort by Date
                      </button>
                      <button
                        onClick={() => { setSortBy('doctor'); setFilterOpen(false); }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        Sort by Doctor
                      </button>
                      <button
                        onClick={() => { setSortBy('specialty'); setFilterOpen(false); }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        Sort by Specialty
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id as any)}
                  className={`p-5 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 ${selectedCategory === category.id
                    ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-100'
                    : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`p-3 rounded-xl ${category.color} text-white shadow-lg`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <span className="text-sm font-semibold text-gray-900 block">{category.name}</span>
                        <span className="text-xs text-gray-500">{category.count} appointments</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Enhanced Tabs */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-2 mb-8">
          <nav className="flex space-x-1">
            {[
              { id: 'upcoming', name: 'Upcoming Appointments', count: getUpcomingCount(), icon: Clock },
              { id: 'past', name: 'Completed History', count: getPastCount(), icon: CheckCircle },
              { id: 'cancelled', name: 'Cancelled', count: getCancelledCount(), icon: X }
            ].map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center space-x-3 py-4 px-6 rounded-xl transition-all duration-300 ${activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                >
                  <IconComponent className="w-5 h-5" />
                  <span className="font-semibold">{tab.name}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${activeTab === tab.id
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 text-gray-600'
                    }`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Enhanced Appointment Cards */}
        {filteredAppointments.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-gray-200">
            <Calendar className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No appointments found</h3>
            <p className="text-gray-500 text-lg mb-8 max-w-md mx-auto">
              {searchTerm || selectedCategory !== 'all'
                ? "No appointments match your current search and filter criteria."
                : "You don't have any appointments in this category yet."}
            </p>
            <button
              onClick={() => (window.location.href = "/medical-booking")}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Book Your First Appointment
            </button>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment._id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 overflow-hidden group"
              >
                {/* Enhanced Header with Booking ID */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-5 border-b border-gray-200">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-3 flex-wrap gap-2">
                      <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-gray-200">
                        {getCategoryIcon(appointment.category)}
                        <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                          {appointment.category.replace('-', ' ')}
                        </span>
                      </div>
                      <span className="text-xs bg-white/80 backdrop-blur-sm px-2 py-1 rounded-full text-gray-600 border border-gray-200 font-medium">
                        {getBookingMethodText(appointment.bookingMethod)}
                      </span>
                      {/* Booking ID Badge */}
                      {appointment.bookingId && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full border border-blue-200 font-medium">
                          ID: {appointment.bookingId}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${getStatusColor(appointment.status)}`}
                      >
                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                      </span>
                      <span className="text-xs text-gray-500 font-medium">
                        {getDaysUntilAppointment(appointment.date, appointment.timePeriod)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-1">{appointment.doctorName}</h3>
                      <p className="text-gray-600 text-lg font-medium">{appointment.specialty}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedAppointment(appointment);
                        setShowDetailModal(true);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-2 hover:bg-white/50 rounded-lg"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>

                  {/* Enhanced Location Information */}
                  <div className="flex items-center space-x-3 mt-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      {getLocationIcon(appointment.location.type)}
                      <span className="font-semibold text-gray-900">{appointment.location.name}</span>
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded-full font-medium">
                      {getLocationTypeText(appointment.location.type)}
                    </span>
                  </div>
                  {appointment.location.address && (
                    <p className="text-sm text-gray-500 mt-2 flex items-center">
                      <MapPin className="w-4 h-4 mr-2" />
                      {appointment.location.address}
                    </p>
                  )}
                </div>

                {/* Enhanced Body */}
                <div className="p-6">
                  <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-semibold text-gray-900">
                          {new Date(appointment.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                      <Clock className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="font-semibold text-gray-900">{appointment.timePeriod}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                      {appointment.type === 'virtual' ? (
                        <Video className="w-5 h-5 text-purple-600" />
                      ) : (
                        <MapPin className="w-5 h-5 text-orange-600" />
                      )}
                      <div>
                        <p className="font-semibold text-gray-900 capitalize">{appointment.type} Consultation</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                      <User className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-semibold text-gray-900">{appointment.patient.name}</p>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Payment Info */}
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-3">
                        <span className="text-gray-500 font-medium">Payment: </span>
                        <span className="font-semibold text-gray-900">{appointment.payment.method}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-xl font-bold text-gray-900">${appointment.payment.amount}</span>
                        <span
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${appointment.payment.status === 'completed'
                            ? 'bg-green-100 text-green-700 border border-green-200'
                            : appointment.payment.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                              : 'bg-red-100 text-red-700 border border-red-200'
                            }`}
                        >
                          {appointment.payment.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {appointment.patient.notes && (
                    <div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                      <div className="flex items-start space-x-2">
                        <FileText className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-yellow-800 font-medium">{appointment.patient.notes}</p>
                      </div>
                    </div>
                  )}

                  {/* Enhanced Actions */}
                  <div className="mt-6 flex flex-wrap gap-3">
                    {appointment.status === 'confirmed' && (
                      <>
                        {/* AI Analysis Button */}
                        {aiServiceAvailable && isAppointmentUpcoming(appointment) && (
                          <button
                            onClick={() => createAIReminder(appointment)}
                            disabled={loadingAI}
                            className="flex-1 min-w-[140px] bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-4 rounded-xl hover:from-purple-600 hover:to-pink-600 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Zap className="w-4 h-4 mr-2" />
                            {loadingAI ? 'Analyzing...' : 'AI Analysis'}
                          </button>
                        )}

                        <button
                          onClick={() => handleReschedule(appointment)}
                          className="flex-1 min-w-[140px] bg-white border-2 border-gray-300 text-gray-700 py-3 px-4 rounded-xl hover:bg-gray-50 hover:border-gray-400 font-semibold transition-all duration-200 flex items-center justify-center"
                        >
                          <Calendar className="w-4 h-4 mr-2" />
                          Reschedule
                        </button>
                        <button
                          onClick={() => handleCancel(appointment)}
                          className="flex-1 min-w-[140px] bg-white border-2 border-gray-300 text-gray-700 py-3 px-4 rounded-xl hover:bg-gray-50 hover:border-gray-400 font-semibold transition-all duration-200 flex items-center justify-center"
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleShowQRCode(appointment)}
                      disabled={appointment.type === 'virtual'}
                      className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-semibold shadow-sm transition-all duration-200 flex items-center justify-center ${appointment.type === 'virtual'
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl'
                        }`}
                    >
                      <QrCode className="w-4 h-4 mr-2" />
                      {appointment.type === 'virtual' ? 'QR Not Available' : 'Show QR'}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedAppointment(appointment);
                        setShowMessageModal(true);
                      }}
                      className="flex-1 min-w-[140px] bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-4 rounded-xl hover:from-blue-600 hover:to-blue-700 font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Message
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add Medicine Modal */}
      {showAddMedicineModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Add Medicine Reminder</h3>
                <button
                  onClick={() => setShowAddMedicineModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Name *</label>
                  <input
                    type="text"
                    value={medicineForm.medicineName}
                    onChange={(e) => setMedicineForm({ ...medicineForm, medicineName: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Amoxicillin"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dosage *</label>
                  <input
                    type="text"
                    value={medicineForm.dosage}
                    onChange={(e) => setMedicineForm({ ...medicineForm, dosage: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 500mg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency *</label>
                  <select
                    value={medicineForm.frequency}
                    onChange={(e) => setMedicineForm({ ...medicineForm, frequency: e.target.value as any })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Times *</label>
                  <div className="space-y-2">
                    {medicineForm.times?.map((time, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="time"
                          value={time}
                          onChange={(e) => {
                            const newTimes = [...(medicineForm.times || [])];
                            newTimes[index] = e.target.value;
                            setMedicineForm({ ...medicineForm, times: newTimes });
                          }}
                          className="flex-1 p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                          onClick={() => {
                            const newTimes = medicineForm.times?.filter((_, i) => i !== index);
                            setMedicineForm({ ...medicineForm, times: newTimes });
                          }}
                          className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => {
                        const newTimes = [...(medicineForm.times || []), '09:00'];
                        setMedicineForm({ ...medicineForm, times: newTimes });
                      }}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      + Add another time
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={medicineForm.startDate}
                    onChange={(e) => setMedicineForm({ ...medicineForm, startDate: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={medicineForm.endDate}
                    onChange={(e) => setMedicineForm({ ...medicineForm, endDate: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                  <textarea
                    value={medicineForm.instructions}
                    onChange={(e) => setMedicineForm({ ...medicineForm, instructions: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="e.g., Take with food, avoid alcohol..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Stock</label>
                  <input
                    type="number"
                    value={medicineForm.stock}
                    onChange={(e) => setMedicineForm({ ...medicineForm, stock: parseInt(e.target.value) })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prescribed By</label>
                  <input
                    type="text"
                    value={medicineForm.prescribedBy}
                    onChange={(e) => setMedicineForm({ ...medicineForm, prescribedBy: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Doctor's name"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={medicineForm.refillReminder}
                    onChange={(e) => setMedicineForm({ ...medicineForm, refillReminder: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label className="text-sm text-gray-700">Enable refill reminders</label>
                </div>

                {medicineForm.refillReminder && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Refill Threshold</label>
                    <input
                      type="number"
                      value={medicineForm.refillThreshold}
                      onChange={(e) => setMedicineForm({ ...medicineForm, refillThreshold: parseInt(e.target.value) })}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="1"
                      placeholder="Remind when stock is below"
                    />
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddMedicineModal(false)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddMedicine}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 font-semibold shadow-lg transition-all duration-200"
                >
                  Add Reminder
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Health Checkup Modal */}
      {showAddCheckupModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Schedule Health Checkup</h3>
                <button
                  onClick={() => setShowAddCheckupModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Checkup Type *</label>
                  <input
                    type="text"
                    value={checkupForm.checkupType}
                    onChange={(e) => setCheckupForm({ ...checkupForm, checkupType: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Annual Physical, Blood Test..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={checkupForm.description}
                    onChange={(e) => setCheckupForm({ ...checkupForm, description: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={2}
                    placeholder="Brief description of the checkup"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency *</label>
                  <select
                    value={checkupForm.frequency}
                    onChange={(e) => setCheckupForm({ ...checkupForm, frequency: e.target.value as any })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="half-yearly">Half Yearly</option>
                    <option value="yearly">Yearly</option>
                    <option value="one-time">One Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Next Due Date *</label>
                  <input
                    type="date"
                    value={checkupForm.nextDue}
                    onChange={(e) => setCheckupForm({ ...checkupForm, nextDue: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Doctor Name</label>
                  <input
                    type="text"
                    value={checkupForm.doctorName}
                    onChange={(e) => setCheckupForm({ ...checkupForm, doctorName: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Doctor's name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={checkupForm.location}
                    onChange={(e) => setCheckupForm({ ...checkupForm, location: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Clinic/Hospital name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                  <textarea
                    value={checkupForm.instructions}
                    onChange={(e) => setCheckupForm({ ...checkupForm, instructions: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={2}
                    placeholder="Preparation instructions, special requirements..."
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddCheckupModal(false)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddCheckup}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 font-semibold shadow-lg transition-all duration-200"
                >
                  Schedule Checkup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Message Modal */}
      {showMessageModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full transform transition-all duration-300 scale-100">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  Message {selectedAppointment.doctorName}
                </h3>
                <button
                  onClick={() => setShowMessageModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <textarea
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                className="w-full h-40 p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none transition-all duration-200"
                placeholder="Type your message to the doctor here..."
              />
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowMessageModal(false)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendMessage}
                  disabled={!messageContent.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  Send Message
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced QR Code Modal with Booking ID */}
      {showQRModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full transform transition-all duration-300 scale-100">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 text-center flex-1">
                  Appointment QR Code
                </h3>
                <button
                  onClick={() => setShowQRModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="flex justify-center mb-6">
                {selectedAppointment.qrCode ? (
                  <div className="relative">
                    <img
                      src={selectedAppointment.qrCode}
                      alt="Appointment QR Code"
                      className="w-64 h-64 border-8 border-white rounded-2xl shadow-2xl"
                    />
                    <div className="absolute inset-0 border-2 border-blue-500 rounded-2xl pointer-events-none"></div>
                  </div>
                ) : (
                  <div className="w-64 h-64 bg-gray-100 flex items-center justify-center rounded-2xl border-2 border-dashed border-gray-300">
                    <div className="text-center">
                      <QrCode className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <span className="text-gray-500 text-sm">QR Code not available</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 mb-6 border border-blue-200">
                <div className="text-sm text-gray-700 space-y-3">
                  {selectedAppointment.bookingId && (
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Booking ID:</span>
                      <span className="font-bold text-gray-900 font-mono">{selectedAppointment.bookingId}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Doctor:</span>
                    <span className="font-bold text-gray-900">{selectedAppointment.doctorName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Location:</span>
                    <span className="font-bold text-gray-900 text-right">{selectedAppointment.location.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Date:</span>
                    <span className="font-bold text-gray-900">{new Date(selectedAppointment.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Time:</span>
                    <span className="font-bold text-gray-900">{selectedAppointment.timePeriod}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Type:</span>
                    <span className="font-bold text-gray-900 capitalize">{selectedAppointment.type}</span>
                  </div>
                </div>
              </div>

              <div className="text-center text-sm text-gray-500 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <Camera className="w-4 h-4" />
                  <span>Show this QR code at the reception for quick check-in</span>
                </div>
              </div>

              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => handleDownloadQR(selectedAppointment)}
                  disabled={!selectedAppointment.qrCode}
                  className="flex items-center px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </button>
                <button
                  onClick={() => handleShareQR(selectedAppointment)}
                  disabled={!selectedAppointment.qrCode}
                  className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 font-semibold shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Detail Modal with Booking ID */}
      {showDetailModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Appointment Details</h3>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Appointment Information</h4>
                    <div className="space-y-3">
                      {selectedAppointment.bookingId && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Booking ID:</span>
                          <span className="font-semibold font-mono">{selectedAppointment.bookingId}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600">Date:</span>
                        <span className="font-semibold">
                          {new Date(selectedAppointment.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time:</span>
                        <span className="font-semibold">{selectedAppointment.timePeriod}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-semibold capitalize">{selectedAppointment.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className={`font-semibold ${getStatusColor(selectedAppointment.status).split(' ')[1]}`}>
                          {selectedAppointment.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Doctor Information</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Name:</span>
                        <span className="font-semibold">{selectedAppointment.doctorName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Specialty:</span>
                        <span className="font-semibold">{selectedAppointment.specialty}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Category:</span>
                        <span className="font-semibold capitalize">{selectedAppointment.category.replace('-', ' ')}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Location Information</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Location:</span>
                        <span className="font-semibold">{selectedAppointment.location.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-semibold">{getLocationTypeText(selectedAppointment.location.type)}</span>
                      </div>
                      {selectedAppointment.location.address && (
                        <div>
                          <span className="text-gray-600 block mb-1">Address:</span>
                          <span className="font-semibold text-sm">{selectedAppointment.location.address}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Payment Information</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Method:</span>
                        <span className="font-semibold">{selectedAppointment.payment.method}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Amount:</span>
                        <span className="font-semibold">${selectedAppointment.payment.amount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className={`font-semibold ${selectedAppointment.payment.status === 'completed' ? 'text-green-600' :
                          selectedAppointment.payment.status === 'pending' ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                          {selectedAppointment.payment.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {selectedAppointment.patient.notes && (
                <div className="mt-6 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                  <h4 className="font-semibold text-yellow-800 mb-2">Patient Notes</h4>
                  <p className="text-yellow-700">{selectedAppointment.patient.notes}</p>
                </div>
              )}

              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 font-semibold shadow-lg transition-all duration-200"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentManagement;