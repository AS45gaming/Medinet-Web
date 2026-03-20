import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Button } from "../../../../ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../../../ui/card";
import { Input } from "../../../../ui/input";
import { Label } from "../../../../ui/label";
import { Textarea } from "../../../../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../ui/select";
import { Calendar } from "../../../../ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../ui/popover";
import { Badge } from "../../../../ui/badge";
import { Separator } from "../../../../ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../ui/tabs";
import { useParams, Link, useNavigate } from "react-router-dom";
import { cn } from "../../../../lib/utils";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  CreditCard,
  User,
  MapPin,
  Star,
  Shield,
  CheckCircle2,
  Video,
  Phone,
  Sparkles,
  Zap,
  HeartPulse,
  UserCircle,
  PhoneIcon,
  MapPinIcon,
  FileText,
  Mail,
  CheckCircle,
  Download,
  ArrowRight,
  Building,
  Smartphone,
  Wallet,
  Lock,
  QrCode,
  Scan,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Info,
  Stethoscope,
  ShieldCheck,
  Bell,
  FileCheck,
  Sunrise,
  Sun,
  Sunset,
  Ticket,
  CalendarDays,
  ClipboardCheck,
  Send,
  Share2,
  MessageSquare,
  AlertTriangle,
  ShieldAlert,
} from "lucide-react";
import {
  format,
  addDays,
  isBefore,
  startOfToday,
  isSameDay,
  addMinutes,
} from "date-fns";
import jsPDF from "jspdf";
import QRCode from "qrcode";
import { toast, Toaster } from "react-hot-toast";

interface PatientDetails {
  fullName: string;
  age: string;
  gender: string;
  mobileNumber: string;
  email: string; 
  aadharNumber: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  emergencyContact: string;
}

type PaymentMethod = "card" | "upi" | "netbanking" | "wallet" | "paylater";
type BookingStep = "booking" | "payment" | "success" | "processing";

const BookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const successAudioRef = useRef<HTMLAudioElement>(null);

  // Core State
  const [doctor, setDoctor] = useState<any>(null);
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [currentStep, setCurrentStep] = useState<BookingStep>("booking");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState("");
  const [appointmentType, setAppointmentType] = useState("consultation");
  const [reason, setReason] = useState("");
  const [patientDetails, setPatientDetails] = useState<PatientDetails>({
    fullName: "",
    age: "",
    gender: "",
    mobileNumber: "",
    email: "",
    aadharNumber: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    emergencyContact: "",
  });

  // Booking & Payment State
  const [bookingId, setBookingId] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRedirect, setShowRedirect] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [activeTab, setActiveTab] = useState("qr");
  const [isScanning, setIsScanning] = useState(false);
  const [timeSlots, setTimeSlots] = useState<Array<{ time: string; available: boolean }>>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("morning");
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [processingStage, setProcessingStage] = useState<string>("");

  const [paymentInfo, setPaymentInfo] = useState({
    cardholderName: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    upiId: "",
    mobileNumber: "",
    bank: "",
    wallet: ""
  });

  // Group time slots by time of day
  const groupedSlots = useMemo(() => {
    const morning: any[] = [];
    const afternoon: any[] = [];
    const evening: any[] = [];

    timeSlots.forEach(slot => {
      const [time, period] = slot.time.split(' ');
      const hour = parseInt(time.split(':')[0]);

      if (period === 'AM') {
        morning.push(slot);
      } else {
        if (hour === 12 || hour < 4) {
          afternoon.push(slot);
        } else {
          evening.push(slot);
        }
      }
    });

    return { morning, afternoon, evening };
  }, [timeSlots]);

  // Derived State
  const doctorName = doctor ? `${doctor.firstName || ''} ${doctor.lastName || ''}`.trim() : "Doctor";

  // Effects
  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoadingDoctor(true);
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/doctors/public/doctor/${id}`
        );
        if (!response.ok) throw new Error('Doctor not found');
        const data = await response.json();
        if (data.success) setDoctor(data.data);
      } catch (error) {
        console.error('Error fetching doctor:', error);
        setDoctor(null);
      } finally {
        setLoadingDoctor(false);
      }
    };
    if (id) fetchDoctor();
  }, [id]);

  useEffect(() => {
    const fetchTimeSlots = async () => {
      if (!(doctor?._id || doctor?.id) || !selectedDate) {
        setTimeSlots([]);
        return;
      }
      try {
        setLoadingSlots(true);
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const dId = doctor._id || doctor.id;

        const response = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/doctor-bookings/slots/available?doctorId=${dId}&date=${dateStr}`
        );
        if (!response.ok) throw new Error('Failed to fetch time slots');
        const data = await response.json();
        if (data.success) setTimeSlots(data.data);
      } catch (error) {
        console.error('Error fetching time slots:', error);
        setTimeSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchTimeSlots();
  }, [doctor?._id, selectedDate]);

  useEffect(() => {
    const saved = localStorage.getItem("patientDetails");
    if (saved) setPatientDetails(JSON.parse(saved));
  }, []);

  // FIXED: Proper success flow with countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (currentStep === 'success') {
      // Play success sound
      if (successAudioRef.current) {
        successAudioRef.current.play().catch(() => {});
      }
      
      // Show redirect after 2 seconds
      const redirectTimer = setTimeout(() => setShowRedirect(true), 2000);
      
      // Start countdown
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            navigate("/Appointment-Management-panel");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => {
        clearTimeout(redirectTimer);
        clearInterval(timer);
      };
    }
  }, [currentStep, navigate]);

  // Handlers
  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
    setSelectedTime("");
  };

  const handlePatientDetailsChange = (field: keyof PatientDetails, value: string) => {
    setPatientDetails(prev => ({ ...prev, [field]: value }));
  };

  const validateBookingDetails = () => {
    const errors: string[] = [];
    if (!selectedDate) errors.push("Please select an appointment date");
    if (!selectedTime) errors.push("Please select a time slot");
    if (!patientDetails.fullName.trim()) errors.push("Full name is required");
    if (!patientDetails.gender) errors.push("Gender is required");
    if (!patientDetails.mobileNumber.trim() || patientDetails.mobileNumber.length !== 10) 
      errors.push("Valid 10-digit mobile number is required");
    if (!patientDetails.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientDetails.email)) 
      errors.push("Valid email is required");
    if (!reason.trim()) errors.push("Please provide reason for visit");
    return errors;
  };

  const handleNextStep = () => {
    const errors = validateBookingDetails();
    if (errors.length > 0) {
      toast.error(`Required fields missing:\n• ${errors.join("\n• ")}`);
      return;
    }
    localStorage.setItem("patientDetails", JSON.stringify(patientDetails));
    setCurrentStep("payment");
  };

  const handlePreviousStep = () => {
    if (currentStep === "payment") setCurrentStep("booking");
  };

  // FIXED: Handle payment and booking creation properly
  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setProcessingStage("Processing payment...");

    try {
      // Step 1: Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 1500));
      setProcessingStage("Payment successful! Creating booking...");
      setPaymentCompleted(true);

      // Step 2: Create booking with all required data
      const bookingData = {
        patientDetails: { 
          ...patientDetails, 
          age: parseInt(patientDetails.age) || 0 
        },
        doctorId: doctor._id || doctor.id,
        doctorName: doctorName,
        doctorSpecialization: doctor.specialization,
        doctorImage: doctor.image || '',
        appointmentDate: selectedDate?.toISOString() || '',
        appointmentTime: selectedTime,
        consultationType: appointmentType.includes('virtual') ? 'video' : 'in-person',
        symptoms: reason,
        payment: {
          method: paymentMethod,
          amount: doctor.consultationFee,
          status: 'completed',
          transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
          paymentDate: new Date().toISOString(),
        },
        bookingStatus: 'confirmed',
        tokenNumber: Math.floor(Math.random() * 100) + 1,
        createdAt: new Date().toISOString(),
      };

      console.log("Sending booking data:", bookingData);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/doctor-bookings/create`,
        {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(bookingData),
        }
      );

      const responseText = await response.text();
      console.log("Raw response:", responseText);

      let resData;
      try {
        resData = JSON.parse(responseText);
      } catch (e) {
        console.error("Failed to parse response as JSON:", e);
        throw new Error("Invalid response from server");
      }

      if (!response.ok) {
        throw new Error(resData.message || `Failed to create booking (${response.status})`);
      }

      if (!resData.success) {
        throw new Error(resData.message || "Booking creation failed");
      }

      // Step 3: Store booking locally
      const bookingId = resData.data?._id || resData.data?.bookingId || `BKG${Date.now()}`;
      setBookingId(bookingId);
      setProcessingStage("Booking confirmed!");
      setBookingConfirmed(true);

      // Save to localStorage for AppointmentManagement page
      const newAppointment = {
        _id: bookingId,
        doctorId: doctor._id,
        doctorName: doctorName,
        specialty: doctor.specialization,
        category: 'doctor',
        date: format(selectedDate!, "yyyy-MM-dd"),
        timePeriod: selectedTime,
        type: appointmentType.includes('virtual') ? 'virtual' : 'in-person',
        status: 'confirmed',
        patient: {
          name: patientDetails.fullName,
          phone: patientDetails.mobileNumber,
          email: patientDetails.email,
          age: patientDetails.age,
          gender: patientDetails.gender,
          notes: reason
        },
        payment: {
          method: paymentMethod,
          amount: doctor.consultationFee,
          status: 'completed',
          transactionId: bookingData.payment.transactionId
        },
        bookingMethod: 'direct-doctor',
        location: {
          name: doctor.clinicName || 'Personal Clinic',
          type: appointmentType.includes('virtual') ? 'virtual' : 'personal-clinic',
          address: doctor.clinicAddress || doctor.address || ''
        },
        bookingId: bookingId,
        tokenNumber: bookingData.tokenNumber,
        createdAt: bookingData.createdAt
      };

      try {
        const stored = localStorage.getItem('userAppointments');
        const existingAppointments = stored ? JSON.parse(stored) : [];
        localStorage.setItem('userAppointments', JSON.stringify([newAppointment, ...existingAppointments]));
      } catch (storageError) {
        console.error("Local storage sync failed:", storageError);
      }

      // Step 4: Show success
      await new Promise(resolve => setTimeout(resolve, 1000));
      setCurrentStep('success');
      toast.success("Booking confirmed successfully!");

    } catch (error: any) {
      console.error("Booking error details:", error);
      toast.error(`Error: ${error.message}`);
      setPaymentCompleted(false);
      setBookingConfirmed(false);
    } finally {
      setIsProcessing(false);
      setProcessingStage("");
    }
  };

  const handleDownloadReceipt = async () => {
    try {
      const doc = new jsPDF();
      const qrDataUrl = await QRCode.toDataURL(`https://yourdomain.com/receipt/${bookingId}`);

      // Header with gradient effect
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, 210, 40, "F");
      doc.setFontSize(24);
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.text("APPOINTMENT CONFIRMED", 105, 25, { align: "center" });

      // Doctor Info
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "normal");
      doc.text(`Doctor: Dr. ${doctorName}`, 20, 60);
      doc.text(`Specialty: ${doctor.specialization}`, 20, 70);
      doc.text(`Date: ${selectedDate ? format(selectedDate, "PPP") : ""}`, 20, 80);
      doc.text(`Time: ${selectedTime}`, 20, 90);
      doc.text(`Patient: ${patientDetails.fullName}`, 20, 100);
      doc.text(`Token #: ${Math.floor(Math.random() * 100) + 1}`, 20, 110);
      doc.text(`Booking ID: ${bookingId}`, 20, 120);

      // QR Code
      doc.addImage(qrDataUrl, "PNG", 140, 50, 50, 50);
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text("Scan to verify appointment", 165, 105, { align: "center" });

      doc.save(`Appointment_${bookingId}.pdf`);
      toast.success("Receipt downloaded successfully!");
    } catch (error) {
      toast.error("Failed to generate receipt");
    }
  };

  const startScanner = async () => {
    setIsScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      setIsScanning(false);
    }
  };

  const stopScanner = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    }
    setIsScanning(false);
  };

  // UI Helpers
  const formatCardNumber = (v: string) => v.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim().slice(0, 19);
  const formatExpiryDate = (v: string) => v.replace(/\D/g, "").replace(/(.{2})/, "$1/").slice(0, 5);

  // Early Returns
  if (loadingDoctor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50/30">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Loading doctor information...</p>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50/30 p-4">
        <Card className="max-w-md w-full text-center p-8 border-0 shadow-2xl">
          <User className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Doctor Not Found</h2>
          <p className="text-gray-600 mb-6">The specialist you are looking for is not available.</p>
          <Button onClick={() => navigate('/doctors')} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 w-full py-6 text-lg font-bold">
            Browse Doctors
          </Button>
        </Card>
      </div>
    );
  }

  // Sub-renderers
  const renderPaymentForm = () => {
    switch (paymentMethod) {
      case "card":
        return (
          <div className="space-y-6 bg-gradient-to-br from-blue-50 to-white p-8 rounded-3xl border-2 border-blue-100 shadow-lg">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-lg font-bold flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  Cardholder Name
                </Label>
                <Input 
                  placeholder="John Doe" 
                  value={paymentInfo.cardholderName} 
                  onChange={e => setPaymentInfo({ ...paymentInfo, cardholderName: e.target.value })} 
                  className="h-14 text-lg rounded-2xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-lg font-bold flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  Card Number
                </Label>
                <Input 
                  placeholder="0000 0000 0000 0000" 
                  value={paymentInfo.cardNumber} 
                  onChange={e => setPaymentInfo({ ...paymentInfo, cardNumber: formatCardNumber(e.target.value) })} 
                  className="h-14 text-lg rounded-2xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-lg font-bold">Expiry Date</Label>
                  <Input 
                    placeholder="MM/YY" 
                    value={paymentInfo.expiryDate} 
                    onChange={e => setPaymentInfo({ ...paymentInfo, expiryDate: formatExpiryDate(e.target.value) })} 
                    className="h-14 text-lg rounded-2xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-lg font-bold">CVV</Label>
                  <Input 
                    type="password" 
                    placeholder="***" 
                    maxLength={3} 
                    value={paymentInfo.cvv} 
                    onChange={e => setPaymentInfo({ ...paymentInfo, cvv: e.target.value.replace(/\D/g, "") })} 
                    className="h-14 text-lg rounded-2xl"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-4 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
              <span>Your card details are secured with 256-bit encryption</span>
            </div>
          </div>
        );
      case "upi":
        return (
          <div className="space-y-8 bg-gradient-to-br from-green-50 to-white p-8 rounded-3xl border-2 border-green-100 shadow-lg">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-2 gap-4 mb-8 bg-gradient-to-r from-green-100 to-blue-100 p-1 rounded-2xl">
                <TabsTrigger value="qr" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg">
                  <QrCode className="w-4 h-4 mr-2" /> QR Code
                </TabsTrigger>
                <TabsTrigger value="id" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg">
                  <Smartphone className="w-4 h-4 mr-2" /> UPI ID
                </TabsTrigger>
              </TabsList>
              <TabsContent value="qr" className="space-y-6">
                <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-green-200 text-center">
                  <div className="inline-block p-4 bg-gradient-to-r from-green-100 to-blue-100 rounded-2xl mb-4">
                    <QrCode className="w-48 h-48 text-green-600 mx-auto" />
                  </div>
                  <p className="mt-4 font-bold text-green-800 text-xl">Scan to pay ${doctor.consultationFee}</p>
                  <p className="text-sm text-gray-500 mt-2">Use any UPI app to scan and pay</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    onClick={isScanning ? stopScanner : startScanner}
                    className="h-14 rounded-2xl border-2"
                  >
                    {isScanning ? <><Scan className="w-5 h-5 mr-2 animate-pulse" /> Scanning...</> : <><Scan className="w-5 h-5 mr-2" /> Scan to Pay</>}
                  </Button>
                  <Button 
                    onClick={() => setActiveTab('id')}
                    className="h-14 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  >
                    Use UPI ID
                  </Button>
                </div>
              </TabsContent>
              <TabsContent value="id" className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-lg font-bold">Enter UPI ID</Label>
                  <Input 
                    placeholder="yourname@upi" 
                    value={paymentInfo.upiId} 
                    onChange={e => setPaymentInfo({ ...paymentInfo, upiId: e.target.value })} 
                    className="h-16 text-lg rounded-2xl"
                  />
                  <p className="text-sm text-gray-500">Enter your UPI ID to receive payment request</p>
                </div>
                <Button className="w-full h-16 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-lg font-bold">
                  <Send className="w-5 h-5 mr-2" /> Send Payment Request
                </Button>
              </TabsContent>
            </Tabs>
            
            {isScanning && (
              <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
                <div className="bg-white p-6 rounded-3xl max-w-md w-full">
                  <h3 className="text-xl font-bold mb-4">Scan QR Code</h3>
                  <video ref={videoRef} autoPlay playsInline className="w-full rounded-2xl bg-black aspect-square" />
                  <div className="flex gap-3 mt-4">
                    <Button onClick={stopScanner} className="flex-1 h-12 rounded-xl">Cancel</Button>
                    <Button className="flex-1 h-12 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600">Manual Entry</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      default:
        return (
          <div className="text-center p-12 bg-gradient-to-br from-gray-50 to-white rounded-3xl border-2 border-dashed border-gray-200 text-gray-400">
            <Smartphone className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Payment method not integrated for simulation</p>
            <p className="text-sm mt-2">Please use UPI or Card payment for testing</p>
          </div>
        );
    }
  };

  // FIXED: Processing step overlay
  const renderProcessingStep = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md">
      <Card className="max-w-md w-full p-8 text-center border-0 shadow-3xl bg-gradient-to-br from-white to-blue-50 rounded-[2.5rem] animate-in fade-in-0 zoom-in-95 duration-500">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 blur-3xl opacity-20 rounded-full"></div>
          <div className="relative bg-gradient-to-br from-blue-100 to-purple-100 w-32 h-32 rounded-full flex items-center justify-center mx-auto">
            {paymentCompleted ? (
              bookingConfirmed ? (
                <CheckCircle className="w-20 h-20 text-green-600" />
              ) : (
                <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              )
            ) : (
              <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {bookingConfirmed ? "Booking Confirmed!" : 
           paymentCompleted ? "Creating Your Booking..." : 
           "Processing Payment..."}
        </h2>
        
        <p className="text-gray-600 mb-6">
          {processingStage || "Please wait while we process your request..."}
        </p>
        
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-4">
            <div className={`w-4 h-4 rounded-full ${paymentCompleted ? 'bg-green-500' : 'bg-blue-500 animate-pulse'}`}></div>
            <span className={`font-medium ${paymentCompleted ? 'text-green-600' : 'text-blue-600'}`}>
              Payment {paymentCompleted ? '✓ Completed' : 'Processing...'}
            </span>
          </div>
          <div className="flex items-center justify-center gap-4">
            <div className={`w-4 h-4 rounded-full ${bookingConfirmed ? 'bg-green-500' : paymentCompleted ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'}`}></div>
            <span className={`font-medium ${bookingConfirmed ? 'text-green-600' : paymentCompleted ? 'text-blue-600' : 'text-gray-400'}`}>
              Booking {bookingConfirmed ? '✓ Confirmed' : paymentCompleted ? 'Creating...' : 'Pending'}
            </span>
          </div>
        </div>
        
        {isProcessing && (
          <div className="mt-8">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className={`h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-1000 ${
                bookingConfirmed ? 'w-full' : paymentCompleted ? 'w-2/3' : 'w-1/3'
              }`}></div>
            </div>
            <p className="text-sm text-gray-500 mt-2">This may take a few moments...</p>
          </div>
        )}
      </Card>
    </div>
  );

  const renderBookingStep = () => (
    <div className="container mx-auto px-4 py-8">
      <Toaster position="top-right" />
      <div className="flex items-center justify-between mb-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="rounded-full px-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <div className="flex gap-4">
          {[
            { number: 1, title: "Appointment Details", completed: false, icon: CalendarIcon, active: currentStep === "booking" },
            { number: 2, title: "Payment", completed: false, icon: CreditCard, active: currentStep === "payment" },
            { number: 3, title: "Confirmation", completed: false, icon: CheckCircle, active: currentStep === "success" },
          ].map(s => (
            <div 
              key={s.number} 
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-full border transition-all duration-300",
                s.active 
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white border-transparent shadow-lg shadow-blue-500/20 scale-105" 
                  : s.completed 
                  ? "bg-green-100 border-green-200 text-green-700" 
                  : "bg-white border-gray-200 text-gray-400 hover:border-blue-200 hover:text-blue-600"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center",
                s.active ? "bg-white/20" : s.completed ? "bg-green-200" : "bg-gray-100"
              )}>
                <s.icon className={cn("w-4 h-4", s.active ? "text-white" : s.completed ? "text-green-700" : "text-gray-400")} />
              </div>
              <span className="text-sm font-bold whitespace-nowrap">{s.title}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Doctor Summary Card */}
          <Card className="border-0 shadow-xl rounded-3xl overflow-hidden bg-gradient-to-br from-blue-50 to-purple-50">
            <CardContent className="p-6">
              <div className="flex items-start gap-6">
                <img 
                  src={doctor.image} 
                  alt={doctorName}
                  className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">Dr. {doctorName}</h1>
                      <p className="text-blue-600 font-semibold">{doctor.specialization}</p>
                    </div>
                    <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 px-4 py-2">
                      Available Today
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-current" />
                      <span className="font-bold text-gray-900">{doctor.rating || 4.8}</span>
                      <span className="text-gray-500">({doctor.reviews || 124} reviews)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-500" />
                      <span className="text-gray-700">{doctor.experience || 8}+ years exp</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl rounded-3xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl flex items-center gap-3">
                <CalendarIcon className="w-7 h-7 text-blue-600" />
                Appointment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Date Selection */}
              <div className="space-y-4">
                <Label className="text-lg font-bold flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-blue-600" />
                  Select Date
                </Label>
                <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="w-full h-14 justify-start font-bold text-lg rounded-2xl border-2 hover:border-blue-300 transition-all duration-300"
                    >
                      <CalendarIcon className="mr-2" /> 
                      {selectedDate ? format(selectedDate, "PPP") : "Choose a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-2 shadow-2xl rounded-3xl">
                    <Calendar 
                      mode="single" 
                      selected={selectedDate} 
                      onSelect={handleDateSelect} 
                      disabled={(d) => d < startOfToday() || d.getDay() === 0}
                      initialFocus
                      className="rounded-2xl"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Time Selection */}
              {selectedDate && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <Label className="text-lg font-bold flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      Select Appointment Time
                    </Label>
                    <Badge variant="outline" className="bg-blue-50 text-blue-600">
                      {selectedDate ? format(selectedDate, "MMM dd") : ""}
                    </Badge>
                  </div>

                  {loadingSlots ? (
                    <div className="grid grid-cols-1 gap-6">
                      {[1, 2].map(i => (
                        <div key={i} className="space-y-3">
                          <div className="h-5 w-32 bg-gradient-to-r from-gray-100 to-gray-200 animate-pulse rounded" />
                          <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                            {[1, 2, 3, 4].map(j => (
                              <div key={j} className="h-12 bg-gradient-to-r from-gray-100 to-gray-200 animate-pulse rounded-xl" />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : timeSlots.length === 0 ? (
                    <Card className="text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-dashed border-gray-200">
                      <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 font-medium text-lg">No slots available for this date</p>
                      <p className="text-sm text-gray-400 mt-2">Please select another date or try tomorrow</p>
                    </Card>
                  ) : (
                    <div className="space-y-8">
                      {/* Time Period Tabs */}
                      <Tabs value={selectedPeriod} onValueChange={setSelectedPeriod} className="w-full">
                        <TabsList className="grid grid-cols-3 gap-4 mb-8 bg-gradient-to-r from-blue-50 to-purple-50 p-2 rounded-2xl">
                          <TabsTrigger value="morning" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg">
                            <Sunrise className="w-4 h-4 mr-2" /> Morning
                          </TabsTrigger>
                          <TabsTrigger value="afternoon" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg">
                            <Sun className="w-4 h-4 mr-2" /> Afternoon
                          </TabsTrigger>
                          <TabsTrigger value="evening" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg">
                            <Sunset className="w-4 h-4 mr-2" /> Evening
                          </TabsTrigger>
                        </TabsList>

                        {['morning', 'afternoon', 'evening'].map(period => (
                          <TabsContent key={period} value={period} className="mt-0">
                            <div className="bg-gradient-to-br from-white to-blue-50/50 rounded-3xl p-8 border-2 border-blue-100">
                              <div className="flex items-center gap-4 mb-6">
                                <div className={cn(
                                  "w-12 h-12 rounded-xl flex items-center justify-center",
                                  period === 'morning' && "bg-gradient-to-br from-orange-100 to-yellow-100 text-orange-600",
                                  period === 'afternoon' && "bg-gradient-to-br from-yellow-100 to-amber-100 text-yellow-600",
                                  period === 'evening' && "bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-600"
                                )}>
                                  {period === 'morning' && <Sunrise className="w-6 h-6" />}
                                  {period === 'afternoon' && <Sun className="w-6 h-6" />}
                                  {period === 'evening' && <Sunset className="w-6 h-6" />}
                                </div>
                                <div>
                                  <h4 className="font-bold text-gray-900 text-xl">
                                    {period.charAt(0).toUpperCase() + period.slice(1)} Sessions
                                  </h4>
                                  <p className="text-sm text-gray-500">Pick your preferred time slot</p>
                                </div>
                              </div>
                              {groupedSlots[period as keyof typeof groupedSlots].length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                  {groupedSlots[period as keyof typeof groupedSlots].map(slot => (
                                    <Button
                                      key={slot.time}
                                      variant={selectedTime === slot.time ? "default" : "outline"}
                                      disabled={!slot.available}
                                      onClick={() => setSelectedTime(slot.time)}
                                      className={cn(
                                        "h-14 rounded-2xl border-2 transition-all duration-300 font-bold text-sm",
                                        selectedTime === slot.time
                                          ? "bg-gradient-to-r from-blue-600 to-purple-600 border-transparent text-white shadow-xl shadow-blue-500/30 scale-105"
                                          : "bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/50"
                                      )}
                                    >
                                      {slot.time}
                                    </Button>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-center py-8">
                                  <p className="text-gray-400 font-medium italic">No {period} slots available</p>
                                </div>
                              )}
                            </div>
                          </TabsContent>
                        ))}
                      </Tabs>
                    </div>
                  )}
                </div>
              )}

              {/* Consultation Type */}
              <div className="space-y-4">
                <Label className="text-lg font-bold flex items-center gap-2">
                  <Video className="w-5 h-5 text-blue-600" />
                  Consultation Type
                </Label>
                <Select value={appointmentType} onValueChange={setAppointmentType}>
                  <SelectTrigger className="h-14 rounded-2xl text-lg font-medium border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-2">
                    <SelectItem value="consultation" className="text-lg py-3">General Consultation</SelectItem>
                    <SelectItem value="followup" className="text-lg py-3">Follow-up Visit</SelectItem>
                    <SelectItem value="virtual" className="text-lg py-3">
                      <div className="flex items-center gap-2">
                        <Video className="w-4 h-4" /> Virtual Consultation
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl rounded-3xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl flex items-center gap-3">
                <UserCircle className="w-7 h-7 text-blue-600" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="font-bold">Full Name *</Label>
                  <Input 
                    value={patientDetails.fullName} 
                    onChange={e => handlePatientDetailsChange('fullName', e.target.value)} 
                    placeholder="Enter patient name" 
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold">Mobile Number *</Label>
                  <Input 
                    value={patientDetails.mobileNumber} 
                    onChange={e => handlePatientDetailsChange('mobileNumber', e.target.value.replace(/\D/g, "").slice(0, 10))} 
                    placeholder="10-digit mobile number" 
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold">Email Address *</Label>
                  <Input 
                    value={patientDetails.email} 
                    onChange={e => handlePatientDetailsChange('email', e.target.value)} 
                    placeholder="Email address" 
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="font-bold">Age</Label>
                    <Input 
                      type="number" 
                      value={patientDetails.age} 
                      onChange={e => handlePatientDetailsChange('age', e.target.value)} 
                      placeholder="Age" 
                      className="h-12 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold">Gender *</Label>
                    <Select value={patientDetails.gender} onValueChange={v => handlePatientDetailsChange('gender', v)}>
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Reason for Visit *
                </Label>
                <Textarea 
                  value={reason} 
                  onChange={e => setReason(e.target.value)} 
                  placeholder="Describe symptoms or purpose of visit..." 
                  className="min-h-[120px] rounded-2xl"
                />
              </div>
              
              <Button 
                id="payment-btn"
                onClick={handleNextStep} 
                className="w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg font-bold rounded-2xl shadow-xl shadow-blue-500/20 transition-all duration-300 active:scale-95"
              >
                Continue to Payment 
                <ChevronRight className="ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar - Summary */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-blue-600 to-purple-600 text-white border-0 shadow-2xl rounded-3xl">
            <CardContent className="pt-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-white/20">
                  <img src={doctor.image} className="w-full h-full object-cover" alt={doctorName} />
                </div>
                <div>
                  <h3 className="font-bold text-xl">Dr. {doctorName}</h3>
                  <p className="text-blue-100/90">{doctor.specialization}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-blue-100/80">Consultation Fee</span>
                  <span className="font-bold text-2xl">${doctor.consultationFee}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-100/80">Platform Fee</span>
                  <span className="text-green-300 font-bold">FREE</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-100/80">GST</span>
                  <span className="text-blue-100/80">Included</span>
                </div>
                <Separator className="bg-white/20" />
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Total Amount</span>
                  <span className="text-3xl">${doctor.consultationFee}</span>
                </div>
              </div>
              
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 text-sm text-blue-100/80">
                  <Shield className="w-4 h-4" />
                  <span>Secure payment encrypted</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-blue-100/80">
                  <Clock className="w-4 h-4" />
                  <span>Instant confirmation</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Features Card */}
          <Card className="border-0 shadow-lg rounded-3xl">
            <CardContent className="p-6">
              <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                Why Book With Us
              </h4>
              <div className="space-y-4">
                {[
                  { icon: ShieldCheck, title: "100% Secure", desc: "End-to-end encrypted" },
                  { icon: Zap, title: "Instant Confirmation", desc: "No waiting time" },
                  { icon: Clock, title: "Easy Reschedule", desc: "Free rescheduling" },
                  { icon: HeartPulse, title: "Quality Care", desc: "Certified specialists" },
                ].map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                      <feature.icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{feature.title}</p>
                      <p className="text-xs text-gray-500">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  const renderPaymentStep = () => (
    <div className="container mx-auto px-4 py-8">
      <Toaster position="top-right" />
      <audio ref={successAudioRef} src="/success-sound.mp3" preload="auto" />
      
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={handlePreviousStep}
            className="rounded-full px-6"
          >
            <ChevronLeft className="mr-2" /> Back to Booking
          </Button>
          <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2">
            Secure Payment Portal
          </Badge>
        </div>
        
        <Card className="overflow-hidden border-0 shadow-3xl rounded-[2.5rem]">
          <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white p-10">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-4xl font-black mb-2">Secure Payment</CardTitle>
                <CardDescription className="text-blue-100 text-lg">
                  Complete your booking with Dr. {doctorName}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-5xl font-black">${doctor.consultationFee}</div>
                <div className="text-blue-100">Total Amount</div>
              </div>
            </div>
          </div>
          
          <CardContent className="p-10">
            {/* Payment Method Selection */}
            <div className="mb-10">
              <Label className="text-2xl font-bold mb-6 block">Select Payment Method</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { id: 'upi', label: 'UPI', icon: Smartphone, color: 'from-green-500 to-emerald-500' },
                  { id: 'card', label: 'Card', icon: CreditCard, color: 'from-blue-500 to-indigo-500' },
                  { id: 'netbanking', label: 'Net Banking', icon: Building, color: 'from-purple-500 to-pink-500' },
                  { id: 'wallet', label: 'Wallet', icon: Wallet, color: 'from-orange-500 to-yellow-500' },
                ].map(method => (
                  <Button
                    key={method.id}
                    variant={paymentMethod === method.id ? "default" : "outline"}
                    onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                    className={cn(
                      "h-20 flex-col gap-2 rounded-2xl border-2 transition-all duration-300",
                      paymentMethod === method.id 
                        ? `bg-gradient-to-r ${method.color} text-white border-transparent shadow-lg scale-105`
                        : "hover:border-blue-300 hover:scale-[1.02]"
                    )}
                  >
                    <method.icon className="w-6 h-6" />
                    <span className="font-bold">{method.label}</span>
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Payment Form */}
            <form onSubmit={handlePayment} className="space-y-8">
              {renderPaymentForm()}
              
              {/* Security Assurance */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6">
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-3 rounded-xl">
                    <ShieldCheck className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-green-900">100% Secure Payment</h4>
                    <p className="text-green-700 text-sm">
                      Your payment is protected with bank-level security. We never store your card details.
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="space-y-4">
                <Button 
                  type="submit" 
                  disabled={isProcessing}
                  className="w-full h-16 text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-xl shadow-green-500/20 rounded-2xl transition-all duration-300"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin w-6 h-6 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <Lock className="w-6 h-6 mr-2" />
                      Pay ${doctor.consultationFee} Securely
                    </>
                  )}
                </Button>
                
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                  <AlertTriangle className="w-4 h-4" />
                  <span>You will be redirected to payment gateway for secure transaction</span>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // FIXED: Premium Success Step with all features
  const renderSuccessStep = () => (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-xl animate-in fade-in-0 duration-500">
      <audio ref={successAudioRef} src="/success-sound.mp3" autoPlay />
      
      <Card className="max-w-2xl w-full p-0 text-center shadow-4xl rounded-[2.5rem] overflow-hidden border-0 animate-in zoom-in-95 duration-700">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
        </div>
        
        {/* Main Content */}
        <div className="relative z-10">
          {/* Header */}
          <div className="bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 p-12 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('/grid-white.svg')] opacity-10"></div>
            <div className="absolute top-0 right-0 p-10 opacity-10">
              <CheckCircle className="w-48 h-48" />
            </div>
            
            {/* Confetti Animation */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(20)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-fall"
                  style={{
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 2}s`,
                    animationDuration: `${1 + Math.random() * 2}s`
                  }}
                />
              ))}
            </div>
            
            <div className="relative">
              <div className="w-32 h-32 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-8 animate-in scale-110 duration-1000">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center animate-pulse">
                  <CheckCircle className="w-16 h-16 text-green-600 animate-in zoom-in-150 duration-700" />
                </div>
              </div>
              
              <h1 className="text-5xl font-black mb-4 animate-in slide-in-from-top-10 duration-700">
                Booking Confirmed! 🎉
              </h1>
              <p className="text-green-50/90 text-xl animate-in fade-in-50 duration-700 delay-200">
                Your appointment with Dr. {doctorName} is successfully scheduled
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="bg-white p-10 space-y-10">
            {/* Booking Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-3xl border-2 border-blue-200 text-left">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-blue-600 p-3 rounded-xl">
                    <Ticket className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-blue-500 text-xs font-bold uppercase tracking-wider">Booking ID</p>
                    <p className="font-black text-blue-900 text-2xl">#{bookingId.slice(-8).toUpperCase()}</p>
                  </div>
                </div>
                <p className="text-sm text-blue-700">Save this ID for future reference</p>
              </div>
              
              <div className="bg-gradient-to-br from-emerald-50 to-green-100 p-8 rounded-3xl border-2 border-emerald-200 text-left">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-emerald-600 p-3 rounded-xl">
                    <CalendarDays className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-emerald-500 text-xs font-bold uppercase tracking-wider">Token Number</p>
                    <p className="font-black text-emerald-900 text-2xl">T{Math.floor(Math.random() * 100) + 1}</p>
                  </div>
                </div>
                <p className="text-sm text-emerald-700">Present at reception</p>
              </div>
            </div>

            {/* Appointment Details */}
            <div className="bg-gradient-to-br from-slate-50 to-white p-8 rounded-3xl border-2 border-slate-100 space-y-6">
              <h3 className="text-2xl font-bold text-slate-900 text-left">Appointment Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 bg-white rounded-2xl">
                  <span className="text-slate-500 font-medium">Date</span>
                  <span className="font-bold text-slate-900">{selectedDate ? format(selectedDate, "PPP") : ""}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-white rounded-2xl">
                  <span className="text-slate-500 font-medium">Time</span>
                  <span className="font-bold text-slate-900">{selectedTime}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-white rounded-2xl">
                  <span className="text-slate-500 font-medium">Patient</span>
                  <span className="font-bold text-slate-900">{patientDetails.fullName}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-white rounded-2xl">
                  <span className="text-slate-500 font-medium">Type</span>
                  <Badge className={cn(
                    "font-bold",
                    appointmentType.includes('virtual') 
                      ? "bg-blue-100 text-blue-700" 
                      : "bg-green-100 text-green-700"
                  )}>
                    {appointmentType.includes('virtual') ? 'Virtual' : 'In-Person'}
                  </Badge>
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <p className="text-blue-700 font-medium">
                    Reminder will be sent 1 hour before appointment
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  onClick={handleDownloadReceipt} 
                  variant="outline" 
                  className="h-16 font-bold text-lg border-2 rounded-2xl hover:bg-slate-50 transition-all duration-300 hover:scale-[1.02]"
                >
                  <Download className="mr-3 w-6 h-6" /> 
                  Download Receipt
                </Button>
                <Button 
                  onClick={() => navigate("/Appointment-Management-panel")} 
                  className="h-16 font-bold text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-2xl shadow-xl shadow-blue-500/20 transition-all duration-300 hover:scale-[1.02]"
                >
                  View Dashboard 
                  <ArrowRight className="ml-3 w-6 h-6" />
                </Button>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <Button variant="ghost" className="rounded-xl h-12">
                  <CalendarDays className="w-4 h-4 mr-2" /> Add to Calendar
                </Button>
                <Button variant="ghost" className="rounded-xl h-12">
                  <Share2 className="w-4 h-4 mr-2" /> Share
                </Button>
                <Button variant="ghost" className="rounded-xl h-12">
                  <MessageSquare className="w-4 h-4 mr-2" /> Contact Support
                </Button>
              </div>

              {/* Auto-Redirect Timer */}
              {showRedirect && (
                <div className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl animate-pulse">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {countdown}
                    </div>
                    <div>
                      <p className="font-medium text-blue-900">Redirecting to Dashboard...</p>
                      <p className="text-sm text-blue-700">
                        You will be automatically redirected in {countdown} second{countdown !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => navigate("/Appointment-Management-panel")}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    Go Now
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );

  // Main render with conditional steps
  switch (currentStep) {
    case "booking": 
      return renderBookingStep();
    case "payment": 
      return (
        <>
          {renderPaymentStep()}
          {isProcessing && renderProcessingStep()}
        </>
      );
    case "success": 
      return renderSuccessStep();
    default: 
      return renderBookingStep();
  }
};

export default BookingPage;