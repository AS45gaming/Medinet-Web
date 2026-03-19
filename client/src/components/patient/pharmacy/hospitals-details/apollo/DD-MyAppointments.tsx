import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Search, Filter, Calendar, ArrowLeft } from "lucide-react"
import AppointmentCard from "./DD-appointment-card.tsx"
import AppointmentDetailsModal from "./DD-appointment-details-modal.tsx"
import { mockAppointments } from "./DD-appointments-data.ts"
import type { Appointment } from "./DD-appointment.ts"

export default function MyAppointmentsPage() {
  const navigate = useNavigate()
  
  // Set constant patient details
  const constantPatientName = "Plaban Mohanty"
  const constantHospitalName = "APOLLO Bhubaneswar"
  const constantPhoneNumber = "+91-9876543210"
  const constantEmail = "plaban.mohanty@example.com"
  const constantGender = "Male"
  const constantAge = "21"
  
  // Update appointments with constant details
  const updatedAppointments = mockAppointments.map(appointment => ({
    ...appointment,
    patientName: constantPatientName,
    hospitalName: constantHospitalName,
    patientPhone: constantPhoneNumber,
    patientEmail: constantEmail,
    patientGender: constantGender,
    patientAge: constantAge
  }))

  const [appointments, setAppointments] = useState<Appointment[]>(updatedAppointments)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.hospitalName.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || appointment.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleConfirmAppointment = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: "confirmed" as const, updatedAt: new Date().toISOString() } : apt,
      ),
    )
  }

  const handleCancelAppointment = (appointmentId: string, reason: string) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId
          ? {
              ...apt,
              status: "cancelled" as const,
              paymentStatus: apt.paymentStatus === "paid" ? ("refunded" as const) : apt.paymentStatus,
              updatedAt: new Date().toISOString(),
            }
          : apt,
      ),
    )
  }

  const handleViewDetails = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setShowDetailsModal(true)
  }

  const getStatusStats = () => {
    return {
      total: appointments.length,
      confirmed: appointments.filter((apt) => apt.status === "confirmed").length,
      pending: appointments.filter((apt) => apt.status === "pending").length,
      cancelled: appointments.filter((apt) => apt.status === "cancelled").length,
      completed: appointments.filter((apt) => apt.status === "completed").length,
    }
  }

  const stats = getStatusStats()

  return (
    <div className="min-h-screen bg-white py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate("/Apollo-Dashboard")}
          className="flex items-center space-x-2 text-blue-600 font-medium mb-6 hover:text-blue-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        {/* Header with Patient and Hospital Details */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">My Appointments</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-600">
            <div>
              <p className="mb-1">
                <span className="font-medium">Patient:</span>{" "}
                <span className="text-blue-600">{constantPatientName}</span>
              </p>
              <p className="mb-1">
                <span className="font-medium">Hospital:</span>{" "}
                <span className="text-green-600">{constantHospitalName}</span>
              </p>
            </div>
            <div>
              <p className="mb-1">
                <span className="font-medium">Contact:</span> {constantPhoneNumber}
              </p>
              <p className="mb-1">
                <span className="font-medium">Email:</span> {constantEmail}
              </p>
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            <span className="font-medium">Demographics:</span> {constantGender}, {constantAge} years
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-100">
            <div className="text-lg font-bold text-blue-700">{stats.total}</div>
            <div className="text-sm text-blue-600">Total</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4 text-center border border-green-100">
            <div className="text-lg font-bold text-green-700">{stats.confirmed}</div>
            <div className="text-sm text-green-600">Confirmed</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4 text-center border border-yellow-100">
            <div className="text-lg font-bold text-yellow-700">{stats.pending}</div>
            <div className="text-sm text-yellow-600">Pending</div>
          </div>
          <div className="bg-red-50 rounded-lg p-4 text-center border border-red-100">
            <div className="text-lg font-bold text-red-700">{stats.cancelled}</div>
            <div className="text-sm text-red-600">Cancelled</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 text-center border border-gray-100">
            <div className="text-lg font-bold text-gray-700">{stats.completed}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by doctor name, booking ID, or hospital..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              />
            </div>
            
            {/* Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Appointments List */}
        <div className="space-y-4">
          {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                onConfirm={handleConfirmAppointment}
                onCancel={handleCancelAppointment}
                onViewDetails={handleViewDetails}
              />
            ))
          ) : (
            <div className="bg-gray-50 rounded-lg p-8 text-center border border-gray-200">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">No appointments found</h3>
              <p className="text-gray-500 text-sm">
                {searchTerm || statusFilter !== "all"
                  ? "Try adjusting your search or filter criteria."
                  : `No appointments scheduled for ${constantPatientName} at ${constantHospitalName} yet.`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Appointment Details Modal */}
      <AppointmentDetailsModal
        appointment={selectedAppointment}
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false)
          setSelectedAppointment(null)
        }}
      />
    </div>
  )
}