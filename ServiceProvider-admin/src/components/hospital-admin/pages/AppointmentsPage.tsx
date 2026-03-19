import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Download,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  Building,
  Stethoscope,
  CheckCircle,
  XCircle,
  ClockIcon,
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Filter,
  Database,
  QrCode,
  Camera,
  UserPlus,
  Upload,
  FileText
} from "lucide-react";
import { Html5Qrcode } from 'html5-qrcode';
import { useServiceAuth } from "../../../pages/ServiceAuthProvider";

// Types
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
  status: 'pending' | 'confirmed' | 'booked' | 'arrived' | 'in-queue' | 'consulting' | 'completed' | 'cancelled' | 'no-show';
  createdAt: string;
  updatedAt: string;
}

const AdminAppointmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const { provider } = useServiceAuth();

  // State
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);
  const [expandedAppointments, setExpandedAppointments] = useState<Set<string>>(new Set());

  // QR Scanner State
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [scanError, setScanError] = useState<string>("");

  // Add Patient State
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [addingPatient, setAddingPatient] = useState(false);
  const [patientForm, setPatientForm] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: 'Male',
    department: '',
    doctorId: '',
    date: '',
    time: '',
    symptoms: ''
  });
  const [qrSlip, setQrSlip] = useState<any>(null);
  const qrSlipRef = useRef<HTMLDivElement>(null);

  // Prescription Upload State
  const [showUploadPrescription, setShowUploadPrescription] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>('');
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [uploadingPrescription, setUploadingPrescription] = useState(false);

  // Departments/Specializations and Doctors State
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [availableDoctors, setAvailableDoctors] = useState<any[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");

  // Dynamic API URL that works on localhost, mobile (IP), and ngrok/HTTPS
  const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_REACT_APP_API_URL ||
    `http://${window.location.hostname}:4000`;

  // Fetch appointments for the logged-in hospital
  const fetchAllAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      if (!provider?.organizationName) {
        throw new Error('Hospital information not found. Please login again.');
      }

      console.log('🔄 Fetching appointments for hospital:', provider.organizationName);

      const response = await fetch(
        `${API_BASE_URL}/api/appointments/hospital/${encodeURIComponent(provider.organizationName)}`
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        console.log('✅ Appointments fetched successfully:', result.data?.length || 0);
        console.log('🏥 Hospital:', result.hospital);
        setAppointments(result.data || []);
      } else {
        throw new Error(result.message || 'Failed to fetch appointments');
      }
    } catch (err: any) {
      console.error('❌ Error fetching appointments:', err);
      setError(`Failed to load appointments: ${err.message}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load appointments on component mount
  useEffect(() => {
    fetchAllAppointments();
  }, []);

  // Fetch specializations when Add Patient modal opens
  useEffect(() => {
    if (showAddPatient && specializations.length === 0) {
      fetchSpecializations();
    }
  }, [showAddPatient]);

  // Fetch doctors when department changes
  useEffect(() => {
    if (patientForm.department) {
      fetchDoctorsByDepartment(patientForm.department);
    } else {
      setAvailableDoctors([]);
      setPatientForm(prev => ({ ...prev, doctorId: '' }));
    }
  }, [patientForm.department]);

  // Refresh appointments
  const handleRefresh = () => {
    setRefreshing(true);
    fetchAllAppointments();
  };

  // Fetch all specializations
  const fetchSpecializations = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/appointments/specializations/all`);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Received non-JSON response from server");
      }

      const result = await response.json();

      if (result.success) {
        setSpecializations(result.data);
      }
    } catch (error) {
      console.error('Error fetching specializations:', error);
      // Fallback data
      setSpecializations([
        "Cardiology", "Dermatology", "Neurology", "Orthopedics",
        "Pediatrics", "Psychiatry", "Gastroenterology", "General Surgery"
      ].sort());
    }
  };

  // Fetch doctors by department/specialization for the logged-in hospital
  const fetchDoctorsByDepartment = async (department: string) => {
    setLoadingDoctors(true);
    try {
      if (!provider?.organizationName) {
        throw new Error('Hospital information not found');
      }

      // Fetch doctors filtered by specialization AND hospital
      const url = new URL(`${API_BASE_URL}/api/doctors`);
      url.searchParams.append('specialization', department);
      url.searchParams.append('hospital', provider.organizationName);

      console.log('🔄 Fetching doctors for:', { department, hospital: provider.organizationName });

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Received non-JSON response from server");
      }

      const result = await response.json();

      if (result.success) {
        console.log('✅ Found doctors:', result.data?.length || 0);
        setAvailableDoctors(result.data || []);
      } else {
        setAvailableDoctors([]);
      }
    } catch (error) {
      console.error('❌ Error fetching doctors:', error);
      setAvailableDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  };

  // Filter appointments
  const filteredAppointments = useMemo(() => {
    let filtered = appointments;

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(apt =>
        apt.patient?.name?.toLowerCase().includes(term) ||
        apt.patient?.email?.toLowerCase().includes(term) ||
        apt.patient?.phone?.toLowerCase().includes(term) ||
        apt.doctor?.name?.toLowerCase().includes(term) ||
        apt.hospital?.name?.toLowerCase().includes(term) ||
        apt.appointmentId?.toLowerCase().includes(term) ||
        apt.department?.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(apt => apt.status === statusFilter);
    }

    // Department filter
    if (departmentFilter !== "all") {
      filtered = filtered.filter(apt => apt.department === departmentFilter);
    }

    // Sort by createdAt descending (newest first)
    return filtered.sort((a: any, b: any) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [appointments, searchTerm, statusFilter, departmentFilter]);

  // Get unique departments for filter
  const departments = useMemo(() => {
    const depts = [...new Set(appointments.map(apt => apt.department))];
    return depts.sort();
  }, [appointments]);

  // Toggle appointment details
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

  // QR Scanner Handler
  const handleQRScan = async (qrData: string) => {
    try {
      console.log('📷 QR Code scanned:', qrData);

      // Stop scanning temporarily
      if (scanning) {
        const html5QrCode = new Html5Qrcode("qr-reader");
        if (html5QrCode.isScanning) {
          await html5QrCode.stop();
        }
        setScanning(false);
      }

      console.log('🔄 Sending QR data to backend for processing...');
      const response = await fetch(`${API_BASE_URL}/api/appointments/scan-qr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrData })
      });

      const result = await response.json();
      console.log('📡 Backend response:', result);

      if (result.success) {
        console.log('✅ Appointment completed successfully!');
        setScanResult({
          success: true,
          message: "Appointment marked as completed.",
          data: result.data
        });

        // Refresh appointments list
        fetchAllAppointments();

        // Close scanner after 3 seconds
        setTimeout(() => {
          setShowQRScanner(false);
          setScanResult(null);
        }, 3000);
      } else {
        console.error('❌ QR scan failed:', result.message);
        setScanResult({
          success: false,
          message: result.message
        });
        // Resume scanning if failed? No, let user retry manually
      }
    } catch (error) {
      console.error('❌ Error processing QR code:', error);
      setScanResult({
        success: false,
        message: 'Failed to process QR code'
      });
    }
  };

  // Start Scanner
  useEffect(() => {
    let html5QrCode: Html5Qrcode;

    if (showQRScanner && !scanResult) {
      setScanError(""); // Clear previous errors
      
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        html5QrCode = new Html5Qrcode("qr-reader");
        setScanning(true);

        html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            handleQRScan(decodedText);
          },
          (errorMessage) => {
            // ignore frame read errors
          }
        ).catch(err => {
          console.error("Error starting scanner", err);
          setScanning(false);
          
          // Handle specific errors
          if (err?.name === 'NotAllowedError') {
            setScanError("Camera permission denied. Please allow camera access in your browser settings.");
          } else if (err?.name === 'NotFoundError') {
            setScanError("No camera found on this device.");
          } else if (err?.name === 'NotSupportedError' || err?.name === 'InsecureContextError') {
            setScanError("Camera access requires a secure connection (HTTPS). For testing on mobile, see the guide below.");
          } else {
            setScanError("Failed to start camera: " + (err?.message || "Unknown error"));
          }
        });
      }, 100);
    }

    return () => {
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().catch(console.error);
      }
    };
  }, [showQRScanner, scanResult]);

  // Update appointment status
  const updateAppointmentStatus = async (appointmentId: string, newStatus: Appointment['status']) => {
    try {
      console.log(`🔄 Updating appointment ${appointmentId} to ${newStatus}`);

      const response = await fetch(`${API_BASE_URL}/api/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          cancelledBy: 'admin'
        })
      });

      console.log('📡 Response status:', response.status);
      const result = await response.json();
      console.log('📡 Response data:', result);

      if (response.ok && result.success) {
        console.log('✅ Appointment status updated successfully');
        console.log('📧 Patient email:', result.data?.patient?.email);
        console.log('🏥 Hospital name:', result.data?.hospital?.name);

        // Update local state
        setAppointments(prev => prev.map(apt =>
          apt._id === appointmentId
            ? { ...apt, status: newStatus }
            : apt
        ));

        alert(`Appointment ${newStatus} successfully! Socket.IO event should be sent to patient.`);
      } else {
        throw new Error(result.message || 'Failed to update appointment');
      }
    } catch (err: any) {
      console.error('❌ Error updating appointment:', err);
      setError(`Failed to update appointment status: ${err.message}`);
      alert(`Error: ${err.message}`);
    }
  };

  // Upload Prescription
  const handleUploadPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!prescriptionFile) {
      alert('Please select a file to upload');
      return;
    }

    setUploadingPrescription(true);

    try {
      const formData = new FormData();
      formData.append('prescription', prescriptionFile);
      formData.append('notes', prescriptionNotes);
      formData.append('uploadedBy', 'admin');

      console.log('📤 Uploading prescription for appointment:', selectedAppointmentId);

      const response = await fetch(`${API_BASE_URL}/api/appointments/${selectedAppointmentId}/prescription`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (response.ok && result.success) {
        console.log('✅ Prescription uploaded successfully');
        
        // Update local state
        setAppointments(prev => prev.map(apt =>
          apt._id === selectedAppointmentId
            ? { ...apt, prescription: result.data.prescription }
            : apt
        ));

        alert('Prescription uploaded successfully!');
        
        // Reset form
        setShowUploadPrescription(false);
        setSelectedAppointmentId('');
        setPrescriptionFile(null);
        setPrescriptionNotes('');
        
        // Refresh appointments
        fetchAllAppointments();
      } else {
        throw new Error(result.message || 'Failed to upload prescription');
      }
    } catch (err: any) {
      console.error('❌ Error uploading prescription:', err);
      alert(`Error: ${err.message}`);
    } finally {
      setUploadingPrescription(false);
    }
  };

  // Open upload prescription modal
  const openUploadPrescription = (appointmentId: string) => {
    setSelectedAppointmentId(appointmentId);
    setShowUploadPrescription(true);
  };

  // Add Patient to Queue
  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingPatient(true);

    try {
      // Create appointment
      const response = await fetch(`${API_BASE_URL}/api/appointments/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patient: {
            name: patientForm.name,
            email: patientForm.email || `${patientForm.phone}@temp.com`,
            phone: patientForm.phone,
            age: parseInt(patientForm.age),
            gender: patientForm.gender
          },
          doctorId: parseInt(patientForm.doctorId),
          date: patientForm.date,
          time: patientForm.time,
          consultationType: 'in-person',
          symptoms: patientForm.symptoms || 'Walk-in patient',
          paymentMethod: 'cash'
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Received non-JSON response:", text);
        throw new Error("Server returned an invalid response (not JSON). Please check server logs.");
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to add patient');
      }

      // Auto-confirm the appointment to generate token and QR
      const confirmResponse = await fetch(`${API_BASE_URL}/api/appointments/${result.data._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'confirmed',
          cancelledBy: 'admin'
        })
      });

      if (!confirmResponse.ok) {
        throw new Error(`Confirmation failed: ${confirmResponse.status}`);
      }

      const confirmResult = await confirmResponse.json();

      if (!confirmResult.success) {
        throw new Error('Failed to confirm appointment');
      }

      const appointment = confirmResult.data;


      // Show success message
      alert(`✅ Patient ${appointment.patient.name} added to queue! Token: #${appointment.tokenNumber}`);

      // Use the QR code image from the backend (already encrypted)
      // The backend generates an encrypted QR code when confirming the appointment

      // Set QR slip data
      setQrSlip({
        appointmentId: appointment.appointmentId,
        tokenNumber: appointment.tokenNumber,
        patientName: appointment.patient.name,
        patientPhone: appointment.patient.phone,
        doctorName: appointment.doctor.name,
        hospitalName: appointment.hospital.name,
        department: appointment.department,
        date: new Date(appointment.date).toLocaleDateString('en-IN', {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        time: appointment.time,
        qrCodeImage: appointment.qrCodeImage // Use the encrypted QR code from backend
      });

      // Reset form
      setPatientForm({
        name: '',
        email: '',
        phone: '',
        age: '',
        gender: 'Male',
        department: '',
        doctorId: '',
        date: '',
        time: '',
        symptoms: ''
      });

      // Refresh appointments list
      fetchAllAppointments();

      // Close add patient modal
      setShowAddPatient(false);

    } catch (err: any) {
      console.error('❌ Error adding patient:', err);
      alert(`Error: ${err.message}`);
    } finally {
      setAddingPatient(false);
    }
  };

  // Download QR Slip
  const downloadQRSlip = () => {
    if (!qrSlipRef.current) return;

    // Use html2canvas or similar library for better quality
    // For now, we'll create a simple download
    const slip = qrSlipRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Set canvas size
    canvas.width = slip.offsetWidth * 2;
    canvas.height = slip.offsetHeight * 2;

    // Scale for better quality
    ctx.scale(2, 2);

    // Draw white background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Create a simple text-based slip
    ctx.fillStyle = '#000';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('MEDINET - Queue Slip', slip.offsetWidth / 2, 40);

    ctx.font = 'bold 48px Arial';
    ctx.fillStyle = '#7c3aed';
    ctx.fillText(`Token #${qrSlip.tokenNumber}`, slip.offsetWidth / 2, 100);

    ctx.font = '16px Arial';
    ctx.fillStyle = '#000';
    ctx.textAlign = 'left';
    let y = 140;
    ctx.fillText(`Patient: ${qrSlip.patientName}`, 40, y);
    y += 25;
    ctx.fillText(`Phone: ${qrSlip.patientPhone}`, 40, y);
    y += 25;
    ctx.fillText(`Doctor: ${qrSlip.doctorName}`, 40, y);
    y += 25;
    ctx.fillText(`Department: ${qrSlip.department}`, 40, y);
    y += 25;
    ctx.fillText(`Date: ${qrSlip.date}`, 40, y);
    y += 25;
    ctx.fillText(`Time: ${qrSlip.time}`, 40, y);
    y += 25;
    ctx.fillText(`Appointment ID: ${qrSlip.appointmentId}`, 40, y);

    // Add QR code
    const qrImage = new Image();
    qrImage.onload = () => {
      ctx.drawImage(qrImage, (slip.offsetWidth - 150) / 2, y + 20, 150, 150);

      // Download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `queue-slip-${qrSlip.tokenNumber}-${qrSlip.appointmentId}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      });
    };
    qrImage.src = qrSlip.qrCodeImage;
  };

  // Export to CSV
  const exportToCSV = () => {
    if (filteredAppointments.length === 0) return;

    const headers = [
      'Appointment ID',
      'Patient Name',
      'Patient Email',
      'Patient Phone',
      'Patient Age',
      'Patient Gender',
      'Doctor',
      'Specialization',
      'Department',
      'Hospital',
      'Date',
      'Time',
      'Consultation Type',
      'Symptoms',
      'Payment Method',
      'Amount',
      'Payment Status',
      'Appointment Status',
      'Created Date'
    ];

    const csvData = filteredAppointments.map(apt => [
      apt.appointmentId,
      apt.patient.name,
      apt.patient.email,
      apt.patient.phone,
      apt.patient.age.toString(),
      apt.patient.gender,
      apt.doctor.name,
      apt.doctor.specialization,
      apt.department,
      apt.hospital.name,
      new Date(apt.date).toLocaleDateString(),
      apt.time,
      apt.consultationType,
      `"${apt.symptoms.replace(/"/g, '""')}"`,
      apt.payment.method,
      `₹${apt.payment.amount}`,
      apt.payment.status,
      apt.status,
      new Date(apt.createdAt).toLocaleString()
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `appointments-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setDepartmentFilter("all");
  };

  // Get status badge color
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
        return 'bg-orange-100 text-orange-800 border-orange-200';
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
        return <ClockIcon className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'no-show':
        return <XCircle className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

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

  // Active filters count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchTerm) count++;
    if (statusFilter !== "all") count++;
    if (departmentFilter !== "all") count++;
    return count;
  }, [searchTerm, statusFilter, departmentFilter]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg font-medium">Loading appointments...</p>
          <p className="text-gray-500">Fetching data from database</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                Back
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Appointment Management</h1>
                <p className="text-gray-600 mt-1">
                  {provider?.organizationName || 'Hospital'} - Manage your appointments
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowAddPatient(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <UserPlus className="h-4 w-4" />
                Add Patient
              </button>
            
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <div>
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Database Status */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">
                {provider?.organizationName || 'Hospital'} Appointments
              </h3>
              <p className="text-sm text-blue-700">
                {appointments.length} appointment(s) loaded •
                Showing {filteredAppointments.length} after filtering
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Appointments</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{appointments.length}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Confirmed</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {appointments.filter(a => a.status === 'confirmed').length}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {appointments.filter(a => a.status === 'pending').length}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <ClockIcon className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {appointments.filter(a => a.status === 'completed').length}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cancelled</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {appointments.filter(a => a.status === 'cancelled').length}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Filters</h2>
            <div className="flex gap-3">
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <Filter className="h-4 w-4" />
                  Clear Filters ({activeFiltersCount})
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search appointments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no-show">No Show</option>
            </select>

            {/* Department Filter */}
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div >

        {/* Appointments List */}
        < div className="bg-white rounded-xl shadow-sm border overflow-hidden" >
          {
            filteredAppointments.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {appointments.length === 0 ? "No appointments in database" : "No appointments match your filters"}
                </h3>
                <p className="text-gray-500">
                  {appointments.length === 0
                    ? "No appointments have been booked yet."
                    : "Try changing your search or filter criteria."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredAppointments.map((appointment) => (
                  <div key={appointment._id} className="p-6 hover:bg-gray-50 transition-colors">
                    {/* Main Appointment Info */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(appointment.status)}`}>
                            {getStatusIcon(appointment.status)}
                            {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                          </div>
                          <span className="text-sm text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                            {appointment.appointmentId}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatDate(appointment.createdAt)}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          {/* Patient Info */}
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                              <User className="h-4 w-4 text-blue-600" />
                              Patient Information
                            </h3>
                            <div className="space-y-1 text-sm">
                              <p className="font-medium text-gray-900">{appointment.patient.name}</p>
                              <p className="text-gray-600 flex items-center gap-2">
                                <Mail className="h-3 w-3" />
                                {appointment.patient.email}
                              </p>
                              <p className="text-gray-600 flex items-center gap-2">
                                <Phone className="h-3 w-3" />
                                {appointment.patient.phone}
                              </p>
                              <p className="text-gray-600">
                                {appointment.patient.age} years, {appointment.patient.gender}
                              </p>
                            </div>
                          </div>

                          {/* Doctor & Hospital Info */}
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                              <Stethoscope className="h-4 w-4 text-green-600" />
                              Medical Information
                            </h3>
                            <div className="space-y-2 text-sm">
                              <div>
                                <p className="font-medium text-gray-900">{appointment.doctor.name}</p>
                                <p className="text-gray-600">{appointment.doctor.specialization}</p>
                                <p className="text-gray-500 text-xs">{appointment.department}</p>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Building className="h-3 w-3" />
                                <span>{appointment.hospital.name}</span>
                              </div>
                            </div>
                          </div>

                          {/* Appointment Details */}
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-purple-600" />
                              Appointment Details
                            </h3>
                            <div className="space-y-1 text-sm">
                              <p className="text-gray-900 font-medium">
                                {formatDate(appointment.date)} at {appointment.time}
                              </p>
                              <p className="text-gray-600 capitalize">
                                {appointment.consultationType} Consultation
                              </p>
                              <p className="text-gray-600">
                                Payment: <span className="capitalize">{appointment.payment.method}</span> • ₹{appointment.payment.amount}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => toggleAppointmentDetails(appointment._id)}
                          className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          {expandedAppointments.has(appointment._id) ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                          Details
                        </button>

                        {/* Status Actions */}
                        <div className="flex gap-1">
                          {appointment.status === 'pending' && (
                            <>
                              <button
                                onClick={() => updateAppointmentStatus(appointment._id, 'confirmed')}
                                className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => updateAppointmentStatus(appointment._id, 'cancelled')}
                                className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {appointment.status === 'confirmed' && (
                            <>
                              <button
                                onClick={() => updateAppointmentStatus(appointment._id, 'completed')}
                                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                              >
                                Complete
                              </button>
                              <button
                                onClick={() => updateAppointmentStatus(appointment._id, 'cancelled')}
                                className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {appointment.status === 'completed' && (
                            <button
                              onClick={() => openUploadPrescription(appointment._id)}
                              className="flex items-center gap-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                            >
                              <Upload className="h-4 w-4" />
                              Upload Prescription
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedAppointments.has(appointment._id) && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Symptoms */}
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-3">Symptoms & Notes</h4>
                            <div className="bg-gray-50 rounded-lg p-4">
                              <p className="text-sm text-gray-700 leading-relaxed">
                                {appointment.symptoms || "No symptoms provided"}
                              </p>
                            </div>
                          </div>

                          {/* Additional Details */}
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-3">Additional Information</h4>
                            <div className="grid grid-cols-1 gap-3 text-sm">
                              <div>
                                <span className="text-gray-600">Doctor Qualifications:</span>
                                <p className="font-medium">{appointment.doctor.qualifications.join(', ')}</p>
                              </div>
                              <div>
                                <span className="text-gray-600">Hospital Address:</span>
                                <p className="font-medium">{appointment.hospital.address}, {appointment.hospital.city}</p>
                              </div>
                              <div>
                                <span className="text-gray-600">Payment Status:</span>
                                <p className="font-medium capitalize">{appointment.payment.status}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          }
        </div >

        {/* Results Count */}
        {
          filteredAppointments.length > 0 && (
            <div className="mt-4 text-center text-sm text-gray-500">
              Showing {filteredAppointments.length} of {appointments.length} appointments
            </div>
          )
        }
      </div >

      {/* QR Scanner Modal - Mobile Optimized */}
      {showQRScanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-2 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden max-h-[95vh] flex flex-col">
            <div className="p-4 border-b flex justify-between items-center bg-gradient-to-r from-purple-50 to-indigo-50 flex-shrink-0">
              <h3 className="font-bold text-base sm:text-lg text-gray-900 flex items-center gap-2">
                <Camera className="h-5 w-5 text-purple-600" />
                Scan Patient QR Code
              </h3>
              <button
                onClick={() => {
                  setShowQRScanner(false);
                  setScanResult(null);
                }}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-200 transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              {!scanResult ? (
                <div className="space-y-4">
                  {/* Camera View */}
                  <div className="relative rounded-xl overflow-hidden border-4 border-purple-200 bg-black shadow-lg">
                    <div id="qr-reader" className="w-full" style={{ minHeight: '300px', maxHeight: '400px' }}></div>
                    
                    {/* Scanning Guide Overlay */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className="border-4 border-purple-500 rounded-2xl w-3/4 h-3/4 opacity-70 animate-pulse shadow-lg shadow-purple-500/50"></div>
                    </div>
                    
                    {/* Corner Guides */}
                    <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-purple-400 rounded-tl-xl"></div>
                    <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-purple-400 rounded-tr-xl"></div>
                    <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-purple-400 rounded-bl-xl"></div>
                    <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-purple-400 rounded-br-xl"></div>
                  </div>

                  {/* Instructions */}
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-purple-200">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-gray-700">
                        <p className="font-semibold text-purple-900 mb-2">📱 Scanning Instructions:</p>
                        <ul className="space-y-1 text-xs sm:text-sm">
                          <li>✓ Hold your phone steady</li>
                          <li>✓ Position QR code within the purple frame</li>
                          <li>✓ Ensure good lighting for best results</li>
                          <li>✓ Keep QR code 10-20cm from camera</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Scanning Indicator */}
                  {scanning && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                      <div className="flex items-center justify-center gap-2 text-blue-700">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-700"></div>
                        <span className="font-medium text-sm">Camera is scanning...</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className={`text-center p-4 sm:p-6 rounded-xl ${scanResult.success ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200' : 'bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200'}`}>
                  {scanResult.success ? (
                    <CheckCircle className="h-16 w-16 sm:h-20 sm:w-20 text-green-500 mx-auto mb-4 animate-bounce" />
                  ) : (
                    <AlertCircle className="h-16 w-16 sm:h-20 sm:w-20 text-red-500 mx-auto mb-4" />
                  )}
                  <h3 className={`text-xl sm:text-2xl font-bold mb-2 ${scanResult.success ? 'text-green-800' : 'text-red-800'}`}>
                    {scanResult.success ? '✅ Appointment Completed!' : '❌ Scan Failed'}
                  </h3>
                  <p className={`text-sm sm:text-base mb-4 ${scanResult.success ? 'text-green-700' : 'text-red-700'}`}>
                    {scanResult.message}
                  </p>

                  {scanResult.success && scanResult.data && (
                    <div className="mt-4 bg-white p-6 rounded-2xl border-2 border-purple-200 text-center shadow-xl">
                      <div className="text-xs sm:text-sm text-gray-500 font-bold uppercase tracking-wider mb-2">Token Completed</div>
                      <div className="text-5xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 mb-4">
                        #{scanResult.data.tokenNumber}
                      </div>

                      <div className="border-t-2 border-purple-100 pt-4 space-y-2">
                        <div className="flex items-center justify-center gap-2 text-gray-600">
                          <User className="h-4 w-4" />
                          <div className="font-bold text-gray-900 text-base sm:text-lg">{scanResult.data.patientName}</div>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-gray-600">
                          <Clock className="h-4 w-4" />
                          <div className="text-gray-600 text-sm">{scanResult.data.timeSlot}</div>
                        </div>
                        <div className="mt-4 bg-green-100 rounded-lg p-3">
                          <p className="text-xs sm:text-sm text-green-800 font-medium">
                            Patient has been checked in successfully
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => {
                        setScanResult(null);
                        setScanning(false);
                      }}
                      className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors font-semibold text-sm sm:text-base shadow-lg"
                    >
                      Scan Another
                    </button>
                    <button
                      onClick={() => {
                        setShowQRScanner(false);
                        setScanResult(null);
                      }}
                      className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-semibold text-sm sm:text-base"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Patient Modal */}
      {showAddPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center bg-gradient-to-r from-blue-50 to-blue-100">
              <h3 className="font-bold text-2xl text-gray-900 flex items-center gap-2">
                <UserPlus className="h-6 w-6 text-blue-600" />
                Add Patient to Queue
              </h3>
              <button
                onClick={() => setShowAddPatient(false)}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-200 transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAddPatient} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Patient Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Patient Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={patientForm.name}
                    onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter patient name"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={patientForm.phone}
                    onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter phone number"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={patientForm.email}
                    onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter email address"
                  />
                </div>

                {/* Age */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Age *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="120"
                    value={patientForm.age}
                    onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter age"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender *
                  </label>
                  <select
                    required
                    value={patientForm.gender}
                    onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department *
                  </label>
                  <select
                    required
                    value={patientForm.department}
                    onChange={(e) => setPatientForm({ ...patientForm, department: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Department</option>
                    {specializations.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Doctor */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Doctor *
                  </label>
                  <div className="relative">
                    <select
                      required
                      disabled={!patientForm.department || loadingDoctors}
                      value={patientForm.doctorId}
                      onChange={(e) => setPatientForm({ ...patientForm, doctorId: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      <option value="">
                        {loadingDoctors
                          ? "Loading doctors..."
                          : patientForm.department
                            ? "Select Doctor"
                            : "Select Department first"}
                      </option>
                      {availableDoctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          Dr. {doc.firstName} {doc.lastName} (₹{doc.consultationFee})
                        </option>
                      ))}
                    </select>
                    {loadingDoctors && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Appointment Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={patientForm.date}
                    onChange={(e) => setPatientForm({ ...patientForm, date: e.target.value, time: '' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Time Slot *
                  </label>
                  <select
                    required
                    value={patientForm.time}
                    onChange={(e) => setPatientForm({ ...patientForm, time: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select time slot</option>
                    {[
                      "09:00 AM - 10:00 AM",
                      "10:00 AM - 11:00 AM",
                      "11:00 AM - 12:00 PM",
                      "12:00 PM - 01:00 PM",
                      "02:00 PM - 03:00 PM",
                      "03:00 PM - 04:00 PM",
                      "04:00 PM - 05:00 PM",
                      "05:00 PM - 06:00 PM"
                    ].filter(slot => {
                      if (!patientForm.date) return true;

                      const today = new Date();
                      const selectedDate = new Date(patientForm.date);

                      // If selected date is not today, show all slots
                      if (selectedDate.setHours(0, 0, 0, 0) !== today.setHours(0, 0, 0, 0)) {
                        return true;
                      }

                      // If today, filter past slots
                      const currentHour = today.getHours();
                      const slotStartHour = parseInt(slot.split(':')[0]);
                      const isPM = slot.includes('PM') && slotStartHour !== 12;
                      const hour24 = isPM ? slotStartHour + 12 : (slotStartHour === 12 && slot.includes('AM') ? 0 : slotStartHour);

                      return hour24 > currentHour;
                    }).map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Symptoms */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Symptoms / Notes (Optional)
                </label>
                <textarea
                  value={patientForm.symptoms}
                  onChange={(e) => setPatientForm({ ...patientForm, symptoms: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Enter symptoms or notes"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddPatient(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingPatient}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {addingPatient ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Adding...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-5 w-5" />
                      Add to Queue
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Prescription Modal */}
      {showUploadPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b flex justify-between items-center bg-gradient-to-r from-purple-50 to-purple-100">
              <h3 className="font-bold text-2xl text-gray-900 flex items-center gap-2">
                <Upload className="h-6 w-6 text-purple-600" />
                Upload Prescription
              </h3>
              <button
                onClick={() => {
                  setShowUploadPrescription(false);
                  setPrescriptionFile(null);
                  setPrescriptionNotes('');
                }}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-200 transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleUploadPrescription} className="p-6">
              {/* File Upload */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prescription File *
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-500 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setPrescriptionFile(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                    id="prescription-file"
                    required
                  />
                  <label htmlFor="prescription-file" className="cursor-pointer">
                    {prescriptionFile ? (
                      <div className="flex items-center justify-center gap-2">
                        <FileText className="h-8 w-8 text-purple-600" />
                        <div className="text-left">
                          <p className="text-sm font-medium text-gray-900">{prescriptionFile.name}</p>
                          <p className="text-xs text-gray-500">
                            {(prescriptionFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">
                          Click to upload prescription
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          PDF, JPG, PNG (Max 10MB)
                        </p>
                      </>
                    )}
                  </label>
                </div>
              </div>

              {/* Notes */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  value={prescriptionNotes}
                  onChange={(e) => setPrescriptionNotes(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  rows={3}
                  placeholder="Add any notes about the prescription..."
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadPrescription(false);
                    setPrescriptionFile(null);
                    setPrescriptionNotes('');
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingPrescription || !prescriptionFile}
                  className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {uploadingPrescription ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5" />
                      Upload
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Slip Modal */}
      {qrSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b flex justify-between items-center bg-gradient-to-r from-green-50 to-green-100">
              <h3 className="font-bold text-2xl text-gray-900 flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
                Patient Added Successfully!
              </h3>
              <button
                onClick={() => setQrSlip(null)}
                className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-200 transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div ref={qrSlipRef} className="p-8 bg-white">
              {/* Token Number */}
              <div className="text-center mb-6">
                <div className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-2">Queue Token</div>
                <div className="text-7xl font-black text-purple-600 mb-2">#{qrSlip.tokenNumber}</div>
                <div className="text-sm text-gray-500">Please keep this slip for reference</div>
              </div>

              {/* Patient Details */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-gray-500" />
                  <span className="font-medium text-gray-700">Patient:</span>
                  <span className="text-gray-900">{qrSlip.patientName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span className="font-medium text-gray-700">Phone:</span>
                  <span className="text-gray-900">{qrSlip.patientPhone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Stethoscope className="h-4 w-4 text-gray-500" />
                  <span className="font-medium text-gray-700">Doctor:</span>
                  <span className="text-gray-900">{qrSlip.doctorName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Building className="h-4 w-4 text-gray-500" />
                  <span className="font-medium text-gray-700">Department:</span>
                  <span className="text-gray-900">{qrSlip.department}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="font-medium text-gray-700">Date:</span>
                  <span className="text-gray-900">{qrSlip.date}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <span className="font-medium text-gray-700">Time:</span>
                  <span className="text-gray-900">{qrSlip.time}</span>
                </div>
              </div>

              {/* QR Code */}
              <div className="bg-white border-2 border-purple-200 rounded-xl p-4 mb-4">
                <div className="text-center">
                  <img src={qrSlip.qrCodeImage} alt="QR Code" className="mx-auto w-48 h-48" />
                  <p className="text-xs text-gray-500 mt-2">Scan this QR code at the reception</p>
                </div>
              </div>

              {/* Appointment ID */}
              <div className="text-center text-xs text-gray-500 font-mono bg-gray-100 px-3 py-2 rounded">
                ID: {qrSlip.appointmentId}
              </div>
            </div>

            {/* Download Button */}
            <div className="p-6 border-t bg-gray-50">
              <button
                onClick={downloadQRSlip}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                <Download className="h-5 w-5" />
                Download Queue Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div >
  );
};

export default AdminAppointmentsPage;