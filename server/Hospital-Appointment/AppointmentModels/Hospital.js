import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  address: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  specialty: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['Government', 'Private'],
    required: true
  },
  beds: {
    type: Number,
    required: true
  },
  rating: {
    type: Number,
    default: 0
  },
  emergency: {
    type: Boolean,
    default: false
  },
  departments: [String],
  imageUrl: {
    type: String,
    required: true
  },
  latitude: Number,
  longitude: Number,
  state: {
    type: String,
    required: true
  },
  facilities: [String],
  operatingHours: {
    open: String,
    close: String
  }
}, {
  timestamps: true
});

export default mongoose.model('Hospital', hospitalSchema);