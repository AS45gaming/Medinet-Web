import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  Stethoscope,
  MapPin,
  Building,
  CheckCircle,
  ChevronRight,
  Star,
  Award,
  Users,
  Video,
  Monitor,
  Home,
  CreditCard,
  Wallet,
  QrCode,
  Loader,
  HelpCircle,
  WifiOff,
  AlertCircle
} from "lucide-react";
import TimeSlotPicker from './TimeSlotPicker';
import { getSlotsForDate, TimeSlot } from '../../../hooks/timeSlotUtils.ts';

// Centralized API base (works with Vite env or defaults to localhost)
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const consultationTypeDetails = {
  "in-person": {
    label: "In-Person Visit",
    description: "Visit the hospital for physical consultation",
    icon: Home,
    color: "blue"
  },
  "video": {
    label: "Video Consultation",
    description: "Video call with the doctor",
    icon: Video,
    color: "green"
  },
  "audio": {
    label: "Audio Consultation",
    description: "Phone call with the doctor",
    icon: Monitor,
    color: "purple"
  }
};

const paymentMethods = {
  cash: {
    label: "Cash Payment",
    description: "Pay in cash at the hospital",
    icon: Wallet,
    color: "green"
  },
  card: {
    label: "Credit/Debit Card",
    description: "Pay securely with your card",
    icon: CreditCard,
    color: "blue"
  },
  upi: {
    label: "UPI Payment",
    description: "Pay using UPI apps",
    icon: QrCode,
    color: "purple"
  }
};

