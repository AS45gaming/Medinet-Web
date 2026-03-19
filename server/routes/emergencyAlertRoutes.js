import express from 'express';
import {
  createEmergencyAlert,
  checkAlertEligibility,
  getAllEmergencyAlerts,
  getEmergencyAlertById,
  acceptEmergencyAlert,
  resolveEmergencyAlert,
  dismissEmergencyAlert,
  getPatientAlertHistory
} from '../controllers/emergency-alert-controller.js';
import {
  authenticateAdmin
} from '../middleware/admin-middleware.js';

const router = express.Router();

// Public routes (Patient side)
router.post('/create', createEmergencyAlert);
router.get('/check-eligibility/:patientId', checkAlertEligibility);
router.get('/patient-history/:patientId', getPatientAlertHistory);

// Admin protected routes
router.get('/admin/all', authenticateAdmin, getAllEmergencyAlerts);
router.get('/admin/:id', authenticateAdmin, getEmergencyAlertById);
router.put('/admin/:id/accept', authenticateAdmin, acceptEmergencyAlert);
router.put('/admin/:id/resolve', authenticateAdmin, resolveEmergencyAlert);
router.put('/admin/:id/dismiss', authenticateAdmin, dismissEmergencyAlert);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Emergency alert routes are working',
    timestamp: new Date().toISOString()
  });
});

export default router;




