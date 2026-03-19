import type React from "react"
import { useState, useCallback } from "react"
import { Button } from "../../../ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../ui/card"
import { Input } from "../../../ui/input"
import { Label } from "../../../ui/label"
import { Textarea } from "../../../ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../ui/select"
import { Checkbox } from "../../../ui/checkbox"
import { RadioGroup, RadioGroupItem } from "../../../ui/radio-group"
import { Progress } from "../../../ui/progress"
import { Badge } from "../../../ui/badge"
import { Separator } from "../../../ui/separator"
import { Layout } from "./Layout" 
import { motion, AnimatePresence } from "framer-motion"

import {
  Heart,
  Stethoscope,
  Phone,
  Mail,
  CheckCircle,
  Activity,
  Shield,
  Clock,
  Calendar,
  User,
  Brain,
  Plus,
  Users,
  ArrowRight,
  CreditCard,
  DollarSign,
  Home,
  Banknote,
  Wallet,
  Receipt,
  Lock,
  AlertCircle,
  Award,
  RefreshCw,
  Search,
  Star,
  MapPin,
  PhoneCall,
  Globe,
  Building,
  Ambulance,
  Pill,
  Microscope,
  Bed,
  Sparkles,
  Zap,
  Target,
  TrendingUp,
  ShieldCheck,
  Filter,
} from "lucide-react"

// Types
interface PersonalInfo {
  patientName: string
  age: string
  gender: string
  phone: string
  email: string
  address: string
  emergencyContact: string
  emergencyPhone: string
}

interface Schedule {
  frequency: string
  duration: string
  preferredTime: string
  startDate: string
  nurseGender: string
}

interface PaymentInfo {
  method: "insurance" | "credit-card" | "bank-transfer" | "payment-plan" | ""
  insuranceProvider?: string
  policyNumber?: string
  cardNumber?: string
  expiryDate?: string
  cvv?: string
  billingAddress?: string
  agreedToTerms: boolean
}

interface BookingFormData {
  personalInfo: PersonalInfo
  healthConditions: string[]
  careServices: string[]
  careLevel: string
  schedule: Schedule
  paymentInfo: PaymentInfo
  additionalInfo: string
}

interface ValidationErrors {
  [key: string]: string
}

interface NursingFacility {
  id: string
  name: string
  description: string
  rating: number
  reviews: number
  specialties: string[]
  services: string[]
  contact: {
    phone: string
    email: string
    website: string
    address: string
  }
  accreditation: string[]
  image: string
  isFeatured: boolean
  yearsExperience: number
  nursesCount: number
  availability: string
}

// Custom Hook for Form Management
const useBookingForm = () => {
  const initialFormData: BookingFormData = {
    personalInfo: {
      patientName: "",
      age: "",
      gender: "",
      phone: "",
      email: "",
      address: "",
      emergencyContact: "",
      emergencyPhone: "",
    },
    healthConditions: [],
    careServices: [],
    careLevel: "",
    schedule: {
      frequency: "",
      duration: "",
      preferredTime: "",
      startDate: "",
      nurseGender: "",
    },
    paymentInfo: {
      method: "",
      agreedToTerms: false,
    },
    additionalInfo: "",
  }

  const [formData, setFormData] = useState<BookingFormData>(initialFormData)
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateStep = useCallback(
    (step: number): boolean => {
      const newErrors: ValidationErrors = {}

      switch (step) {
        case 1: // Personal Info
          if (!formData.personalInfo.patientName.trim()) {
            newErrors.patientName = "Patient name is required"
          }
          if (!formData.personalInfo.age.trim()) {
            newErrors.age = "Age is required"
          }
          if (!formData.personalInfo.phone.trim()) {
            newErrors.phone = "Phone number is required"
          }
          if (!formData.personalInfo.address.trim()) {
            newErrors.address = "Address is required"
          }
          if (!formData.personalInfo.emergencyContact.trim()) {
            newErrors.emergencyContact = "Emergency contact is required"
          }
          if (!formData.personalInfo.emergencyPhone.trim()) {
            newErrors.emergencyPhone = "Emergency phone is required"
          }
          break

        case 2: // Health Conditions
          if (formData.healthConditions.length === 0) {
            newErrors.healthConditions = "Please select at least one health condition"
          }
          break

        case 3: // Care Services
          if (formData.careServices.length === 0) {
            newErrors.careServices = "Please select at least one care service"
          }
          break

        case 4: // Care Level
          if (!formData.careLevel) {
            newErrors.careLevel = "Please select a care level"
          }
          break

        case 5: // Schedule
          if (!formData.schedule.frequency) {
            newErrors.frequency = "Care frequency is required"
          }
          if (!formData.schedule.duration) {
            newErrors.duration = "Session duration is required"
          }
          if (!formData.schedule.preferredTime) {
            newErrors.preferredTime = "Preferred time is required"
          }
          if (!formData.schedule.startDate) {
            newErrors.startDate = "Start date is required"
          }
          break

        case 6: // Payment
          if (!formData.paymentInfo.method) {
            newErrors.paymentMethod = "Payment method is required"
          }
          if (!formData.paymentInfo.agreedToTerms) {
            newErrors.terms = "You must agree to the terms and conditions"
          }
          if (formData.paymentInfo.method === "insurance" && !formData.paymentInfo.insuranceProvider) {
            newErrors.insuranceProvider = "Insurance provider is required"
          }
          if (formData.paymentInfo.method === "credit-card" && !formData.paymentInfo.cardNumber) {
            newErrors.cardNumber = "Card number is required"
          }
          break
      }

      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    },
    [formData],
  )

  const updateFormData = useCallback((updates: Partial<BookingFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }))
    // Clear related errors when data is updated
    setErrors((prev) => {
      const newErrors = { ...prev }
      Object.keys(updates).forEach((key) => {
        delete newErrors[key]
      })
      return newErrors
    })
  }, [])

  const submitForm = useCallback(async (): Promise<boolean> => {
    setIsSubmitting(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000))
      console.log("Home nursing booking submitted:", formData)
      return true
    } catch (error) {
      console.error("Submission error:", error)
      return false
    } finally {
      setIsSubmitting(false)
    }
  }, [formData])

  const resetForm = useCallback(() => {
    setFormData(initialFormData)
    setErrors({})
    setIsSubmitting(false)
  }, [])

  return {
    formData,
    errors,
    isSubmitting,
    validateStep,
    updateFormData,
    submitForm,
    resetForm,
  }
}

