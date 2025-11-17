// const express = require('express');
// const router = express.Router();
// const { createPaymentIntent, confirmPayment, getPaymentStatus } = require('../controllers/paymentController');
// const { authenticateToken } = require('../middleware/auth');

// router.post('/intent', authenticateToken, createPaymentIntent);
// router.post('/confirm', authenticateToken, confirmPayment);
// router.get('/status/:orderId', authenticateToken, getPaymentStatus);

// module.exports = router;

const express = require('express');
const router = express.Router();
const {
  createPaymentIntent,
  confirmPayment,
  getPaymentStatus,
  getUserPayments,
  handlePaymentFailure,
  getPaymentStats
} = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Payment Statistics
router.get('/stats', getPaymentStats);

// Payment Operations
router.post('/create-intent', createPaymentIntent);    // Create payment intent
router.post('/confirm', confirmPayment);               // Confirm payment
router.post('/failure', handlePaymentFailure);        // Handle payment failure
router.get('/', getUserPayments);                      // Get all user payments with pagination
router.get('/order/:orderId', getPaymentStatus);      // Get payment status for specific order

module.exports = router;

/**
 * Payment API Endpoints:
 * 
 * POST   /api/payments/create-intent  - Create payment intent for order
 * POST   /api/payments/confirm        - Confirm successful payment
 * POST   /api/payments/failure        - Handle payment failure
 * GET    /api/payments                - Get all user payments (with pagination)
 * GET    /api/payments/order/:orderId - Get payment status for specific order
 * GET    /api/payments/stats          - Get payment statistics for user
 */