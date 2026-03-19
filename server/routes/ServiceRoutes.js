import express from 'express';
import {
  register,
  login,
  logout,
  verifyToken,
  getProfile,
  getDashboardData,
} from '../controllers/serviceProvider-Controller.js';
import { serviceProviderAuth } from '../middleware/serviceProvider-authMIddleware.js';
import upload from '../middleware/upload.js';
import multer from 'multer';
import AuditService from '../services/auditService.js';

const router = express.Router();

// Add request timing for audit logging
router.use((req, res, next) => {
  req.startTime = Date.now();
  next();
});

// ─────────────────────────────────────────────────────────
// Public Routes
// ─────────────────────────────────────────────────────────

// Register route with file upload
router.post('/register', (req, res, next) => {
  upload.single('registrationProof')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: `File upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    next();
  });
}, register);

// Login
router.post('/login', AuditService.auditAuth('LOGIN'), login);

// Logout
router.post('/logout', serviceProviderAuth, AuditService.auditAuth('LOGOUT'), logout);

// ─────────────────────────────────────────────────────────
// Protected Routes (require valid JWT)
// ─────────────────────────────────────────────────────────

// Get provider profile
router.get('/profile', serviceProviderAuth, getProfile);

// Get dashboard data (used by all dashboards on page load/refresh)
router.get('/dashboard', serviceProviderAuth, getDashboardData);

// Legacy profile route (backward compatibility)
router.get('/profile-legacy', verifyToken, getProfile);

export default router;