// Nursing Facilities Data
const nursingFacilities: NursingFacility[] = [
  {
    id: "1",
    name: "EliteCare Nursing Services",
    description: "Premium home healthcare with specialized nursing professionals for complex medical conditions.",
    rating: 4.9,
    reviews: 1247,
    specialties: ["Critical Care", "Post-Surgical", "Chronic Disease", "Palliative Care"],
    services: ["24/7 Nursing", "Medication Management", "Wound Care", "Physical Therapy"],
    contact: {
      phone: "(555) 123-HEAL",
      email: "care@elitecarenursing.com",
      website: "www.elitecarenursing.com",
      address: "123 Medical Plaza, Suite 400, New York, NY"
    },
    accreditation: ["JCAHO", "CHAP", "State Licensed"],
    image: "/placeholder.svg?height=200&width=300",
    isFeatured: true,
    yearsExperience: 15,
    nursesCount: 85,
    availability: "24/7"
  },
  {
    id: "2",
    name: "Comfort Home Health",
    description: "Compassionate in-home nursing care focusing on elderly and long-term care patients.",
    rating: 4.7,
    reviews: 892,
    specialties: ["Geriatric Care", "Alzheimer's", "Hospice", "Respite Care"],
    services: ["Personal Care", "Companionship", "Medication Reminders", "Mobility Assistance"],
    contact: {
      phone: "(555) 234-CARE",
      email: "info@comforthomehealth.com",
      website: "www.comforthomehealth.com",
      address: "456 Elder Care Lane, Boston, MA"
    },
    accreditation: ["CHAP", "Medicare Certified", "State Licensed"],
    image: "/placeholder.svg?height=200&width=300",
    isFeatured: true,
    yearsExperience: 12,
    nursesCount: 64,
    availability: "6 AM - 10 PM"
  },
  {
    id: "3",
    name: "Advanced Medical Nursing",
    description: "Specialized nursing services for advanced medical conditions and post-hospitalization care.",
    rating: 4.8,
    reviews: 567,
    specialties: ["Cardiac Care", "Oncology", "Neurological", "Rehabilitation"],
    services: ["IV Therapy", "Pain Management", "Medical Equipment", "Nutrition Support"],
    contact: {
      phone: "(555) 345-MEDIC",
      email: "services@advancedmedical.com",
      website: "www.advancedmedicalnursing.com",
      address: "789 Health Center Drive, Chicago, IL"
    },
    accreditation: ["JCAHO", "State Licensed", "Specialty Certified"],
    image: "/placeholder.svg?height=200&width=300",
    isFeatured: false,
    yearsExperience: 8,
    nursesCount: 42,
    availability: "24/7"
  },
  {
    id: "4",
    name: "Family First Home Care",
    description: "Family-oriented nursing services with personalized care plans for all age groups.",
    rating: 4.6,
    reviews: 734,
    specialties: ["Pediatric Care", "Family Medicine", "Postpartum", "Developmental"],
    services: ["Child Care", "Family Education", "Development Support", "Emergency Care"],
    contact: {
      phone: "(555) 456-FAMILY",
      email: "hello@familyfirstcare.com",
      website: "www.familyfirsthomecare.com",
      address: "321 Family Circle, Houston, TX"
    },
    accreditation: ["State Licensed", "Pediatric Certified", "Family Approved"],
    image: "/placeholder.svg?height=200&width=300",
    isFeatured: false,
    yearsExperience: 10,
    nursesCount: 58,
    availability: "7 AM - 11 PM"
  },
  {
    id: "5",
    name: "Rapid Response Nursing",
    description: "Emergency and urgent care nursing services with quick response times and mobile teams.",
    rating: 4.9,
    reviews: 423,
    specialties: ["Emergency Care", "Urgent Response", "Mobile Health", "Crisis Management"],
    services: ["Emergency Response", "Mobile Nursing", "Crisis Care", "Rapid Assessment"],
    contact: {
      phone: "(555) 911-NURSE",
      email: "response@rapidnursing.com",
      website: "www.rapidresponsenursing.com",
      address: "654 Emergency Way, Los Angeles, CA"
    },
    accreditation: ["Emergency Certified", "State Licensed", "Mobile Health"],
    image: "/placeholder.svg?height=200&width=300",
    isFeatured: true,
    yearsExperience: 6,
    nursesCount: 37,
    availability: "24/7 Emergency"
  },
  {
    id: "6",
    name: "Holistic Wellness Nursing",
    description: "Integrative nursing care combining traditional medicine with holistic wellness approaches.",
    rating: 4.7,
    reviews: 298,
    specialties: ["Holistic Care", "Mental Health", "Alternative Medicine", "Wellness"],
    services: ["Mind-Body Care", "Nutrition Therapy", "Stress Management", "Wellness Coaching"],
    contact: {
      phone: "(555) 789-WELL",
      email: "wellness@holisticnursing.com",
      website: "www.holisticwellnessnursing.com",
      address: "987 Wellness Path, Seattle, WA"
    },
    accreditation: ["Holistic Certified", "State Licensed", "Wellness Approved"],
    image: "/placeholder.svg?height=200&width=300",
    isFeatured: false,
    yearsExperience: 7,
    nursesCount: 29,
    availability: "8 AM - 8 PM"
  }
]

