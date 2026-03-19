import mongoose from 'mongoose';

const OutbreakAlertSchema = new mongoose.Schema({
  alertId: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  diseaseKeyword: {
    type: String,
    required: true,
    index: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low',
    index: true
  },
  location: {
    area: {
      type: String,
      required: true,
      index: true
    },
    city: String,
    region: String,
    district: String,
    state: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  searchCount: {
    type: Number,
    default: 0
  },
  affectedUsers: [{
    type: String
  }],
  threshold: {
    type: Number,
    default: 5
  },
  timeWindow: {
    type: Number,
    default: 24 // hours
  },
  status: {
    type: String,
    enum: ['active', 'investigating', 'resolved'],
    default: 'active',
    index: true
  },
  type: {
    type: String,
    enum: ['health', 'security', 'system'],
    default: 'health'
  },
  desc: {
    type: String,
    required: true
  },
  recommendations: [{
    type: String
  }],
  source: {
    type: String,
    default: 'Search Monitoring System'
  },
  riskLevel: String,
  dismissed: {
    type: Boolean,
    default: false
  },
  resolved: {
    type: Boolean,
    default: false
  },
  firstDetected: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  resolvedAt: Date,
  resolvedBy: String
}, {
  timestamps: true
});

// Indexes for performance
OutbreakAlertSchema.index({ 
  diseaseKeyword: 1, 
  'location.area': 1, 
  status: 1 
});

OutbreakAlertSchema.index({ 
  status: 1, 
  severity: 1, 
  lastUpdated: -1 
});

export default mongoose.model('OutbreakAlert', OutbreakAlertSchema);





