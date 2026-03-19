import mongoose from 'mongoose';

const AreaAlertSchema = new mongoose.Schema({
  area: {
    type: String,
    required: true,
    index: true
  },
  city: String,
  region: String,
  district: String,
  state: String,
  primarySymptoms: [{
    type: String,
    index: true
  }],
  possibleDiseases: [{
    disease: String,
    confidence: Number,
    matchingSymptoms: Number,
    totalSymptoms: Number
  }],
  location: {
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    city: String,
    region: String
  },
  affectedUsers: [{
    type: String
  }],
  userCount: {
    type: Number,
    default: 0
  },
  reportCount: {
    type: Number,
    default: 0
  },
  alertLevel: {
    type: String,
    enum: ['NONE', 'LOW', 'MEDIUM', 'HIGH'],
    default: 'LOW'
  },
  spikeLevel: {
    type: String,
    enum: ['NO_SPIKE', 'LOW_SPIKE', 'MEDIUM_SPIKE', 'HIGH_SPIKE'],
    default: 'NO_SPIKE'
  },
  similarityScore: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'investigating', 'resolved'],
    default: 'active',
    index: true
  },
  dismissed: {
    type: Boolean,
    default: false
  },
  resolved: {
    type: Boolean,
    default: false
  },
  firstReported: {
    type: Date,
    default: Date.now
  },
  lastReported: {
    type: Date,
    default: Date.now
  },
  dismissedAt: Date,
  resolvedAt: Date
}, {
  timestamps: true
});

// Indexes for performance
AreaAlertSchema.index({ area: 1, status: 1 });
AreaAlertSchema.index({ spikeLevel: 1, status: 1 });
AreaAlertSchema.index({ lastReported: -1 });

export default mongoose.model('AreaAlert', AreaAlertSchema);





