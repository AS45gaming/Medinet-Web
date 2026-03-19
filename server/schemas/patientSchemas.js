import Joi from 'joi';

export const registerSchema = Joi.object({
  // Personal information - FIXED: Removed duplicate 'name' field
  fullName: Joi.string().min(2).max(100).required(),
  dateOfBirth: Joi.date().iso().max('now').required(),
  gender: Joi.string().valid('Male', 'Female', 'Non-binary', 'Other', 'Prefer not to say').required(),

  // Authentication fields
  email: Joi.string().email().trim().lowercase(),
  phone: Joi.string().pattern(/^[0-9]{10,15}$/),
  password: Joi.string().min(6).required(),

  // Optional profile fields
  profession: Joi.string().max(100).optional().allow(''),
  height: Joi.number().min(50).max(250).optional(), // in cm
  weight: Joi.number().min(10).max(300).optional(), // in kg
  bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-').optional(),
}).or('email', 'phone').with('height', 'weight'); // Require at least email or phone

export const loginSchema = Joi.object({
  identifier: Joi.alternatives().try(
    Joi.string().email().trim().lowercase(),
    Joi.string().pattern(/^[0-9]{10,15}$/)
  ).required().messages({
    'alternatives.match': 'Identifier must be a valid email or phone number'
  }),
  password: Joi.string().required()
});

export const verifyOtpSchema = Joi.object({
  identifier: Joi.alternatives().try(
    Joi.string().email().trim().lowercase(),
    Joi.string().pattern(/^[0-9]{10,15}$/)
  ).required(),
  otp: Joi.string().length(6).pattern(/^[0-9]+$/).required()
});

export const resendOtpSchema = Joi.object({
  identifier: Joi.alternatives().try(
    Joi.string().email().trim().lowercase(),
    Joi.string().pattern(/^[0-9]{10,15}$/)
  ).required()
});

export const forgotPasswordSchema = Joi.object({
  identifier: Joi.alternatives().try(
    Joi.string().email().trim().lowercase(),
    Joi.string().pattern(/^[0-9]{10,15}$/)
  ).required()
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().length(64).pattern(/^[A-Za-z0-9-_]+$/).required(),
  newPassword: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .required()
    .messages({
      'string.pattern.base': 'Password must include uppercase, lowercase, number, and special character'
    }),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Passwords do not match'
  })
});

export const updateProfileSchema = Joi.object({
  // Personal information
  fullName: Joi.string().min(2).max(100).optional(),
  dateOfBirth: Joi.date().iso().max('now').optional(),
  gender: Joi.string().valid('Male', 'Female', 'Non-binary', 'Other', 'Prefer not to say').optional(),

  // Contact information
  email: Joi.string().email().trim().lowercase().optional(),
  phone: Joi.string().pattern(/^[0-9]{10,15}$/).optional().allow(''),

  // Professional information
  profession: Joi.string().max(100).optional().allow(''),

  // Physical attributes
  height: Joi.number().min(50).max(250).optional(),
  weight: Joi.number().min(10).max(300).optional(),
  bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-').optional().allow(''),

  // Address information
  address: Joi.object({
    street: Joi.string().max(200).optional().allow(''),
    city: Joi.string().max(100).optional().allow(''),
    state: Joi.string().max(100).optional().allow(''),
    zipCode: Joi.string().max(20).optional().allow(''),
    country: Joi.string().max(100).optional().allow('')
  }).optional(),

  // Medical information
  primaryDoctor: Joi.string().max(100).optional().allow(''),
});

export const updateMedicalInfoSchema = Joi.object({
  // Medical conditions
  allergies: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      severity: Joi.string().valid('Mild', 'Moderate', 'Severe').required(),
      reaction: Joi.string().optional().allow('')
    })
  ).optional(),

  medications: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      dosage: Joi.string().required(),
      frequency: Joi.string().required()
    })
  ).optional(),

  conditions: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      diagnosedDate: Joi.date().iso().max('now').required()
    })
  ).optional(),

  // Emergency contact
  emergencyContact: Joi.object({
    name: Joi.string().required(),
    relationship: Joi.string().required(),
    phone: Joi.string().pattern(/^[0-9]{10,15}$/).required()
  }).optional()
});

export const addMedicalRecordSchema = Joi.object({
  type: Joi.string().valid('lab', 'visit', 'note', 'imaging', 'vaccine').required(),
  data: Joi.object({
    // Lab results
    testName: Joi.string().when('type', { is: 'lab', then: Joi.required() }),
    date: Joi.date().iso().max('now').required(),
    result: Joi.string().when('type', { is: 'lab', then: Joi.required() }),

    // Visit history
    doctor: Joi.string().when('type', {
      is: Joi.valid('visit', 'note'),
      then: Joi.required()
    }),
    reason: Joi.string().when('type', { is: 'visit', then: Joi.required() }),
    visitType: Joi.string().when('type', { is: 'visit', then: Joi.required() }),
    status: Joi.string().when('type', { is: 'visit', then: Joi.required() }),

    // Doctor's notes
    note: Joi.string().when('type', { is: 'note', then: Joi.required() }),

    // Imaging
    imagingType: Joi.string().when('type', { is: 'imaging', then: Joi.required() }),
    url: Joi.string().uri().when('type', { is: 'imaging', then: Joi.required() }),

    // Vaccines
    vaccineName: Joi.string().when('type', { is: 'vaccine', then: Joi.required() })
  }).required()
});