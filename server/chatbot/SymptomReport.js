import mongoose from 'mongoose';

const SymptomReportSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  sessionId: {
    type: String,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  symptoms: [{
    type: String,
    index: true
  }],
  possibleConditions: [{
    condition: String,
    confidence: Number
  }],
  location: {
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    city: String,
    region: String,
    district: String,
    country: String,
    area: String
  },
  alertTriggered: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

SymptomReportSchema.index({ symptoms: 1, 'location.area': 1 });

export default mongoose.model('SymptomReport', SymptomReportSchema);