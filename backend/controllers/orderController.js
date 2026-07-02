const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Agent = require('../models/Agent');
const { getDistanceAndEta, calculatePrice, findNearestAgent } = require('../utils/geoUtils');
const sendEmail = require('../utils/sendEmail');

// @desc  Create a new delivery order (customer)
// @route POST /api/orders
// @access Private/Customer
const createOrder = asyncHandler(async (req, res) => {
  const { pickup, drop, packageType, weightKg, notes } = req.body;

  if (!pickup?.address || !drop?.address || !packageType) {
    res.status(400);
    throw new Error('Pickup, drop and package type are required');
  }

  const { distanceKm, etaMinutes } = await getDistanceAndEta(pickup, drop);
  const price = calculatePrice(packageType, distanceKm, weightKg);

  const order = await Order.create({
    customer: req.user._id,
    pickup,
    drop,
    packageType,
    weightKg: weightKg || 1,
    notes: notes || '',
    distanceKm,
    etaMinutes,
    price,
  });

  const io = req.app.get('io');
  io.to('admins').emit('order:new', order);

  // Smart Dispatch: try to auto-assign the nearest available agent so
  // customers don't wait on manual admin assignment for every order.
  const availableAgents = await Agent.find({ availability: true });
  const { agent: nearestAgent, distanceKm: agentDistanceKm } = findNearestAgent(
    pickup,
    availableAgents
  );

  if (nearestAgent) {
    order.agent = nearestAgent._id;
    order.status = 'accepted';
    await order.save();

    io.to(`agent:${nearestAgent.user}`).emit('order:assigned', order);
    io.to('admins').emit('order:status', order);
    io.to(`order:${order._id}`).emit('order:status', order);
    console.log(
      `[dispatch] Auto-assigned order ${order._id} to agent ${nearestAgent._id}` +
        (agentDistanceKm != null ? ` (${agentDistanceKm.toFixed(1)}km away)` : '')
    );
  }

  res.status(201).json(order);
});

// @desc  Get orders for the logged-in customer
// @route GET /api/orders/my
// @access Private/Customer
const getMyOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { customer: req.user._id };
  if (status) filter.status = status;

  const orders = await Order.find(filter)
    .populate({ path: 'agent', populate: { path: 'user', select: 'name phone' } })
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Order.countDocuments(filter);

  res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc  Get orders assigned to logged-in agent
// @route GET /api/orders/agent
// @access Private/Agent
const getAgentOrders = asyncHandler(async (req, res) => {
  const agent = await Agent.findOne({ user: req.user._id });
  if (!agent) {
    res.status(404);
    throw new Error('Agent profile not found');
  }

  const { status, page = 1, limit = 10 } = req.query;
  const filter = { agent: agent._id };
  if (status) filter.status = status;

  const orders = await Order.find(filter)
    .populate('customer', 'name phone')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Order.countDocuments(filter);

  res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc  Get all orders (admin), with search & filters
// @route GET /api/orders
// @access Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 10 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  let query = Order.find(filter)
    .populate('customer', 'name email')
    .populate({ path: 'agent', populate: { path: 'user', select: 'name email' } })
    .sort('-createdAt');

  if (search) {
    // simple search on pickup/drop address
    query = query.or([
      { 'pickup.address': { $regex: search, $options: 'i' } },
      { 'drop.address': { $regex: search, $options: 'i' } },
    ]);
  }

  const orders = await query.skip((page - 1) * limit).limit(Number(limit));
  const total = await Order.countDocuments(filter);

  res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc  Assign an order to a delivery agent (admin)
// @route PUT /api/orders/:id/assign
// @access Private/Admin
const assignOrder = asyncHandler(async (req, res) => {
  const { agentId } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const agent = await Agent.findById(agentId);
  if (!agent) {
    res.status(404);
    throw new Error('Agent not found');
  }

  order.agent = agent._id;
  order.status = 'accepted';
  await order.save();

  const io = req.app.get('io');
  io.to(`agent:${agent.user}`).emit('order:assigned', order);
  io.to(`customer:${order.customer}`).emit('order:status', order);
  io.to(`order:${order._id}`).emit('order:status', order);

  res.json(order);
});

// @desc  Agent accepts or rejects an assigned order
// @route PUT /api/orders/:id/respond
// @access Private/Agent
const respondToOrder = asyncHandler(async (req, res) => {
  const { action } = req.body; // 'accept' | 'reject'
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = action === 'accept' ? 'accepted' : 'rejected';
  if (action === 'reject') order.agent = null;
  await order.save();

  const io = req.app.get('io');
  io.to(`customer:${order.customer}`).emit('order:status', order);
  io.to('admins').emit('order:status', order);
  io.to(`order:${order._id}`).emit('order:status', order);

  res.json(order);
});

// @desc  Update delivery status (picked_up / in_transit / delivered)
// @route PUT /api/orders/:id/status
// @access Private/Agent
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['picked_up', 'in_transit', 'delivered'];
  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error('Invalid status update');
  }

  const order = await Order.findById(req.params.id).populate('customer', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = status;
  await order.save();

  if (status === 'delivered') {
    const agent = await Agent.findById(order.agent);
    if (agent) {
      agent.totalDeliveries += 1;
      agent.totalEarnings += order.price * 0.8; // 80% goes to agent
      await agent.save();
    }
    sendEmail({
      to: order.customer.email,
      subject: 'Your order has been delivered!',
      html: `<p>Hi ${order.customer.name}, your order <b>${order._id}</b> was delivered successfully.</p>`,
    }).catch((e) => console.error('Email send failed:', e.message));
  }

  const io = req.app.get('io');
  io.to(`customer:${order.customer._id}`).emit('order:status', order);
  io.to('admins').emit('order:status', order);
  io.to(`order:${order._id}`).emit('order:status', order);

  res.json(order);
});

// @desc  Get single order details
// @route GET /api/orders/:id
// @access Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'name email phone')
    .populate({ path: 'agent', populate: { path: 'user', select: 'name phone' } });

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  res.json(order);
});

module.exports = {
  createOrder,
  getMyOrders,
  getAgentOrders,
  getAllOrders,
  assignOrder,
  respondToOrder,
  updateOrderStatus,
  getOrderById,
};
