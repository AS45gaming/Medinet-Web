import mongoose from 'mongoose';

const EmergencyAlertSchema = new mongoose.Schema({
  patientId: {
    type: String,
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  patientEmail: {
    type: String,
    required: true
  },
  patientPhone: {
    type: String,
    required: true
  },
  bloodType: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  urgencyLevel: {
    type: String,
    required: true,
    enum: ['critical', 'urgent', 'high']
  },
  emergencyDetails: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  hospitalName: {
    type: String
  },
  requiredUnits: {
    type: Number,
    default: 1
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'resolved', 'dismissed'],
    default: 'pending'
  },
  adminResponse: {
    message: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin'
    },
    respondedAt: Date
  },
  resolved: {
    type: Boolean,
    default: false
  },
  dismissed: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
EmergencyAlertSchema.index({ patientId: 1, createdAt: -1 });
EmergencyAlertSchema.index({ status: 1 });
EmergencyAlertSchema.index({ urgencyLevel: 1 });
EmergencyAlertSchema.index({ createdAt: -1 });

// Method to check if patient can send alert (one per month)
EmergencyAlertSchema.statics.canPatientSendAlert = async function(patientId) {
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

  const recentAlert = await this.findOne({
    patientId,
    createdAt: { $gte: oneMonthAgo }
  }).sort({ createdAt: -1 });

  if (recentAlert) {
    const nextAllowedDate = new Date(recentAlert.createdAt);
    nextAllowedDate.setMonth(nextAllowedDate.getMonth() + 1);
    
    return {
      canSend: false,
      lastAlertDate: recentAlert.createdAt,
      nextAllowedDate: nextAllowedDate
    };
  }

  return {
    canSend: true
  };
};

export default mongoose.model('EmergencyAlert', EmergencyAlertSchema);
