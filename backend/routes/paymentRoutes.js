const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyRazorpayPayment,
  createStripePaymentIntent,
  getPaymentByOrder,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/razorpay/create', protect, authorize('customer'), createRazorpayOrder);
router.post('/razorpay/verify', protect, authorize('customer'), verifyRazorpayPayment);
router.post('/stripe/create', protect, authorize('customer'), createStripePaymentIntent);
router.get('/order/:orderId', protect, getPaymentByOrder);

module.exports = router;