// Enhanced Main Component
export default function HomeNursingBooking() {
  const [currentStep, setCurrentStep] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(false)
  const { formData, errors, isSubmitting, validateStep, updateFormData, submitForm, resetForm } = useBookingForm()
  const totalSteps = 6
  const progress = currentStep > 0 ? (currentStep / totalSteps) * 100 : 0

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  }

  // All available departments for filter - with validation
  const allDepartments = Array.from(
    new Set(nursingFacilities.flatMap(facility => facility.specialties))
  )
  .filter(department => department && department.trim() !== "") // Remove empty strings
  .sort()

  // Filter facilities based on search and department filter
  const filteredFacilities = nursingFacilities.filter(facility => {
    const matchesSearch = facility.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         facility.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         facility.specialties.some(spec => spec.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesDepartment = selectedDepartment === "all" || 
                             facility.specialties.some(spec => 
                               spec.toLowerCase().includes(selectedDepartment.toLowerCase())
                             )
    
    return matchesSearch && matchesDepartment
  })

  // Data Arrays
  const healthConditions = [
    {
      category: "Chronic Diseases",
      icon: Activity,
      conditions: [
        {
          id: "diabetes",
          label: "Diabetes Management",
          description: "Blood sugar monitoring, insulin administration, diet guidance",
        },
        {
          id: "hypertension",
          label: "High Blood Pressure",
          description: "BP monitoring, medication management, lifestyle support",
        },
        {
          id: "heart-disease",
          label: "Heart Disease",
          description: "Cardiac monitoring, medication support, activity guidance",
        },
        {
          id: "kidney-disease",
          label: "Kidney Disease",
          description: "Dialysis support, fluid monitoring, medication management",
        },
        {
          id: "copd",
          label: "COPD/Respiratory Issues",
          description: "Breathing support, oxygen therapy, medication administration",
        },
      ],
    },
    {
      category: "Cancer Care",
      icon: Heart,
      conditions: [
        {
          id: "chemotherapy",
          label: "Chemotherapy Support",
          description: "Side effect management, IV care, comfort measures",
        },
        {
          id: "radiation",
          label: "Radiation Therapy Care",
          description: "Skin care, symptom management, emotional support",
        },
        { id: "palliative", label: "Palliative Care", description: "Pain management, comfort care, family support" },
        {
          id: "oncology",
          label: "General Cancer Care",
          description: "Comprehensive cancer patient support and monitoring",
        },
      ],
    },
    {
      category: "Neurological Conditions",
      icon: Brain,
      conditions: [
        {
          id: "stroke",
          label: "Stroke Recovery",
          description: "Rehabilitation support, mobility assistance, speech therapy aid",
        },
        {
          id: "paralysis",
          label: "Paralysis Care",
          description: "Mobility support, pressure sore prevention, daily care assistance",
        },
        {
          id: "alzheimers",
          label: "Alzheimer's/Dementia",
          description: "Memory care, safety supervision, behavioral support",
        },
        {
          id: "parkinsons",
          label: "Parkinson's Disease",
          description: "Movement assistance, medication timing, fall prevention",
        },
        {
          id: "spinal-injury",
          label: "Spinal Cord Injury",
          description: "Specialized mobility care, catheter care, rehabilitation support",
        },
      ],
    },
    {
      category: "Post-Surgery & Recovery",
      icon: Stethoscope,
      conditions: [
        {
          id: "post-surgery",
          label: "Post-Surgical Care",
          description: "Wound care, pain management, recovery monitoring",
        },
        {
          id: "orthopedic",
          label: "Orthopedic Recovery",
          description: "Joint replacement care, mobility assistance, physical therapy support",
        },
        {
          id: "cardiac-surgery",
          label: "Cardiac Surgery Recovery",
          description: "Heart surgery aftercare, monitoring, medication management",
        },
        {
          id: "transplant",
          label: "Organ Transplant Care",
          description: "Post-transplant monitoring, medication compliance, infection prevention",
        },
      ],
    },
  ]

  const careServices = [
    {
      category: "Medical Care",
      icon: Stethoscope,
      services: [
        {
          id: "medication-mgmt",
          label: "Medication Management",
          description: "Organizing, administering, and monitoring medications",
        },
        {
          id: "injections",
          label: "Injections & IV Care",
          description: "Insulin, vaccines, IV medications, and infusion therapy",
        },
        {
          id: "wound-care",
          label: "Wound Care & Dressing",
          description: "Cleaning, dressing, and monitoring wound healing",
        },
        {
          id: "vital-signs",
          label: "Vital Signs Monitoring",
          description: "Blood pressure, temperature, pulse, oxygen levels",
        },
        {
          id: "catheter-care",
          label: "Catheter & Tube Care",
          description: "Urinary catheters, feeding tubes, tracheostomy care",
        },
        { id: "pain-management", label: "Pain Management", description: "Pain assessment and comfort measures" },
      ],
    },
    {
      category: "Personal Care",
      icon: User,
      services: [
        { id: "bathing", label: "Bathing & Hygiene", description: "Personal hygiene assistance and skin care" },
        {
          id: "feeding",
          label: "Feeding Assistance",
          description: "Meal preparation, feeding help, nutrition monitoring",
        },
        {
          id: "mobility",
          label: "Mobility & Transfer Help",
          description: "Walking assistance, wheelchair transfers, positioning",
        },
        {
          id: "toileting",
          label: "Toileting Assistance",
          description: "Bathroom help, incontinence care, dignity preservation",
        },
        { id: "grooming", label: "Grooming & Dressing", description: "Hair care, nail care, clothing assistance" },
      ],
    },
    {
      category: "Specialized Support",
      icon: Brain,
      services: [
        {
          id: "emotional-support",
          label: "Emotional & Psychological Support",
          description: "Companionship, mental health support, counseling",
        },
        {
          id: "family-education",
          label: "Family Education",
          description: "Teaching family members about care techniques",
        },
        {
          id: "therapy-support",
          label: "Therapy Support",
          description: "Assisting with physical, occupational, or speech therapy",
        },
        {
          id: "emergency-response",
          label: "Emergency Response",
          description: "24/7 emergency support and rapid response",
        },
        {
          id: "health-monitoring",
          label: "Health Status Monitoring",
          description: "Regular health assessments and reporting",
        },
      ],
    },
  ]

  const careLevels = [
    {
      id: "basic",
      label: "Basic Care",
      description: "Essential daily care and basic medical support",
      duration: "2-4 hours/day",
      price: "Starting from $25/hour",
      monthlyEstimate: "$1,500 - $3,000",
      features: ["Daily vital checks", "Medication reminders", "Basic personal care", "Meal preparation"]
    },
    {
      id: "intermediate",
      label: "Intermediate Care",
      description: "Comprehensive care with specialized medical needs",
      duration: "4-8 hours/day",
      price: "Starting from $30/hour",
      monthlyEstimate: "$3,600 - $7,200",
      features: ["Advanced medical care", "Wound management", "Therapy assistance", "Family education"]
    },
    {
      id: "intensive",
      label: "Intensive Care",
      description: "24/7 care for complex medical conditions",
      duration: "8-24 hours/day",
      price: "Starting from $35/hour",
      monthlyEstimate: "$8,400 - $25,200",
      features: ["Round-the-clock care", "Complex medical procedures", "Emergency response", "Specialized equipment"]
    },
    {
      id: "respite",
      label: "Respite Care",
      description: "Temporary care to give family caregivers a break",
      duration: "Flexible timing",
      price: "Starting from $28/hour",
      monthlyEstimate: "Variable based on usage",
      features: ["Flexible scheduling", "Temporary relief", "Professional backup", "Emergency coverage"]
    },
  ]

  const paymentMethods = [
    {
      id: "insurance",
      label: "Health Insurance",
      description: "Medicare, Medicaid, or Private Insurance",
      icon: Shield,
      details: "Most insurance plans cover home nursing services",
    },
    {
      id: "credit-card",
      label: "Credit/Debit Card",
      description: "Visa, MasterCard, American Express",
      icon: CreditCard,
      details: "Secure payment processing with automatic billing",
    },
    {
      id: "bank-transfer",
      label: "Bank Transfer",
      description: "Direct bank account transfer",
      icon: Banknote,
      details: "ACH transfers with lower processing fees",
    },
    {
      id: "payment-plan",
      label: "Payment Plan",
      description: "Flexible monthly payment options",
      icon: Wallet,
      details: "0% interest payment plans available",
    },
  ]

  // Event Handlers
  const handleConditionChange = (conditionId: string, checked: boolean) => {
    const updatedConditions = checked
      ? [...formData.healthConditions, conditionId]
      : formData.healthConditions.filter((id) => id !== conditionId)
    updateFormData({ healthConditions: updatedConditions })
  }

  const handleServiceChange = (serviceId: string, checked: boolean) => {
    const updatedServices = checked
      ? [...formData.careServices, serviceId]
      : formData.careServices.filter((id) => id !== serviceId)
    updateFormData({ careServices: updatedServices })
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setIsLoading(true)
      setTimeout(() => {
        if (currentStep < totalSteps) {
          setCurrentStep(currentStep + 1)
        }
        setIsLoading(false)
      }, 600)
    }
  }

  const prevStep = () => {
    setIsLoading(true)
    setTimeout(() => {
      if (currentStep > 1) {
        setCurrentStep(currentStep - 1)
      }
      setIsLoading(false)
    }, 600)
  }

  const startBooking = () => {
    setIsLoading(true)
    setTimeout(() => {
      setCurrentStep(1)
      setIsLoading(false)
    }, 800)
  }

  const handleSubmit = async () => {
    if (validateStep(6)) {
      const success = await submitForm()
      if (success) {
        setCurrentStep(7)
      }
    }
  }

  const goToHome = () => {
    setCurrentStep(0)
    resetForm()
  }

  const startNewBooking = () => {
    resetForm()
    setCurrentStep(1)
  }

  const getSelectedCareLevel = () => {
    return careLevels.find((level) => level.id === formData.careLevel)
  }

  // Enhanced Facility Card Component
  const FacilityCard = ({ facility, index }: { facility: NursingFacility; index: number }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white rounded-3xl overflow-hidden group hover:scale-[1.02]">
        <CardContent className="p-0">
          <div className="relative overflow-hidden">
            <img
              src={facility.image || "/placeholder.svg"}
              alt={facility.name}
              className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            {facility.isFeatured && (
              <div className="absolute top-4 left-4">
                <Badge className="bg-gradient-to-r from-green-500 to-cyan-500 text-white px-3 py-1 shadow-lg">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Featured
                </Badge>
              </div>
            )}
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 flex items-center space-x-1 shadow-lg">
              <Star className="h-4 w-4 text-yellow-500 fill-current" />
              <span className="text-sm font-semibold">{facility.rating}</span>
            </div>
            
            {/* Quick Action Overlay */}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-white drop-shadow-lg">{facility.name}</h3>
                <Button className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border-0 shadow-lg">
                  <PhoneCall className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <p className="text-gray-600 mb-4 line-clamp-2">{facility.description}</p>
            
            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
              <div className="flex items-center space-x-1">
                <Building className="h-4 w-4 text-green-600" />
                <span>{facility.yearsExperience} years</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="h-4 w-4 text-blue-600" />
                <span>{facility.nursesCount} nurses</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="h-4 w-4 text-purple-600" />
                <span>{facility.availability}</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {facility.specialties.slice(0, 3).map((specialty) => (
                <Badge key={specialty} variant="secondary" className="bg-gradient-to-r from-green-50 to-blue-50 text-green-700 border border-green-200">
                  {specialty}
                </Badge>
              ))}
              {facility.specialties.length > 3 && (
                <Badge variant="outline" className="text-gray-500">
                  +{facility.specialties.length - 3} more
                </Badge>
              )}
            </div>
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <span>{facility.rating}</span>
                </div>
                <span>({facility.reviews} reviews)</span>
              </div>
              <div className="text-sm text-gray-500 flex items-center space-x-1">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span>{facility.accreditation.length} accreditations</span>
              </div>
            </div>
            
            <Separator className="my-4" />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                <span className="truncate max-w-[120px]">{facility.contact.address.split(',')[0]}</span>
              </div>
              <Button className="bg-gradient-to-r from-green-600 to-cyan-600 hover:from-green-700 hover:to-cyan-700 px-4 py-2 rounded-xl text-sm shadow-lg hover:shadow-xl transition-all duration-300">
                <PhoneCall className="h-4 w-4 mr-2" />
                Contact
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-200 rounded-full blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-200 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-10"></div>
        </div>

        {/* Content wrapper */}
        <div className="relative z-10">
          <main className="container mx-auto px-4 sm:px-6 py-8">
            {/* Landing Page */}
            {currentStep === 0 && (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="space-y-16"
              >
                {/* Enhanced Hero Section */}
                <motion.div variants={itemVariants} className="grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
                  <div className="space-y-8">
                    <div className="space-y-6">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring" }}
                        className="inline-flex items-center space-x-3 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg"
                      >
                        <Zap className="h-5 w-5 text-yellow-500" />
                        <span className="text-sm font-semibold text-gray-700">Trusted by 5,000+ Families</span>
                      </motion.div>
                      
                      <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-gray-900 leading-tight">
                        Premium
                        <span className="block bg-gradient-to-r from-green-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent">
                          Home Nursing
                        </span>
                      </h1>
                      
                      <p className="text-xl text-gray-600 max-w-lg leading-relaxed">
                        Expert nursing care delivered to your home. Our licensed professionals provide personalized care for chronic conditions, post-surgery recovery, and comprehensive health support.
                      </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-4">
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          onClick={startBooking}
                          className="bg-gradient-to-r from-green-600 to-cyan-600 hover:from-green-700 hover:to-cyan-700 px-8 py-4 rounded-2xl text-lg font-semibold flex items-center space-x-3 shadow-xl hover:shadow-2xl transition-all duration-300"
                        >
                          <span>Start Your Care Journey</span>
                          <ArrowRight className="h-5 w-5" />
                        </Button>
                      </motion.div>
                      
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          variant="outline"
                          className="border-2 border-gray-300 bg-white/80 backdrop-blur-sm hover:bg-white px-8 py-4 rounded-2xl text-lg font-semibold"
                        >
                          <Phone className="h-5 w-5 mr-2" />
                          Speak to Expert
                        </Button>
                      </motion.div>
                    </div>

                    {/* Trust Indicators */}
                    <div className="flex items-center space-x-6 pt-6">
                      <div className="flex items-center space-x-2">
                        <ShieldCheck className="h-5 w-5 text-green-600" />
                        <span className="text-sm text-gray-600">Licensed Professionals</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-5 w-5 text-blue-600" />
                        <span className="text-sm text-gray-600">24/7 Support</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Award className="h-5 w-5 text-purple-600" />
                        <span className="text-sm text-gray-600">Quality Certified</span>
                      </div>
                    </div>
                  </div>
                  
                  <motion.div
                    initial={{ x: 100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="relative"
                  >
                    <div className="relative">
                      <Card className="bg-white/95 backdrop-blur-sm rounded-3xl overflow-hidden shadow-2xl border-0">
                        <CardContent className="p-0">
                          <img
                            src="/placeholder.svg?height=400&width=600"
                            alt="Professional Nurse"
                            className="w-full h-96 object-cover"
                          />
                          <div className="p-6">
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Professional Care Team</h3>
                            <p className="text-gray-600">Licensed RNs & LPNs ready to provide exceptional home care</p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </motion.div>
                </motion.div>

                {/* Enhanced Search and Filter Section */}
                <motion.div variants={itemVariants} className="space-y-12">
                  <div className="text-center space-y-4">
                    <h2 className="text-4xl font-bold text-gray-900">Find Your Perfect Nursing Service</h2>
                    <p className="text-gray-600 text-xl max-w-3xl mx-auto">
                      Search through our network of accredited nursing facilities and find the perfect match for your healthcare needs.
                    </p>
                  </div>

                  {/* Enhanced Search Bar with Department Filter */}
                  <div className="max-w-6xl mx-auto">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
                        {/* Search Input */}
                        <div className="lg:col-span-2">
                          <Label htmlFor="search" className="text-lg font-semibold text-gray-700 mb-3 block">
                            Search Nursing Facilities
                          </Label>
                          <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <Input
                              id="search"
                              type="text"
                              placeholder="Search by facility name, specialty, or service..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="pl-12 pr-4 py-6 rounded-2xl border-2 border-gray-200 bg-white text-lg focus:border-green-500 focus:ring-4 focus:ring-green-200 transition-all duration-300"
                            />
                          </div>
                        </div>

                        {/* Department Filter */}
                        <div>
                          <Label htmlFor="department" className="text-lg font-semibold text-gray-700 mb-3 block">
                            Filter by Department
                          </Label>
                          <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                            <SelectTrigger className="h-14 rounded-2xl border-2 border-gray-200 bg-white text-lg focus:border-green-500 focus:ring-4 focus:ring-green-200 transition-all duration-300">
                              <div className="flex items-center space-x-2">
                                <Filter className="h-4 w-4 text-gray-400" />
                                <SelectValue placeholder="All Departments" />
                              </div>
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-2 border-gray-200 max-h-60">
                              <SelectItem value="all">All Departments</SelectItem>
                              {allDepartments.map((department) => (
                                <SelectItem 
                                  key={department} 
                                  value={department}
                                >
                                  {department}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Active Filters Display */}
                      {(searchQuery || (selectedDepartment && selectedDepartment !== "all")) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-6 pt-6 border-t border-gray-200"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <span className="text-sm font-medium text-gray-700">Active Filters:</span>
                              <div className="flex flex-wrap gap-2">
                                {searchQuery && (
                                  <Badge variant="secondary" className="bg-green-100 text-green-700 px-3 py-1">
                                    Search: "{searchQuery}"
                                    <button
                                      onClick={() => setSearchQuery("")}
                                      className="ml-2 hover:text-green-900"
                                    >
                                      ×
                                    </button>
                                  </Badge>
                                )}
                                {selectedDepartment && selectedDepartment !== "all" && (
                                  <Badge variant="secondary" className="bg-blue-100 text-blue-700 px-3 py-1">
                                    Department: {selectedDepartment}
                                    <button
                                      onClick={() => setSelectedDepartment("all")}
                                      className="ml-2 hover:text-blue-900"
                                    >
                                      ×
                                    </button>
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setSearchQuery("")
                                setSelectedDepartment("all")
                              }}
                              className="text-sm"
                            >
                              Clear All
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  </div>

                  {/* Results Count */}
                  <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-gray-600">
                        Showing <span className="font-semibold">{filteredFacilities.length}</span> of{" "}
                        <span className="font-semibold">{nursingFacilities.length}</span> facilities
                      </p>
                      {selectedDepartment && selectedDepartment !== "all" && (
                        <Badge variant="outline" className="text-sm">
                          Filtered by: {selectedDepartment}
                        </Badge>
                      )}
                    </div>

                    {/* Enhanced Facilities Grid */}
                    <AnimatePresence>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredFacilities.map((facility, index) => (
                          <FacilityCard key={facility.id} facility={facility} index={index} />
                        ))}
                      </div>
                    </AnimatePresence>
                    
                    {filteredFacilities.length === 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-16"
                      >
                        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 max-w-2xl mx-auto shadow-xl">
                          <Search className="h-20 w-20 text-gray-300 mx-auto mb-6" />
                          <h4 className="text-3xl font-bold text-gray-800 mb-4">No facilities found</h4>
                          <p className="text-gray-600 text-lg mb-6">
                            {searchQuery || selectedDepartment !== "all"
                              ? "Try adjusting your search terms or filters to find more nursing facilities."
                              : "No nursing facilities are currently available. Please check back later."}
                          </p>
                          {(searchQuery || selectedDepartment !== "all") && (
                            <Button
                              onClick={() => {
                                setSearchQuery("")
                                setSelectedDepartment("all")
                              }}
                              variant="outline"
                              className="border-2 border-gray-300 rounded-2xl px-8 py-3"
                            >
                              Clear Filters
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>

                {/* Enhanced Statistics Cards */}
                <motion.div variants={itemVariants} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { number: "5,247+", label: "Patients Served", icon: Users, color: "text-green-600" },
                    { number: "98.5%", label: "Satisfaction Rate", icon: Heart, color: "text-red-600" },
                    { number: "24/7", label: "Emergency Support", icon: Shield, color: "text-blue-600" },
                    { number: "150+", label: "Licensed Nurses", icon: Stethoscope, color: "text-purple-600" }
                  ].map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      whileHover={{ y: -5, scale: 1.02 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="bg-white/80 backdrop-blur-sm rounded-3xl border-0 text-center p-8 hover:shadow-2xl transition-all duration-300 group">
                        <CardContent className="p-0 space-y-4">
                          <div className={`${stat.color} mb-2`}>
                            <stat.icon className="h-12 w-12 mx-auto group-hover:scale-110 transition-transform duration-300" />
                          </div>
                          <div className="text-4xl font-bold text-gray-900">{stat.number}</div>
                          <div className="text-gray-600 text-lg font-medium">{stat.label}</div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>

                {/* Enhanced Call to Action */}
                <motion.div variants={itemVariants} className="text-center space-y-8">
                  <div className="bg-gradient-to-r from-green-600 to-cyan-600 rounded-3xl p-12 text-white shadow-2xl">
                    <h3 className="text-4xl font-bold mb-6">Ready to Experience Premium Care?</h3>
                    <p className="text-xl text-white/90 max-w-3xl mx-auto mb-8">
                      Join thousands of families who trust us with their healthcare needs. Start your personalized care journey today.
                    </p>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button
                        onClick={startBooking}
                        className="bg-white text-green-600 hover:bg-gray-50 px-12 py-6 rounded-2xl text-xl font-semibold shadow-2xl hover:shadow-3xl transition-all duration-300"
                      >
                        Book Your Premium Care Now
                      </Button>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto"></div>
                  <p className="text-gray-600 text-lg">Loading...</p>
                </div>
              </div>
            )}

            {/* Progress Section for Steps 1-6 */}
            {currentStep > 0 && currentStep <= 6 && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto mb-12"
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
                  <div className="flex justify-between text-sm text-gray-700 mb-4">
                    <span className="font-semibold">
                      Step {currentStep} of {totalSteps}
                    </span>
                    <span className="font-semibold">{Math.round(progress)}% Complete</span>
                  </div>
                  <Progress value={progress} className="h-3 bg-gray-200 rounded-full" />
                  <div className="flex justify-between text-xs text-gray-500 mt-3">
                    <span>Patient Info</span>
                    <span>Health Conditions</span>
                    <span>Care Services</span>
                    <span>Care Level</span>
                    <span>Schedule</span>
                    <span>Payment</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step Content - Note: The actual step forms would go here */}
            <div className="max-w-5xl mx-auto">
              {/* Step forms would be implemented here */}
              {currentStep > 0 && currentStep <= 6 && (
                <Card className="border-0 shadow-2xl bg-white rounded-3xl overflow-hidden">
                  <CardHeader className="text-center bg-gradient-to-r from-green-50 to-cyan-50 py-12">
                    <CardTitle className="text-3xl text-gray-800">
                      Step {currentStep} Content
                    </CardTitle>
                    <CardDescription className="text-gray-600 text-lg mt-2">
                      This is where the step {currentStep} form content would go
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-8">
                    <div className="text-center py-8">
                      <p className="text-gray-600 mb-4">Step {currentStep} form implementation would be here</p>
                      <div className="flex justify-between">
                        <Button
                          variant="outline"
                          onClick={prevStep}
                          disabled={currentStep === 1}
                          className="px-8 py-3 rounded-xl"
                        >
                          Back
                        </Button>
                        <Button
                          onClick={nextStep}
                          className="bg-green-600 hover:bg-green-700 px-8 py-3 rounded-xl"
                        >
                          {currentStep === 6 ? 'Complete Booking' : 'Continue'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Confirmation Step */}
              {currentStep === 7 && (
                <Card className="border-0 shadow-2xl bg-white rounded-3xl overflow-hidden text-center">
                  <CardContent className="pt-16 pb-16 px-12">
                    <div className="flex justify-center mb-8">
                      <div className="bg-green-100 p-6 rounded-full">
                        <CheckCircle className="h-24 w-24 text-green-600" />
                      </div>
                    </div>
                    <h2 className="text-4xl font-bold text-gray-800 mb-6">Booking Submitted Successfully!</h2>
                    <p className="text-gray-600 mb-12 max-w-3xl mx-auto text-xl">
                      Thank you for choosing our nursing services. We'll contact you shortly to confirm your booking details.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button
                        onClick={goToHome}
                        variant="outline"
                        className="flex items-center space-x-3 border-2 px-8 py-4 rounded-xl text-lg"
                      >
                        <Home className="h-5 w-5" />
                        <span>Return to Home</span>
                      </Button>
                      <Button
                        onClick={startNewBooking}
                        className="flex items-center space-x-3 bg-green-600 hover:bg-green-700 px-8 py-4 rounded-xl text-lg"
                      >
                        <RefreshCw className="h-5 w-5" />
                        <span>Book Another Service</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </main>
        </div>
      </div>
    </Layout>
  )
}