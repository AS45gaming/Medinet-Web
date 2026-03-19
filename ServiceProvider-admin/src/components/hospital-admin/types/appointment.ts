
export interface Patient {
  id: string;
  name: string;
  phone: string;
  email: string;
}

export interface Appointment {
  id: string;
  patient: Patient;
  condition: string;
  service_type: string;
  appointment_date: string;
  appointment_time: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  nursing_service_id: string;
  assigned_staff?: string;
  notes?: string;
  queue_number?: number; // patient allocated queue number
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
export type AppointmentPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type ServiceType = 'Post-Surgery Nursing' | 'Blood Test' | 'Diabetes Management' | 'Wound Care' | 'Physical Therapy' | 'Medication Administration' | 'Respiratory Therapy' | 'Elderly Care';
