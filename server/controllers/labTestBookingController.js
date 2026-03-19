import LabTestBooking from '../models/LabTestBooking.js';
import Patient from '../models/Patient.js';

// Create a new lab test booking
export const createBooking = async (req, res) => {
    try {
        const {
            tests,
            visitType,
            location,
            appointmentDate,
            timeSlot,
            homeAddress,
            paymentMethod,
            cardDetails,
            mobilePaymentDetails,
            insuranceDetails,
            specialInstructions,
            prescriptionRequired,
            prescriptionUrl,
        } = req.body;

        // Get patient info from authenticated user
        const patient = await Patient.findById(req.user.id);
        if (!patient) {
            return res.status(404).json({
                success: false,
                message: 'Patient not found',
            });
        }

        // Calculate pricing
        const baseTotal = tests.reduce((sum, test) => sum + test.price, 0);
        let additionalFees = {
            homeCollectionFee: 0,
            facilityFee: 0,
            discount: 0,
        };

        // Home collection fee
        if (visitType === 'home') {
            additionalFees.homeCollectionFee = 15;
        }

        // Facility fee for radiology tests
        if (tests.some(t => t.requiresFacility)) {
            additionalFees.facilityFee = 25;
        }

        // Discount for multiple tests
        if (tests.length > 3) {
            additionalFees.discount = 10;
        }

        const totalAmount = baseTotal + additionalFees.homeCollectionFee +
            additionalFees.facilityFee - additionalFees.discount;

        // Validate appointment date is in the future
        const appointmentDateTime = new Date(appointmentDate);
        if (appointmentDateTime < new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Appointment date must be in the future',
            });
        }

        // Create booking
        const booking = new LabTestBooking({
            patientId: patient._id,
            patientName: patient.fullName || patient.name || 'Patient',
            patientEmail: patient.email || '',
            patientPhone: patient.phone || patient.emergencyContact?.phone || 'N/A',
            tests,
            visitType,
            location: visitType === 'facility' ? location : undefined,
            appointmentDate: appointmentDateTime,
            timeSlot,
            homeAddress: visitType === 'home' ? homeAddress : undefined,
            paymentMethod,
            cardDetails: paymentMethod === 'card' ? cardDetails : undefined,
            mobilePaymentDetails: paymentMethod === 'mobile' ? mobilePaymentDetails : undefined,
            insuranceDetails: paymentMethod === 'insurance' ? insuranceDetails : undefined,
            baseTotal,
            additionalFees,
            totalAmount,
            specialInstructions,
            prescriptionRequired,
            prescriptionUrl,
            termsAccepted: true,
            status: 'pending',
            paymentStatus: 'pending',
        });

        await booking.save();

        // TODO: Send confirmation email
        // TODO: Process payment

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: {
                bookingId: booking.bookingId,
                confirmationNumber: booking.confirmationNumber,
                appointmentDate: booking.appointmentDate,
                timeSlot: booking.timeSlot,
                totalAmount: booking.totalAmount,
                status: booking.status,
            },
        });

    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create booking',
            error: error.message,
        });
    }
};

// Get all bookings for a patient
export const getPatientBookings = async (req, res) => {
    try {
        const { status, startDate, endDate } = req.query;

        const query = { patientId: req.user.id };

        if (status) {
            query.status = status;
        }

        if (startDate || endDate) {
            query.appointmentDate = {};
            if (startDate) query.appointmentDate.$gte = new Date(startDate);
            if (endDate) query.appointmentDate.$lte = new Date(endDate);
        }

        const bookings = await LabTestBooking.find(query)
            .sort({ appointmentDate: -1 })
            .lean();

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings,
        });

    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bookings',
            error: error.message,
        });
    }
};

// Get a specific booking by ID
export const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;

        const booking = await LabTestBooking.findOne({
            _id: id,
            patientId: req.user.id,
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found',
            });
        }

        res.status(200).json({
            success: true,
            data: booking,
        });

    } catch (error) {
        console.error('Error fetching booking:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch booking',
            error: error.message,
        });
    }
};

// Get booking by booking ID
export const getBookingByBookingId = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const booking = await LabTestBooking.findOne({
            bookingId,
            patientId: req.user.id,
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found',
            });
        }

        res.status(200).json({
            success: true,
            data: booking,
        });

    } catch (error) {
        console.error('Error fetching booking:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch booking',
            error: error.message,
        });
    }
};

// Cancel a booking
export const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const booking = await LabTestBooking.findOne({
            _id: id,
            patientId: req.user.id,
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found',
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking is already cancelled',
            });
        }

        if (booking.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Cannot cancel completed booking',
            });
        }

        // Check if appointment is within 24 hours
        const hoursDifference = (new Date(booking.appointmentDate) - new Date()) / (1000 * 60 * 60);
        if (hoursDifference < 24) {
            return res.status(400).json({
                success: false,
                message: 'Cancellation not allowed within 24 hours of appointment',
            });
        }

        booking.status = 'cancelled';
        booking.cancellationReason = reason;
        booking.cancelledAt = new Date();
        booking.cancelledBy = 'patient';

        await booking.save();

        // TODO: Process refund if payment was made
        // TODO: Send cancellation email

        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: booking,
        });

    } catch (error) {
        console.error('Error cancelling booking:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel booking',
            error: error.message,
        });
    }
};

