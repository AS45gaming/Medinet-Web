import mongoose from 'mongoose';

const SearchTrackingSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  searchQuery: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  searchType: {
    type: String,
    enum: ['disease', 'symptom', 'hospital', 'doctor', 'medicine', 'general'],
    default: 'general'
  },
  diseaseKeywords: [{
    keyword: String,
    confidence: Number
  }],
  location: {
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    city: {
      type: String,
      index: true
    },
    region: {
      type: String,
      index: true
    },
    district: String,
    country: String,
    area: {
      type: String,
      index: true
    }
  },
  ipAddress: String,
  userAgent: String,
  source: {
    type: String,
    enum: ['search_bar', 'chatbot', 'voice_search', 'api'],
    default: 'search_bar'
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient querying
SearchTrackingSchema.index({ 
  'diseaseKeywords.keyword': 1, 
  'location.area': 1, 
  timestamp: -1 
});

SearchTrackingSchema.index({ 
  searchQuery: 'text',
  'diseaseKeywords.keyword': 'text'
});

export default mongoose.model('SearchTracking', SearchTrackingSchema);





