// models/Patient.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Patient schema with flat structure
const patientSchema = new mongoose.Schema({

    email: {
        type: String,
        unique: true,
        sparse: true,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        unique: true,
        sparse: true,
        trim: true
    },
    password: {
        type: String,
        required: false, // Changed to false for OAuth support
        minlength: 6
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    facebookId: {
        type: String,
        unique: true,
        sparse: true
    },
    otp: {
        type: String
    },
    otpExpires: {
        type: Date
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    emailVerified: {
        type: Boolean,
        default: false
    },
    phoneVerified: {
        type: Boolean,
        default: false
    },
    lastLogin: {
        type: Date
    },
    lastLogout: {
        type: Date
    },
    resetPasswordToken: {
        type: String
    },
    resetPasswordExpires: {
        type: Date
    },

    // Personal information
    name: {
        type: String,
        trim: true
    },
    fullName: {
        type: String,
        required: false, // Changed to false for OAuth support
        trim: true
    },
    dateOfBirth: {
        type: Date
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Non-binary', 'Other', 'Prefer not to say']
    },

    // Profile fields
    profession: {
        type: String,
        trim: true
    },
    age: {
        type: Number
    },
    height: {
        type: Number
    },
    weight: {
        type: Number
    },
    bloodGroup: {
        type: String,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        trim: true
    },
    bmi: {
        type: Number
    },

    // Address information
    address: {
        street: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        zipCode: { type: String, trim: true },
        country: { type: String, trim: true }
    },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    pincode: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    country: { type: String, trim: true },

    // Emergency contact
    emergencyContact: {
        name: { type: String, trim: true },
        relationship: { type: String, trim: true },
        phone: { type: String, trim: true }
    },

    // Medical information
    medicalInfo: {
        bloodType: { type: String, trim: true }
    },

    // Health data
    allergies: [{
        name: String,
        severity: String,
        reaction: String
    }],

    medications: [{
        name: String,
        dosage: String,
        frequency: String
    }],

    conditions: [{
        name: String,
        diagnosedDate: Date
    }],

    labResults: [{
        testName: String,
        date: Date,
        result: String
    }],

    visitHistory: [{
        date: Date,
        doctor: String,
        reason: String,
        type: String,
        status: String
    }],

    doctorsNotes: [{
        doctor: String,
        date: Date,
        note: String
    }],

    imaging: [{
        type: String,
        date: Date,
        url: String
    }],

    vaccines: [{
        name: String,
        date: Date
    }],

    // Additional fields
    profileImage: {
        type: String
    },

    primaryDoctor: {
        type: String,
        trim: true
    },

    profileComplete: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Virtual for age calculation
patientSchema.virtual('calculatedAge').get(function () {
    if (!this.dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
});

// Virtual for BMI calculation
patientSchema.virtual('calculatedBMI').get(function () {
    if (!this.height || !this.weight) return null;
    const heightInMeters = this.height / 100;
    return this.weight / (heightInMeters * heightInMeters);
});

// Middleware to auto-calculate age and BMI before save
patientSchema.pre('save', function (next) {
    // Auto-calculate age from dateOfBirth
    if (this.dateOfBirth && !this.age) {
        this.age = this.calculatedAge;
    }

    // Auto-calculate BMI if height and weight are provided
    if (this.height && this.weight && !this.bmi) {
        this.bmi = parseFloat(this.calculatedBMI.toFixed(2));
    }

    next();
});

// Index for better query performance
patientSchema.index({ dateOfBirth: 1 });
patientSchema.index({ gender: 1 });
patientSchema.index({ bloodGroup: 1 });

// Method to update last login
patientSchema.methods.updateLastLogin = function () {
    this.lastLogin = new Date();
    return this.save();
};

// Method to update last logout
patientSchema.methods.updateLastLogout = function () {
    this.lastLogout = new Date();
    return this.save();
};

// Method to verify email
patientSchema.methods.verifyEmail = function () {
    this.emailVerified = true;
    this.isVerified = this.emailVerified || this.phoneVerified;
    return this.save();
};

// Method to verify phone
patientSchema.methods.verifyPhone = function () {
    this.phoneVerified = true;
    this.isVerified = this.emailVerified || this.phoneVerified;
    return this.save();
};

// Static method to find by email
patientSchema.statics.findByEmail = function (email) {
    return this.findOne({ email: email.toLowerCase() });
};

// Static method to find by phone
patientSchema.statics.findByPhone = function (phone) {
    return this.findOne({ phone: phone });
};

// JSON transformation to remove sensitive data
patientSchema.methods.toJSON = function () {
    const patient = this.toObject();
    delete patient.password;
    delete patient.otp;
    delete patient.resetPasswordToken;
    delete patient.resetPasswordExpires;
    return patient;
};

const Patient = mongoose.model('Patient', patientSchema);

export default Patient;