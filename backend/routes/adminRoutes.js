const express = require('express');
const router = express.Router();
const {
  getUsers,
  toggleUserStatus,
  getDashboardAnalytics,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/users', getUsers);
router.put('/users/:id/status', toggleUserStatus);
router.get('/analytics', getDashboardAnalytics);

module.exports = router;
