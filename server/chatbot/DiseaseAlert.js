import mongoose from 'mongoose';

const DiseaseAlertSchema = new mongoose.Schema({
  symptoms: [String],
  possibleDiseases: [String],
  location: {
    city: String,
    region: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  affectedUsers: [String],
  userCount: {
    type: Number,
    default: 0
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low'
  },
  firstReported: {
    type: Date,
    default: Date.now
  },
  lastReported: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'investigating', 'resolved'],
    default: 'active'
  },
  radius: {
    type: Number,
    default: 10
  }
}, {
  timestamps: true
});

DiseaseAlertSchema.index({ location: '2dsphere' });
DiseaseAlertSchema.index({ status: 1 });
DiseaseAlertSchema.index({ severity: 1 });

export default mongoose.model('DiseaseAlert', DiseaseAlertSchema);