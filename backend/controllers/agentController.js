const asyncHandler = require('express-async-handler');
const Agent = require('../models/Agent');
const Order = require('../models/Order');
const { optimizeRoute } = require('../utils/geoUtils');

// @desc  Get all agents (admin)
// @route GET /api/agents
// @access Private/Admin
const getAgents = asyncHandler(async (req, res) => {
  const { availability } = req.query;
  const filter = {};
  if (availability !== undefined) filter.availability = availability === 'true';

  const agents = await Agent.find(filter).populate('user', 'name email phone isActive');
  res.json(agents);
});

// @desc  Get logged-in agent's own profile
// @route GET /api/agents/me
// @access Private/Agent
const getMyAgentProfile = asyncHandler(async (req, res) => {
  const agent = await Agent.findOne({ user: req.user._id }).populate('user', 'name email phone');
  if (!agent) {
    res.status(404);
    throw new Error('Agent profile not found');
  }
  res.json(agent);
});

// @desc  Update agent availability / location
// @route PUT /api/agents/me
// @access Private/Agent
const updateMyAgentProfile = asyncHandler(async (req, res) => {
  const agent = await Agent.findOne({ user: req.user._id });
  if (!agent) {
    res.status(404);
    throw new Error('Agent profile not found');
  }

  const { availability, currentLocation, vehicle, phone } = req.body;
  if (availability !== undefined) agent.availability = availability;
  if (currentLocation) agent.currentLocation = currentLocation;
  if (vehicle) agent.vehicle = vehicle;
  if (phone) agent.phone = phone;

  await agent.save();
  res.json(agent);
});

// @desc  Push a live location update (called frequently while on a delivery)
// @route PUT /api/agents/location
// @access Private/Agent
const updateLocation = asyncHandler(async (req, res) => {
  const { lat, lng, orderId } = req.body;
  if (lat === undefined || lng === undefined) {
    res.status(400);
    throw new Error('lat and lng are required');
  }

  const agent = await Agent.findOneAndUpdate(
    { user: req.user._id },
    { currentLocation: { lat, lng } },
    { new: true }
  );

  if (!agent) {
    res.status(404);
    throw new Error('Agent profile not found');
  }

  const io = req.app.get('io');
  const payload = { agentId: req.user._id.toString(), lat, lng };
  if (orderId) io.to(`order:${orderId}`).emit('agent:location', payload);

  res.json({ success: true, currentLocation: agent.currentLocation });
});

// @desc  Toggle online/offline availability quickly (lightweight endpoint)
// @route PUT /api/agents/status
// @access Private/Agent
const updateStatus = asyncHandler(async (req, res) => {
  const { availability } = req.body;
  const agent = await Agent.findOneAndUpdate(
    { user: req.user._id },
    { availability: !!availability },
    { new: true }
  );

  if (!agent) {
    res.status(404);
    throw new Error('Agent profile not found');
  }

  res.json({ success: true, availability: agent.availability });
});

// @desc  Get today's earnings summary for logged-in agent
// @route GET /api/agents/earnings
// @access Private/Agent
const getMyEarnings = asyncHandler(async (req, res) => {
  const agent = await Agent.findOne({ user: req.user._id });
  if (!agent) {
    res.status(404);
    throw new Error('Agent profile not found');
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const todaysOrders = await Order.find({
    agent: agent._id,
    status: 'delivered',
    updatedAt: { $gte: startOfDay },
  });

  const todaysEarnings = todaysOrders.reduce((sum, o) => sum + o.price * 0.8, 0);

  res.json({
    totalEarnings: agent.totalEarnings,
    todaysEarnings,
    totalDeliveries: agent.totalDeliveries,
    todaysDeliveries: todaysOrders.length,
  });
});

// @desc  Get an optimized route for the agent's currently active orders
// @route GET /api/agents/route
// @access Private/Agent
const getOptimizedRoute = asyncHandler(async (req, res) => {
  const agent = await Agent.findOne({ user: req.user._id });
  if (!agent) {
    res.status(404);
    throw new Error('Agent profile not found');
  }

  const activeOrders = await Order.find({
    agent: agent._id,
    status: { $in: ['accepted', 'picked_up', 'in_transit'] },
  });

  if (!activeOrders.length) {
    return res.json({ route: [] });
  }

  const stops = activeOrders.map((o) => ({
    orderId: o._id,
    address: o.drop.address,
    location: { lat: o.drop.lat, lng: o.drop.lng },
  }));

  const startLocation = agent.currentLocation?.lat
    ? agent.currentLocation
    : activeOrders[0].pickup;

  const route = optimizeRoute(startLocation, stops);
  res.json({ route });
});

module.exports = {
  getAgents,
  getMyAgentProfile,
  updateMyAgentProfile,
  updateLocation,
  updateStatus,
  getMyEarnings,
  getOptimizedRoute,
};
