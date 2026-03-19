import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  patient: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    age: {
      type: Number,
      required: true
    },
    gender: {
      type: String,
      required: true,
      enum: ['Male', 'Female', 'Other']
    }
  },
  patientId: {
    type: String,
    required: true
  },
  hospitalId: {
    type: String,
    required: true
  },
  queueNumber: {
    type: Number,
    required: true
  },
  // ✅ This should store doctor details directly, not ObjectId
  doctor: {
    id: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    specialization: {
      type: String,
      required: true
    },
    qualifications: [String],
    consultationFee: {
      type: Number,
      required: true
    }
  },
  // ✅ This should store hospital details directly, not ObjectId
  hospital: {
    name: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    }
  },
  department: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  consultationType: {
    type: String,
    enum: ['in-person', 'video', 'audio'],
    required: true
  },
  symptoms: {
    type: String,
    trim: true
  },
  payment: {
    method: {
      type: String,
      enum: ['card', 'upi', 'cash'],
      required: true,
      default: 'cash'
    },
    amount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'completed'
    }
  },
  appointmentId: {
    type: String,
    required: true
  },
  bookingId: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'confirmed', 'booked', 'arrived', 'in-queue', 'consulting', 'completed', 'cancelled', 'no-show'],
    default: 'confirmed'
  },
  cancellation: {
    reason: String,
    cancelledAt: Date,
    cancelledBy: {
      type: String,
      enum: ['patient', 'doctor', 'hospital']
    }
  },
  qrCode: {
    type: String,
    default: null
  },
  qrCodeImage: {
    type: String,
    default: null
  },
  tokenNumber: {
    type: Number,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  },
  // ✅ Prescription field for storing uploaded prescription details
  prescription: {
    fileName: {
      type: String,
      default: null
    },
    filePath: {
      type: String,
      default: null
    },
    uploadedAt: {
      type: Date,
      default: null
    },
    uploadedBy: {
      type: String,
      default: null
    },
    notes: {
      type: String,
      default: null
    }
  }
}, {
  timestamps: true,
  collection: 'hospital_appointments'
});

// Pre-save middleware to generate unique appointment ID and booking ID
appointmentSchema.pre('save', async function(next) {
  // Only generate appointmentId if it doesn't exist
  if (!this.appointmentId) {
    let isUnique = false;
    let attempts = 0;
    const maxAttempts = 10;
    
    while (!isUnique && attempts < maxAttempts) {
      // Generate highly unique ID
      const timestamp = Date.now().toString(36).toUpperCase();
      const randomStr = Math.random().toString(36).substring(2, 10).toUpperCase();
      const processId = process.pid.toString(36).slice(-3).toUpperCase();
      const microTime = process.hrtime.bigint().toString(36).slice(-4).toUpperCase();
      
      this.appointmentId = `APT${timestamp}${randomStr}${processId}${microTime}`;
      
      // Check if this ID already exists
      const existing = await this.constructor.findOne({ appointmentId: this.appointmentId });
      if (!existing) {
        isUnique = true;
      } else {
        attempts++;
        console.log(`⚠️ Duplicate appointmentId detected, regenerating... (attempt ${attempts})`);
      }
    }
    
    if (!isUnique) {
      return next(new Error('Unable to generate unique appointment ID after multiple attempts'));
    }
  }

  // Only generate bookingId if it doesn't exist
  if (!this.bookingId) {
    let isUnique = false;
    let attempts = 0;
    const maxAttempts = 10;
    
    while (!isUnique && attempts < maxAttempts) {
      // Generate highly unique booking ID
      const timestamp = Date.now().toString(36).toUpperCase();
      const randomStr = Math.random().toString(36).substring(2, 10).toUpperCase();
      const processId = process.pid.toString(36).slice(-3).toUpperCase();
      
      this.bookingId = `BK${timestamp}${randomStr}${processId}`;
      
      // Check if this bookingId already exists
      const existing = await this.constructor.findOne({ bookingId: this.bookingId });
      if (!existing) {
        isUnique = true;
      } else {
        attempts++;
        console.log(`⚠️ Duplicate bookingId detected, regenerating... (attempt ${attempts})`);
      }
    }
    
    if (!isUnique) {
      return next(new Error('Unable to generate unique booking ID after multiple attempts'));
    }
  }

  next();
});

// Indexes for better performance
appointmentSchema.index({ 'patient.phone': 1, createdAt: -1 });
appointmentSchema.index({ 'patient.email': 1 });
appointmentSchema.index({ 'doctor.id': 1 });
appointmentSchema.index({ date: 1, time: 1 });
appointmentSchema.index({ 'prescription.filePath': 1 }); // For prescription queries
appointmentSchema.index({ queueNumber: 1, 'doctor.id': 1, date: 1 }); // For queue management
appointmentSchema.index({ hospitalId: 1, date: 1 }); // For hospital appointments
appointmentSchema.index({ appointmentId: 1 }, { unique: true }); // Ensure uniqueness at DB level
appointmentSchema.index({ bookingId: 1 }, { unique: true }); // Ensure uniqueness at DB level

export default mongoose.model('Appointment', appointmentSchema);