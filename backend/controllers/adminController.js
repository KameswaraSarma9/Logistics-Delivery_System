const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Order = require('../models/Order');
const Agent = require('../models/Agent');
const Payment = require('../models/Payment');

// @desc  Get all users (with role filter, search, pagination)
// @route GET /api/admin/users
// @access Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 10 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.name = { $regex: search, $options: 'i' };

  const users = await User.find(filter)
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await User.countDocuments(filter);

  res.json({ users, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc  Activate / deactivate a user
// @route PUT /api/admin/users/:id/status
// @access Private/Admin
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ _id: user._id, isActive: user.isActive });
});

// @desc  Dashboard analytics: revenue, delivery success rate, counts
// @route GET /api/admin/analytics
// @access Private/Admin
const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const [totalOrders, deliveredOrders, cancelledOrders, totalAgents, totalCustomers] =
    await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: { $in: ['cancelled', 'rejected'] } }),
      Agent.countDocuments(),
      User.countDocuments({ role: 'customer' }),
    ]);

  const revenueAgg = await Payment.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const totalRevenue = revenueAgg[0]?.total || 0;

  const deliverySuccessRate =
    totalOrders > 0 ? Math.round((deliveredOrders / totalOrders) * 1000) / 10 : 0;

  // Orders per day for the last 7 days (for charting)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const dailyOrders = await Order.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
        revenue: { $sum: '$price' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    totalOrders,
    deliveredOrders,
    cancelledOrders,
    totalAgents,
    totalCustomers,
    totalRevenue,
    deliverySuccessRate,
    dailyOrders,
  });
});

module.exports = { getUsers, toggleUserStatus, getDashboardAnalytics };
