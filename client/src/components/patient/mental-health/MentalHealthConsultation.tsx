import { useState } from "react"
import { Card, CardContent } from "../../../ui/card"
import { Button } from "../../../ui/button"
import { Input } from "../../../ui/input"
import { Badge } from "../../../ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../../../ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../ui/dialog"
import { Calendar } from "../../../ui/calendar"
import { useToast } from "../../../hooks/use-toast"
import { 
  Users, 
  Search, 
  MapPin, 
  Star, 
  DollarSign, 
  CalendarIcon, 
  Video, 
  Phone, 
  MessageSquare,
  Sparkles,
  Filter,
  Clock,
  Award,
  Shield,
  GraduationCap,
  FileText,
  CheckCircle,
  Lock,
  RefreshCw,
  Plus,
  ShieldCheck,
  Building,
  User,
  Mail,
  Smartphone,
  MessageCircle,
  CreditCard,
  ArrowLeft,
  ArrowRight,
  Download,
  Share2
} from "lucide-react"

// Rupee symbol component
const RupeeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-green-600">
    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM9 7.5A.75.75 0 009 9h1.5c.98 0 1.813.626 2.122 1.5H9A.75.75 0 009 12h3.622c-.309.874-1.142 1.5-2.122 1.5H9a.75.75 0 00-.53 1.28l3 3a.75.75 0 001.06-1.06L10.06 15.5H12c1.533 0 2.823-1.12 3.022-2.625H15a.75.75 0 000-1.5h-.978C14.177 9.62 12.887 8.5 11.354 8.5H9A.75.75 0 009 7.5z" clipRule="evenodd" />
  </svg>
)

interface Therapist {
  id: string
  name: string
  title: string
  specializations: string[]
  location: string
  rating: number
  reviews: number
  price: number
  availability: string[]
  image: string
  bio: string
  sessionTypes: ("video" | "phone" | "chat")[]
  experience: string
  languages: string[]
  verified: boolean
  reviewCount: number
  hospital: string
  education: string
  about: string
  consultationFee: number
}

