import mongoose from 'mongoose';

const doctorBookingSchema = new mongoose.Schema({
    // Patient Information
    patient: {
        id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Patient',
            required: false // Optional if patient is not logged in
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        phone: {
            type: String,
            required: true,
            trim: true
        },
        age: {
            type: Number,
            required: true
        },
        gender: {
            type: String,
            required: true,
            enum: ['Male', 'Female', 'Other']
        },
        aadharNumber: {
            type: String,
            trim: true
        },
        address: {
            type: String,
            trim: true
        },
        city: {
            type: String,
            trim: true
        },
        state: {
            type: String,
            trim: true
        },
        pincode: {
            type: String,
            trim: true
        },
        emergencyContact: {
            type: String,
            trim: true
        }
    },

    // Doctor Information (from Doctor model)
    doctor: {
        id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Doctor',
            required: true
        },
        name: {
            type: String,
            required: true
        },
        specialization: {
            type: String,
            required: true
        },
        qualifications: [String],
        consultationFee: {
            type: Number,
            required: true
        },
        image: String,
        rating: Number,
        experience: String
    },

    // Appointment Details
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
        enum: ['in-person', 'video', 'audio'],
        required: true,
        default: 'in-person'
    },
    symptoms: {
        type: String,
        trim: true
    },
    notes: {
        type: String,
        trim: true
    },

    // Payment Information
    payment: {
        method: {
            type: String,
            enum: ['card', 'upi', 'cash', 'netbanking'],
            required: true
        },
        amount: {
            type: Number,
            required: true
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'refunded'],
            default: 'completed'
        },
        transactionId: {
            type: String,
            trim: true
        },
        paidAt: {
            type: Date,
            default: Date.now
        }
    },

    // Booking Status
    bookingId: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        required: true,
        enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'],
        default: 'confirmed'
    },

    // QR Code for verification
    qrCode: {
        type: String,
        default: null
    },
    qrCodeImage: {
        type: String,
        default: null
    },

    // Token Number
    tokenNumber: {
        type: Number,
        default: null
    },

    // Cancellation Details
    cancellation: {
        reason: String,
        cancelledAt: Date,
        cancelledBy: {
            type: String,
            enum: ['patient', 'doctor']
        }
    },

    // Completion Details
    completedAt: {
        type: Date,
        default: null
    },

    // Prescription
    prescription: {
        fileName: String,
        filePath: String,
        uploadedAt: Date,
        uploadedBy: String,
        notes: String
    }

}, {
    timestamps: true,
    collection: 'doctorbooking'
});

// Indexes for better performance
doctorBookingSchema.index({ 'patient.phone': 1, createdAt: -1 });
doctorBookingSchema.index({ 'patient.email': 1 });
doctorBookingSchema.index({ 'doctor.id': 1, appointmentDate: 1 });
doctorBookingSchema.index({ status: 1 });
doctorBookingSchema.index({ appointmentDate: 1, appointmentTime: 1 });

// Virtual for formatted appointment date
doctorBookingSchema.virtual('formattedDate').get(function () {
    return this.appointmentDate.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
});

// Virtual for formatted appointment time
doctorBookingSchema.virtual('formattedTime').get(function () {
    return this.appointmentTime;
});

export default mongoose.model('DoctorBooking', doctorBookingSchema);