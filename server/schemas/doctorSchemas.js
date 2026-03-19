
import Joi from 'joi';

export const registerSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().required(),
  dob: Joi.date().max('now').required(),
  gender: Joi.string().valid('Male', 'Female', 'Other').required(),
  licenseNumber: Joi.string().required(),
  specialization: Joi.string().required(),
  yearsOfExperience: Joi.number().min(0).max(60).required(),
  qualifications: Joi.array().items(Joi.string()).min(1).required(),
  hospital: Joi.string().required(),
  address: Joi.string().required(),
  city: Joi.string().required(),
  state: Joi.string().required(),
  zipCode: Joi.string().pattern(/^\d{5}(-\d{4})?$/).required(),
  consultationFee: Joi.number().min(0).max(10000).required(),
  password: Joi.string()
    .min(8)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])'))
    .required()
    .messages({
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    }),

  // Optional Enhancement Fields for Filtering
  availabilityType: Joi.string().valid('online', 'physical', 'both').optional(),
  languages: Joi.array().items(Joi.string()).optional(),
  about: Joi.string().max(1000).optional(),
  image: Joi.string().uri().optional(),
  availability: Joi.string().optional()
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  uniqueToken: Joi.string().optional()
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string()
    .min(8)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])'))
    .required()
    .messages({
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    })
});

// Enhanced Profile Schemas
export const doctorProfileSchema = Joi.object({
  // Personal Information
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().required(),
  dob: Joi.date().max('now').required(),
  gender: Joi.string().valid('Male', 'Female', 'Other').required(),

  // Professional Information
  licenseNumber: Joi.string().required(),
  specialization: Joi.string().required(),
  specialtySlug: Joi.string().optional(),
  yearsOfExperience: Joi.number().min(0).max(60).required(),
  hospital: Joi.string().required(),
  about: Joi.string().max(1000).optional(),
  consultationFee: Joi.number().min(0).max(10000).required(),
  virtualFee: Joi.number().min(0).max(10000).optional(),

  // Education & Qualifications
  qualifications: Joi.array().items(Joi.string()).min(1).required(),
  educations: Joi.array().items(
    Joi.object({
      degree: Joi.string().required(),
      institution: Joi.string().required(),
      year: Joi.string().pattern(/^\d{4}$/).required()
    })
  ).optional(),

  // Certifications
  certifications: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      issuingOrganization: Joi.string().required(),
      year: Joi.string().pattern(/^\d{4}$/).required(),
      validity: Joi.date().optional()
    })
  ).optional(),

  // Awards & Achievements
  awards: Joi.array().items(Joi.string()).optional(),

  // Specialties & Procedures
  specialties: Joi.array().items(Joi.string()).min(1).required(),
  procedures: Joi.array().items(Joi.string()).optional(),

  // Languages
  languages: Joi.array().items(Joi.string()).min(1).required(),

  // Location Information
  address: Joi.string().required(),
  city: Joi.string().required(),
  state: Joi.string().required(),
  zipCode: Joi.string().pattern(/^\d{5}(-\d{4})?$/).required(),
  locationInfo: Joi.object({
    address: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    pincode: Joi.string().required(),
    coordinates: Joi.object({
      lat: Joi.number().min(-90).max(90).required(),
      lng: Joi.number().min(-180).max(180).required()
    }).optional(),
    distance: Joi.string().optional(),
    estimatedTime: Joi.string().optional(),
    parking: Joi.boolean().default(false),
    wheelchair: Joi.boolean().default(false),
    metro: Joi.boolean().default(false),
    bus: Joi.boolean().default(false)
  }).optional(),

  // Contact Information
  contact: Joi.object({
    phone: Joi.string().required(),
    emergency: Joi.string().optional(),
    email: Joi.string().email().required(),
    website: Joi.string().uri().optional()
  }).optional(),

  // Professional Stats
  rating: Joi.number().min(0).max(5).default(0),
  reviewCount: Joi.number().min(0).default(0),
  totalPatients: Joi.number().min(0).default(0),
  satisfactionRate: Joi.number().min(0).max(100).default(0),
  averageWaitTime: Joi.string().default('15 minutes'),
  responseTime: Joi.string().default('Within 2 hours'),

  // Availability
  availability: Joi.string().default('Available Today'),
  availabilityType: Joi.string().valid('online', 'physical', 'both').default('both'),
  nextAvailableSlot: Joi.string().optional(),

  // Verification & Status
  verified: Joi.boolean().default(false),
  isApproved: Joi.boolean().default(false),
  isActive: Joi.boolean().default(true),

  // Social Media & Online Presence
  socialMedia: Joi.object({
    linkedin: Joi.string().uri().optional(),
    twitter: Joi.string().uri().optional(),
    facebook: Joi.string().uri().optional(),
    instagram: Joi.string().uri().optional()
  }).optional(),

  // Professional Documents
  documents: Joi.array().items(
    Joi.object({
      type: Joi.string().valid('license', 'certificate', 'id_proof', 'degree').required(),
      name: Joi.string().required(),
      url: Joi.string().uri().required(),
      verified: Joi.boolean().default(false),
      uploadedAt: Joi.date().default(Date.now)
    })
  ).optional(),

  // Working Hours
  workingHours: Joi.object({
    monday: Joi.object({
      start: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      end: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      isAvailable: Joi.boolean().default(true)
    }).optional(),
    tuesday: Joi.object({
      start: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      end: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      isAvailable: Joi.boolean().default(true)
    }).optional(),
    wednesday: Joi.object({
      start: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      end: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      isAvailable: Joi.boolean().default(true)
    }).optional(),
    thursday: Joi.object({
      start: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      end: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      isAvailable: Joi.boolean().default(true)
    }).optional(),
    friday: Joi.object({
      start: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      end: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      isAvailable: Joi.boolean().default(true)
    }).optional(),
    saturday: Joi.object({
      start: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      end: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      isAvailable: Joi.boolean().default(false)
    }).optional(),
    sunday: Joi.object({
      start: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      end: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
      isAvailable: Joi.boolean().default(false)
    }).optional()
  }).optional(),

  // Emergency Contact
  emergencyContact: Joi.object({
    name: Joi.string().required(),
    relationship: Joi.string().required(),
    phone: Joi.string().required(),
    email: Joi.string().email().optional()
  }).optional(),

  // Bank Details for Payments
  bankDetails: Joi.object({
    accountHolderName: Joi.string().required(),
    accountNumber: Joi.string().required(),
    bankName: Joi.string().required(),
    ifscCode: Joi.string().required(),
    branch: Joi.string().required()
  }).optional(),

  // Privacy Settings
  privacySettings: Joi.object({
    profileVisibility: Joi.string().valid('public', 'private', 'patients_only').default('public'),
    showContactInfo: Joi.boolean().default(true),
    showRating: Joi.boolean().default(true),
    allowReviews: Joi.boolean().default(true),
    appointmentReminders: Joi.boolean().default(true),
    emailNotifications: Joi.boolean().default(true),
    smsNotifications: Joi.boolean().default(true)
  }).optional(),

  // Metadata
  createdAt: Joi.date().default(Date.now),
  updatedAt: Joi.date().default(Date.now),
  lastLogin: Joi.date().optional()
});

