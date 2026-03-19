import mongoose from 'mongoose';

const queueSchema = new mongoose.Schema({
    queueId: {
        type: String,
        required: true,
        unique: true
    },
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient', // Assuming you have a Patient model
        required: true
    },
    hospitalId: {
        type: String, // Or ObjectId if you have a Hospital model
        required: true
    },
    appointmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment',
        required: true
    },
    tokenNumber: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'SERVED', 'CANCELLED', 'NO_SHOW'],
        default: 'PENDING'
    },
    timeSlot: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    qrCode: {
        type: String // Base64 string or URL
    },
    estimatedTime: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for efficient querying of queue position
queueSchema.index({ hospitalId: 1, date: 1, status: 1, tokenNumber: 1 });

export const Queue = mongoose.model('Queue', queueSchema);