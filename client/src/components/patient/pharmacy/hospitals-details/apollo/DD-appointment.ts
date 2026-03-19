export interface Appointment {
  id: string
  doctorId: number
  doctorName: string
  doctorSpecialty: string
  patientName: string
  contactNumber: string
  email: string
  age: string
  gender: string
  date: string
  time: string
  reason: string
  status: "pending" | "confirmed" | "cancelled" | "completed"
  paymentStatus: "pending" | "paid" | "refunded"
  paymentMethod: "card" | "upi" | "cash"
  bookingId: string
  transactionId?: string
  amount: number
  createdAt: string
  updatedAt: string
}

export interface CancellationReason {
  reason: string
  description?: string
}