const mockTherapists: Therapist[] = [
  {
    id: "1",
    name: "Dr. Sarah Johnson",
    title: "Licensed Clinical Psychologist",
    specializations: ["Anxiety", "Depression", "CBT", "Trauma", "Mindfulness"],
    location: "New Delhi, India",
    rating: 4.9,
    reviews: 127,
    reviewCount: 128,
    price: 1200,
    consultationFee: 1200,
    availability: ["Mon", "Wed", "Fri"],
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop&crop=face",
    bio: "Dr. Johnson has over 10 years of experience helping clients overcome anxiety and depression using evidence-based approaches.",
    sessionTypes: ["video", "phone", "chat"],
    experience: "10+ years",
    languages: ["English", "Hindi"],
    verified: true,
    hospital: "Apollo Hospital",
    education: "MD from AIIMS Delhi",
    about: "Dr. Johnson is a board-certified psychologist with expertise in cognitive behavioral therapy and mindfulness-based interventions."
  },
  {
    id: "2",
    name: "Dr. Michael Chen",
    title: "Licensed Marriage & Family Therapist",
    specializations: ["Couples Therapy", "Family Therapy", "Communication", "Relationships"],
    location: "Mumbai, India",
    rating: 4.8,
    reviews: 89,
    reviewCount: 95,
    price: 1400,
    consultationFee: 1400,
    availability: ["Tue", "Thu", "Sat"],
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=face",
    bio: "Specializing in relationship counseling with a focus on improving communication and building stronger connections.",
    sessionTypes: ["video", "phone"],
    experience: "8+ years",
    languages: ["English", "Hindi", "Marathi"],
    verified: true,
    hospital: "Fortis Hospital",
    education: "PhD in Clinical Psychology from Mumbai University",
    about: "Dr. Chen is a renowned relationship expert with specialized training in the Gottman Method."
  },
  {
    id: "3",
    name: "Dr. Priya Sharma",
    title: "Clinical Psychologist",
    specializations: ["Stress Management", "Workplace Burnout", "Anxiety", "Mindfulness"],
    location: "Bangalore, India",
    rating: 4.7,
    reviews: 156,
    reviewCount: 160,
    price: 1000,
    consultationFee: 1000,
    availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    image: "https://images.unsplash.com/photo-1594824483301-ef5b1c55167b?w=300&h=300&fit=crop&crop=face",
    bio: "Expert in workplace stress management and burnout prevention with corporate wellness program experience.",
    sessionTypes: ["video", "chat"],
    experience: "12+ years",
    languages: ["English", "Hindi", "Kannada"],
    verified: true,
    hospital: "Manipal Hospital",
    education: "M.Phil in Clinical Psychology from NIMHANS",
    about: "Dr. Sharma specializes in corporate mental health and stress management programs for professionals."
  },
  {
    id: "4",
    name: "Dr. Rajesh Kumar",
    title: "Child Psychologist",
    specializations: ["Child Therapy", "ADHD", "Autism", "Learning Disabilities"],
    location: "Chennai, India",
    rating: 4.9,
    reviews: 203,
    reviewCount: 210,
    price: 1500,
    consultationFee: 1500,
    availability: ["Mon", "Wed", "Fri", "Sat"],
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=face",
    bio: "Specialized in child and adolescent psychology with focus on developmental disorders.",
    sessionTypes: ["video", "phone"],
    experience: "15+ years",
    languages: ["English", "Tamil", "Hindi"],
    verified: true,
    hospital: "SIMATS Hospital",
    education: "PhD in Child Psychology from University of Madras",
    about: "Dr. Kumar has extensive experience in diagnosing and treating childhood developmental disorders."
  },
  {
    id: "5",
    name: "Dr. Anjali Mehta",
    title: "Trauma Specialist",
    specializations: ["PTSD", "Trauma", "EMDR", "Anxiety Disorders"],
    location: "Hyderabad, India",
    rating: 4.8,
    reviews: 94,
    reviewCount: 100,
    price: 1600,
    consultationFee: 1600,
    availability: ["Tue", "Thu", "Sat"],
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop&crop=face",
    bio: "Certified EMDR therapist specializing in trauma recovery and PTSD treatment.",
    sessionTypes: ["video", "phone", "chat"],
    experience: "9+ years",
    languages: ["English", "Hindi", "Telugu"],
    verified: true,
    hospital: "Yashoda Hospitals",
    education: "MD Psychiatry from Osmania Medical College",
    about: "Dr. Mehta is a certified EMDR therapist with specialization in trauma and PTSD."
  },
  {
    id: "6",
    name: "Dr. Vikram Singh",
    title: "Addiction Psychiatrist",
    specializations: ["Addiction", "Substance Abuse", "Rehabilitation", "CBT"],
    location: "Delhi NCR, India",
    rating: 4.7,
    reviews: 178,
    reviewCount: 185,
    price: 1800,
    consultationFee: 1800,
    availability: ["Mon", "Wed", "Fri", "Sun"],
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=face",
    bio: "Specialized in addiction psychiatry and substance abuse rehabilitation programs.",
    sessionTypes: ["video", "phone"],
    experience: "14+ years",
    languages: ["English", "Hindi", "Punjabi"],
    verified: true,
    hospital: "Max Super Specialty Hospital",
    education: "MD Psychiatry from PGIMER Chandigarh",
    about: "Dr. Singh leads addiction rehabilitation programs and specializes in substance abuse treatment."
  },
  {
    id: "7",
    name: "Dr. Neha Patel",
    title: "Cognitive Behavioral Therapist",
    specializations: ["CBT", "OCD", "Phobias", "Anxiety"],
    location: "Ahmedabad, India",
    rating: 4.6,
    reviews: 112,
    reviewCount: 120,
    price: 1100,
    consultationFee: 1100,
    availability: ["Mon", "Tue", "Thu", "Fri"],
    image: "https://images.unsplash.com/photo-1594824483301-ef5b1c55167b?w=300&h=300&fit=crop&crop=face",
    bio: "Specialized in CBT for anxiety disorders, OCD, and various phobias.",
    sessionTypes: ["video", "chat"],
    experience: "7+ years",
    languages: ["English", "Hindi", "Gujarati"],
    verified: true,
    hospital: "CIMS Hospital",
    education: "M.Phil Clinical Psychology from Gujarat University",
    about: "Dr. Patel is a certified CBT practitioner with expertise in anxiety and OCD disorders."
  },
  {
    id: "8",
    name: "Dr. Arjun Reddy",
    title: "Neuropsychologist",
    specializations: ["Neurological Disorders", "Memory Issues", "Brain Injury", "Dementia"],
    location: "Bengaluru, India",
    rating: 4.9,
    reviews: 87,
    reviewCount: 90,
    price: 2000,
    consultationFee: 2000,
    availability: ["Wed", "Thu", "Sat"],
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=face",
    bio: "Specialized in neuropsychological assessment and treatment of neurological disorders.",
    sessionTypes: ["video"],
    experience: "11+ years",
    languages: ["English", "Hindi", "Kannada"],
    verified: true,
    hospital: "Narayana Health",
    education: "PhD Neuropsychology from NIMHANS",
    about: "Dr. Reddy specializes in neuropsychological assessments and brain injury rehabilitation."
  },
  {
    id: "9",
    name: "Dr. Meera Krishnan",
    title: "Geriatric Psychologist",
    specializations: ["Elderly Care", "Dementia", "Depression in Elderly", "Loneliness"],
    location: "Kolkata, India",
    rating: 4.7,
    reviews: 134,
    reviewCount: 140,
    price: 1300,
    consultationFee: 1300,
    availability: ["Mon", "Tue", "Wed", "Fri"],
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop&crop=face",
    bio: "Specialized in mental health care for elderly population and age-related psychological issues.",
    sessionTypes: ["video", "phone"],
    experience: "13+ years",
    languages: ["English", "Hindi", "Bengali"],
    verified: true,
    hospital: "AMRI Hospitals",
    education: "MD Geriatric Psychiatry from IPGMER Kolkata",
    about: "Dr. Krishnan specializes in geriatric psychiatry and elderly mental health care."
  },
  {
    id: "10",
    name: "Dr. Sameer Joshi",
    title: "Sports Psychologist",
    specializations: ["Performance Anxiety", "Motivation", "Focus", "Sports Psychology"],
    location: "Pune, India",
    rating: 4.8,
    reviews: 98,
    reviewCount: 105,
    price: 1700,
    consultationFee: 1700,
    availability: ["Tue", "Thu", "Sat", "Sun"],
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=face",
    bio: "Specialized in sports psychology helping athletes with performance enhancement and mental training.",
    sessionTypes: ["video", "phone", "chat"],
    experience: "8+ years",
    languages: ["English", "Hindi", "Marathi"],
    verified: true,
    hospital: "Ruby Hall Clinic",
    education: "M.Phil Sports Psychology from University of Pune",
    about: "Dr. Joshi works with athletes and sports professionals for mental performance enhancement."
  }
]

