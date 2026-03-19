import mongoose from 'mongoose';

const doctorAppointmentHistorySchema = new mongoose.Schema({
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  patientInfo: {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true }
  },
  appointmentDate: {
    type: Date,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true
  },
  consultationType: {
    type: String,
    enum: ['general', 'follow-up', 'video'],
    default: 'general'
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'completed'],
    default: 'confirmed'
  },
  actions: [{
    type: {
      type: String,
      enum: ['audio_call', 'video_call', 'message', 'prescription', 'confirm', 'cancel'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    duration: {
      type: Number, // in seconds for calls
      default: 0
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    socketSessionId: {
      type: String,
      default: null
    }
  }],
  diagnosis: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  prescription: {
    medicines: [{
      name: { type: String, required: true },
      dosage: { type: String, required: true },
      frequency: { type: String, required: true },
      duration: { type: String, required: true },
      instructions: { type: String }
    }],
    instructions: { type: String },
    issuedDate: { type: Date, default: Date.now }
  },
  callHistory: [{
    type: {
      type: String,
      enum: ['audio', 'video'],
      required: true
    },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    duration: { type: Number }, // in seconds
    status: {
      type: String,
      enum: ['initiated', 'connected', 'ended', 'failed'],
      default: 'initiated'
    },
    socketSessionId: { type: String },
    quality: { type: String }, // good, poor, excellent
    issues: [String]
  }],
  messageHistory: [{
    senderId: { type: mongoose.Schema.Types.ObjectId, required: true },
    senderType: {
      type: String,
      enum: ['doctor', 'patient'],
      required: true
    },
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    messageType: {
      type: String,
      enum: ['text', 'image', 'document'],
      default: 'text'
    },
    socketSessionId: { type: String }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
doctorAppointmentHistorySchema.index({ doctorId: 1, appointmentDate: -1 });
doctorAppointmentHistorySchema.index({ patientId: 1 });
doctorAppointmentHistorySchema.index({ appointmentId: 1 });

// Update the updatedAt field before saving
doctorAppointmentHistorySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to create or update appointment history
doctorAppointmentHistorySchema.statics.createOrUpdateHistory = async function(appointmentData) {
  const { appointmentId, doctorId, patientId, action, details } = appointmentData;
  
  let history = await this.findOne({ appointmentId });
  
  if (!history) {
    history = new this({
      appointmentId,
      doctorId,
      patientId,
      patientInfo: appointmentData.patientInfo,
      appointmentDate: appointmentData.appointmentDate,
      appointmentTime: appointmentData.appointmentTime,
      consultationType: appointmentData.consultationType || 'general',
      status: appointmentData.status || 'confirmed'
    });
  }
  
  // Add action to history
  if (action) {
    history.actions.push({
      type: action,
      timestamp: new Date(),
      details: details || {},
      socketSessionId: appointmentData.socketSessionId || null
    });
  }
  
  return await history.save();
};

// Static method to add call history
doctorAppointmentHistorySchema.statics.addCallHistory = async function(appointmentId, callData) {
  const history = await this.findOne({ appointmentId });
  if (history) {
    history.callHistory.push(callData);
    return await history.save();
  }
  return null;
};

// Static method to add message history
doctorAppointmentHistorySchema.statics.addMessageHistory = async function(appointmentId, messageData) {
  const history = await this.findOne({ appointmentId });
  if (history) {
    history.messageHistory.push(messageData);
    return await history.save();
  }
  return null;
};

const DoctorAppointmentHistory = mongoose.model('DoctorAppointmentHistory', doctorAppointmentHistorySchema);

export default DoctorAppointmentHistory;