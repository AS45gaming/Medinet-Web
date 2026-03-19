
// routes/patientRoutes.js
import express from 'express';
import { patientController } from '../controllers/patient-Controller.js';
import { authMiddleware, restrictToVerified } from '../middleware/Patient-authMiddleware.js';
import AuditService from '../services/auditService.js';

const router = express.Router();

// Add request timing for audit logging
router.use((req, res, next) => {
    req.startTime = Date.now();
    next();
});

// Public routes
router.post('/register', patientController.registerPatient);
router.post('/verify-otp', patientController.verifyOtp);
router.post('/resend-otp', patientController.resendOtp);
router.post('/login', AuditService.auditAuth('LOGIN'), patientController.loginPatient);
router.post('/google-login', AuditService.auditAuth('LOGIN'), patientController.googleLogin);
router.post('/facebook-login', AuditService.auditAuth('LOGIN'), patientController.facebookLogin);
router.post('/forgot-password', patientController.forgotPassword);
router.post('/reset-password', patientController.resetPassword);

// Protected routes (require authentication)
router.post('/logout', authMiddleware, AuditService.auditAuth('LOGOUT'), patientController.logout);
router.get('/profile', authMiddleware, patientController.getPatientProfile);
router.put('/profile', authMiddleware, AuditService.auditAction('UPDATE'), patientController.updatePatientProfile);

// Additional routes for enhanced functionality (TODO: implement these controllers)
// router.get('/medical-history', authMiddleware, patientController.getMedicalHistory);
// router.post('/medical-history', authMiddleware, patientController.addMedicalRecord);
// router.get('/appointments', authMiddleware, patientController.getAppointments);
// router.get('/emergency-contact', authMiddleware, patientController.getEmergencyContact);
// router.put('/emergency-contact', authMiddleware, patientController.updateEmergencyContact);

// Admin/superuser routes (if needed)
// router.get('/all', authMiddleware, restrictToVerified, patientController.getAllPatients); // Only for verified users with admin role

export default router;