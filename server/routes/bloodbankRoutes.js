import express from 'express';
import * as bloodbankController from '../controllers/bloodbank-controllers.js';
import {
  validateBloodType,
  validateUrgency,
  validatePhone,
  validateEmail,
  validateUnitsRequired,
  bloodRequestRateLimit,
  acceptRequestRateLimit,
} from '../middleware/bloodbank-middleware.js';

const router = express.Router();

// ============================================
// PUBLIC ROUTES (No authentication required)
// ============================================

// Get all blood requests (with filters)
// Query params: bloodType, urgency, status, location, limit
router.get('/requests', bloodbankController.getBloodRequests);

// Get single blood request by ID or requestId
router.get('/requests/:id', bloodbankController.getBloodRequestById);

// Search blood requests
// Query params: query (searches in patientName, hospital, bloodType, location)
router.get('/search', bloodbankController.searchBloodRequests);

// Get blood bank statistics
router.get('/statistics', bloodbankController.getStatistics);

// Create blood request (with validation and rate limiting)
router.post(
  '/requests',
  bloodRequestRateLimit,
  validateBloodType,
  validateUrgency,
  validatePhone,
  validateEmail,
  validateUnitsRequired,
  bloodbankController.createBloodRequest,
);

// Accept blood request (donor responds)
// Body: donorName, donorEmail, donorPhone, donorBloodType, message
router.post(
  '/requests/:id/accept',
  acceptRequestRateLimit,
  bloodbankController.acceptBloodRequest,
);

// Confirm donation (after successful donation)
// Body: donorId, notes
router.post('/requests/:id/confirm', bloodbankController.confirmDonation);

// Cancel blood request
// Body: reason
router.patch('/requests/:id/cancel', bloodbankController.cancelBloodRequest);

// ============================================
// PROTECTED ROUTES (Uncomment when auth is ready)
// ============================================
// router.get('/my-requests', authMiddleware, bloodbankController.getUserBloodRequests);
// router.get('/my-donations', authMiddleware, bloodbankController.getUserDonations);

// Health check for blood bank service
router.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'Blood Bank API',
    status: 'operational',
    timestamp: new Date().toISOString(),
  });
});

export default router;