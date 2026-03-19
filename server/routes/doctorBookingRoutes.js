import express from 'express';
import { doctorBookingController } from '../controllers/doctorBookingController.js';

const router = express.Router();

// Test endpoint to verify integration
router.get('/test', async (req, res) => {
    try {
        const Doctor = (await import('../models/Doctor.js')).default;
        const DoctorBooking = (await import('../models/DoctorBooking.js')).default;
        
        const doctorCount = await Doctor.countDocuments();
        const bookingCount = await DoctorBooking.countDocuments();
        
        res.json({
            success: true,
            message: 'Integration test successful',
            data: {
                doctors: doctorCount,
                bookings: bookingCount,
                endpoints: {
                    doctors: '/api/hospitaldoctors',
                    bookings: '/api/doctor-bookings',
                    createBooking: '/api/doctor-bookings/create',
                    doctorBookings: '/api/doctor-bookings/doctor/:doctorId'
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Integration test failed',
            error: error.message
        });
    }
});

// Create a new booking
router.post('/create', doctorBookingController.createBooking);

// Get all bookings for a specific doctor
router.get('/doctor/:doctorId', doctorBookingController.getDoctorBookings);

// Get doctor dashboard statistics
router.get('/doctor/:doctorId/stats', doctorBookingController.getDoctorDashboardStats);

// Get booking by ID
router.get('/:id', doctorBookingController.getBookingById);

// Get patient bookings by phone or email
router.get('/patient/bookings', doctorBookingController.getPatientBookings);

// Update booking status
router.patch('/:id/status', doctorBookingController.updateBookingStatus);

// Complete appointment and move to history
router.put('/:id/complete', doctorBookingController.completeAppointment);

// Get doctor's completed appointment history
router.get('/doctor/:doctorId/history', doctorBookingController.getDoctorHistory);

// Get available time slots for a doctor
router.get('/slots/available', doctorBookingController.getAvailableSlots);

export default router;