import express from 'express';
import labTestBookingController from '../controllers/labTestBookingController.js';
import labTestBookingAdminController from '../controllers/labTestBookingAdminController.js';
import { authMiddleware } from '../middleware/Patient-authMiddleware.js';

const router = express.Router();

// ========== ADMIN ROUTES (No patient auth required) ==========
// Get all bookings (admin)
router.get('/admin/all', labTestBookingAdminController.getAllBookingsAdmin);

// Get booking stats (admin)
router.get('/admin/stats', labTestBookingAdminController.getBookingStatsAdmin);

// Update booking status (admin)
router.patch('/admin/:id/status', labTestBookingAdminController.updateBookingStatusAdmin);

// ========== PATIENT ROUTES (Require patient authentication) ==========
// Protect all patient routes - require authentication
router.use(authMiddleware);

// Create a new booking
router.post('/', labTestBookingController.createBooking);

// Get all bookings for authenticated patient
router.get('/', labTestBookingController.getPatientBookings);

// Get upcoming bookings
router.get('/upcoming', labTestBookingController.getUpcomingBookings);

// Get booking statistics
router.get('/stats', labTestBookingController.getBookingStats);

// Get available time slots
router.get('/available-slots', labTestBookingController.getAvailableTimeSlots);

// Get a specific booking by MongoDB ID
router.get('/:id', labTestBookingController.getBookingById);

// Get booking by booking ID
router.get('/booking/:bookingId', labTestBookingController.getBookingByBookingId);

// Cancel a booking
router.patch('/:id/cancel', labTestBookingController.cancelBooking);

// Reschedule a booking
router.patch('/:id/reschedule', labTestBookingController.rescheduleBooking);

// Update payment status (can be restricted to admin later)
router.patch('/:id/payment-status', labTestBookingController.updatePaymentStatus);

export default router;