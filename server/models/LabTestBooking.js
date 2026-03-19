import mongoose from 'mongoose';

const labTestBookingSchema = new mongoose.Schema({
    // Patient Information
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true,
    },
    patientName: {
        type: String,
        required: true,
    },
    patientEmail: {
        type: String,
        required: true,
    },
    patientPhone: {
        type: String,
        required: true,
    },

    // Selected Tests
    tests: [{
        testId: Number,
        name: String,
        description: String,
        price: Number,
        duration: String,
        category: String,
        type: {
            type: String,
            enum: ['lab', 'radiology'],
        },
        requiresFacility: Boolean,
        requiredEquipment: [String],
    }],

    // Visit Type & Location
    visitType: {
        type: String,
        enum: ['home', 'facility'],
        required: true,
    },
    location: {
        locationId: Number,
        name: String,
        address: String,
        type: String,
        isHospital: Boolean,
        equipment: [String],
    },

    // Scheduling
    appointmentDate: {
        type: Date,
        required: true,
    },
    timeSlot: {
        type: String,
        required: true,
    },

    // Address (for home visits)
    homeAddress: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
    },

    // Payment Information
    paymentMethod: {
        type: String,
        enum: ['card', 'mobile', 'insurance'],
        required: true,
    },

    // Card Payment Details (if applicable)
    cardDetails: {
        cardNumber: String,
        cardHolderName: String,
        expiryDate: String,
    },

    // Mobile Payment Details (if applicable)
    mobilePaymentDetails: {
        provider: String,
        phoneNumber: String,
    },

    // Insurance Details (if applicable)
    insuranceDetails: {
        provider: String,
        policyNumber: String,
        memberId: String,
        subscriberName: String,
        subscriberDob: Date,
        relationshipToSubscriber: String,
    },

    // Pricing
    baseTotal: {
        type: Number,
        required: true,
    },
    additionalFees: {
        homeCollectionFee: {
            type: Number,
            default: 0,
        },
        facilityFee: {
            type: Number,
            default: 0,
        },
        discount: {
            type: Number,
            default: 0,
        },
    },
    totalAmount: {
        type: Number,
        required: true,
    },

    // Booking Status
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
        default: 'pending',
    },

    // Payment Status
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending',
    },

    // Confirmation Details
    bookingId: {
        type: String,
        unique: true,
    },
    confirmationNumber: String,

    // Results
    results: {
        uploaded: {
            type: Boolean,
            default: false,
        },
        uploadedAt: Date,
        reportUrl: String,
        notes: String,
    },

    // Additional Information
    specialInstructions: String,
    prescriptionRequired: Boolean,
    prescriptionUrl: String,

    // Terms Acceptance
    termsAccepted: {
        type: Boolean,
        required: true,
    },

    // Cancellation Details (if cancelled)
    cancellationReason: String,
    cancelledAt: Date,
    cancelledBy: {
        type: String,
        enum: ['patient', 'admin', 'system'],
    },

}, {
    timestamps: true,
});

// Generate unique booking ID before saving
labTestBookingSchema.pre('save', async function (next) {
    if (!this.bookingId) {
        const count = await mongoose.model('LabTestBooking').countDocuments();
        this.bookingId = `LTB${Date.now()}${String(count + 1).padStart(4, '0')}`;
        this.confirmationNumber = `CONF-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    }
    next();
});

// Index for efficient queries
labTestBookingSchema.index({ patientId: 1, appointmentDate: 1 });
labTestBookingSchema.index({ status: 1 });
labTestBookingSchema.index({ appointmentDate: 1, timeSlot: 1 });

const LabTestBooking = mongoose.model('LabTestBooking', labTestBookingSchema);

export default LabTestBooking;