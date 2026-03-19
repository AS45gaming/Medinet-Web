
import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  // Booking Information
  bookingId: {
    type: String,
    required: true,
    unique: true
  },

  // Doctor Information
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  doctorName: { type: String, required: true },
  doctorImage: { type: String },
  specialty: { type: String, required: true },

  // Appointment Details
  date: { type: String, required: true },
  timePeriod: { type: String, required: true }, // e.g., "10:00 AM - 11:00 AM", "02:30 PM"
  type: {
    type: String,
    enum: ['in-person', 'virtual'],
    required: true
  },
  status: {
    type: String,
    enum: ['confirmed', 'pending', 'cancelled', 'completed', 'no-show'],
    default: 'confirmed'
  },

  // Patient Information (matching frontend structure)
  patient: {
    name: { type: String, required: true },
    age: { type: String, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    notes: String,
    address: String,
    aadharNumber: String,
    emergencyContact: String
  },

  // Payment Information (matching frontend structure)
  payment: {
    method: {
      type: String,
      enum: ['card', 'upi', 'netbanking', 'wallet', 'paylater'],
      default: 'upi'
    },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'completed'
    },
    transactionId: String,
  },

  // Location Information (matching frontend structure)
  location: {
    type: {
      type: String,
      enum: ['virtual', 'clinic'],
      required: true
    },
    name: { type: String, required: true },
    address: String
  },

  // Additional fields for functionality
  consultationFee: { type: Number, required: true },
  reason: String,
  symptoms: [String],
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },

  // Virtual Consultation Details
  virtualMeeting: {
    link: String,
    platform: { type: String, enum: ['zoom', 'google_meet', 'teams', 'custom'] },
    meetingId: String,
    password: String,
  },

  // Cancellation details
  cancellationReason: String,

  // Prescription details
  prescription: {
    fileName: String,
    filePath: String,
    uploadedAt: Date,
    uploadedBy: String, // 'admin' or doctor's ID
    notes: String
  },

  // Timestamps
  confirmedAt: Date,
  cancelledAt: Date,
  completedAt: Date,

}, {
  timestamps: true
});

// Indexes for better performance
appointmentSchema.index({ doctorId: 1, date: 1 });
appointmentSchema.index({ 'patient.phone': 1 });
appointmentSchema.index({ status: 1, date: 1 });
appointmentSchema.index({ createdAt: 1 });

// Pre-save middleware - FIXED VERSION
appointmentSchema.pre('save', function (next) {
  // Update timestamps based on status changes
  if (this.isModified('status')) {
    const now = new Date();

    switch (this.status) {
      case 'confirmed':
        if (!this.confirmedAt) {
          this.confirmedAt = now;
        }
        break;
      case 'cancelled':
        if (!this.cancelledAt) {
          this.cancelledAt = now;
        }
        break;
      case 'completed':
        if (!this.completedAt) {
          this.completedAt = now;
        }
        break;
    }
  }

  // Generate booking ID if not present
  if (!this.bookingId) {
    this.bookingId = this.constructor.generateBookingId();
  }

  // Set consultation fee from payment amount if not set
  if (!this.consultationFee && this.payment?.amount) {
    this.consultationFee = this.payment.amount;
  }

  // Generate virtual meeting link if needed
  if (this.type === 'virtual' && (!this.virtualMeeting || !this.virtualMeeting.link)) {
    this.generateMeetingLink();
  }

  next();
});

// Instance methods - FIXED VERSION
appointmentSchema.methods.canBeCancelled = function () {
  if (this.status === 'cancelled' || this.status === 'completed') {
    return false;
  }

  try {
    // Parse date and time - handle different date formats
    const appointmentDateTime = new Date(`${this.date}T${this.getTimeIn24HourFormat()}`);
    const now = new Date();

    // If we can't parse the date, allow cancellation
    if (isNaN(appointmentDateTime.getTime())) {
      return true;
    }

    const hoursDifference = (appointmentDateTime - now) / (1000 * 60 * 60);
    return hoursDifference >= 4; // Can cancel if more than 4 hours before
  } catch (error) {
    console.error('Error calculating cancellation window:', error);
    return true; // Allow cancellation if there's an error
  }
};

// Helper method to convert time to 24-hour format
appointmentSchema.methods.getTimeIn24HourFormat = function () {
  const timeStr = this.timePeriod.split(' - ')[0]; // Take start time
  const [time, modifier] = timeStr.split(' ');
  let [hours, minutes] = time.split(':');

  if (modifier === 'PM' && hours !== '12') {
    hours = parseInt(hours, 10) + 12;
  }
  if (modifier === 'AM' && hours === '12') {
    hours = '00';
  }

  return `${hours.toString().padStart(2, '0')}:${minutes || '00'}`;
};

appointmentSchema.methods.generateMeetingLink = function () {
  if (this.type === 'virtual') {
    const meetingId = Math.random().toString(36).substring(2, 15);
    const platforms = {
      zoom: {
        link: `https://zoom.us/j/${meetingId}`,
      },
      google_meet: {
        link: `https://meet.google.com/${meetingId}`,
      },
      teams: {
        link: `https://teams.microsoft.com/l/meetup-join/${meetingId}`,
      }
    };

    const platform = 'zoom'; // Default platform
    const platformConfig = platforms[platform];

    this.virtualMeeting = {
      link: platformConfig.link,
      platform: platform,
      meetingId: meetingId,
      password: Math.random().toString(36).slice(-8),
    };
  }
};

// Static method to generate booking ID - IMPROVED VERSION
appointmentSchema.statics.generateBookingId = function () {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BK${timestamp}${randomStr}`;
};

// Static method to check slot availability
appointmentSchema.statics.isSlotAvailable = async function (doctorId, date, timePeriod) {
  try {
    const existingAppointment = await this.findOne({
      doctorId,
      date,
      timePeriod,
      status: { $in: ['confirmed', 'pending'] }
    });

    return !existingAppointment;
  } catch (error) {
    console.error('Error checking slot availability:', error);
    return false;
  }
};

// Virtual for formatted appointment date
appointmentSchema.virtual('formattedDate').get(function () {
  return new Date(this.date).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Ensure virtual fields are included in JSON output
appointmentSchema.set('toJSON', { virtuals: true });
appointmentSchema.set('toObject', { virtuals: true });

export const Appointment = mongoose.model('AppointmentBooking', appointmentSchema);
export default Appointment;