// searchData.js
export const allSearchableItems = [
  // Services
  { 
    id: 'srv-1',
    type: 'service',
    name: 'Primary Care Consultation',
    description: 'Comprehensive health assessment with a primary care physician',
    category: 'Primary Care',
    tags: ['doctor', 'consultation', 'general', 'health check'],
    route: '/primary-care-booking'
  },
  { 
    id: 'srv-2',
    type: 'service',
    name: 'Diabetes Screening',
    description: 'Blood tests and evaluation for diabetes risk factors',
    category: 'Diagnostics',
    tags: ['test', 'blood', 'screening', 'diabetes', 'glucose'],
    route: '/TestBookingpage'
  },
  { 
    id: 'srv-3',
    type: 'service',
    name: 'Cardiac Stress Test',
    description: 'Evaluate heart function during physical activity',
    category: 'Diagnostics',
    tags: ['heart', 'cardiology', 'exercise', 'ECG', 'electrocardiogram'],
    route: '/TestBookingpage'
  },
  { 
    id: 'srv-4',
    type: 'service',
    name: 'Mental Health Counseling',
    description: 'Professional therapy and mental health support',
    category: 'Mental Health',
    tags: ['therapy', 'counseling', 'psychology', 'depression', 'anxiety'],
    route: '/mental-health'
  },
  { 
    id: 'srv-5',
    type: 'service',
    name: 'Emergency Care',
    description: '24/7 emergency medical services for urgent conditions',
    category: 'Emergency',
    tags: ['emergency', 'urgent', 'trauma', 'accident', 'injury'],
    route: '/emergency'
  },
  { 
    id: 'srv-6',
    type: 'service',
    name: 'Cancer Screening',
    description: 'Early detection tests for various types of cancer',
    category: 'Diagnostics',
    tags: ['cancer', 'oncology', 'screening', 'prevention', 'early detection'],
    route: '/cancer'
  },

  // Doctors
  {
    id: 'doc-1',
    type: 'doctor',
    name: 'Dr. Sarah Johnson',
    specialty: 'Cardiology',
    description: 'Board certified cardiologist with 15 years experience in heart disease treatment',
    category: 'Specialist Care',
    tags: ['heart', 'cardiologist', 'hypertension', 'arrhythmia', 'cardiac'],
    route: '/doctor-info'
  },
  {
    id: 'doc-2',
    type: 'doctor',
    name: 'Dr. Michael Chen',
    specialty: 'Endocrinology',
    description: 'Specialist in diabetes and metabolic disorders',
    category: 'Specialist Care',
    tags: ['diabetes', 'endocrinology', 'hormones', 'metabolism', 'thyroid'],
    route: '/doctor-info'
  },
  {
    id: 'doc-3',
    type: 'doctor',
    name: 'Dr. Lisa Rodriguez',
    specialty: 'Oncology',
    description: 'Cancer specialist with expertise in chemotherapy and radiation therapy',
    category: 'Specialist Care',
    tags: ['cancer', 'oncology', 'chemotherapy', 'tumor', 'oncology'],
    route: '/doctor-info'
  },
  {
    id: 'doc-4',
    type: 'doctor',
    name: 'Dr. James Wilson',
    specialty: 'Emergency Medicine',
    description: 'Emergency physician with trauma and critical care expertise',
    category: 'Emergency',
    tags: ['emergency', 'trauma', 'critical care', 'urgent', 'injury'],
    route: '/doctor-info'
  },

  // Articles
  {
    id: 'art-1',
    type: 'article',
    title: 'Managing Diabetes Through Diet',
    description: 'Nutritional guidelines and meal planning for diabetes patients',
    category: 'Health Library',
    tags: ['diabetes', 'nutrition', 'diet', 'blood sugar', 'meal planning'],
    route: '/health-library'
  },
  {
    id: 'art-2',
    type: 'article',
    title: 'Understanding Heart Disease',
    description: 'Comprehensive guide to heart conditions, symptoms, and prevention',
    category: 'Health Library',
    tags: ['heart', 'cardiology', 'cardiovascular', 'prevention', 'symptoms'],
    route: '/health-library'
  },
  {
    id: 'art-3',
    type: 'article',
    title: 'Cancer Prevention Strategies',
    description: 'Evidence-based approaches to reduce cancer risk',
    category: 'Health Library',
    tags: ['cancer', 'prevention', 'screening', 'risk factors', 'oncology'],
    route: '/health-library'
  },
  {
    id: 'art-4',
    type: 'article',
    title: 'Mental Health and Wellness',
    description: 'Strategies for maintaining good mental health and managing stress',
    category: 'Health Library',
    tags: ['mental health', 'wellness', 'stress', 'anxiety', 'depression'],
    route: '/health-library'
  },

  // Hospitals
  {
    id: 'hosp-1',
    type: 'hospital',
    name: 'Medinet Central Hospital',
    description: '24/7 emergency care and full-service hospital with advanced surgical facilities',
    category: 'Hospital',
    tags: ['emergency', 'surgery', 'inpatient', 'trauma center', 'ICU'],
    route: '/hospital-info'
  },
  {
    id: 'hosp-2',
    type: 'hospital',
    name: 'Cardiac Care Center',
    description: 'Specialized facility for heart disease treatment and cardiac surgery',
    category: 'Hospital',
    tags: ['cardiology', 'heart surgery', 'cardiac', 'angioplasty', 'bypass'],
    route: '/hospital-info'
  },
  {
    id: 'hosp-3',
    type: 'hospital',
    name: 'Oncology Institute',
    description: 'Comprehensive cancer treatment center with radiation and chemotherapy',
    category: 'Hospital',
    tags: ['cancer', 'oncology', 'chemotherapy', 'radiation', 'tumor'],
    route: '/hospital-info'
  },

  // Tools
  {
    id: 'tool-1',
    type: 'tool',
    name: 'BMI Calculator',
    description: 'Calculate your Body Mass Index and understand healthy weight ranges',
    category: 'Health Tools',
    tags: ['calculator', 'weight', 'health', 'BMI', 'nutrition'],
    route: '/bmi-calculator'
  },
  {
    id: 'tool-2',
    type: 'tool',
    name: 'Symptom Checker',
    description: 'Identify possible conditions based on your symptoms',
    category: 'Health Tools',
    tags: ['symptoms', 'diagnosis', 'checker', 'self-assessment', 'triage'],
    route: '/symptom-checker-dashboard'
  },
  {
    id: 'tool-3',
    type: 'tool',
    name: 'Medication Reminder',
    description: 'Set reminders for your medications and track adherence',
    category: 'Health Tools',
    tags: ['medication', 'reminder', 'prescription', 'adherence', 'schedule'],
    route: '/PillsManagement'
  },
  {
    id: 'tool-4',
    type: 'tool',
    name: 'Pregnancy Due Date Calculator',
    description: 'Calculate your estimated due date and track pregnancy milestones',
    category: 'Health Tools',
    tags: ['pregnancy', 'calculator', 'due date', 'obstetrics', 'maternity'],
    route: '/pregnancy-due-date-calculator'
  },

  // Additional Services from App.tsx routes
  {
    id: 'srv-7',
    type: 'service',
    name: 'Lab Test Booking',
    description: 'Book medical laboratory tests and diagnostics',
    category: 'Diagnostics',
    tags: ['lab', 'test', 'booking', 'diagnostics', 'reports'],
    route: '/lab-test-booking'
  },
  {
    id: 'srv-8',
    type: 'service',
    name: 'Online Consultation',
    description: 'Virtual medical consultations with healthcare professionals',
    category: 'Services',
    tags: ['telemedicine', 'virtual', 'consultation', 'video call'],
    route: '/online-consultation'
  },
  {
    id: 'srv-9',
    type: 'service',
    name: 'Pharmacy Services',
    description: 'Online medication and healthcare products',
    category: 'Pharmacy',
    tags: ['medication', 'drugs', 'prescription', 'pharmacy'],
    route: '/pharmacy-new'
  },
  {
    id: 'srv-10',
    type: 'service',
    name: 'Doctor Finder',
    description: 'Find and book appointments with qualified healthcare professionals',
    category: 'Services',
    tags: ['doctor', 'finder', 'search', 'appointment', 'booking'],
    route: '/doctor-finder'
  },
  {
    id: 'srv-11',
    type: 'service',
    name: 'Diet Planner',
    description: 'Personalized nutrition and meal planning services',
    category: 'Health & Wellness',
    tags: ['diet', 'nutrition', 'meal planning', 'health'],
    route: '/diet-planner'
  },
  {
    id: 'srv-12',
    type: 'service',
    name: 'Report Management',
    description: 'Manage and access your medical reports and test results',
    category: 'Health Records',
    tags: ['reports', 'test results', 'medical records', 'documents'],
    route: '/report-management'
  }
];
