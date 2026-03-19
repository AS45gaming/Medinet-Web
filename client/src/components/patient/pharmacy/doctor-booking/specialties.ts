import { 
  HeartPulse, 
  BrainCircuit, 
  BoneIcon, 
  BabyIcon, 
  ActivityIcon, 
  UserCheck, 
  Microscope, 
  EyeIcon, 
  Brain, 
  SmileIcon, 
  Ear
} from "lucide-react";

// Enhanced interface for specialties
export interface Specialty {
  id: string;
  title: string;
  description: string;
  slug: string;
  icon: any;
  fullDescription: string;
  color: string;
  gradient: string;
  stats: {
    doctors: number;
    satisfaction: number;
    avgWaitTime: string;
  };
  commonConditions: string[];
  popularTreatments: string[];
}

// Enhanced interface for doctors
export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  specialtySlug: string;
  rating: number;
  reviewCount: number;
  hospital: string;
  experience: string;
  image: string;
  availability: string;
  location: string;
  education: string;
  about: string;
  consultationFee: number;
  languages: string[];
  // Enhanced fields
  verified: boolean;
  responseTime: string;
  satisfactionRate: number;
  totalPatients: number;
  averageWaitTime: string;
  availabilityType: 'online' | 'physical' | 'both';
  nextAvailableSlot: string;
  educations: {
    degree: string;
    institution: string;
    year: string;
  }[];
  certifications: {
    name: string;
    issuingOrganization: string;
    year: string;
  }[];
  awards: string[];
  specialties: string[];
  procedures: string[];
  reviews: {
    id: string;
    patientName: string;
    rating: number;
    date: string;
    comment: string;
    helpful: number;
  }[];
}

