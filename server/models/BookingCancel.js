import mongoose from 'mongoose';

const bookingCancelSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  clinicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ServiceProviderAdmin',
    required: true
  },
  appointmentDate: {
    type: String,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true
  },
  consultationType: {
    type: String,
    enum: ['in-person', 'virtual'],
    default: 'in-person'
  },
  bookingId: {
    type: String,
    required: true
  },
  originalBookingId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  cancellationReason: {
    type: String,
    required: true
  },
  cancelledAt: {
    type: Date,
    default: Date.now
  },
  payment: {
    method: {
      type: String,
      enum: ['cash', 'credit card', 'debit card', 'online', 'insurance'],
      default: 'cash'
    },
    amount: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'refunded', 'failed'],
      default: 'refunded'
    },
    transactionId: String
  },
  status: {
    type: String,
    enum: ['cancelled', 'refunded', 'processing'],
    default: 'cancelled'
  }
}, {
  timestamps: true
});

// Index for better query performance
bookingCancelSchema.index({ patientId: 1, cancelledAt: -1 });
bookingCancelSchema.index({ doctorId: 1, cancelledAt: -1 });
bookingCancelSchema.index({ appointmentDate: 1 });

const BookingCancel = mongoose.model('BookingCancel', bookingCancelSchema);

export default BookingCancel;