const asyncHandler = require('express-async-handler');
const Razorpay = require('razorpay');
const Stripe = require('stripe');
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const generateInvoice = require('../utils/generateInvoice');

const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

const stripe = process.env.STRIPE_SECRET_KEY ? Stripe(process.env.STRIPE_SECRET_KEY) : null;

// @desc  Create a Razorpay order for payment
// @route POST /api/payments/razorpay/create
// @access Private/Customer
const createRazorpayOrder = asyncHandler(async (req, res) => {
  if (!razorpay) {
    res.status(500);
    throw new Error('Razorpay is not configured. Add keys to .env');
  }

  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const razorpayOrder = await razorpay.orders.create({
    amount: order.price * 100, // paise
    currency: 'INR',
    receipt: `receipt_${order._id}`,
  });

  const payment = await Payment.create({
    order: order._id,
    customer: req.user._id,
    amount: order.price,
    provider: 'razorpay',
    providerOrderId: razorpayOrder.id,
  });

  res.status(201).json({ razorpayOrder, paymentId: payment._id });
});

// @desc  Verify Razorpay payment signature and mark as paid
// @route POST /api/payments/razorpay/verify
// @access Private/Customer
const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const crypto = require('crypto');
  const { paymentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (generatedSignature !== razorpay_signature) {
    res.status(400);
    throw new Error('Payment verification failed');
  }

  const payment = await Payment.findById(paymentId);
  payment.paymentStatus = 'paid';
  payment.providerPaymentId = razorpay_payment_id;

  const order = await Order.findById(payment.order);
  const invoiceUrl = await generateInvoice(order, payment);
  payment.invoiceUrl = invoiceUrl;
  await payment.save();

  res.json({ success: true, payment });
});

// @desc  Create a Stripe payment intent
// @route POST /api/payments/stripe/create
// @access Private/Customer
const createStripePaymentIntent = asyncHandler(async (req, res) => {
  if (!stripe) {
    res.status(500);
    throw new Error('Stripe is not configured. Add STRIPE_SECRET_KEY to .env');
  }

  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: order.price * 100,
    currency: 'inr',
    metadata: { orderId: order._id.toString() },
  });

  const payment = await Payment.create({
    order: order._id,
    customer: req.user._id,
    amount: order.price,
    provider: 'stripe',
    providerOrderId: paymentIntent.id,
  });

  res.status(201).json({ clientSecret: paymentIntent.client_secret, paymentId: payment._id });
});

// @desc  Get payment/invoice details for an order
// @route GET /api/payments/order/:orderId
// @access Private
const getPaymentByOrder = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ order: req.params.orderId });
  if (!payment) {
    res.status(404);
    throw new Error('Payment not found for this order');
  }
  res.json(payment);
});

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
  createStripePaymentIntent,
  getPaymentByOrder,
};
