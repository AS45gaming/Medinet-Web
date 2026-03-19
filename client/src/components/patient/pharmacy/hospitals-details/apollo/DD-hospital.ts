export interface HospitalInfo {
  name: string
  address: string
  phone: string
  email: string
  emergencyNumber: string
  description: string
  services: string[]
  image: string
  additionalInfo?: {
    established: string
    accreditation: string
    beds: string
    specialties: string
    doctors: string
    opdCapacity: string
  }
}
export interface Appointment {
  id: string
  doctorId: number
  patientName: string
  contactNumber: string
  date: string
  time: string
  reason: string
  status: "confirmed" | "pending" | "cancelled"
}