// Reschedule a booking
export const rescheduleBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { appointmentDate, timeSlot } = req.body;

        const booking = await LabTestBooking.findOne({
            _id: id,
            patientId: req.user.id,
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found',
            });
        }

        if (booking.status === 'cancelled' || booking.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: `Cannot reschedule ${booking.status} booking`,
            });
        }

        // Validate new appointment date is in the future
        const newAppointmentDate = new Date(appointmentDate);
        if (newAppointmentDate < new Date()) {
            return res.status(400).json({
                success: false,
                message: 'New appointment date must be in the future',
            });
        }

        booking.appointmentDate = newAppointmentDate;
        booking.timeSlot = timeSlot;

        await booking.save();

        // TODO: Send rescheduling confirmation email

        res.status(200).json({
            success: true,
            message: 'Booking rescheduled successfully',
            data: booking,
        });

    } catch (error) {
        console.error('Error rescheduling booking:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to reschedule booking',
            error: error.message,
        });
    }
};

// Update payment status
export const updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentStatus, transactionId } = req.body;

        const booking = await LabTestBooking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found',
            });
        }

        booking.paymentStatus = paymentStatus;
        if (transactionId) {
            booking.transactionId = transactionId;
        }

        if (paymentStatus === 'paid') {
            booking.status = 'confirmed';
        }

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Payment status updated successfully',
            data: booking,
        });

    } catch (error) {
        console.error('Error updating payment status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update payment status',
            error: error.message,
        });
    }
};

// Get available time slots for a specific date
export const getAvailableTimeSlots = async (req, res) => {
    try {
        const { date, locationId } = req.query;

        if (!date) {
            return res.status(400).json({
                success: false,
                message: 'Date is required',
            });
        }

        const appointmentDate = new Date(date);
        const startOfDay = new Date(appointmentDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(appointmentDate.setHours(23, 59, 59, 999));

        // Find all bookings for this date
        const query = {
            appointmentDate: {
                $gte: startOfDay,
                $lte: endOfDay,
            },
            status: { $nin: ['cancelled'] },
        };

        if (locationId) {
            query['location.locationId'] = parseInt(locationId);
        }

        const existingBookings = await LabTestBooking.find(query).select('timeSlot').lean();
        const bookedSlots = existingBookings.map(b => b.timeSlot);

        // All possible time slots
        const allTimeSlots = [
            '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM',
            '11:00 AM', '11:30 AM', '1:00 PM', '1:30 PM',
            '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM',
        ];

        const availableSlots = allTimeSlots.filter(slot => !bookedSlots.includes(slot));

        res.status(200).json({
            success: true,
            date: date,
            availableSlots,
            bookedSlots,
        });

    } catch (error) {
        console.error('Error fetching available time slots:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch available time slots',
            error: error.message,
        });
    }
};

// Get upcoming bookings
export const getUpcomingBookings = async (req, res) => {
    try {
        const bookings = await LabTestBooking.find({
            patientId: req.user.id,
            appointmentDate: { $gte: new Date() },
            status: { $in: ['pending', 'confirmed', 'in-progress'] },
        })
            .sort({ appointmentDate: 1 })
            .limit(10)
            .lean();

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings,
        });

    } catch (error) {
        console.error('Error fetching upcoming bookings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch upcoming bookings',
            error: error.message,
        });
    }
};

// Get booking statistics for patient
export const getBookingStats = async (req, res) => {
    try {
        const stats = await LabTestBooking.aggregate([
            {
                $match: { patientId: req.user._id },
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$totalAmount' },
                },
            },
        ]);

        const formattedStats = {
            total: 0,
            pending: 0,
            confirmed: 0,
            completed: 0,
            cancelled: 0,
            totalSpent: 0,
        };

        stats.forEach(stat => {
            formattedStats[stat._id] = stat.count;
            formattedStats.total += stat.count;
            if (stat._id === 'completed') {
                formattedStats.totalSpent = stat.totalAmount;
            }
        });

        res.status(200).json({
            success: true,
            data: formattedStats,
        });

    } catch (error) {
        console.error('Error fetching booking stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch booking statistics',
            error: error.message,
        });
    }
};

export default {
    createBooking,
    getPatientBookings,
    getBookingById,
    getBookingByBookingId,
    cancelBooking,
    rescheduleBooking,
    updatePaymentStatus,
    getAvailableTimeSlots,
    getUpcomingBookings,
    getBookingStats,
};