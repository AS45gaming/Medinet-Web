

import type React from "react"
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { motion } from "framer-motion"
import {
  TestTube,
  Clock,
  Home,
  Check,
  Info,
  AlertCircle,
  ScanLine,
  CreditCard,
  Smartphone,
  Wallet,
  Building2,
  Calendar,
  MapPin,
  User,
  Shield,
  ChevronRight,
  Star,
} from "lucide-react"
import { Button } from "../../../ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../../ui/card"
import { Label } from "../../../ui/label"
import { Input } from "../../../ui/input"
import { Badge } from "../../../ui/badge"
import { cn } from "../../../lib/utils"
import { useToast } from "../../../hooks/use-toast"
import { RadioGroup, RadioGroupItem } from "../../../ui/radio-group"
import { Layout } from "./Layout";
import { createLabTestBooking } from "../../../services/labTestBookingService"
import LabBookingHistory from "./LabBookingHistory"

// Types
interface Test {
  id: number
  name: string
  description: string
  price: number
  duration: string
  category: string
  categoryId: number
  type: string
  requiresFacility: boolean
  requiredEquipment?: string[]
}

interface Location {
  id: number
  name: string
  address: string
  type: string
  isHospital: boolean
  equipment?: string[]
  rating?: number
  distance?: string
}

interface Address {
  street: string
  city: string
  state: string
  zipCode: string
}

// Constants
const TEST_TYPES = {
  LAB: "lab",
  RADIOLOGY: "radiology",
}

const VISIT_TYPES = {
  HOME: "home",
  FACILITY: "facility",
}

const PAYMENT_METHODS = {
  CARD: "card",
  MOBILE: "mobile",
  INSURANCE: "insurance",
}

// Sample data

const tests: Test[] = [
  // Blood Tests
  {
    id: 1,
    name: "Complete Blood Count (CBC)",
    description: "Evaluates overall health and detects a wide range of disorders.",
    price: 49.99,
    duration: "10-15 minutes",
    category: "Blood",
    categoryId: 1,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },
  {
    id: 2,
    name: "Blood Glucose Test",
    description: "Measures the amount of glucose in your blood to screen for diabetes.",
    price: 29.99,
    duration: "5 minutes",
    category: "Blood",
    categoryId: 1,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },
  {
    id: 3,
    name: "Lipid Panel",
    description: "Measures cholesterol and triglycerides to assess heart disease risk.",
    price: 39.99,
    duration: "10 minutes",
    category: "Blood",
    categoryId: 1,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },
  {
    id: 4,
    name: "Liver Function Test (LFT)",
    description: "Measures enzymes and proteins to assess liver health and function.",
    price: 69.99,
    duration: "10-15 minutes",
    category: "Blood",
    categoryId: 1,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },
  {
    id: 5,
    name: "Kidney Function Test",
    description: "Evaluates kidney health by measuring creatinine and other markers.",
    price: 54.99,
    duration: "10 minutes",
    category: "Blood",
    categoryId: 1,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },

  // Endocrine Tests
  {
    id: 6,
    name: "Thyroid Function Test",
    description: "Evaluates thyroid hormone levels to check thyroid function.",
    price: 59.99,
    duration: "10 minutes",
    category: "Endocrine",
    categoryId: 3,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },
  {
    id: 7,
    name: "HbA1c Test",
    description: "Measures average blood sugar levels over the past 3 months.",
    price: 44.99,
    duration: "5 minutes",
    category: "Endocrine",
    categoryId: 3,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },
  {
    id: 8,
    name: "Cortisol Test",
    description: "Measures cortisol levels to assess adrenal gland function.",
    price: 79.99,
    duration: "10 minutes",
    category: "Endocrine",
    categoryId: 3,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },

  // Nutritional Tests
  {
    id: 9,
    name: "Vitamin D Test",
    description: "Measures vitamin D levels to check for deficiency.",
    price: 79.99,
    duration: "10 minutes",
    category: "Nutritional",
    categoryId: 4,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },
  {
    id: 10,
    name: "Iron Studies",
    description: "Comprehensive test to evaluate iron levels and storage.",
    price: 65.99,
    duration: "10-15 minutes",
    category: "Nutritional",
    categoryId: 4,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },
  {
    id: 11,
    name: "Vitamin B12 Test",
    description: "Measures vitamin B12 levels for energy and nerve function assessment.",
    price: 49.99,
    duration: "10 minutes",
    category: "Nutritional",
    categoryId: 4,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },

  // Respiratory Tests
  {
    id: 12,
    name: "Spirometry Test",
    description: "Measures lung function and breathing capacity.",
    price: 89.99,
    duration: "20-30 minutes",
    category: "Respiratory",
    categoryId: 2,
    type: TEST_TYPES.LAB,
    requiresFacility: true,
  },
  {
    id: 13,
    name: "Arterial Blood Gas (ABG)",
    description: "Measures oxygen and carbon dioxide levels in arterial blood.",
    price: 119.99,
    duration: "15 minutes",
    category: "Respiratory",
    categoryId: 2,
    type: TEST_TYPES.LAB,
    requiresFacility: true,
  },
  {
    id: 14,
    name: "Pulse Oximetry",
    description: "Non-invasive measurement of blood oxygen saturation.",
    price: 29.99,
    duration: "5 minutes",
    category: "Respiratory",
    categoryId: 2,
    type: TEST_TYPES.LAB,
    requiresFacility: false,
  },

  // Imaging Tests
  {
    id: 15,
    name: "X-Ray Chest",
    description: "Imaging of chest to evaluate lungs and heart",
    price: 89.99,
    duration: "15-20 minutes",
    category: "Imaging",
    categoryId: 5,
    type: TEST_TYPES.RADIOLOGY,
    requiresFacility: true,
    requiredEquipment: ["X-Ray"],
  },
  {
    id: 16,
    name: "MRI Brain",
    description: "Detailed imaging of brain structures",
    price: 299.99,
    duration: "30-45 minutes",
    category: "Imaging",
    categoryId: 5,
    type: TEST_TYPES.RADIOLOGY,
    requiresFacility: true,
    requiredEquipment: ["MRI"],
  },
  {
    id: 17,
    name: "CT Scan Abdomen",
    description: "Cross-sectional imaging of abdominal organs",
    price: 199.99,
    duration: "20-30 minutes",
    category: "Imaging",
    categoryId: 5,
    type: TEST_TYPES.RADIOLOGY,
    requiresFacility: true,
    requiredEquipment: ["CT Scan"],
  },
  {
    id: 18,
    name: "Ultrasound Abdomen",
    description: "Sound wave imaging of abdominal organs and structures.",
    price: 149.99,
    duration: "30-45 minutes",
    category: "Imaging",
    categoryId: 5,
    type: TEST_TYPES.RADIOLOGY,
    requiresFacility: true,
    requiredEquipment: ["Ultrasound"],
  },
  {
    id: 19,
    name: "Chest CT Scan",
    description: "Detailed cross-sectional imaging of lungs and chest structures.",
    price: 229.99,
    duration: "20-30 minutes",
    category: "Imaging",
    categoryId: 5,
    type: TEST_TYPES.RADIOLOGY,
    requiresFacility: true,
    requiredEquipment: ["CT Scan"],
  },
]

