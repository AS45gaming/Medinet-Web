
import express from 'express';
import { appointmentController } from '../controllers/AppointmentBooking-controller.js';
import { protect } from '../middleware/doctor-authmiddleware.js';

const router = express.Router();

// --- PUBLIC ROUTES ---
router.post('/create', appointmentController.createAppointment);

// Patient appointments sync (Public by phone for demo parity)
router.get('/patient/:patientPhone', appointmentController.getPatientAppointments);

// Get by booking ID (Public)
router.get('/:bookingId', appointmentController.getAppointmentByBookingId);


// --- DOCTOR PROTECTED ROUTES ---
router.use(protect);

// Complete appointment and move to history
router.put('/:id/complete', appointmentController.completeAppointment);

// Get doctor's completed appointment history
router.get('/doctor/:doctorId/history', appointmentController.getDoctorHistory);

// Cancel appointment (Doctor/Staff action)
router.put('/:bookingId/cancel', appointmentController.cancelAppointment);

export default router;