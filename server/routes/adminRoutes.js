import express from 'express';
import {
  adminLogin,
  getAdminProfile,
  createAdmin,
  getAllAdmins,
  adminLogout
} from '../controllers/admin-controller.js';
import {
  authenticateAdmin,
  checkAdminRole
} from '../middleware/admin-middleware.js';

import AuditService from '../services/auditService.js';

const router = express.Router();

// Add request timing for audit logging
router.use((req, res, next) => {
  req.startTime = Date.now();
  next();
});

// Public routes
router.post('/login', AuditService.auditAuth('LOGIN'), adminLogin);

// Protected routes (require authentication)
router.get('/profile', authenticateAdmin, getAdminProfile);
router.post('/logout', authenticateAdmin, AuditService.auditAuth('LOGOUT'), adminLogout);

// Super admin only routes
router.post('/create', authenticateAdmin, checkAdminRole(['super_admin']), AuditService.auditAction('CREATE'), createAdmin);
router.get('/all', authenticateAdmin, checkAdminRole(['super_admin']), getAllAdmins);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Admin routes are working',
    timestamp: new Date().toISOString()
  });
});

export default router;