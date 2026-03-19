import mongoose from 'mongoose';

const ConversationSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  userName: {
    type: String,
    trim: true
  },
  userEmail: {
    type: String,
    trim: true
  },
  sessionId: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  response: {
    type: String,
    required: true
  },
  symptoms: [{
    type: String
  }],
  possibleConditions: [{
    condition: String,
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
    region: String,
    district: String,
    country: String,
    area: String, // Added area field for grouping
    source: String
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Index for area-wise queries
ConversationSchema.index({ 'location.area': 1, timestamp: -1 });
ConversationSchema.index({ symptoms: 1, 'location.area': 1 });
ConversationSchema.index({ timestamp: -1 });

export default mongoose.model('Conversation', ConversationSchema);