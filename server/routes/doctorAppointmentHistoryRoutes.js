import express from 'express';
import { doctorAppointmentHistoryController } from '../controllers/doctorAppointmentHistoryController.js';
import { protect } from '../middleware/doctor-authmiddleware.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(protect);

// Create or update appointment history
router.post('/history', doctorAppointmentHistoryController.createOrUpdateHistory);

// Complete appointment and move to history
router.post('/complete-appointment', doctorAppointmentHistoryController.completeAppointment);

// Add call history
router.post('/history/call', doctorAppointmentHistoryController.addCallHistory);

// Add message history
router.post('/history/message', doctorAppointmentHistoryController.addMessageHistory);

// Get appointment history by appointment ID
router.get('/history/appointment/:appointmentId', doctorAppointmentHistoryController.getAppointmentHistory);

// Get all appointment history for a doctor
router.get('/history', doctorAppointmentHistoryController.getDoctorHistory);

// Update prescription in history
router.put('/history/:appointmentId/prescription', doctorAppointmentHistoryController.updatePrescription);

export default router;