// Update Profile Schema (ALL fields optional for partial updates)
export const updateDoctorProfileSchema = doctorProfileSchema.fork(
  [
    // Personal / required in base schema
    'firstName', 'lastName', 'email', 'phone', 'dob', 'gender',
    // Professional
    'licenseNumber', 'specialization', 'yearsOfExperience',
    'hospital', 'about', 'consultationFee', 'virtualFee',
    // Arrays that were min(1).required() in base
    'qualifications', 'specialties', 'languages',
    // Location
    'address', 'city', 'state', 'zipCode',
    // Optional arrays in base (keep them optional but explicitly fork)
    'educations', 'certifications', 'awards', 'procedures',
    // Stats (read-only but allow update via admin)
    'rating', 'reviewCount', 'totalPatients', 'satisfactionRate',
    'averageWaitTime', 'responseTime',
    // Availability
    'availability', 'availabilityType', 'nextAvailableSlot',
    // Status
    'verified', 'isApproved', 'isActive',
  ],
  (schema) => schema.optional()
);

// Profile Image Schema
export const profileImageSchema = Joi.object({
  image: Joi.string().uri().required(),
  type: Joi.string().valid('profile', 'license', 'certificate').required()
});

// Working Hours Schema
export const workingHoursSchema = Joi.object({
  workingHours: doctorProfileSchema.extract('workingHours').required()
});

// Availability Schema
export const availabilitySchema = Joi.object({
  availabilityType: Joi.string().valid('online', 'physical', 'both').required(),
  nextAvailableSlot: Joi.date().min('now').optional(),
  isAvailable: Joi.boolean().default(true)
});

// Review Response Schema
export const reviewResponseSchema = Joi.object({
  reviewId: Joi.string().required(),
  response: Joi.string().max(500).required()
});

// Appointment Settings Schema
export const appointmentSettingsSchema = Joi.object({
  slotDuration: Joi.number().min(15).max(120).default(30), // in minutes
  bufferTime: Joi.number().min(0).max(60).default(10), // in minutes
  maxAppointmentsPerDay: Joi.number().min(1).max(50).default(20),
  advanceBookingDays: Joi.number().min(1).max(90).default(30),
  cancellationNotice: Joi.number().min(1).max(24).default(4) // in hours
});