export const specialties: Specialty[] = [
  {
    id: "cardiology",
    title: "Cardiology",
    description: "Heart care specialists",
    slug: "cardiology",
    icon: HeartPulse,
    fullDescription: "Comprehensive cardiovascular care including diagnosis and treatment of heart conditions, arrhythmias, vascular diseases, and preventive cardiology.",
    color: "text-red-500",
    gradient: "from-red-500 to-pink-600",
    stats: { doctors: 45, satisfaction: 96, avgWaitTime: "2-3 days" },
    commonConditions: ["Coronary Artery Disease", "Heart Failure", "Arrhythmias", "Hypertension", "Valvular Heart Disease"],
    popularTreatments: ["Cardiac Catheterization", "Angioplasty & Stenting", "Pacemaker Implantation", "Echocardiography", "Stress Testing"]
  },
  {
    id: "neurology",
    title: "Neurology", 
    description: "Brain & nervous system",
    slug: "neurology",
    icon: BrainCircuit,
    fullDescription: "Expert care for neurological disorders including stroke, epilepsy, Parkinson's disease, Alzheimer's, and migraines.",
    color: "text-purple-500",
    gradient: "from-purple-500 to-indigo-600",
    stats: { doctors: 38, satisfaction: 94, avgWaitTime: "3-5 days" },
    commonConditions: ["Stroke", "Epilepsy", "Parkinson's Disease", "Multiple Sclerosis", "Migraines"],
    popularTreatments: ["EEG Monitoring", "EMG/Nerve Conduction", "Botulinum Toxin Therapy", "Deep Brain Stimulation", "Neurological Rehabilitation"]
  },
  {
    id: "orthopedics",
    title: "Orthopedics",
    description: "Bones & joints care",
    slug: "orthopedics", 
    icon: BoneIcon,
    fullDescription: "Specialized treatment for musculoskeletal conditions, sports injuries, joint replacements, and spine disorders.",
    color: "text-blue-500",
    gradient: "from-blue-500 to-cyan-600",
    stats: { doctors: 52, satisfaction: 95, avgWaitTime: "1-2 days" },
    commonConditions: ["Osteoarthritis", "Sports Injuries", "Spinal Disorders", "Fractures", "Tendonitis"],
    popularTreatments: ["Joint Replacement", "Arthroscopic Surgery", "Spinal Fusion", "Fracture Repair", "Physical Therapy"]
  },
  {
    id: "pediatrics",
    title: "Pediatrics",
    description: "Child healthcare",
    slug: "pediatrics",
    icon: BabyIcon,
    fullDescription: "Comprehensive healthcare services for infants, children, and adolescents including preventive care and vaccinations.",
    color: "text-pink-500",
    gradient: "from-pink-500 to-rose-600",
    stats: { doctors: 67, satisfaction: 98, avgWaitTime: "Same day" },
    commonConditions: ["Childhood Infections", "Asthma & Allergies", "Developmental Disorders", "Nutrition Issues", "Growth Concerns"],
    popularTreatments: ["Vaccinations", "Well-child Checkups", "Developmental Screening", "Asthma Management", "Nutrition Counseling"]
  },
  {
    id: "dermatology",
    title: "Dermatology",
    description: "Skin & cosmetic care",
    slug: "dermatology",
    icon: ActivityIcon,
    fullDescription: "Expert care for skin, hair, and nail conditions including acne, eczema, psoriasis, and cosmetic procedures.",
    color: "text-orange-500",
    gradient: "from-orange-500 to-amber-600",
    stats: { doctors: 41, satisfaction: 93, avgWaitTime: "2-4 days" },
    commonConditions: ["Acne", "Eczema & Psoriasis", "Skin Cancer", "Rosacea", "Hair Loss"],
    popularTreatments: ["Skin Cancer Screening", "Laser Therapy", "Chemical Peels", "Botox & Fillers", "Mohs Surgery"]
  },
  {
    id: "gynecology",
    title: "Gynecology",
    description: "Women's health",
    slug: "gynecology",
    icon: UserCheck,
    fullDescription: "Comprehensive women's healthcare including routine exams, reproductive health, and pregnancy care.",
    color: "text-green-500",
    gradient: "from-green-500 to-emerald-600",
    stats: { doctors: 58, satisfaction: 96, avgWaitTime: "1-3 days" },
    commonConditions: ["PCOS", "Endometriosis", "Menstrual Disorders", "Menopause Symptoms", "Reproductive Issues"],
    popularTreatments: ["Pap Smears", "Birth Control Management", "Minimally Invasive Surgery", "Fertility Treatments", "Menopause Therapy"]
  },
  {
    id: "oncology",
    title: "Oncology",
    description: "Cancer treatment",
    slug: "oncology",
    icon: Microscope,
    fullDescription: "Advanced cancer care including diagnosis, chemotherapy, radiation therapy, and immunotherapy.",
    color: "text-gray-600",
    gradient: "from-gray-600 to-slate-700",
    stats: { doctors: 36, satisfaction: 92, avgWaitTime: "1-2 days" },
    commonConditions: ["Breast Cancer", "Lung Cancer", "Prostate Cancer", "Colorectal Cancer", "Blood Cancers"],
    popularTreatments: ["Chemotherapy", "Radiation Therapy", "Immunotherapy", "Targeted Therapy", "Palliative Care"]
  },
  {
    id: "ophthalmology",
    title: "Ophthalmology",
    description: "Eye care & surgery",
    slug: "ophthalmology",
    icon: EyeIcon,
    fullDescription: "Complete eye care services including vision correction, cataract surgery, and retinal care.",
    color: "text-cyan-500",
    gradient: "from-cyan-500 to-blue-600",
    stats: { doctors: 44, satisfaction: 95, avgWaitTime: "3-7 days" },
    commonConditions: ["Cataracts", "Glaucoma", "Macular Degeneration", "Diabetic Retinopathy", "Refractive Errors"],
    popularTreatments: ["Cataract Surgery", "LASIK & PRK", "Glaucoma Surgery", "Retinal Procedures", "Corneal Transplants"]
  },
  {
    id: "psychology",
    title: "Psychology",
    description: "Mental wellness",
    slug: "psychology",
    icon: Brain,
    fullDescription: "Mental health services including therapy, counseling, and psychological assessments.",
    color: "text-indigo-500",
    gradient: "from-indigo-500 to-violet-600",
    stats: { doctors: 63, satisfaction: 91, avgWaitTime: "1-2 weeks" },
    commonConditions: ["Anxiety Disorders", "Depression", "PTSD", "OCD", "Relationship Issues"],
    popularTreatments: ["Cognitive Behavioral Therapy", "Psychoanalysis", "Mindfulness Therapy", "Couples Counseling", "Psychological Testing"]
  },
  {
    id: "dentistry",
    title: "Dentistry",
    description: "Dental & oral care",
    slug: "dentistry",
    icon: SmileIcon,
    fullDescription: "Comprehensive dental services including preventive care, restorative dentistry, and cosmetic procedures.",
    color: "text-teal-500",
    gradient: "from-teal-500 to-green-600",
    stats: { doctors: 72, satisfaction: 97, avgWaitTime: "Same day" },
    commonConditions: ["Dental Caries", "Gum Disease", "Tooth Loss", "Malocclusion", "Oral Infections"],
    popularTreatments: ["Teeth Whitening", "Dental Implants", "Root Canal Therapy", "Orthodontics", "Oral Surgery"]
  },
  {
    id: "ent",
    title: "ENT",
    description: "Ear, Nose & Throat",
    slug: "ent",
    icon: Ear,
    fullDescription: "Comprehensive care for ear, nose, and throat disorders including hearing loss and sinus issues.",
    color: "text-yellow-500",
    gradient: "from-yellow-500 to-orange-600",
    stats: { doctors: 39, satisfaction: 94, avgWaitTime: "2-4 days" },
    commonConditions: ["Hearing Loss", "Sinusitis", "Tonsillitis", "Voice Disorders", "Sleep Apnea"],
    popularTreatments: ["Hearing Tests", "Endoscopic Sinus Surgery", "Tonsillectomy", "Voice Therapy", "Sleep Studies"]
  },
  {
    id: "gastroenterology",
    title: "Gastroenterology",
    description: "Digestive health",
    slug: "gastroenterology",
    icon: ActivityIcon,
    fullDescription: "Specialized care for digestive system disorders including liver diseases and gastrointestinal cancers.",
    color: "text-lime-500",
    gradient: "from-lime-500 to-green-600",
    stats: { doctors: 47, satisfaction: 93, avgWaitTime: "3-5 days" },
    commonConditions: ["GERD", "Irritable Bowel Syndrome", "Inflammatory Bowel Disease", "Liver Disease", "Pancreatic Disorders"],
    popularTreatments: ["Colonoscopy", "Endoscopy", "Liver Biopsy", "Capsule Endoscopy", "ERCP"]
  }
];

export const doctors: Doctor[] = []; // Explicitly empty to force real data usage