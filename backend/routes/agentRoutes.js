const express = require('express');
const router = express.Router();
const {
  getAgents,
  getMyAgentProfile,
  updateMyAgentProfile,
  updateLocation,
  updateStatus,
  getMyEarnings,
  getOptimizedRoute,
} = require('../controllers/agentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('admin'), getAgents);
router.get('/me', protect, authorize('agent'), getMyAgentProfile);
router.put('/me', protect, authorize('agent'), updateMyAgentProfile);
router.put('/location', protect, authorize('agent'), updateLocation);
router.put('/status', protect, authorize('agent'), updateStatus);
router.get('/earnings', protect, authorize('agent'), getMyEarnings);
router.get('/route', protect, authorize('agent'), getOptimizedRoute);

module.exports = router;