interface BookingStep {
  id: string
  title: string
  description: string
  completed: boolean
}

interface PaymentMethod {
  id: string
  type: string
  last4: string
  brand: string
}

export default function Therapists() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialization, setSelectedSpecialization] = useState("All Specializations")
  const [selectedLocation, setSelectedLocation] = useState("All Locations")
  const [selectedTherapist, setSelectedTherapist] = useState<Therapist | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedTime, setSelectedTime] = useState("")
  const [selectedSessionType, setSelectedSessionType] = useState<string>("")
  const [bookingStep, setBookingStep] = useState<number>(1)
  const [patientInfo, setPatientInfo] = useState({
    name: "",
    email: "",
    phone: "",
    reason: ""
  })
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  const filteredTherapists = mockTherapists.filter((therapist) => {
    const matchesSearch =
      therapist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      therapist.specializations.some((spec) => spec.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesSpecialization =
      selectedSpecialization === "All Specializations" || therapist.specializations.includes(selectedSpecialization)
    const matchesLocation = selectedLocation === "All Locations" || therapist.location.includes(selectedLocation)

    return matchesSearch && matchesSpecialization && matchesLocation
  })

  const bookingSteps: BookingStep[] = [
    { id: "1", title: "Session Details", description: "Date & Time", completed: bookingStep > 1 },
    { id: "2", title: "Your Information", description: "Personal Details", completed: bookingStep > 2 },
    { id: "3", title: "Payment", description: "Secure Checkout", completed: bookingStep > 3 },
    { id: "4", title: "Confirmation", description: "Booking Complete", completed: false }
  ]

  const availableTimes = ["9:00 AM", "10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM", "4:00 PM"]

  const specializations = Array.from(new Set(mockTherapists.flatMap(t => t.specializations)))
  const locations = Array.from(new Set(mockTherapists.map(t => t.location)))

  const handleBookAppointment = async () => {
    if (!selectedTherapist || !selectedDate || !selectedTime || !selectedSessionType) return

    setIsProcessing(true)
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setIsProcessing(false)
    setBookingStep(4)

    toast({
      title: "🎉 Appointment Booked Successfully!",
      description: `Your ${selectedSessionType} session with ${selectedTherapist.name} is confirmed for ${selectedDate.toDateString()} at ${selectedTime}`,
    })
  }

  const handleNextStep = () => {
    if (bookingStep < 4) {
      setBookingStep(bookingStep + 1)
    }
  }

  const handlePreviousStep = () => {
    if (bookingStep > 1) {
      setBookingStep(bookingStep - 1)
    }
  }

  const handleCompleteBooking = () => {
    setSelectedTherapist(null)
    setBookingStep(1)
    setSelectedTime("")
    setSelectedSessionType("")
    setPatientInfo({ name: "", email: "", phone: "", reason: "" })
    setPaymentMethod(null)
  }

  const paymentMethods: PaymentMethod[] = [
    { id: "1", type: "card", last4: "4242", brand: "visa" },
    { id: "2", type: "card", last4: "5555", brand: "mastercard" }
  ]

  const getStepContent = () => {
    if (!selectedTherapist) return null

    switch (bookingStep) {
      case 1:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Calendar & Therapist Info */}
            <div className="space-y-6">
              {/* Calendar */}
              <Card className="border-2 border-gray-100">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CalendarIcon className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-lg">Select Date</h3>
                  </div>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="rounded-xl"
                  />
                </CardContent>
              </Card>

              {/* Therapist Details */}
              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="h-12 w-12 border-2 border-white">
                      <AvatarImage src={selectedTherapist.image} />
                      <AvatarFallback className="bg-blue-600 text-white">
                        {selectedTherapist.name.split(" ").map((n) => n[0]).join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold">Dr. {selectedTherapist.name.split(' ')[1]}</h4>
                      <p className="text-sm text-gray-600">{selectedTherapist.title}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Hospital:</span>
                      <span className="font-medium">{selectedTherapist.hospital}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Experience:</span>
                      <span className="font-medium">{selectedTherapist.experience}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Languages:</span>
                      <span className="font-medium">{selectedTherapist.languages.join(', ')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Time & Session Selection */}
            <div className="space-y-6">
              {/* Available Times */}
              <Card className="border-2 border-gray-100">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-lg">Available Time Slots</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {availableTimes.map((time) => (
                      <Button
                        key={time}
                        variant={selectedTime === time ? "default" : "outline"}
                        size="lg"
                        onClick={() => setSelectedTime(time)}
                        className={`h-14 rounded-xl font-medium transition-all ${
                          selectedTime === time 
                            ? "bg-blue-600 text-white shadow-lg scale-105" 
                            : "border-2 hover:border-blue-300 hover:bg-blue-50"
                        }`}
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Session Type */}
              <Card className="border-2 border-gray-100">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Video className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-lg">Session Type</h3>
                  </div>
                  <div className="space-y-3">
                    {selectedTherapist.sessionTypes.map((type) => (
                      <Button
                        key={type}
                        variant={selectedSessionType === type ? "default" : "outline"}
                        onClick={() => setSelectedSessionType(type)}
                        className={`w-full h-14 justify-start rounded-xl transition-all ${
                          selectedSessionType === type 
                            ? "bg-purple-600 text-white shadow-lg" 
                            : "border-2 hover:border-purple-300 hover:bg-purple-50"
                        }`}
                      >
                        {type === "video" && <Video className="h-5 w-5 mr-3" />}
                        {type === "phone" && <Phone className="h-5 w-5 mr-3" />}
                        {type === "chat" && <MessageCircle className="h-5 w-5 mr-3" />}
                        <div className="text-left flex-1">
                          <div className="font-medium capitalize">{type} Session</div>
                          <div className="text-sm opacity-80">
                            {type === "video" && "Face-to-face video call"}
                            {type === "phone" && "Audio call session"}
                            {type === "chat" && "Text-based messaging"}
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Booking Summary */}
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg text-green-900 mb-4">Booking Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Consultation Fee</span>
                      <span>₹{selectedTherapist.consultationFee}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Platform Fee</span>
                      <span className="text-green-600">Free</span>
                    </div>
                    <div className="border-t pt-3">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total Amount</span>
                        <span className="text-green-600">₹{selectedTherapist.consultationFee}</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleNextStep}
                    disabled={!selectedDate || !selectedTime || !selectedSessionType}
                    className="w-full h-12 mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg transition-all"
                  >
                    Continue to Patient Info
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Your Information</h3>
              <p className="text-gray-600">Please provide your details for the appointment</p>
            </div>

            <Card className="border-2 border-gray-100">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Full Name *
                      </label>
                      <Input
                        placeholder="Enter your full name"
                        value={patientInfo.name}
                        onChange={(e) => setPatientInfo({...patientInfo, name: e.target.value})}
                        className="h-12 rounded-xl border-2"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email Address *
                      </label>
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        value={patientInfo.email}
                        onChange={(e) => setPatientInfo({...patientInfo, email: e.target.value})}
                        className="h-12 rounded-xl border-2"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                        <Smartphone className="h-4 w-4" />
                        Phone Number *
                      </label>
                      <Input
                        type="tel"
                        placeholder="Enter your phone number"
                        value={patientInfo.phone}
                        onChange={(e) => setPatientInfo({...patientInfo, phone: e.target.value})}
                        className="h-12 rounded-xl border-2"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                        <MessageCircle className="h-4 w-4" />
                        Reason for Visit
                      </label>
                      <Input
                        placeholder="Briefly describe your concerns"
                        value={patientInfo.reason}
                        onChange={(e) => setPatientInfo({...patientInfo, reason: e.target.value})}
                        className="h-12 rounded-xl border-2"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-6 mt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={handlePreviousStep}
                    className="flex-1 h-12 rounded-xl border-2"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    id="payment-btn"
                    onClick={handleNextStep}
                    disabled={!patientInfo.name || !patientInfo.email || !patientInfo.phone}
                    className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold"
                  >
                    Continue to Payment
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 3:
        return (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Secure Payment</h3>
              <p className="text-gray-600">Choose your preferred payment method</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Payment Methods */}
              <Card className="border-2 border-gray-100">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-4">Payment Method</h3>
                  <div className="space-y-3">
                    {paymentMethods.map((method) => (
                      <div
                        key={method.id}
                        className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                          paymentMethod?.id === method.id
                            ? 'border-blue-500 bg-blue-50 shadow-md'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setPaymentMethod(method)}
                      >
                        <div className="flex items-center gap-3">
                          <CreditCard className="h-6 w-6 text-gray-600" />
                          <div className="flex-1">
                            <div className="font-medium">
                              {method.brand.charAt(0).toUpperCase() + method.brand.slice(1)} •••• {method.last4}
                            </div>
                            <div className="text-sm text-gray-500">Expires 12/2025</div>
                          </div>
                          {paymentMethod?.id === method.id && (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          )}
                        </div>
                      </div>
                    ))}
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-gray-400 transition-colors">
                      <div className="flex items-center gap-3 text-gray-600">
                        <Plus className="h-5 w-5" />
                        <span>Add New Payment Method</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-6 p-3 bg-gray-50 rounded-lg">
                    <Lock className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-600">Your payment is secure and encrypted</span>
                  </div>
                </CardContent>
              </Card>

              {/* Order Summary */}
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-6">Appointment Summary</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={selectedTherapist.image} />
                        <AvatarFallback className="bg-blue-600 text-white">
                          {selectedTherapist.name.split(" ").map((n) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h4 className="font-semibold">{selectedTherapist.name}</h4>
                        <p className="text-sm text-gray-600">{selectedTherapist.title}</p>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Date:</span>
                        <span className="font-medium">{selectedDate?.toDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time:</span>
                        <span className="font-medium">{selectedTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Session Type:</span>
                        <span className="font-medium capitalize">{selectedSessionType}</span>
                      </div>
                    </div>

                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Consultation Fee</span>
                        <span>₹{selectedTherapist.consultationFee}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Platform Fee</span>
                        <span className="text-green-600">Free</span>
                      </div>
                      <div className="border-t pt-2">
                        <div className="flex justify-between font-bold text-lg">
                          <span>Total Amount</span>
                          <span className="text-green-600">₹{selectedTherapist.consultationFee}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-6">
                    <Button
                      variant="outline"
                      onClick={handlePreviousStep}
                      className="flex-1 h-12 rounded-xl border-2"
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                    <Button
                      onClick={handleBookAppointment}
                      disabled={!paymentMethod || isProcessing}
                      className="flex-1 h-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold shadow-lg"
                    >
                      {isProcessing ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pay ₹{selectedTherapist.consultationFee}
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="max-w-2xl mx-auto text-center space-y-8">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            
            <div>
              <h3 className="text-3xl font-bold text-gray-900 mb-3">Appointment Confirmed!</h3>
              <p className="text-gray-600 text-lg">
                Your {selectedSessionType} session with {selectedTherapist.name} has been successfully booked.
              </p>
            </div>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <CardContent className="p-8">
                <div className="space-y-4 text-left">
                  <div className="flex justify-between items-center pb-4 border-b">
                    <span className="font-medium text-gray-600">Therapist</span>
                    <span className="font-semibold">{selectedTherapist.name}</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b">
                    <span className="font-medium text-gray-600">Date & Time</span>
                    <span className="font-semibold">{selectedDate?.toDateString()} at {selectedTime}</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b">
                    <span className="font-medium text-gray-600">Session Type</span>
                    <span className="font-semibold capitalize">{selectedSessionType}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-600">Amount Paid</span>
                    <span className="text-2xl font-bold text-green-600">₹{selectedTherapist.consultationFee}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <p className="text-gray-600">
                A confirmation email has been sent to <strong>{patientInfo.email}</strong>
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  variant="outline"
                  onClick={handleCompleteBooking}
                  className="rounded-xl h-12 px-6"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Receipt
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCompleteBooking}
                  className="rounded-xl h-12 px-6"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Details
                </Button>
                <Button
                  onClick={handleCompleteBooking}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl h-12 px-6"
                >
                  Book Another Session
                </Button>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      <div className="p-6 max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-700 bg-clip-text text-transparent">
                Find Your Therapist
              </h1>
              <p className="text-gray-600 text-lg mt-1">Connect with licensed mental health professionals</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="bg-white/80 backdrop-blur-sm border-2 border-blue-100 shadow-lg">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search therapists..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 border-2 border-gray-200 rounded-xl focus:border-blue-500"
                />
              </div>
              
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger className="h-12 border-2 border-gray-200 rounded-xl focus:border-blue-500">
                  <SelectValue placeholder="Specialization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Specializations">All Specializations</SelectItem>
                  {specializations.map((spec) => (
                    <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger className="h-12 border-2 border-gray-200 rounded-xl focus:border-blue-500">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Locations">All Locations</SelectItem>
                  {locations.map((location) => (
                    <SelectItem key={location} value={location}>{location}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setSelectedSpecialization("All Specializations")
                  setSelectedLocation("All Locations")
                }}
                className="h-12 border-2 border-gray-300 rounded-xl hover:border-gray-400"
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-lg font-semibold text-gray-900">
              {filteredTherapists.length} Therapists Found
            </span>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              Verified Professionals
            </Badge>
          </div>
        </div>

        {/* Therapist List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTherapists.map((therapist) => (
            <Card 
              key={therapist.id} 
              className="group hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 hover:border-blue-200 bg-white cursor-pointer"
            >
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <div className="relative">
                    <Avatar className="h-16 w-16 border-2 border-white shadow-lg">
                      <AvatarImage src={therapist.image} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                        {therapist.name.split(" ").map((n) => n[0]).join("")}
                      </AvatarFallback>
                    </Avatar>
                    {therapist.verified && (
                      <div className="absolute -bottom-1 -right-1 p-1 bg-green-500 rounded-full border-2 border-white">
                        <Shield className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div>
                      <h3 className="font-bold text-gray-900 group-hover:text-blue-700">
                        {therapist.name}
                      </h3>
                      <p className="text-sm text-gray-600">{therapist.title}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold">{therapist.rating}</span>
                        <span className="text-sm text-gray-500">({therapist.reviewCount})</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <MapPin className="h-4 w-4" />
                        {therapist.location}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {therapist.specializations.slice(0, 3).map((spec) => (
                      <Badge 
                        key={spec} 
                        variant="secondary" 
                        className="bg-blue-50 text-blue-700 border-blue-200 text-xs"
                      >
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-sm text-gray-600 line-clamp-2">{therapist.bio}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 font-bold text-gray-900">
                      <RupeeIcon />
                      <span className="text-lg">₹{therapist.price}</span>
                      <span className="text-sm text-gray-500 font-normal">/session</span>
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          onClick={() => setSelectedTherapist(therapist)}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl"
                        >
                          <CalendarIcon className="h-4 w-4 mr-2" />
                          Book Session
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl rounded-2xl p-0 overflow-hidden">
                        {/* Booking Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                          <DialogHeader className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <Avatar className="h-16 w-16 border-4 border-white/20">
                                  <AvatarImage src={therapist.image} />
                                  <AvatarFallback className="bg-white/20 text-white">
                                    {therapist.name.split(" ").map((n) => n[0]).join("")}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <DialogTitle className="text-2xl text-white">
                                    {therapist.name}
                                  </DialogTitle>
                                  <DialogDescription className="text-blue-100">
                                    {therapist.title}
                                  </DialogDescription>
                                </div>
                              </div>
                            </div>
                            
                            {/* Progress Steps */}
                            <div className="flex justify-between items-center">
                              {bookingSteps.map((step, index) => (
                                <div key={step.id} className="flex items-center flex-1">
                                  <div className={`flex flex-col items-center flex-1 ${index < bookingSteps.length - 1 ? 'mr-4' : ''}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                                      bookingStep >= parseInt(step.id) 
                                        ? 'bg-white text-blue-600 border-white' 
                                        : 'border-white/50 text-white'
                                    }`}>
                                      {step.completed ? (
                                        <CheckCircle className="h-4 w-4" />
                                      ) : (
                                        <span className="font-semibold text-sm">{step.id}</span>
                                      )}
                                    </div>
                                    <div className="text-center mt-2">
                                      <div className={`text-xs font-medium ${
                                        bookingStep >= parseInt(step.id) ? 'text-white' : 'text-white/70'
                                      }`}>
                                        {step.title}
                                      </div>
                                    </div>
                                  </div>
                                  {index < bookingSteps.length - 1 && (
                                    <div className={`flex-1 h-1 ${
                                      bookingStep > parseInt(step.id) ? 'bg-white' : 'bg-white/30'
                                    }`} />
                                  )}
                                </div>
                              ))}
                            </div>
                          </DialogHeader>
                        </div>

                        <div className="p-6 max-h-[600px] overflow-y-auto">
                          {getStepContent()}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredTherapists.length === 0 && (
          <Card className="text-center py-16 bg-white border-2 border-dashed border-gray-300">
            <CardContent className="space-y-4">
              <Users className="h-16 w-16 text-gray-400 mx-auto" />
              <h3 className="text-xl font-semibold text-gray-900">No therapists found</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Try adjusting your search criteria or filters to find available therapists.
              </p>
              <Button
                onClick={() => {
                  setSearchTerm("")
                  setSelectedSpecialization("All Specializations")
                  setSelectedLocation("All Locations")
                }}
                className="bg-gradient-to-r from-blue-600 to-purple-600"
              >
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}