const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getAgentOrders,
  getAllOrders,
  assignOrder,
  respondToOrder,
  updateOrderStatus,
  getOrderById,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('customer'), createOrder);
router.get('/my', protect, authorize('customer'), getMyOrders);
router.get('/agent', protect, authorize('agent'), getAgentOrders);
router.get('/', protect, authorize('admin'), getAllOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/assign', protect, authorize('admin'), assignOrder);
router.put('/:id/respond', protect, authorize('agent'), respondToOrder);
router.put('/:id/status', protect, authorize('agent'), updateOrderStatus);

module.exports = router;