const AppointmentBooking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const hospital = location.state?.hospital;

  // If no hospital is provided, redirect back to selection
  useEffect(() => {
    if (!hospital) {
      console.warn('⚠️ No hospital provided');
    }
  }, [hospital]);

  // Form state
  const [formData, setFormData] = useState({
    patientName: "",
    patientPhone: "",
    patientEmail: "",
    patientAge: "",
    patientGender: "",
    appointmentDate: "",
    appointmentTime: "",
    department: "",
    doctorId: "",
    consultationType: "",
    symptoms: "",
    paymentMethod: ""
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState("");

  // Fetch specializations from backend
  const fetchSpecializations = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/hospitaldoctors/specializations/all`);
      const result = await response.json();

      if (result.success) {
        setSpecializations(result.data);
        setDepartments(result.data);
      }
    } catch (error) {
      console.error('Error fetching specializations:', error);
      setError('Failed to load departments');
    }
  };

  const fetchAvailableDoctors = async (specialization = "", hospitalName = "") => {
    try {
      setLoading(true);

      if (!hospitalName) {
        console.log('❌ No hospital name provided, skipping doctor fetch');
        setAvailableDoctors([]);
        return;
      }

      // Use the working endpoint with proper query parameters
      const params = new URLSearchParams();
      params.append('hospital', hospitalName);
      if (specialization && specialization !== 'all') {
        params.append('specialization', specialization);
      }

      const apiUrl = `${API_BASE}/api/hospitaldoctors?${params.toString()}`;
      console.log('🔍 Fetching doctors from:', apiUrl);
      console.log('📋 Hospital name:', hospitalName);
      console.log('📋 Specialization:', specialization);

      const response = await fetch(apiUrl);

      if (!response.ok) {
        console.error('❌ HTTP error:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('📥 Raw response:', result);

      if (result.success) {
        const doctors = result.data || result.doctors || [];
        console.log(`✅ Found ${doctors.length} doctors`);
        console.log('📋 Doctors data:', doctors);
        setAvailableDoctors(doctors);
      } else {
        console.error('❌ Failed to fetch doctors:', result.message);
        setAvailableDoctors([]);
      }
    } catch (error) {
      console.error('❌ Error fetching doctors:', error);
      setAvailableDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all appointments for slot availability checking
  const fetchAllAppointments = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/appointments/admin/all`);
      const result = await response.json();

      if (result.success) {
        setAllAppointments(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  // Fetch available time slots with capacity checking
  const fetchAvailableSlots = async (doctorId, date) => {
    try {
      if (!doctorId || !date) {
        setAvailableTimeSlots([]);
        return;
      }

      console.log('🕒 Generating time slots for doctor:', doctorId, 'date:', date);

      // Filter appointments for this doctor and date
      const doctorAppointments = allAppointments.filter(apt => {
        const aptDate = new Date(apt.date).toISOString().split('T')[0];
        const selectedDate = new Date(date).toISOString().split('T')[0];
        return (
          apt.doctor?.id === doctorId &&
          aptDate === selectedDate &&
          apt.status !== 'cancelled'
        );
      });

      // Generate slots with availability
      const slots = getSlotsForDate(doctorAppointments, date);
      setAvailableTimeSlots(slots);
      console.log(`✅ Generated ${slots.length} time slots`);
    } catch (error) {
      console.error('❌ Error generating slots:', error);
      setAvailableTimeSlots([]);
    }
  };

  // Track browser online/offline status so we can show an offline page
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Initialize specializations and appointments
  useEffect(() => {
    fetchSpecializations();
    fetchAllAppointments();
  }, []);

  // Fetch doctors when department or hospital changes
  useEffect(() => {
    console.log('🔄 Doctor fetch useEffect triggered');
    console.log('📋 Form department:', formData.department);
    console.log('🏥 Hospital:', hospital);
    console.log('🏥 Hospital name:', hospital?.name);

    if (formData.department && hospital?.name) {
      // Use exact hospital name from database or fallback to a working name
      const hospitalName = hospital.name === 'AIIMS Bhubaneswar' ? 'AIIMS Hospital' : hospital.name;
      console.log('✅ Conditions met, fetching doctors with hospital name:', hospitalName);
      fetchAvailableDoctors(formData.department, hospitalName);
    } else {
      console.log('❌ Conditions not met, clearing doctors');
      setAvailableDoctors([]);
      setFormData(prev => ({ ...prev, doctorId: "" }));
    }
  }, [formData.department, hospital]);

  // Fetch slots when doctor or date changes
  useEffect(() => {
    if (formData.doctorId && formData.appointmentDate) {
      fetchAvailableSlots(formData.doctorId, formData.appointmentDate);
    } else {
      setAvailableTimeSlots([]);
      setFormData(prev => ({ ...prev, appointmentTime: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.doctorId, formData.appointmentDate]);

  // Update selected doctor when doctorId changes
  useEffect(() => {
    if (formData.doctorId && availableDoctors.length > 0) {
      const doctor = availableDoctors.find(doc =>
        doc.id === formData.doctorId || doc._id === formData.doctorId
      );
      setSelectedDoctor(doctor);
      console.log('✅ Selected doctor:', doctor);
    } else {
      setSelectedDoctor(null);
    }
  }, [formData.doctorId, availableDoctors]);

  // Debug currentStep changes
  useEffect(() => {
    console.log('🔄 currentStep changed to:', currentStep);
    console.log('📊 formData:', formData);
  }, [currentStep]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear validation error when user starts typing
    if (validationError) {
      setValidationError("");
    }

    // Reset dependent fields when department changes
    if (name === "department") {
      setFormData(prev => ({
        ...prev,
        department: value,
        doctorId: "",
        consultationType: "",
        appointmentDate: "",
        appointmentTime: ""
      }));
      setSelectedDoctor(null);
    }

    // Reset consultation type and time when doctor changes
    if (name === "doctorId") {
      setFormData(prev => ({
        ...prev,
        doctorId: value,
        consultationType: "",
        appointmentDate: "",
        appointmentTime: ""
      }));
    }
  };

  const handleConsultationTypeSelect = (type) => {
    setFormData(prev => ({
      ...prev,
      consultationType: type
    }));
  };

  const handlePaymentMethodSelect = (method) => {
    setFormData(prev => ({
      ...prev,
      paymentMethod: method
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Save patient data to localStorage for visit history access
      const patientData = {
        name: formData.patientName,
        email: formData.patientEmail,
        phone: formData.patientPhone,
        age: parseInt(formData.patientAge),
        gender: formData.patientGender
      };

      localStorage.setItem('patient', JSON.stringify(patientData));
      localStorage.setItem('patientEmail', formData.patientEmail);
      localStorage.setItem('patientPhone', formData.patientPhone);

      // Prepare data for backend
      const appointmentData = {
        patient: {
          name: formData.patientName,
          email: formData.patientEmail,
          phone: formData.patientPhone,
          age: parseInt(formData.patientAge),
          gender: formData.patientGender
        },
        doctorId: formData.doctorId,
        date: formData.appointmentDate,
        time: formData.appointmentTime,
        consultationType: formData.consultationType,
        symptoms: formData.symptoms,
        paymentMethod: formData.paymentMethod,
        patientId: `PAT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Generate unique patient ID
        hospitalId: hospital?.id || hospital?._id || `HOSP_${hospital.name.replace(/\s+/g, '_').toUpperCase()}`, // Use hospital ID or generate one
        queueNumber: Math.floor(Math.random() * 100) + 1 // Generate queue number (1-100)
      };

      const response = await fetch(`${API_BASE}/api/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appointmentData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        console.log('✅ SUCCESS: Appointment booked!', result);

        // Navigate to confirmation page with backend data
        navigate("/appointment-confirmation", {
          state: {
            hospital,
            doctor: selectedDoctor,
            appointmentData: result.data,
            appointmentId: result.appointmentId || result.data?.appointmentId,
            queueNumber: result.data?.queueNumber,
            patientId: result.data?.patientId,
            hospitalId: result.data?.hospitalId,
            patientData: {
              name: formData.patientName,
              phone: formData.patientPhone,
              email: formData.patientEmail
            }
          }
        });
      } else {
        console.error('❌ Booking error:', result);

        // Show more specific error message
        let errorMessage = 'Booking failed';

        if (result.errors && result.errors.length > 0) {
          // Validation errors
          errorMessage = result.errors.map(err => err.msg).join(', ');
        } else if (result.message) {
          // Backend error message
          errorMessage = result.message;
        } else if (result.error) {
          // Detailed error
          errorMessage = result.error;
        } else {
          errorMessage = 'Unknown error occurred while booking appointment';
        }

        alert(`Booking failed: ${errorMessage}`);
      }

    } catch (error) {
      console.error('❌ Network error:', error);
      alert('Network error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Function to handle department assistance (routes to chatbot with context)
  const handleFindDepartment = () => {
    navigate("/home", {
      state: {
        hospital,
        patientData: {
          name: formData.patientName,
          phone: formData.patientPhone,
          email: formData.patientEmail,
          age: formData.patientAge,
          gender: formData.patientGender
        },
        symptoms: formData.symptoms
      }
    });
  };

  // Allow user to retry after connection restores
  const handleRetryConnection = () => {
    if (navigator.onLine) {
      setIsOffline(false);
      fetchSpecializations();
      fetchAllAppointments();
      if (formData.department && hospital?.name) {
        const hospitalName = hospital.name === 'AIIMS Bhubaneswar' ? 'AIIMS Hospital' : hospital.name;
        fetchAvailableDoctors(formData.department, hospitalName);
      }
    } else {
      setIsOffline(true);
    }
  };

  // Navigation functions
  const goToNextStep = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const goToPreviousStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const steps = [
    { 
      number: 1, 
      title: "Patient Details", 
      description: "Your information",
      active: currentStep === 1,
      completed: currentStep > 1,
      icon: User
    },
    { 
      number: 2, 
      title: "Select Doctor", 
      description: "Choose specialist",
      active: currentStep === 2,
      completed: currentStep > 2,
      icon: Stethoscope
    },
    { 
      number: 3, 
      title: "Consultation Type", 
      description: "Visit preference",
      active: currentStep === 3,
      completed: currentStep > 3,
      icon: Video
    },
    { 
      number: 4, 
      title: "Appointment Time", 
      description: "Schedule slot",
      active: currentStep === 4,
      completed: currentStep > 4,
      icon: Calendar
    },
    { 
      number: 5, 
      title: "Payment Method", 
      description: "Payment option",
      active: currentStep === 5,
      completed: currentStep > 5,
      icon: CreditCard
    },
    { 
      number: 6, 
      title: "Confirmation", 
      description: "Review & book",
      active: currentStep === 6,
      completed: currentStep > 6,
      icon: CheckCircle
    }
  ];

  const getConsultationFee = () => {
    return selectedDoctor?.consultationFee || 0;
  };

  const validateCurrentStep = () => {
    setValidationError("");
    
    switch (currentStep) {
      case 1:
        if (!formData.patientName || !formData.patientPhone || !formData.patientEmail || !formData.patientAge || !formData.patientGender || !formData.department) {
          setValidationError("Please fill all required patient details");
          return false;
        }
        break;
      case 2:
        if (!formData.doctorId) {
          setValidationError("Please select a doctor");
          return false;
        }
        break;
      case 3:
        if (!formData.consultationType) {
          setValidationError("Please select a consultation type");
          return false;
        }
        break;
      case 4:
        if (!formData.appointmentDate || !formData.appointmentTime) {
          setValidationError("Please select date and time");
          return false;
        }
        break;
      case 5:
        if (!formData.paymentMethod) {
          setValidationError("Please select a payment method");
          return false;
        }
        break;
    }
    return true;
  };

  // Validation function for button styling (no side effects)
  const validateCurrentStepForButton = () => {
    switch (currentStep) {
      case 1:
        return !!(formData.patientName && formData.patientPhone && formData.patientEmail && formData.patientAge && formData.patientGender && formData.department);
      case 2:
        return !!formData.doctorId;
      case 3:
        return !!formData.consultationType;
      case 4:
        return !!(formData.appointmentDate && formData.appointmentTime);
      case 5:
        return !!formData.paymentMethod;
      default:
        return true;
    }
  };

  // Show offline error page if network is unavailable
  if (isOffline) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-8 max-w-lg w-full text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <WifiOff className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">You are offline</h1>
          </div>
          <p className="text-gray-600">
            Please check your internet connection. We'll resume once you're back online.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleRetryConnection}
              className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Retry Connection
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-5 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If no hospital data, redirect back
  if (!hospital) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Hospital Selected</h1>
          <p className="text-gray-600 mb-6">Please select a hospital first to book an appointment.</p>
          <Link
            to="/hospital-info"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Hospitals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Hospital
            </button>

            <div className="flex items-center gap-2">
              <Building className="h-6 w-6 text-blue-600" />
              <span className="font-semibold text-gray-700">Book Appointment</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Hospital Info Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200">
          <div className="flex items-start gap-4">
            <img
              src={hospital.imageUrl || "/images/hospital-placeholder.jpg"}
              alt={hospital.name}
              className="w-20 h-20 rounded-xl object-cover"
            />
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{hospital.name}</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <span>{hospital.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-green-600" />
                  <span>{hospital.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-purple-600" />
                  <span>{hospital.specialty}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-orange-600" />
                  <span>{hospital.type} Hospital</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Progress Steps */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200">
          <div className="flex items-center justify-between overflow-x-auto">
            {steps.map((step, index) => (
              <React.Fragment key={step.number}>
                <div className="flex flex-col items-center flex-shrink-0 min-w-0">
                  {/* Step Circle with Icon */}
                  <div className={`relative w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    step.active
                      ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200 scale-110'
                      : step.completed
                      ? 'bg-green-500 border-green-500'
                      : 'border-gray-300 bg-gray-50'
                  }`}>
                    {step.completed && !step.active ? (
                      <CheckCircle className="h-6 w-6 text-white" />
                    ) : step.active ? (
                      <step.icon className="h-6 w-6 text-white animate-pulse" />
                    ) : (
                      <step.icon className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                  
                  {/* Step Title and Description */}
                  <div className="mt-3 text-center">
                    <h3 className={`font-semibold text-sm transition-colors ${
                      step.active 
                        ? 'text-blue-600' 
                        : step.completed 
                        ? 'text-green-600' 
                        : 'text-gray-500'
                    }`}>
                      {step.title}
                    </h3>
                    <p className={`text-xs mt-1 transition-colors ${
                      step.active 
                        ? 'text-blue-500' 
                        : step.completed 
                        ? 'text-green-500' 
                        : 'text-gray-400'
                    }`}>
                      {step.description}
                    </p>
                  </div>
                </div>
                
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 mt-6 transition-colors ${
                    step.completed ? 'bg-green-500' : 'bg-gray-300'
                  }`}></div>
                )}
              </React.Fragment>
            ))}
          </div>
          
          {/* Progress Bar */}
          <div className="mt-6 bg-gray-200 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            ></div>
          </div>
          
          {/* Current Step Info */}
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Step {currentStep} of {steps.length}: 
              <span className="font-semibold text-blue-600 ml-1">
                {steps[currentStep - 1]?.title}
              </span>
            </p>
          </div>
        </div>

        {/* Appointment Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
          {/* Validation Error Display */}
          {validationError && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-red-700 text-sm font-medium">{validationError}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            {/* Step 1: Patient Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Patient Information</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="text"
                        name="patientName"
                        value={formData.patientName}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your full name"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="tel"
                        name="patientPhone"
                        value={formData.patientPhone}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="email"
                        name="patientEmail"
                        value={formData.patientEmail}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Age *
                    </label>
                    <input
                      type="number"
                      name="patientAge"
                      value={formData.patientAge}
                      onChange={handleInputChange}
                      required
                      min="1"
                      max="120"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your age"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gender *
                    </label>
                    <select
                      name="patientGender"
                      value={formData.patientGender}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Department/Specialization *
                    </label>
                    <select
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Department</option>
                      {specializations.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>

                    {/* "Don't Know Department" CTA - opens chatbot helper */}
                    <Link
                      to="/home"
                      state={{
                        hospital,
                        patientData: {
                          name: formData.patientName,
                          phone: formData.patientPhone,
                          email: formData.patientEmail,
                          age: formData.patientAge,
                          gender: formData.patientGender
                        },
                        symptoms: formData.symptoms
                      }}
                      className="mt-3 flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>Not sure which department? Let AI Find It</span>
                    </Link>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Symptoms / Reason for Visit
                  </label>
                  <textarea
                    name="symptoms"
                    value={formData.symptoms}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe your symptoms or reason for visit"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Select Doctor */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Select Doctor</h2>
                <p className="text-gray-600 mb-6">
                  Choose a doctor from the {formData.department} department at {hospital.name}
                </p>

                {loading ? (
                  <div className="text-center py-8">
                    <Loader className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">Loading available doctors...</p>
                  </div>
                ) : availableDoctors.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">
                      {formData.department
                        ? `No ${formData.department} doctors found at ${hospital.name}. Please try another department.`
                        : "Please select a department first to see available doctors."
                      }
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {availableDoctors.map((doctor) => {
                      const doctorId = doctor.id || doctor._id?.toString();
                      return (
                        <div
                          key={doctorId}
                          className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${formData.doctorId === doctorId
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300"
                            }`}
                          onClick={() => handleInputChange({
                            target: { name: "doctorId", value: doctorId }
                          })}
                        >
                          <div className="flex items-center gap-4">
                            <img
                              src={doctor.image || "/api/placeholder/100/100"}
                              alt={doctor.name}
                              className="w-16 h-16 rounded-full object-cover"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-gray-900">{doctor.name}</h3>
                                <div className="flex items-center gap-1">
                                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                                  <span className="text-sm font-medium">{doctor.rating || 4.5}</span>
                                </div>
                              </div>
                              <p className="text-blue-600 font-medium">{doctor.specialization || 'General Practice'}</p>
                              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <Award className="h-4 w-4" />
                                  <span>{doctor.yearsOfExperience} years experience</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Building className="h-4 w-4" />
                                  <span>{doctor.hospital}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-4 mt-2 text-sm">
                                <div className="flex items-center gap-1">
                                  <span className="text-gray-600">Qualifications:</span>
                                  <span className="font-medium">{doctor.qualifications?.join(', ')}</span>
                                </div>
                              </div>
                              <div className="mt-2">
                                <span className="text-lg font-bold text-green-600">
                                  ₹{doctor.consultationFee}
                                </span>
                                <span className="text-gray-500 text-sm ml-2">consultation fee</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Consultation Type */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Select Consultation Type</h2>

                {selectedDoctor && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedDoctor.image || "/api/placeholder/100/100"}
                        alt={selectedDoctor.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="font-semibold text-blue-900">{selectedDoctor?.name || 'Doctor'}</h3>
                        <p className="text-blue-700 text-sm">{selectedDoctor?.specialization || 'General Practice'}</p>
                        <p className="text-green-600 font-semibold">₹{selectedDoctor.consultationFee}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(consultationTypeDetails).map(([type, details]) => {
                    const Icon = details.icon;

                    return (
                      <div
                        key={type}
                        className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${formData.consultationType === type
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-blue-300"
                          }`}
                        onClick={() => handleConsultationTypeSelect(type)}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${details.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                            details.color === 'green' ? 'bg-green-100 text-green-600' :
                              'bg-purple-100 text-purple-600'
                            }`}>
                            {Icon && <Icon className="h-5 w-5" />}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{details.label}</h3>
                            <p className="text-gray-600 text-sm mt-1">{details.description}</p>
                            {formData.consultationType === type && (
                              <CheckCircle className="h-5 w-5 text-green-500 mt-2" />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {!selectedDoctor && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-700 text-sm">
                      Please select a doctor first to choose consultation type.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Appointment Time */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Select Appointment Time</h2>
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                    <Clock className="h-4 w-4" />
                    <span>Choose your preferred slot</span>
                  </div>
                </div>

                {selectedDoctor && formData.consultationType && (
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5 mb-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <img
                            src={selectedDoctor.image || "/api/placeholder/100/100"}
                            alt={selectedDoctor.name}
                            className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md"
                          />
                          <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white"></div>
                        </div>
                        <div>
                          <h3 className="font-bold text-blue-900 text-lg">{selectedDoctor.name}</h3>
                          <p className="text-blue-700 text-sm font-medium">{selectedDoctor.specialization}</p>
                          <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formData.appointmentDate || 'Select date'}
                            </span>
                            {formData.appointmentTime && (
                              <span className="flex items-center gap-1 text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full">
                                <Clock className="h-3 w-3" />
                                {formData.appointmentTime}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600 mb-1">Consultation Fee</p>
                        <p className="text-2xl font-bold text-green-600">₹{getConsultationFee()}</p>
                        <p className="text-xs text-gray-500">{consultationTypeDetails[formData.consultationType]?.label}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Date Selection */}
                  <div className="lg:col-span-1">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      <span className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        Preferred Date *
                      </span>
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        name="appointmentDate"
                        value={formData.appointmentDate}
                        onChange={handleInputChange}
                        required
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all font-medium"
                      />
                    </div>

                    {/* Quick Date Selection */}
                    <div className="mt-4 space-y-2">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Quick Select</p>
                      <div className="grid grid-cols-1 gap-2">
                        {[0, 1, 2, 3].map((days) => {
                          const date = new Date();
                          date.setDate(date.getDate() + days);
                          const dateStr = date.toISOString().split('T')[0];
                          const isSelected = formData.appointmentDate === dateStr;
                          const label = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

                          return (
                            <button
                              key={days}
                              type="button"
                              onClick={() => handleInputChange({ target: { name: 'appointmentDate', value: dateStr } })}
                              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isSelected
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      <span className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-600" />
                        Available Time Slots *
                      </span>
                    </label>

                    {formData.doctorId && formData.appointmentDate && availableTimeSlots.length > 0 ? (
                      <TimeSlotPicker
                        slots={availableTimeSlots}
                        selectedSlot={formData.appointmentTime}
                        onSlotSelect={(slot) => {
                          setFormData(prev => ({
                            ...prev,
                            appointmentTime: slot.displayTime
                          }));
                        }}
                        disabled={loading}
                      />
                    ) : formData.doctorId && formData.appointmentDate ? (
                      <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                        <Loader className="h-10 w-10 text-blue-600 animate-spin mx-auto mb-4" />
                        <p className="text-gray-600 font-medium">Loading available time slots...</p>
                        <p className="text-sm text-gray-400 mt-2">Please wait while we fetch the schedule</p>
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                        <Calendar className="h-10 w-10 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 font-medium">Please select a date first</p>
                        <p className="text-sm text-gray-400 mt-2">Time slots will appear here</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Selected Time Preview */}
                {formData.appointmentDate && formData.appointmentTime && (
                  <div className="mt-8 bg-green-50 border-2 border-green-200 rounded-xl p-6">
                    <div className="flex items-center gap-4">
                      <div className="bg-green-100 p-3 rounded-full">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-green-800 font-semibold text-lg">Time Slot Selected!</p>
                        <p className="text-green-700">
                          {new Date(formData.appointmentDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          <span className="mx-2">at</span>
                          <span className="font-bold">{formData.appointmentTime}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {(!formData.doctorId || !formData.consultationType) && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                    <p className="text-yellow-700 text-sm">
                      {!formData.doctorId ? "Please select a doctor first." : "Please select a consultation type first."}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Payment Method */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Select Payment Method</h2>
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                    <CreditCard className="h-4 w-4" />
                    <span>Secure Payment</span>
                  </div>
                </div>

                {/* Complete Booking Summary Card */}
                <div className="bg-gradient-to-br from-blue-50 via-white to-blue-50 border-2 border-blue-200 rounded-xl p-6 shadow-md">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-blue-200">
                    <div className="bg-blue-600 p-2 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">Booking Summary</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {/* Doctor Info */}
                    <div className="flex items-start gap-3 bg-white p-3 rounded-lg shadow-sm">
                      <img
                        src={selectedDoctor?.image || "/api/placeholder/100/100"}
                        alt={selectedDoctor?.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-gray-500 text-xs uppercase tracking-wide">Doctor</p>
                        <p className="font-semibold text-gray-900">{selectedDoctor?.name}</p>
                        <p className="text-blue-600 text-sm">{selectedDoctor?.specialization}</p>
                      </div>
                    </div>

                    {/* Appointment Date & Time */}
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                      <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Date & Time</p>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">{new Date(formData.appointmentDate).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-green-600">{formData.appointmentTime}</span>
                      </div>
                    </div>

                    {/* Consultation Type */}
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                      <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Consultation Type</p>
                      <div className="flex items-center gap-2">
                        {React.createElement(consultationTypeDetails[formData.consultationType]?.icon || Home, { className: "h-4 w-4 text-blue-600" })}
                        <span className="font-medium">{consultationTypeDetails[formData.consultationType]?.label}</span>
                      </div>
                    </div>

                    {/* Hospital */}
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                      <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Hospital</p>
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">{hospital?.name}</span>
                      </div>
                    </div>

                    {/* Patient Info */}
                    <div className="bg-white p-3 rounded-lg shadow-sm md:col-span-2">
                      <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Patient</p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-blue-600" />
                          <span className="font-medium">{formData.patientName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-green-600" />
                          <span className="text-sm">{formData.patientPhone}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fee Summary */}
                  <div className="mt-6 pt-4 border-t-2 border-blue-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-600 text-sm">Consultation Fee</p>
                        <p className="text-xs text-gray-500">Inclusive of all taxes</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-green-600">₹{getConsultationFee()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">Choose Payment Method</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {Object.entries(paymentMethods).map(([method, details]) => {
                      const Icon = details.icon;
                      const isSelected = formData.paymentMethod === method;

                      return (
                        <div
                          key={method}
                          onClick={() => handlePaymentMethodSelect(method)}
                          className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${isSelected
                            ? 'border-blue-600 bg-blue-50 shadow-lg ring-2 ring-blue-200'
                            : 'border-gray-200 hover:border-blue-300 hover:shadow-md bg-white'
                            }`}
                        >
                          {/* Selected Badge */}
                          {isSelected && (
                            <div className="absolute top-3 right-3">
                              <div className="bg-blue-600 rounded-full p-1">
                                <CheckCircle className="h-4 w-4 text-white" />
                              </div>
                            </div>
                          )}

                          <div className="flex items-start gap-3">
                            <div className={`p-3 rounded-xl ${details.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                              details.color === 'green' ? 'bg-green-100 text-green-600' :
                                'bg-purple-100 text-purple-600'
                              }`}>
                              <Icon className="h-6 w-6" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{details.label}</h4>
                              <p className="text-gray-500 text-sm mt-1">{details.description}</p>
                            </div>
                          </div>

                          {/* Recommended Badge for Cash */}
                          {method === 'cash' && (
                            <div className="mt-3 inline-block bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                              Recommended
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Security Note */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-start gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg flex-shrink-0">
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Secure Payment</p>
                    <p className="text-sm text-gray-600">Your payment information is encrypted and secure. Cash payments are accepted directly at the hospital.</p>
                  </div>
                </div>

                {/* Payment Method Selected Preview */}
                {formData.paymentMethod && (
                  <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
                    <div className="flex items-center gap-4">
                      <div className="bg-green-100 p-3 rounded-full">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-green-800 font-semibold text-lg">Payment Method Selected!</p>
                        <p className="text-green-700">{paymentMethods[formData.paymentMethod]?.label}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 6: Confirmation */}
            {currentStep === 6 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Confirm Appointment</h2>

                <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                  <h3 className="font-semibold text-gray-900">Appointment Summary</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Patient Name:</span>
                      <p className="font-medium">{formData.patientName}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Phone:</span>
                      <p className="font-medium">{formData.patientPhone}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Email:</span>
                      <p className="font-medium">{formData.patientEmail}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Age & Gender:</span>
                      <p className="font-medium">{formData.patientAge} years, {formData.patientGender}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Department:</span>
                      <p className="font-medium">{formData.department}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Doctor:</span>
                      <p className="font-medium">{selectedDoctor?.name}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Consultation Type:</span>
                      <p className="font-medium">
                        {consultationTypeDetails[formData.consultationType]?.label}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Consultation Fee:</span>
                      <p className="font-medium text-green-600">₹{getConsultationFee()}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Date & Time:</span>
                      <p className="font-medium">{formData.appointmentDate} at {formData.appointmentTime}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Hospital:</span>
                      <p className="font-medium">{hospital.name}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Payment Method:</span>
                      <p className="font-medium capitalize">{formData.paymentMethod}</p>
                    </div>
                    {formData.symptoms && (
                      <div className="md:col-span-2">
                        <span className="text-gray-600">Symptoms:</span>
                        <p className="font-medium">{formData.symptoms}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <div>
                      <h4 className="font-semibold text-green-900">Ready to Book</h4>
                      <p className="text-green-700 text-sm">
                        Your appointment will be confirmed once you click "Book Appointment"
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons - Always Visible */}
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={goToPreviousStep}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  disabled={loading}
                >
                  Previous
                </button>
              ) : (
                <div></div>
              )}

              {currentStep < 6 ? (
                <button
                  type="button"
                  onClick={goToNextStep}
                  className={`px-6 py-3 rounded-lg font-medium flex items-center gap-2 ${
                    validateCurrentStepForButton() 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-300 text-gray-500 pointer-events-none'
                  }`}
                  disabled={!validateCurrentStepForButton() || loading}
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      Booking...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Book Appointment
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AppointmentBooking;