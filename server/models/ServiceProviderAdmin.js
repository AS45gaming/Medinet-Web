import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';

const ServiceProviderAdminSchema = new mongoose.Schema({
  organizationName: {
    type: String,
    required: true,
    trim: true
  },
  organizationType: {
    type: String,
    required: true,
    enum: ['hospital', 'clinic', 'lab', 'pharmacy', 'nursing']
  },
  workRole: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  city: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  state: {
    type: String,
    required: true,
    trim: true
  },
  country: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  registrationProof: {
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    path: String
  },
  termsAccepted: {
    type: Boolean,
    required: true,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDate: {
    type: Date
  },
 uniqueToken: {
  type: String,
  unique: true
},

  // Appointment management
  appointments: [
    {
      customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      date: { type: Date, required: true },
      status: {
        type: String,
        enum: ['pending', 'confirmed', 'completed', 'cancelled'],
        default: 'pending'
      },
      notes: String,
      cancellationReason: String
    }
  ],

  // Messaging system
  messages: [
    {
      senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      message: String,
      timestamp: { type: Date, default: Date.now },
      isRead: { type: Boolean, default: false }
    }
  ],

  // Ratings & reviews
  reviews: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rating: { type: Number, min: 1, max: 5 },
      comment: String,
      date: { type: Date, default: Date.now }
    }
  ],

  // Extras
  availability: {
    type: [String], // e.g. ["Mon 9-5", "Tue 10-4"]
    default: []
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Pre-save middleware
ServiceProviderAdminSchema.pre('save', async function (next) {
  try {
  
    if (!this.uniqueToken) {
      this.uniqueToken = nanoid(8);
    }
    if (this.isModified('password')) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }

    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
ServiceProviderAdminSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to verify unique token
ServiceProviderAdminSchema.methods.verifyToken = function (candidateToken) {
  return this.uniqueToken === candidateToken;
};

const ServiceProviderAdmin = mongoose.model('ServiceProviderAdmin', ServiceProviderAdminSchema, 'admin_auth');

export default ServiceProviderAdmin;