const testCategories = [
  { id: 1, name: "Blood" },
  { id: 2, name: "Respiratory" },
  { id: 3, name: "Endocrine" },
  { id: 4, name: "Nutritional" },
  { id: 5, name: "Imaging" },
]

const locations: Location[] = [
  {
    id: 1,
    name: "Wellify Central Lab",
    address: "123 Health St, Medical City",
    type: TEST_TYPES.LAB,
    isHospital: true,
    rating: 4.8,
    distance: "2.5 miles",
  },
  {
    id: 2,
    name: "City Diagnostic Center",
    address: "456 Wellness Ave, Health Town",
    type: TEST_TYPES.LAB,
    isHospital: false,
    rating: 4.5,
    distance: "3.2 miles",
  },
  {
    id: 3,
    name: "Metro Imaging Center",
    address: "789 Care Blvd, Metro City",
    type: TEST_TYPES.RADIOLOGY,
    isHospital: false,
    equipment: ["X-Ray", "MRI", "CT Scan"],
    rating: 4.7,
    distance: "1.8 miles",
  },
]

const timeSlots = [
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
]

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } },
}

const slideUp = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.3 } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

// Enhanced Payment Option Component
const PaymentOption = ({
  icon,
  name,
  description,
  selected,
  onClick,
}: {
  icon: React.ReactNode
  name: string
  description?: string
  selected: boolean
  onClick: () => void
}) => (
  <motion.div
    whileHover={{ scale: 1.02, y: -2 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${selected
      ? "border-blue-500 bg-blue-50 shadow-md"
      : "border-gray-200 hover:border-blue-300 bg-white hover:shadow-sm"
      }`}
  >
    <div className="flex items-start gap-3">
      <div className={`p-2 rounded-lg ${selected ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-600"}`}>
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-gray-900">{name}</h3>
        {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected ? "bg-blue-600 border-blue-600" : "border-gray-300"
        }`}>
        {selected && <Check className="w-3 h-3 text-white" />}
      </div>
    </div>
  </motion.div>
)

// Enhanced Test Card Component
const TestCard = ({
  test,
  selected,
  onSelect
}: {
  test: Test
  selected: boolean
  onSelect: () => void
}) => (
  <motion.div
    variants={slideUp}
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
    className={`p-5 border-2 rounded-xl cursor-pointer transition-all duration-200 group ${selected
      ? "border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-md ring-2 ring-blue-200"
      : "border-gray-200 hover:border-blue-300 bg-white hover:shadow-md"
      }`}
    onClick={onSelect}
  >
    <div className="flex items-start gap-4">
      <div className={`p-3 rounded-lg ${test.type === TEST_TYPES.LAB
        ? "bg-blue-100 text-blue-600"
        : "bg-purple-100 text-purple-600"
        }`}>
        {test.type === TEST_TYPES.LAB ? (
          <TestTube className="h-6 w-6" />
        ) : (
          <ScanLine className="h-6 w-6" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
            {test.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="font-bold text-green-600 text-lg">₹{test.price}</span>
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selected ? "bg-green-500 border-green-500" : "border-gray-300"
              }`}>
              {selected && <Check className="w-3 h-3 text-white" />}
            </div>
          </div>
        </div>
        <p className="text-gray-600 mt-2 text-sm leading-relaxed">{test.description}</p>
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-4 w-4 mr-1" />
            <span>{test.duration}</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className={cn(
                "text-xs",
                test.type === TEST_TYPES.LAB ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
              )}
            >
              {test.category}
            </Badge>
          </div>
        </div>
        {test.requiresFacility && (
          <div className="mt-3 text-xs text-purple-600 flex items-center bg-purple-50 px-2 py-1 rounded-md w-fit">
            <Building2 className="h-3 w-3 mr-1" />
            Requires facility visit
          </div>
        )}
      </div>
    </div>
  </motion.div>
)

// Enhanced Location Card Component
const LocationCard = ({
  location,
  selected,
  onSelect
}: {
  location: Location
  selected: boolean
  onSelect: () => void
}) => (
  <motion.div
    whileHover={{ scale: 1.01 }}
    onClick={onSelect}
    className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${selected
      ? "border-blue-500 bg-blue-50 shadow-md"
      : "border-gray-200 hover:border-blue-300 bg-white hover:shadow-sm"
      }`}
  >
    <div className="flex items-start gap-3">
      <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
        <Building2 className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <div className="flex items-start justify-between">
          <h3 className="font-semibold text-gray-900">{location.name}</h3>
          {location.rating && (
            <div className="flex items-center gap-1 text-sm bg-yellow-50 text-yellow-700 px-2 py-1 rounded-full">
              <Star className="h-3 w-3 fill-yellow-500" />
              <span>{location.rating}</span>
            </div>
          )}
        </div>
        <div className="flex items-center text-sm text-gray-600 mt-1">
          <MapPin className="h-4 w-4 mr-1" />
          <span>{location.address}</span>
        </div>
        {location.distance && (
          <div className="text-xs text-gray-500 mt-1">
            {location.distance} away
          </div>
        )}
        {location.equipment && (
          <div className="mt-3 flex flex-wrap gap-1">
            {location.equipment.map((equip) => (
              <Badge key={equip} variant="secondary" className="text-xs bg-gray-100">
                {equip}
              </Badge>
            ))}
          </div>
        )}
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected ? "bg-blue-600 border-blue-600" : "border-gray-300"
        }`}>
        {selected && <Check className="w-3 h-3 text-white" />}
      </div>
    </div>
  </motion.div>
)

const DiagnosticTestBooking = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm()
  const { toast } = useToast()
  const [selectedTests, setSelectedTests] = useState<Test[]>([])
  const [availableLocations, setAvailableLocations] = useState<Location[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeCategory, setActiveCategory] = useState<number | null>(null)
  const [activeTestType, setActiveTestType] = useState(TEST_TYPES.LAB)
  const [visitType, setVisitType] = useState(VISIT_TYPES.HOME)
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS.CARD)
  const [step, setStep] = useState(1)
  const [date, setDate] = useState("")
  const [timeSlot, setTimeSlot] = useState("")
  const [address, setAddress] = useState<Address>({
    street: "",
    city: "",
    state: "",
    zipCode: "",
  })
  const [showHistory, setShowHistory] = useState(false)

  // Filter tests by type, category and search term
  const filteredTests = tests
    .filter((test) => test.type === activeTestType)
    .filter((test) => (activeCategory ? test.categoryId === activeCategory : true))
    .filter((test) => (searchTerm ? test.name.toLowerCase().includes(searchTerm.toLowerCase()) : true))

  // Calculate total price with additional fees
  const calculateTotal = () => {
    const baseTotal = selectedTests.reduce((sum, test) => sum + test.price, 0)
    let additional = 0

    // Home collection fee
    if (visitType === VISIT_TYPES.HOME) {
      additional += 15
    }

    // Facility fee for radiology tests
    if (selectedTests.some((t) => t.requiresFacility)) {
      additional += 25
    }

    // Discount for multiple tests
    if (selectedTests.length > 3) {
      additional -= 10
    }

    return baseTotal + additional
  }

  const handleTestSelect = (test: Test) => {
    // Prevent selecting at-home for tests requiring facility
    if (visitType === VISIT_TYPES.HOME && test.requiresFacility) {
      toast({
        title: "Facility Required",
        description: "This test requires a facility visit. Please change to facility visit or deselect this test.",
        variant: "destructive",
      })
      return
    }

    setSelectedTests((prev) =>
      prev.some((t) => t.id === test.id) ? prev.filter((t) => t.id !== test.id) : [...prev, test],
    )
  }

  const handleNextStep = () => {
    // Validation for each step
    if (step === 1 && selectedTests.length === 0) {
      toast({
        title: "Selection Required",
        description: "Please select at least one test to continue.",
        variant: "destructive",
      })
      return
    }

    // Fix step 2 validation - should check visit type and location if facility
    if (step === 2) {
      if (visitType === VISIT_TYPES.FACILITY && !watch("location")) {
        toast({
          title: "Location Required",
          description: "Please select a facility location.",
          variant: "destructive",
        })
        return
      }
      // Check if selected tests are compatible with visit type
      if (visitType === VISIT_TYPES.HOME && selectedTests.some((t) => t.requiresFacility)) {
        toast({
          title: "Incompatible Selection",
          description:
            "Some selected tests require a facility visit. Please change to facility visit or deselect facility-required tests.",
          variant: "destructive",
        })
        return
      }
    }

    // Fix step 3 validation - this is where date and time should be checked
    if (step === 3 && (!date || !timeSlot)) {
      toast({
        title: "Schedule Required",
        description: "Please select both a date and time slot.",
        variant: "destructive",
      })
      return
    }

    if (step === 4 && visitType === VISIT_TYPES.HOME) {
      const { street, city, state, zipCode } = address
      if (!street || !city || !state || !zipCode) {
        toast({
          title: "Address Required",
          description: "Please fill in all address fields.",
          variant: "destructive",
        })
        return
      }
    }

    // Add this validation before the existing step 5 validation
    if (step === 5 && paymentMethod === PAYMENT_METHODS.INSURANCE) {
      const requiredInsuranceFields = [
        "insuranceProvider",
        "policyNumber",
        "memberId",
        "subscriberName",
        "subscriberDob",
        "relationshipToSubscriber",
      ]
      const missingFields = requiredInsuranceFields.filter((field) => !watch(field))

      if (missingFields.length > 0) {
        toast({
          title: "Insurance Information Required",
          description: "Please fill in all required insurance fields.",
          variant: "destructive",
        })
        return
      }
    }

    setStep(step + 1)
  }

  // Update available locations when visit type or test type changes
  useEffect(() => {
    const suitableLocations = locations.filter((loc) => {
      // Filter by test type
      if (activeTestType === TEST_TYPES.RADIOLOGY && loc.type !== TEST_TYPES.RADIOLOGY) {
        return false
      }

      // Filter by equipment requirements if radiology
      if (activeTestType === TEST_TYPES.RADIOLOGY) {
        const requiredEquipment = selectedTests
          .filter((t) => t.requiresFacility && t.requiredEquipment)
          .flatMap((t) => t.requiredEquipment || [])

        return requiredEquipment.every((req) => loc.equipment?.includes(req))
      }

      return true
    })

    setAvailableLocations(suitableLocations)
  }, [activeTestType, visitType, selectedTests])

  // Add this useEffect after the existing useEffect
  useEffect(() => {
    // If home visit is selected but some tests require facility, switch to facility
    if (visitType === VISIT_TYPES.HOME && selectedTests.some((t) => t.requiresFacility)) {
      setVisitType(VISIT_TYPES.FACILITY)
      toast({
        title: "Visit Type Changed",
        description: "Switched to facility visit because some selected tests require it.",
      })
    }
  }, [selectedTests, visitType, toast])

  // Render loading state
  if (isLoading)
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-center items-center h-screen bg-gradient-to-br from-blue-50 to-indigo-50"
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1, ease: "linear" }}
            className="w-16 h-16 rounded-full border-t-4 border-b-4 border-blue-600 mx-auto mb-4"
          />
          <h3 className="text-xl font-semibold text-gray-700">Processing your booking...</h3>
          <p className="text-gray-500 mt-2">Please wait while we confirm your appointment</p>
        </div>
      </motion.div>
    )

  // Render success state
  if (bookingSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full p-8 bg-white rounded-2xl shadow-xl text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mb-6"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-10 h-10 text-green-600" />
            </div>
          </motion.div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Booking Confirmed!</h2>
          <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-xl mb-6 border border-blue-100">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="font-semibold text-blue-800 text-lg">Reference #: WLF-{Date.now().toString().slice(-6)}</p>
              <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-green-500 rounded-full mx-auto my-3"></div>
              <p className="text-sm text-gray-600 mt-2">
                {visitType === VISIT_TYPES.HOME
                  ? "Our technician will visit your home at the scheduled time."
                  : "Please arrive at the facility 15 minutes before your appointment."}
              </p>
            </div>
          </div>
          <Button
            onClick={() => {
              setBookingSuccess(false)
              setSelectedTests([])
              setStep(1)
            }}
            className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 shadow-lg"
            size="lg"
          >
            Book Another Test
          </Button>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="container mx-auto px-4 py-8 pt-20">
          <div className="text-center mb-12 relative">
            {/* History Button - Top Right */}
            <button
              onClick={() => setShowHistory(true)}
              className="absolute top-0 right-0 flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 font-semibold"
            >
              <Clock className="h-5 w-5" />
              Booking History
            </button>

            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-4 pb-2"
            >
              Diagnostic Test Booking
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.1 } }}
              className="text-gray-600 max-w-2xl mx-auto text-lg"
            >
              Book lab tests or radiology scans with flexible visit options
            </motion.p>
          </div>

          {/* History Modal */}
          <LabBookingHistory
            isOpen={showHistory}
            onClose={() => setShowHistory(false)}
          />

          <div className="max-w-6xl mx-auto">
            {/* Enhanced Progress indicator */}
            <div className="mb-12">
              <div className="flex items-center justify-between w-full mb-4 relative">
                <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 -z-10">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-green-600 h-1 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${(step - 1) * 25}%` }}
                  />
                </div>
                {[1, 2, 3, 4, 5].map((s) => (
                  <div key={s} className="flex flex-col items-center relative">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${s < step
                        ? "bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-lg"
                        : s === step
                          ? "bg-white text-blue-600 border-4 border-blue-600 shadow-lg"
                          : "bg-gray-100 text-gray-400 border-4 border-gray-200"
                        }`}
                    >
                      {s < step ? <Check className="w-5 h-5" /> : s}
                    </div>
                    <span className={`text-sm font-medium ${s <= step ? "text-gray-900" : "text-gray-500"
                      }`}>
                      {s === 1 && "Tests"}
                      {s === 2 && "Visit Type"}
                      {s === 3 && "Schedule"}
                      {s === 4 && "Details"}
                      {s === 5 && "Payment"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="shadow-2xl border-0 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-1">
                  <CardHeader className="bg-white rounded-t-2xl">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        {step === 1 && <TestTube className="h-6 w-6 text-blue-600" />}
                        {step === 2 && <Home className="h-6 w-6 text-blue-600" />}
                        {step === 3 && <Calendar className="h-6 w-6 text-blue-600" />}
                        {step === 4 && <User className="h-6 w-6 text-blue-600" />}
                        {step === 5 && <CreditCard className="h-6 w-6 text-blue-600" />}
                      </div>
                      <div>
                        <CardTitle className="text-2xl text-gray-900">
                          {step === 1 && "Select Tests"}
                          {step === 2 && "Choose Visit Type"}
                          {step === 3 && "Schedule Appointment"}
                          {step === 4 && "Provide Details"}
                          {step === 5 && "Payment"}
                        </CardTitle>
                        <CardDescription className="text-lg mt-1">
                          {step === 1 && "Choose the diagnostic tests you need"}
                          {step === 2 && "Select between at-home or facility visit"}
                          {step === 3 && "Pick a date and time for your appointment"}
                          {step === 4 && "Enter your contact and address information"}
                          {step === 5 && "Select payment method and complete booking"}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </div>

                <CardContent className="p-8">
                  {/* Step 1: Test Selection */}
                  {step === 1 && (
                    <motion.div variants={fadeIn} initial="hidden" animate="visible">
                      <div className="flex gap-4 mb-8">
                        <Button
                          variant={activeTestType === TEST_TYPES.LAB ? "default" : "outline"}
                          onClick={() => setActiveTestType(TEST_TYPES.LAB)}
                          className="flex items-center gap-3 px-6 py-3 rounded-xl transition-all"
                          size="lg"
                        >
                          <TestTube size={20} />
                          Lab Tests
                        </Button>
                        <Button
                          variant={activeTestType === TEST_TYPES.RADIOLOGY ? "default" : "outline"}
                          onClick={() => setActiveTestType(TEST_TYPES.RADIOLOGY)}
                          className="flex items-center gap-3 px-6 py-3 rounded-xl transition-all"
                          size="lg"
                        >
                          <ScanLine size={20} />
                          Radiology
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-3 mb-8">
                        <Badge
                          variant="outline"
                          className={cn(
                            "cursor-pointer px-4 py-2 text-sm rounded-lg transition-all",
                            !activeCategory ? "bg-blue-600 text-white border-blue-600" : "hover:bg-blue-50",
                          )}
                          onClick={() => setActiveCategory(null)}
                        >
                          All Categories
                        </Badge>
                        {testCategories
                          .filter((cat) => tests.some((t) => t.categoryId === cat.id && t.type === activeTestType))
                          .map((category) => (
                            <Badge
                              key={category.id}
                              variant="outline"
                              className={cn(
                                "cursor-pointer px-4 py-2 text-sm rounded-lg transition-all",
                                activeCategory === category.id
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "hover:bg-blue-50",
                              )}
                              onClick={() => setActiveCategory(category.id)}
                            >
                              {category.name}
                            </Badge>
                          ))}
                      </div>

                      <div className="mb-8 relative">
                        <div className="relative">
                          <Input
                            type="text"
                            placeholder="Search for tests..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-12 pr-4 py-3 text-lg border-2 rounded-xl focus:border-blue-500 transition-colors"
                          />
                          <div className="absolute left-4 top-3.5 text-gray-400">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                              />
                            </svg>
                          </div>
                        </div>
                      </div>

                      {filteredTests.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <TestTube className="w-10 h-10 text-gray-400" />
                          </div>
                          <h3 className="text-xl font-semibold text-gray-600 mb-2">No tests found</h3>
                          <p className="text-gray-500">Try changing your search criteria or category</p>
                        </div>
                      ) : (
                        <motion.div
                          variants={staggerContainer}
                          initial="hidden"
                          animate="visible"
                          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
                        >
                          {filteredTests.map((test) => (
                            <TestCard
                              key={test.id}
                              test={test}
                              selected={selectedTests.some((t) => t.id === test.id)}
                              onSelect={() => handleTestSelect(test)}
                            />
                          ))}
                        </motion.div>
                      )}

                      {selectedTests.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200 shadow-sm"
                        >
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <Check className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <span className="font-semibold text-gray-900">Selected Tests:</span>
                                <span className="text-blue-600 font-bold ml-2">{selectedTests.length}</span>
                              </div>
                            </div>
                            <div className="font-bold text-blue-700 text-lg">
                              Subtotal: ₹{selectedTests.reduce((sum, test) => sum + test.price, 0).toFixed(2)}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  )}

                  {/* Step 2: Visit Type */}
                  {step === 2 && (
                    <motion.div variants={fadeIn} initial="hidden" animate="visible" className="space-y-8">
                      <RadioGroup value={visitType} onValueChange={setVisitType} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <RadioGroupItem value={VISIT_TYPES.HOME} id={VISIT_TYPES.HOME} className="peer sr-only" />
                          <Label
                            htmlFor={VISIT_TYPES.HOME}
                            className="flex flex-col items-center justify-between rounded-2xl border-2 border-gray-200 bg-white p-6 hover:border-blue-300 hover:shadow-md transition-all duration-200 peer-data-[state=checked]:border-blue-500 peer-data-[state=checked]:bg-blue-50 [&:has([data-state=checked])]:border-blue-500 [&:has([data-state=checked])]:bg-blue-50 cursor-pointer"
                          >
                            <div className="p-3 bg-blue-100 rounded-xl mb-4">
                              <Home className="h-8 w-8 text-blue-600" />
                            </div>
                            <span className="font-semibold text-lg">At-Home Visit</span>
                            <p className="text-gray-600 mt-2 text-center">
                              Technician comes to your location
                            </p>
                            <div className="mt-4 text-sm text-blue-600 font-medium">
                              + $15 collection fee
                            </div>
                          </Label>
                        </div>
                        <div>
                          <RadioGroupItem value={VISIT_TYPES.FACILITY} id={VISIT_TYPES.FACILITY} className="peer sr-only" />
                          <Label
                            htmlFor={VISIT_TYPES.FACILITY}
                            className="flex flex-col items-center justify-between rounded-2xl border-2 border-gray-200 bg-white p-6 hover:border-blue-300 hover:shadow-md transition-all duration-200 peer-data-[state=checked]:border-blue-500 peer-data-[state=checked]:bg-blue-50 [&:has([data-state=checked])]:border-blue-500 [&:has([data-state=checked])]:bg-blue-50 cursor-pointer"
                          >
                            <div className="p-3 bg-purple-100 rounded-xl mb-4">
                              <Building2 className="h-8 w-8 text-purple-600" />
                            </div>
                            <span className="font-semibold text-lg">Facility Visit</span>
                            <p className="text-gray-600 mt-2 text-center">
                              Visit our diagnostic center
                            </p>
                            <div className="mt-4 text-sm text-purple-600 font-medium">
                              No additional fee
                            </div>
                          </Label>
                        </div>
                      </RadioGroup>

                      {selectedTests.some((t) => t.requiresFacility) && visitType === VISIT_TYPES.HOME && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-amber-50 p-6 rounded-2xl border border-amber-200"
                        >
                          <div className="flex items-start">
                            <AlertCircle className="h-6 w-6 text-amber-600 mr-3 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="font-semibold text-amber-800 text-lg">Some tests require facility visit</p>
                              <p className="text-amber-700 mt-2">
                                The following tests cannot be performed at home:{" "}
                                <span className="font-medium">
                                  {selectedTests
                                    .filter((t) => t.requiresFacility)
                                    .map((t) => t.name)
                                    .join(", ")}
                                </span>
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {visitType === VISIT_TYPES.FACILITY && availableLocations.length > 0 && (
                        <div>
                          <Label className="mb-4 block text-lg font-semibold">Select Facility</Label>
                          <div className="grid grid-cols-1 gap-4">
                            {availableLocations.map((location) => (
                              <LocationCard
                                key={location.id}
                                location={location}
                                selected={watch("location") === location.id.toString()}
                                onSelect={() => setValue("location", location.id.toString())}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Step 3: Schedule */}
                  {step === 3 && (
                    <motion.div variants={fadeIn} initial="hidden" animate="visible" className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <Label htmlFor="date" className="text-lg font-semibold mb-3 block">Select Date</Label>
                          <div className="relative">
                            <Input
                              id="date"
                              type="date"
                              value={date}
                              onChange={(e) => setDate(e.target.value)}
                              min={new Date().toISOString().split("T")[0]}
                              className="pl-12 py-3 text-lg border-2 rounded-xl focus:border-blue-500 transition-colors"
                            />
                            <Calendar className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                          </div>
                        </div>

                        <div>
                          <Label className="text-lg font-semibold mb-3 block">Select Time Slot</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {timeSlots.map((slot) => (
                              <motion.div
                                key={slot}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setTimeSlot(slot)}
                                className={`p-3 border-2 rounded-xl text-center cursor-pointer transition-all ${timeSlot === slot
                                  ? "bg-blue-600 text-white border-blue-600 shadow-lg"
                                  : "border-gray-200 hover:border-blue-300 bg-white hover:shadow-md"
                                  }`}
                              >
                                {slot}
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200">
                        <div className="flex items-start">
                          <Info className="h-6 w-6 text-blue-600 mr-3 mt-1 flex-shrink-0" />
                          <div>
                            <p className="font-semibold text-blue-800 text-lg">
                              {visitType === VISIT_TYPES.HOME ? "At-Home Visit Information" : "Facility Visit Information"}
                            </p>
                            <p className="text-blue-700 mt-2">
                              {visitType === VISIT_TYPES.HOME
                                ? "Our technician will arrive within your selected time window. Please ensure someone is available to let them in."
                                : "Please arrive 15 minutes before your appointment time. Bring your ID and any insurance information."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 4: Details */}
                  {step === 4 && (
                    <motion.div variants={fadeIn} initial="hidden" animate="visible" className="space-y-8">
                      {visitType === VISIT_TYPES.HOME && (
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200">
                          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                            <MapPin className="h-5 w-5 text-blue-600" />
                            Home Visit Address
                          </h3>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="street" className="font-medium">Street Address</Label>
                              <Input
                                id="street"
                                placeholder="123 Main St, Apt 4B"
                                value={address.street}
                                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                                className="mt-2 border-2 rounded-xl py-3"
                              />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="city" className="font-medium">City</Label>
                                <Input
                                  id="city"
                                  placeholder="City"
                                  value={address.city}
                                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                                  className="mt-2 border-2 rounded-xl py-3"
                                />
                              </div>
                              <div>
                                <Label htmlFor="state" className="font-medium">State</Label>
                                <Input
                                  id="state"
                                  placeholder="State"
                                  value={address.state}
                                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                                  className="mt-2 border-2 rounded-xl py-3"
                                />
                              </div>
                            </div>
                            <div>
                              <Label htmlFor="zipCode" className="font-medium">Zip Code</Label>
                              <Input
                                id="zipCode"
                                placeholder="Zip Code"
                                value={address.zipCode}
                                onChange={(e) => setAddress({ ...address, zipCode: e.target.value })}
                                className="mt-2 border-2 rounded-xl py-3"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <Label htmlFor="phone" className="font-semibold text-lg mb-3 block">Phone Number</Label>
                          <Input
                            id="phone"
                            placeholder="+1 (555) 123-4567"
                            {...register("phone", { required: true })}
                            className="border-2 rounded-xl py-3 text-lg"
                          />
                          {errors.phone && <p className="text-sm text-red-500 mt-2">Phone number is required</p>}
                        </div>

                        <div>
                          <Label htmlFor="notes" className="font-semibold text-lg mb-3 block">Special Instructions (Optional)</Label>
                          <Input
                            id="notes"
                            placeholder="Any special requirements or notes"
                            {...register("notes")}
                            className="border-2 rounded-xl py-3 text-lg"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 5: Payment */}
                  {step === 5 && (
                    <motion.div variants={fadeIn} initial="hidden" animate="visible" className="space-y-8">
                      <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-2xl border border-blue-200">
                        <h3 className="font-semibold text-blue-800 text-lg mb-4">Order Summary</h3>

                        <div className="space-y-4">
                          <div className="flex justify-between items-center py-2 border-b border-blue-100">
                            <span className="text-gray-700">Tests ({selectedTests.length})</span>
                            <span className="font-semibold">₹{selectedTests.reduce((sum, test) => sum + test.price, 0).toFixed(2)}</span>
                          </div>

                          {visitType === VISIT_TYPES.HOME && (
                            <div className="flex justify-between items-center py-2 border-b border-blue-100">
                              <span className="text-gray-700">Home Collection Fee</span>
                              <span className="font-semibold">$15.00</span>
                            </div>
                          )}

                          {selectedTests.some((t) => t.requiresFacility) && (
                            <div className="flex justify-between items-center py-2 border-b border-blue-100">
                              <span className="text-gray-700">Facility Usage Fee</span>
                              <span className="font-semibold">$25.00</span>
                            </div>
                          )}

                          {selectedTests.length > 3 && (
                            <div className="flex justify-between items-center py-2 border-b border-blue-100">
                              <span className="text-green-600 font-medium">Multi-Test Discount</span>
                              <span className="font-semibold text-green-600">-$10.00</span>
                            </div>
                          )}

                          <div className="flex justify-between items-center pt-3 mt-3 border-t-2 border-blue-200">
                            <span className="text-lg font-bold text-gray-900">Total Amount</span>
                            <span className="text-2xl font-bold text-blue-700">${calculateTotal().toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <Label className="mb-4 block text-lg font-semibold">Payment Method</Label>
                        <div className="grid grid-cols-1 gap-4">
                          <PaymentOption
                            icon={<CreditCard className="h-6 w-6" />}
                            name="Credit/Debit Card"
                            description="Pay securely with your card"
                            selected={paymentMethod === PAYMENT_METHODS.CARD}
                            onClick={() => setPaymentMethod(PAYMENT_METHODS.CARD)}
                          />
                          <PaymentOption
                            icon={<Smartphone className="h-6 w-6" />}
                            name="Mobile Payment"
                            description="Pay with QR code"
                            selected={paymentMethod === PAYMENT_METHODS.MOBILE}
                            onClick={() => setPaymentMethod(PAYMENT_METHODS.MOBILE)}
                          />
                          <PaymentOption
                            icon={<Shield className="h-6 w-6" />}
                            name="Insurance"
                            description="Bill to your insurance provider"
                            selected={paymentMethod === PAYMENT_METHODS.INSURANCE}
                            onClick={() => setPaymentMethod(PAYMENT_METHODS.INSURANCE)}
                          />
                        </div>
                      </div>

                      {/* Payment method specific forms */}
                      {paymentMethod === PAYMENT_METHODS.CARD && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="space-y-4 p-6 bg-gray-50 rounded-2xl"
                        >
                          <h4 className="font-semibold text-lg">Card Details</h4>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="cardNumber">Card Number</Label>
                              <Input
                                id="cardNumber"
                                placeholder="1234 5678 9012 3456"
                                className="border-2 rounded-xl py-3"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="expiry">Expiry Date</Label>
                                <Input
                                  id="expiry"
                                  placeholder="MM/YY"
                                  className="border-2 rounded-xl py-3"
                                />
                              </div>
                              <div>
                                <Label htmlFor="cvv">CVV</Label>
                                <Input
                                  id="cvv"
                                  placeholder="123"
                                  className="border-2 rounded-xl py-3"
                                />
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {paymentMethod === PAYMENT_METHODS.MOBILE && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="space-y-6 p-6 bg-gray-50 rounded-2xl"
                        >
                          <h4 className="font-semibold text-lg text-center">Scan QR Code to Pay</h4>
                          <div className="flex flex-col items-center">
                            <div className="bg-white p-6 rounded-2xl border-2 border-gray-200 shadow-lg mb-6">
                              {/* Enhanced QR Code Placeholder */}
                              <div className="w-64 h-64 bg-white border-4 border-gray-100 rounded-xl relative overflow-hidden">
                                <div className="absolute inset-4 grid grid-cols-8 gap-1">
                                  {Array.from({ length: 64 }).map((_, i) => (
                                    <div
                                      key={i}
                                      className={`aspect-square rounded-sm ${Math.random() > 0.5 ? "bg-black" : "bg-white"
                                        }`}
                                    />
                                  ))}
                                </div>
                                <div className="absolute top-3 left-3 w-10 h-10 border-4 border-black rounded">
                                  <div className="w-5 h-5 bg-black m-0.5"></div>
                                </div>
                                <div className="absolute top-3 right-3 w-10 h-10 border-4 border-black rounded">
                                  <div className="w-5 h-5 bg-black m-0.5"></div>
                                </div>
                                <div className="absolute bottom-3 left-3 w-10 h-10 border-4 border-black rounded">
                                  <div className="w-5 h-5 bg-black m-0.5"></div>
                                </div>
                              </div>
                            </div>
                            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-200 w-full">
                              <div className="flex items-center justify-center mb-4">
                                <Smartphone className="h-6 w-6 text-blue-600 mr-2" />
                                <span className="font-semibold text-blue-800 text-lg">Mobile Payment Instructions</span>
                              </div>
                              <div className="text-blue-700 space-y-2 text-center">
                                <p>1. Open your mobile payment app (PayPal, Venmo, etc.)</p>
                                <p>2. Scan the QR code above</p>
                                <p>3. Confirm payment of <span className="font-bold">${calculateTotal().toFixed(2)}</span></p>
                                <p>4. Return here to complete booking</p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {paymentMethod === PAYMENT_METHODS.INSURANCE && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="space-y-6 p-6 bg-gray-50 rounded-2xl"
                        >
                          <h4 className="font-semibold text-lg">Insurance Information</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <Label htmlFor="insuranceProvider" className="font-medium">Insurance Provider</Label>
                              <Input
                                id="insuranceProvider"
                                placeholder="e.g., Blue Cross Blue Shield"
                                {...register("insuranceProvider", {
                                  required: paymentMethod === PAYMENT_METHODS.INSURANCE,
                                })}
                                className="border-2 rounded-xl py-3 mt-2"
                              />
                              {errors.insuranceProvider && (
                                <p className="text-sm text-red-500 mt-2">Insurance provider is required</p>
                              )}
                            </div>
                            <div>
                              <Label htmlFor="policyNumber" className="font-medium">Policy Number</Label>
                              <Input
                                id="policyNumber"
                                placeholder="Policy/Plan Number"
                                {...register("policyNumber", { required: paymentMethod === PAYMENT_METHODS.INSURANCE })}
                                className="border-2 rounded-xl py-3 mt-2"
                              />
                              {errors.policyNumber && (
                                <p className="text-sm text-red-500 mt-2">Policy number is required</p>
                              )}
                            </div>
                            <div>
                              <Label htmlFor="memberId" className="font-medium">Member ID</Label>
                              <Input
                                id="memberId"
                                placeholder="Member/Subscriber ID"
                                {...register("memberId", { required: paymentMethod === PAYMENT_METHODS.INSURANCE })}
                                className="border-2 rounded-xl py-3 mt-2"
                              />
                              {errors.memberId && <p className="text-sm text-red-500 mt-2">Member ID is required</p>}
                            </div>
                            <div>
                              <Label htmlFor="groupNumber" className="font-medium">Group Number (Optional)</Label>
                              <Input
                                id="groupNumber"
                                placeholder="Group Number"
                                {...register("groupNumber")}
                                className="border-2 rounded-xl py-3 mt-2"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <Label htmlFor="subscriberName" className="font-medium">Subscriber Name</Label>
                              <Input
                                id="subscriberName"
                                placeholder="Primary insured person's name"
                                {...register("subscriberName", { required: paymentMethod === PAYMENT_METHODS.INSURANCE })}
                                className="border-2 rounded-xl py-3 mt-2"
                              />
                              {errors.subscriberName && (
                                <p className="text-sm text-red-500 mt-2">Subscriber name is required</p>
                              )}
                            </div>
                            <div>
                              <Label htmlFor="subscriberDob" className="font-medium">Subscriber Date of Birth</Label>
                              <Input
                                id="subscriberDob"
                                type="date"
                                {...register("subscriberDob", { required: paymentMethod === PAYMENT_METHODS.INSURANCE })}
                                className="border-2 rounded-xl py-3 mt-2"
                              />
                              {errors.subscriberDob && (
                                <p className="text-sm text-red-500 mt-2">Subscriber date of birth is required</p>
                              )}
                            </div>
                          </div>

                          <div>
                            <Label htmlFor="relationshipToSubscriber" className="font-medium">Relationship to Subscriber</Label>
                            <select
                              id="relationshipToSubscriber"
                              className="w-full mt-2 px-4 py-3 border-2 border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white"
                              {...register("relationshipToSubscriber", {
                                required: paymentMethod === PAYMENT_METHODS.INSURANCE,
                              })}
                            >
                              <option value="">Select relationship</option>
                              <option value="self">Self</option>
                              <option value="spouse">Spouse</option>
                              <option value="child">Child</option>
                              <option value="parent">Parent</option>
                              <option value="other">Other</option>
                            </select>
                            {errors.relationshipToSubscriber && (
                              <p className="text-sm text-red-500 mt-2">Relationship to subscriber is required</p>
                            )}
                          </div>

                          <div className="bg-amber-50 p-6 rounded-2xl border border-amber-200">
                            <div className="flex items-start">
                              <Info className="h-6 w-6 text-amber-600 mr-3 mt-1 flex-shrink-0" />
                              <div>
                                <p className="font-semibold text-amber-800 text-lg">Important Insurance Information</p>
                                <div className="text-amber-700 mt-2 space-y-2">
                                  <p>• Please bring your physical insurance card to your appointment</p>
                                  <p>• You may be responsible for co-pays, deductibles, or non-covered services</p>
                                  <p>• We will verify your insurance benefits before your appointment</p>
                                  <p>
                                    • If insurance doesn't cover the full amount, you'll be notified of any remaining
                                    balance
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl">
                        <input
                          id="terms"
                          type="checkbox"
                          className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-1"
                          {...register("terms", { required: true })}
                        />
                        <label htmlFor="terms" className="block text-sm text-gray-700">
                          I agree to the <a href="#" className="text-blue-600 hover:underline">terms and conditions</a> and understand that my personal and health information will be handled in accordance with the privacy policy.
                        </label>
                      </div>
                      {errors.terms && <p className="text-sm text-red-500">You must accept the terms and conditions</p>}
                    </motion.div>
                  )}
                </CardContent>

                <CardFooter className="p-8 pt-4 flex justify-between border-t border-gray-200">
                  {step > 1 && (
                    <Button
                      variant="outline"
                      onClick={() => setStep(step - 1)}
                      className="px-8 py-3 rounded-xl border-2"
                    >
                      Back
                    </Button>
                  )}

                  <div className="ml-auto">
                    {step < 5 ? (
                      <Button
                        onClick={handleNextStep}
                        className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg text-lg font-semibold"
                      >
                        Continue
                        <ChevronRight className="ml-2 h-5 w-5" />
                      </Button>
                    ) : (
                      <Button
                        onClick={async () => {
                          try {
                            setIsLoading(true);

                            // Prepare booking data
                            const bookingData = {
                              tests: selectedTests,
                              visitType,
                              location: visitType === VISIT_TYPES.FACILITY ? watch("location") : undefined,
                              appointmentDate: date,
                              timeSlot,
                              homeAddress: visitType === VISIT_TYPES.HOME ? address : undefined,
                              paymentMethod,
                              cardDetails: paymentMethod === PAYMENT_METHODS.CARD ? {
                                cardNumber: watch("cardNumber"),
                                cardHolderName: watch("cardHolderName"),
                                expiryDate: watch("expiryDate"),
                              } : undefined,
                              mobilePaymentDetails: paymentMethod === PAYMENT_METHODS.MOBILE ? {
                                provider: watch("mobileProvider"),
                                phoneNumber: watch("mobileNumber"),
                              } : undefined,
                              insuranceDetails: paymentMethod === PAYMENT_METHODS.INSURANCE ? {
                                provider: watch("insuranceProvider"),
                                policyNumber: watch("policyNumber"),
                                memberId: watch("memberId"),
                                subscriberName: watch("subscriberName"),
                                subscriberDob: watch("subscriberDob"),
                                relationshipToSubscriber: watch("relationshipToSubscriber"),
                              } : undefined,
                              specialInstructions: watch("specialInstructions"),
                              prescriptionRequired: false,
                            };

                            console.log("Submitting booking data:", bookingData);

                            // Call API
                            const result = await createLabTestBooking(bookingData);

                            console.log("API response:", result);

                            if (result.success) {
                              setBookingSuccess(true);
                              toast({
                                title: "Booking Confirmed!",
                                description: `Your booking ID is ${result.data.bookingId}`,
                              });
                              localStorage.setItem("lastBooking", JSON.stringify(result.data));
                            } else {
                              toast({
                                title: "Booking Failed",
                                description: result.message || "Failed to create booking",
                                variant: "destructive",
                              });
                            }
                          } catch (error: any) {
                            console.error("Booking error:", error);
                            toast({
                              title: "Error",
                              description: error.message || "Failed to create booking. Please try again.",
                              variant: "destructive",
                            });
                          } finally {
                            setIsLoading(false);
                          }
                        }}
                        className="px-8 py-3 rounded-xl bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 shadow-lg text-lg font-semibold"
                      >
                        Complete Booking
                        <Check className="ml-2 h-5 w-5" />
                      </Button>
                    )}
                  </div>
                </CardFooter>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default DiagnosticTestBooking