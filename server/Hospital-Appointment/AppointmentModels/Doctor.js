import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  specialty: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  experience: {
    type: String,
    required: true
  },
  qualification: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    default: 0
  },
  image: {
    type: String,
    required: true
  },
  hospital: {
    type: String,
    required: true
  },
  consultationTypes: [{
    type: String,
    enum: ['in-person', 'video', 'audio']
  }],
  fees: {
    'in-person': Number,
    'video': Number,
    'audio': Number
  },
  availability: [String],
  workingHours: {
    start: String,
    end: String
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  bio: String,
  languages: [String]
}, {
  timestamps: true
});

export default mongoose.models.HospitalDoctor || mongoose.model('HospitalDoctor', doctorSchema, 'hospitaldoctor');