import express from 'express';
import { 
  createOrder, 
  createPaymentIntent, 
  getOrderStatus,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getPatientOrders,
  getPatientOrderById
} from '../controllers/pharmacyOrder-controller.js';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/Patient-authMiddleware.js';

const router = express.Router();

// Test route to verify pharmacy routes are working
router.get('/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Pharmacy routes are working!',
    timestamp: new Date().toISOString()
  });
});

// Stripe routes (with optional auth - guest checkout allowed)
router.post('/payment-intents', optionalAuthMiddleware, createPaymentIntent);

// Razorpay routes (with optional auth - guest checkout allowed)
router.post('/create-razorpay-order', optionalAuthMiddleware, createRazorpayOrder);
router.post('/verify-payment', optionalAuthMiddleware, verifyRazorpayPayment);

// Order routes (with optional auth for guest checkout)
router.post('/orders', (req, res, next) => {
  console.log('🎯 POST /orders route hit!');
  console.log('📦 Request body:', req.body);
  console.log('🔑 Headers:', req.headers.authorization ? 'Token present' : 'No token');
  next();
}, optionalAuthMiddleware, createOrder);

// Patient-specific order routes (require authentication)
router.get('/orders', authMiddleware, getPatientOrders);
router.get('/orders/:id', authMiddleware, getPatientOrderById);

// Legacy route for backward compatibility
router.get('/order-status/:id', authMiddleware, getOrderStatus);

export default router;