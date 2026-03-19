import { Appointment } from '@/types/appointment';

export const mockAppointments: Appointment[] = [
  {
    id: '1',
    patient: {
      id: 'p001',
      name: 'Maria Rodriguez',
      phone: '(555) 123-4567',
      email: 'maria.rodriguez@email.com'
    },
    condition: 'Post-surgery care',
    service_type: 'Post-Surgery Nursing',
    appointment_date: '2024-07-05',
    appointment_time: '09:00',
    status: 'Confirmed',
    priority: 'High',
    nursing_service_id: 'ns_001',
    assigned_staff: 'Nurse Johnson',
    notes: 'Follow-up after knee replacement surgery'
  },
  {
    id: '2',
    patient: {
      id: 'p002',
      name: 'James Wilson',
      phone: '(555) 234-5678',
      email: 'james.wilson@email.com'
    },
    condition: 'Diabetes management',
    service_type: 'Diabetes Management',
    appointment_date: '2024-07-05',
    appointment_time: '10:30',
    status: 'Pending',
    priority: 'Medium',
    nursing_service_id: 'ns_001',
    assigned_staff: 'Nurse Davis',
    notes: 'Blood sugar monitoring and insulin administration'
  },
  {
    id: '3',
    patient: {
      id: 'p003',
      name: 'Emily Chen',
      phone: '(555) 345-6789',
      email: 'emily.chen@email.com'
    },
    condition: 'Wound care management',
    service_type: 'Wound Care',
    appointment_date: '2024-07-05',
    appointment_time: '14:00',
    status: 'Confirmed',
    priority: 'Urgent',
    nursing_service_id: 'ns_001',
    assigned_staff: 'Nurse Smith',
    notes: 'Daily wound dressing changes'
  },
  {
    id: '4',
    patient: {
      id: 'p004',
      name: 'Robert Thompson',
      phone: '(555) 456-7890',
      email: 'robert.thompson@email.com'
    },
    condition: 'Medication administration',
    service_type: 'Medication Administration',
    appointment_date: '2024-07-06',
    appointment_time: '08:00',
    status: 'Pending',
    priority: 'High',
    nursing_service_id: 'ns_001',
    notes: 'IV medication therapy'
  },
  {
    id: '5',
    patient: {
      id: 'p005',
      name: 'Sarah Davis',
      phone: '(555) 567-8901',
      email: 'sarah.davis@email.com'
    },
    condition: 'Physical therapy assistance',
    service_type: 'Physical Therapy',
    appointment_date: '2024-07-06',
    appointment_time: '11:00',
    status: 'Completed',
    priority: 'Low',
    nursing_service_id: 'ns_001',
    assigned_staff: 'Therapist Brown',
    notes: 'Mobility exercises and rehabilitation support'
  },
  {
    id: '6',
    patient: {
      id: 'p006',
      name: 'Michael Brown',
      phone: '(555) 678-9012',
      email: 'michael.brown@email.com'
    },
    condition: 'Chronic pain management',
    service_type: 'Medication Administration',
    appointment_date: '2024-07-06',
    appointment_time: '15:30',
    status: 'Cancelled',
    priority: 'Medium',
    nursing_service_id: 'ns_001',
    notes: 'Pain assessment and medication review'
  },
  {
    id: '7',
    patient: {
      id: 'p007',
      name: 'Lisa Johnson',
      phone: '(555) 789-0123',
      email: 'lisa.johnson@email.com'
    },
    condition: 'Respiratory therapy',
    service_type: 'Respiratory Therapy',
    appointment_date: '2024-07-07',
    appointment_time: '09:30',
    status: 'Confirmed',
    priority: 'High',
    nursing_service_id: 'ns_001',
    assigned_staff: 'Therapist Wilson',
    notes: 'Breathing exercises and oxygen therapy'
  },
  {
    id: '8',
    patient: {
      id: 'p008',
      name: 'David Martinez',
      phone: '(555) 890-1234',
      email: 'david.martinez@email.com'
    },
    condition: 'Elderly care assistance',
    service_type: 'Elderly Care',
    appointment_date: '2024-07-07',
    appointment_time: '13:00',
    status: 'Pending',
    priority: 'Medium',
    nursing_service_id: 'ns_001',
    assigned_staff: 'Nurse Garcia',
    notes: 'Daily living assistance and health monitoring'
  }
];
