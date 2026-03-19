import express from 'express';
import { doctorAppointmentHistoryController } from '../controllers/doctorAppointmentHistoryController.js';
import { authMiddleware as patientProtect } from '../middleware/Patient-authMiddleware.js';

const router = express.Router();

// Apply patient authentication middleware to all routes
router.use(patientProtect);

// Get patient appointment history
router.get('/history', doctorAppointmentHistoryController.getPatientHistory);

// Get specific appointment history by appointment ID
router.get('/history/appointment/:appointmentId', doctorAppointmentHistoryController.getAppointmentHistory);

export default router;