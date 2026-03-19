import express from 'express';
import { doctorController } from '../controllers/doctor-controller.js';
import { protect, authorize } from '../middleware/doctor-authmiddleware.js';
import AuditService from '../services/auditService.js';
const router = express.Router();

// Add request timing for audit logging
router.use((req, res, next) => {
    req.startTime = Date.now();
    next();
});

// Public Routes
router.post('/register', doctorController.registerDoctor);
router.post('/login', AuditService.auditAuth('LOGIN'), doctorController.loginDoctor);
router.post('/forgot-password', doctorController.forgotPassword);
router.post('/reset-password', doctorController.resetPassword);
router.get('/public/:id', doctorController.getPublicProfile);
router.get('/search', doctorController.searchDoctors);
router.get('/top-rated', doctorController.getTopRatedDoctors);
router.post('/getDoctorsBySpecialization/:specialization', doctorController.getDoctorsBySpecialization);
router.get('/public/doctor/:id', doctorController.getDoctorById);

// Protected Routes (Doctor only)
router.use(protect);

// Profile Management
router.get('/me', doctorController.getCurrentDoctor);
router.post('/logout', AuditService.auditAuth('LOGOUT'), doctorController.logoutDoctor);
router.put('/profile', AuditService.auditAction('UPDATE'), doctorController.updateProfile);

// Digital Signature Routes
router.put('/digital-signature', AuditService.auditAction('UPDATE'), doctorController.updateDigitalSignature);
router.get('/digital-signature', doctorController.getDigitalSignature);

// Header Section Routes
router.put('/header-section', AuditService.auditAction('UPDATE'), doctorController.updateHeaderSection);
router.get('/header-section', doctorController.getHeaderSection);

router.post('/education', doctorController.addEducation);
router.post('/certifications', doctorController.addCertification);
router.get('/stats', doctorController.getDoctorStats);

// Prescription Branding (Combined)
router.get('/prescription-branding', doctorController.getPrescriptionBranding);

// Admin Routes
router.use(authorize('admin'));

router.get('/', doctorController.getAllDoctors);

router.patch('/:id/approve', doctorController.approveDoctor);
router.patch('/:id/deactivate', doctorController.deactivateDoctor);

export default router;