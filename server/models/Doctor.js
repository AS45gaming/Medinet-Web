
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { nanoid } from 'nanoid';
const UniqueToken = () => `med#${Math.floor(1000 + Math.random() * 9000)}`;

const educationSchema = new mongoose.Schema({
  degree: { type: String, required: true },
  institution: { type: String, required: true },
  year: { type: String, required: true }
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  issuingOrganization: { type: String, required: true },
  year: { type: String, required: true },
  validity: { type: Date }
});

const documentSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['license', 'certificate', 'id_proof', 'degree'], 
    required: true 
  },
  name: { type: String, required: true },
  url: { type: String, required: true },
  verified: { type: Boolean, default: false },
  uploadedAt: { type: Date, default: Date.now }
});

const workingHoursSchema = new mongoose.Schema({
  start: { type: String },
  end: { type: String },
  isAvailable: { type: Boolean, default: true }
});

const locationInfoSchema = new mongoose.Schema({
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  distance: { type: String },
  estimatedTime: { type: String },
  parking: { type: Boolean, default: false },
  wheelchair: { type: Boolean, default: false },
  metro: { type: Boolean, default: false },
  bus: { type: Boolean, default: false }
});

const contactSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  emergency: { type: String },
  email: { type: String, required: true },
  website: { type: String }
});

const socialMediaSchema = new mongoose.Schema({
  linkedin: { type: String },
  twitter: { type: String },
  facebook: { type: String },
  instagram: { type: String }
});

const emergencyContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  relationship: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String }
});

const bankDetailsSchema = new mongoose.Schema({
  accountHolderName: { type: String, required: true },
  accountNumber: { type: String, required: true },
  bankName: { type: String, required: true },
  ifscCode: { type: String, required: true },
  branch: { type: String, required: true }
});

const privacySettingsSchema = new mongoose.Schema({
  profileVisibility: { 
    type: String, 
    enum: ['public', 'private', 'patients_only'], 
    default: 'public' 
  },
  showContactInfo: { type: Boolean, default: true },
  showRating: { type: Boolean, default: true },
  allowReviews: { type: Boolean, default: true },
  appointmentReminders: { type: Boolean, default: true },
  emailNotifications: { type: Boolean, default: true },
  smsNotifications: { type: Boolean, default: true }
});

const appointmentSettingsSchema = new mongoose.Schema({
  slotDuration: { type: Number, min: 15, max: 120, default: 30 }, // in minutes
  bufferTime: { type: Number, min: 0, max: 60, default: 10 }, // in minutes
  maxAppointmentsPerDay: { type: Number, min: 1, max: 50, default: 20 },
  advanceBookingDays: { type: Number, min: 1, max: 90, default: 30 },
  cancellationNotice: { type: Number, min: 1, max: 24, default: 4 } // in hours
});

const digitalSignatureSchema = new mongoose.Schema({
  signatureStyle: { 
    type: String, 
    enum: ['handwritten', 'digital', 'text'], 
    default: 'digital' 
  },
  signatureText: { type: String },
  signatureImage: { type: String }, // Base64 or URL
  includeLicense: { type: Boolean, default: true },
  includeSpecialization: { type: Boolean, default: true },
  customMessage: { type: String },
  fontColor: { type: String, default: '#1e40af' },
  backgroundColor: { type: String, default: '#ffffff' },
  borderColor: { type: String, default: '#3b82f6' }
});

const headerSectionSchema = new mongoose.Schema({
  clinicName: { type: String, default: 'HealthChain Medical Center' },
  clinicLogo: { type: String },
  tagline: { type: String, default: 'Web3-Enabled Healthcare Platform' },
  primaryColor: { type: String, default: '#0284c7' },
  secondaryColor: { type: String, default: '#1e40af' },
  showContactInfo: { type: Boolean, default: true },
  showWalletInfo: { type: Boolean, default: true },
  showReputation: { type: Boolean, default: true },
  customHeaderFields: [{
    label: { type: String },
    value: { type: String },
    position: { type: String, enum: ['left', 'center', 'right'], default: 'left' }
  }]
});

const doctorSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    validate: {
      validator: (email) => /^\S+@\S+\.\S+$/.test(email),
      message: 'Invalid email format'
    }
  },
  phone: { type: String, required: true },
  dob: { type: Date, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  
  // Professional Information
  licenseNumber: { type: String, required: true, unique: true },
  specialization: { type: String, required: true },
  specialtySlug: { type: String },
  yearsOfExperience: { type: Number, required: true, min: 0 },
  hospital: { type: String, required: true },
  about: { type: String, maxlength: 1000 },
  consultationFee: { type: Number, required: true, min: 0 },
  virtualFee: { type: Number, min: 0 },
  
  // Education & Qualifications
  qualifications: [{ type: String }],
  educations: [educationSchema],
  certifications: [certificationSchema],
  awards: [{ type: String }],
  
  // Specialties & Procedures
  specialties: [{ type: String }],
  procedures: [{ type: String }],
  
  // Languages
  languages: [{ type: String }],
  
  // Location Information
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  locationInfo: locationInfoSchema,
  
  // Contact Information
  contact: contactSchema,
  
  // Professional Stats
  rating: { type: Number, min: 0, max: 5, default: 0 },
  reviewCount: { type: Number, min: 0, default: 0 },
  totalPatients: { type: Number, min: 0, default: 0 },
  satisfactionRate: { type: Number, min: 0, max: 100, default: 0 },
  averageWaitTime: { type: String, default: '15 minutes' },
  responseTime: { type: String, default: 'Within 2 hours' },
  
  // Availability
  availability: { type: String, default: 'Available Today' },
  availabilityType: { 
    type: String, 
    enum: ['online', 'physical', 'both'], 
    default: 'both' 
  },
  nextAvailableSlot: { type: Date },
  
  // Working Hours
  workingHours: {
    monday: workingHoursSchema,
    tuesday: workingHoursSchema,
    wednesday: workingHoursSchema,
    thursday: workingHoursSchema,
    friday: workingHoursSchema,
    saturday: workingHoursSchema,
    sunday: workingHoursSchema
  },
  
  // Verification & Status
  verified: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  
  // Social Media & Online Presence
  socialMedia: socialMediaSchema,
  
  // Professional Documents
  documents: [documentSchema],
  
  // Emergency Contact
  emergencyContact: emergencyContactSchema,
  
  // Bank Details for Payments
  bankDetails: bankDetailsSchema,
  
  // Privacy Settings
  privacySettings: privacySettingsSchema,
  
  // Appointment Settings
  appointmentSettings: appointmentSettingsSchema,
  
  // Digital Signature & Header Section
  digitalSignature: digitalSignatureSchema,
  headerSection: headerSectionSchema,
  
  // Authentication & Security
  password: { type: String, required: true, select: false },
  passwordResetToken: String,
  passwordResetExpires: Date,
  uniqueToken: { type: String, default: UniqueToken, unique: true },
  lastLogin: { type: Date },
  
  // Profile Image
  image: { type: String },
  
  // Metadata
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
doctorSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for experience level
doctorSchema.virtual('experienceLevel').get(function() {
  if (this.yearsOfExperience >= 20) return 'Senior Expert';
  if (this.yearsOfExperience >= 10) return 'Expert';
  if (this.yearsOfExperience >= 5) return 'Experienced';
  return 'Junior';
});

// Indexes for better query performance
doctorSchema.index({ specialization: 1, rating: -1 });
doctorSchema.index({ 'locationInfo.city': 1, 'locationInfo.state': 1 });
doctorSchema.index({ availabilityType: 1, isActive: 1 });
doctorSchema.index({ consultationFee: 1 });
doctorSchema.index({ verified: 1, isApproved: 1 });

// Pre-save middleware
doctorSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  
  // Generate specialty slug if not present
  if (this.isModified('specialization') && !this.specialtySlug) {
    this.specialtySlug = this.specialization.toLowerCase().replace(/\s+/g, '-');
  }
  
  // Update timestamps
  if (this.isModified()) {
    this.updatedAt = Date.now();
  }
  
  next();
});

// Pre-save middleware for contact info
doctorSchema.pre('save', function(next) {
  if (this.isModified('email') || this.isModified('phone')) {
    if (!this.contact) {
      this.contact = {};
    }
    this.contact.email = this.contact.email || this.email;
    this.contact.phone = this.contact.phone || this.phone;
  }
  next();
});

// Instance methods
doctorSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

doctorSchema.methods.generatePasswordResetToken = function() {
  const token = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
  this.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
  return token;
};

doctorSchema.methods.changedPasswordAfter = function(JWTTimestamp) {
  if (this.updatedAt) {
    const changedTimestamp = parseInt(this.updatedAt.getTime() / 1000, 10);
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

doctorSchema.methods.isAvailableNow = function() {
  const now = new Date();
  const day = now.toLocaleString('en-US', { weekday: 'long' }).toLowerCase();
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
  
  const todayHours = this.workingHours[day];
  if (!todayHours || !todayHours.isAvailable) return false;
  
  return currentTime >= todayHours.start && currentTime <= todayHours.end;
};

doctorSchema.methods.getNextAvailableSlot = function() {
  if (this.nextAvailableSlot) {
    return this.nextAvailableSlot;
  }
  
  // Logic to calculate next available slot based on working hours
  const now = new Date();
  const day = now.toLocaleString('en-US', { weekday: 'long' }).toLowerCase();
  const currentTime = now.toTimeString().slice(0, 5);
  
  const todayHours = this.workingHours[day];
  if (todayHours && todayHours.isAvailable && currentTime < todayHours.end) {
    return new Date(now.setMinutes(now.getMinutes() + 30)); // 30 minutes buffer
  }
  
  // Find next available day
  for (let i = 1; i <= 7; i++) {
    const nextDay = new Date(now);
    nextDay.setDate(now.getDate() + i);
    const nextDayName = nextDay.toLocaleString('en-US', { weekday: 'long' }).toLowerCase();
    const nextDayHours = this.workingHours[nextDayName];
    
    if (nextDayHours && nextDayHours.isAvailable) {
      const slotTime = new Date(nextDay);
      slotTime.setHours(parseInt(nextDayHours.start.split(':')[0]), parseInt(nextDayHours.start.split(':')[1]));
      return slotTime;
    }
  }
  
  return null;
};

// Static methods
doctorSchema.statics.findBySpecialization = function(specialization) {
  return this.find({ 
    specialization: new RegExp(specialization, 'i'),
    isActive: true,
    verified: true,
    isApproved: true
  });
};

doctorSchema.statics.findByLocation = function(city, state) {
  return this.find({
    $or: [
      { city: new RegExp(city, 'i') },
      { state: new RegExp(state, 'i') },
      { 'locationInfo.city': new RegExp(city, 'i') },
      { 'locationInfo.state': new RegExp(state, 'i') }
    ],
    isActive: true,
    verified: true,
    isApproved: true
  });
};

doctorSchema.statics.getTopRated = function(limit = 10) {
  return this.find({
    rating: { $gte: 4.0 },
    reviewCount: { $gte: 10 },
    isActive: true,
    verified: true,
    isApproved: true
  })
  .sort({ rating: -1, reviewCount: -1 })
  .limit(limit);
};

export default mongoose.model('Doctor', doctorSchema);