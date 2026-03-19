export interface Doctor {
  id: number
  name: string
  specialty: string
  experience: number
  rating: number
  consultationFee: number
  photo: string
  availableSlots: string[]
  hospital: string
  education: string
  bio: string
  qualifications: string[]
  specialization: string[]
}

export interface AppointmentFormData {
  patientName: string
  contactNumber: string
  email: string
  age: string
  gender: string
  date: string
  time: string
  reason: string
  paymentMethod: "card" | "upi" | "cash"
}

export interface PaymentDetails {
  amount: number
  paymentMethod: "card" | "upi" | "cash"
  transactionId?: string
  status: "pending" | "processing" | "completed" | "failed"
}

export interface BookingConfirmation {
  bookingId: string
  appointmentData: AppointmentFormData
  doctorDetails: Doctor
  paymentDetails: PaymentDetails
  appointmentDate: string
  appointmentTime: string
}
