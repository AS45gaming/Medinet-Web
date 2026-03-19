
import { X, Calendar, Clock, User, Phone, Mail, FileText, MapPin } from "lucide-react"
import type { Appointment } from "./DD-appointment"

interface AppointmentDetailsModalProps {
  appointment: Appointment | null
  isOpen: boolean
  onClose: () => void
}

const AppointmentDetailsModal = ({ appointment, isOpen, onClose }: AppointmentDetailsModalProps) => {
  if (!isOpen || !appointment) return null

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "completed":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "refunded":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Appointment Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status and Booking Info */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Booking ID: {appointment.bookingId}</h3>
              <p className="text-sm text-gray-600">
                Created on{" "}
                {new Date(appointment.createdAt).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <div className="flex gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
                {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${getPaymentStatusColor(appointment.paymentStatus)}`}
              >
                {appointment.paymentStatus.charAt(0).toUpperCase() + appointment.paymentStatus.slice(1)}
              </span>
            </div>
          </div>

          {/* Doctor Information */}
          <div className="bg-indigo-50 rounded-xl p-4">
            <h4 className="font-semibold text-indigo-900 mb-2">Doctor Information</h4>
            <div className="space-y-2">
              <p className="text-indigo-800">
                <span className="font-medium">Name:</span> {appointment.doctorName}
              </p>
              <p className="text-indigo-800">
                <span className="font-medium">Specialty:</span> {appointment.doctorSpecialty}
              </p>
            </div>
          </div>

          {/* Patient Information */}
          <div className="bg-blue-50 rounded-xl p-4">
            <h4 className="font-semibold text-blue-900 mb-3">Patient Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-800">
                    <span className="font-medium">Name:</span> {appointment.patientName}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-800">
                    <span className="font-medium">Phone:</span> {appointment.contactNumber}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-800">
                    <span className="font-medium">Email:</span> {appointment.email}
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Age:</span> {appointment.age} years
                </p>
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Gender:</span>{" "}
                  {appointment.gender.charAt(0).toUpperCase() + appointment.gender.slice(1)}
                </p>
              </div>
            </div>
          </div>

          {/* Appointment Details */}
          <div className="bg-green-50 rounded-xl p-4">
            <h4 className="font-semibold text-green-900 mb-3">Appointment Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-800">
                    <span className="font-medium">Date:</span> {appointment.date}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-800">
                    <span className="font-medium">Time:</span> {appointment.time}
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-800">
                    <span className="font-medium">Location:</span>AIIMS Bhubaneswar
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-start space-x-2">
                <FileText className="w-4 h-4 text-green-600 mt-0.5" />
                <div className="text-sm text-green-800">
                  <span className="font-medium">Reason:</span>
                  <p className="mt-1">{appointment.reason}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-purple-50 rounded-xl p-4">
            <h4 className="font-semibold text-purple-900 mb-3">Payment Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-purple-800">
                  <span className="font-medium">Amount:</span> ₹{appointment.amount}
                </p>
                <p className="text-sm text-purple-800">
                  <span className="font-medium">Payment Method:</span> {appointment.paymentMethod.toUpperCase()}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-purple-800">
                  <span className="font-medium">Payment Status:</span>{" "}
                  {appointment.paymentStatus.charAt(0).toUpperCase() + appointment.paymentStatus.slice(1)}
                </p>
                {appointment.transactionId && (
                  <p className="text-sm text-purple-800">
                    <span className="font-medium">Transaction ID:</span> {appointment.transactionId}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default AppointmentDetailsModal
