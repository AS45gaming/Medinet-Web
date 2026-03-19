
import type React from "react"
import { Star, Clock, DollarSign, Award } from "lucide-react"
import type { Doctor } from "./Doctor"

interface DoctorCardProps {
  doctor: Doctor
  onBookAppointment: (doctorId: number) => void
}

const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, onBookAppointment }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="p-6">
        <div className="flex items-start space-x-4">
          <img
            src={doctor.photo || "/placeholder.svg?height=80&width=80"}
            alt={doctor.name}
            className="w-20 h-20 rounded-xl object-cover shadow-md"
          />
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-gray-900 mb-1">{doctor.name}</h3>
            <p className="text-indigo-600 font-semibold mb-2">{doctor.specialty}</p>

            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{doctor.experience} years</span>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>{doctor.rating}</span>
              </div>
              <div className="flex items-center space-x-1">
                <DollarSign className="w-4 h-4" />
                <span>₹{doctor.consultationFee}</span>
              </div>
            </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{doctor.bio}</p>

        <div className="mb-4">
          <div className="flex items-center space-x-2 mb-2">
            <Award className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-medium text-gray-700">Qualifications</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {doctor.qualifications.map((qual, index) => (
              <span key={index} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                {qual}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Available Slots</p>
          <div className="flex flex-wrap gap-1">
            {doctor.availableSlots.slice(0, 4).map((slot, index) => (
              <span key={index} className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full">
                {slot}
              </span>
            ))}
            {doctor.availableSlots.length > 4 && (
              <span className="text-xs text-gray-500">+{doctor.availableSlots.length - 4} more</span>
            )}
          </div>
        </div>

       <button
          onClick={() => onBookAppointment(doctor.id)}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
        >
          Book Appointment
        </button>
      </div>
    </div>
  )
}

export default DoctorCard


