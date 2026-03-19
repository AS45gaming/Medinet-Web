import mongoose from 'mongoose';

const bloodRequestSchema = new mongoose.Schema({
  patientName: {
    type: String,
    required: [true, 'Patient name is required'],
    trim: true,
  },
  contactName: {
    type: String,
    required: [true, 'Contact name is required'],
    trim: true,
  },
  contactPhone: {
    type: String,
    required: [true, 'Contact phone is required'],
    trim: true,
  },
  contactEmail: {
    type: String,
    required: [true, 'Contact email is required'],
    lowercase: true,
    trim: true,
  },
  bloodType: {
    type: String,
    required: [true, 'Blood type is required'],
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  },
  unitsRequired: {
    type: Number,
    required: [true, 'Units required is mandatory'],
    min: 1,
    max: 10,
  },
  hospital: {
    type: String,
    required: [true, 'Hospital name is required'],
    trim: true,
  },
  urgency: {
    type: String,
    required: [true, 'Urgency level is required'],
    enum: ['critical', 'urgent', 'moderate', 'planned'],
    default: 'moderate',
  },
  diagnosis: {
    type: String,
    trim: true,
  },
  additionalInfo: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['pending', 'matched', 'fulfilled', 'cancelled', 'expired'],
    default: 'pending',
  },
  matches: [
    {
      donorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
      },
      donorName: {
        type: String,
        required: true,
      },
      donorEmail: {
        type: String,
        required: true,
      },
      donorPhone: {
        type: String,
        required: true,
      },
      donorBloodType: {
        type: String,
        required: true,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      },
      matchedAt: {
        type: Date,
        default: Date.now,
      },
      status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'confirmed'],
        default: 'accepted',
      },
      message: {
        type: String,
        default: 'I am willing to donate blood',
      },
      notifiedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
  }
});

const BloodRequest = mongoose.model('BloodRequest', bloodRequestSchema);

export default BloodRequest;