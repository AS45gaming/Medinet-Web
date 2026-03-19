import LabTestBooking from '../models/LabTestBooking.js';

// Get all lab test bookings (Admin only)
export const getAllBookingsAdmin = async (req, res) => {
    try {
        const { status, startDate, endDate, visitType } = req.query;

        const query = {};

        if (status) {
            query.status = status;
        }

        if (visitType) {
            query.visitType = visitType;
        }

        if (startDate || endDate) {
            query.appointmentDate = {};
            if (startDate) query.appointmentDate.$gte = new Date(startDate);
            if (endDate) query.appointmentDate.$lte = new Date(endDate);
        }

        const bookings = await LabTestBooking.find(query)
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings,
        });

    } catch (error) {
        console.error('Error fetching all bookings (admin):', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bookings',
            error: error.message,
        });
    }
};

// Update booking status (Admin only)
export const updateBookingStatusAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status value',
            });
        }

        const booking = await LabTestBooking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found',
            });
        }

        booking.status = status;

        // Update payment status if booking is confirmed
        if (status === 'confirmed' && booking.paymentStatus === 'pending') {
            booking.paymentStatus = 'paid';
        }

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Booking status updated successfully',
            data: booking,
        });

    } catch (error) {
        console.error('Error updating booking status (admin):', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update booking status',
            error: error.message,
        });
    }
};

// Get booking stats (Admin only)
export const getBookingStatsAdmin = async (req, res) => {
    try {
        const stats = await LabTestBooking.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalRevenue: { $sum: '$totalAmount' },
                },
            },
        ]);

        const totalBookings = await LabTestBooking.countDocuments();
        const todayBookings = await LabTestBooking.countDocuments({
            createdAt: {
                $gte: new Date(new Date().setHours(0, 0, 0, 0)),
            },
        });

        const formattedStats = {
            total: totalBookings,
            today: todayBookings,
            pending: 0,
            confirmed: 0,
            completed: 0,
            cancelled: 0,
            totalRevenue: 0,
        };

        stats.forEach(stat => {
            formattedStats[stat._id] = stat.count;
            formattedStats.totalRevenue += stat.totalRevenue;
        });

        res.status(200).json({
            success: true,
            data: formattedStats,
        });

    } catch (error) {
        console.error('Error fetching booking stats (admin):', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch booking statistics',
            error: error.message,
        });
    }
};

export default {
    getAllBookingsAdmin,
    updateBookingStatusAdmin,
    getBookingStatsAdmin,
};