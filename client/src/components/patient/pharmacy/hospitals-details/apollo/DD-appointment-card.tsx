

import { useState } from "react"
import { Calendar, Clock, User, Phone, Mail, CreditCard, CheckCircle, XCircle, AlertCircle, Eye } from "lucide-react"
import type { Appointment } from "./DD-appointment"

interface AppointmentCardProps {
  appointment: Appointment
  onConfirm?: (appointmentId: string) => void
  onCancel?: (appointmentId: string, reason: string) => void
  onViewDetails?: (appointment: Appointment) => void
}

const AppointmentCard = ({ appointment, onConfirm, onCancel, onViewDetails }: AppointmentCardProps) => {
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="w-4 h-4" />
      case "pending":
        return <AlertCircle className="w-4 h-4" />
      case "cancelled":
        return <XCircle className="w-4 h-4" />
      case "completed":
        return <CheckCircle className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  const handleConfirm = async () => {
    if (!onConfirm) return
    setIsProcessing(true)
    await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate API call
    onConfirm(appointment.id)
    setIsProcessing(false)
  }

  const handleCancel = async () => {
    if (!onCancel || !cancelReason.trim()) return
    setIsProcessing(true)
    await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate API call
    onCancel(appointment.id, cancelReason)
    setShowCancelModal(false)
    setCancelReason("")
    setIsProcessing(false)
  }

  const isUpcoming = new Date(appointment.date) > new Date()
  const canConfirm = appointment.status === "pending" && isUpcoming
  const canCancel = (appointment.status === "pending" || appointment.status === "confirmed") && isUpcoming

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Appointment Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{appointment.doctorName}</h3>
                <p className="text-indigo-600 font-medium">{appointment.doctorSpecialty}</p>
                <p className="text-sm text-gray-600 mt-1">Booking ID: {appointment.bookingId}</p>
              </div>
              <div
                className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${getStatusColor(appointment.status)}`}
              >
                {getStatusIcon(appointment.status)}
                <span className="text-sm font-medium capitalize">{appointment.status}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Patient:</span>
                  <span className="font-medium">{appointment.patientName}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Phone:</span>
                  <span className="font-medium">{appointment.contactNumber}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium">{appointment.email}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Date:</span>
                  <span className="font-medium">{appointment.date}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Time:</span>
                  <span className="font-medium">{appointment.time}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CreditCard className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-medium">₹{appointment.amount}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Reason:</span> {appointment.reason}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col space-y-3 lg:ml-6">
            <button
              onClick={() => onViewDetails?.(appointment)}
              className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>View Details</span>
            </button>

            {canConfirm && (
              <button
                onClick={handleConfirm}
                disabled={isProcessing}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{isProcessing ? "Confirming..." : "Confirm"}</span>
              </button>
            )}

            {canCancel && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Cancel Appointment</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to cancel your appointment with {appointment.doctorName} on {appointment.date} at{" "}
              {appointment.time}?
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Reason for cancellation</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Please provide a reason for cancellation..."
                required
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowCancelModal(false)
                  setCancelReason("")
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Keep Appointment
              </button>
              <button
                onClick={handleCancel}
                disabled={!cancelReason.trim() || isProcessing}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {isProcessing ? "Cancelling..." : "Cancel Appointment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default AppointmentCard
