const jwt = require('jsonwebtoken');

// Sets up Socket.IO with JWT-authenticated connections and
// role/user-specific rooms so events only reach the right clients.
const initSocket = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication error'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const { id, role } = socket.user;
    console.log(`Socket connected: user=${id} role=${role}`);

    // Join role + personal rooms
    if (role === 'admin') socket.join('admins');
    if (role === 'agent') socket.join(`agent:${id}`);
    if (role === 'customer') socket.join(`customer:${id}`);

    // Clients (customer or admin) join a specific order's room to watch
    // that delivery live on the map, without subscribing to everything.
    socket.on('order:watch', (orderId) => {
      if (orderId) socket.join(`order:${orderId}`);
    });

    socket.on('order:unwatch', (orderId) => {
      if (orderId) socket.leave(`order:${orderId}`);
    });

    socket.on('agent:locationUpdate', (data) => {
      // Broadcast agent's live location to relevant customer(s) and to
      // anyone watching that specific order's map (admin, customer, etc.)
      const payload = { agentId: id, lat: data.lat, lng: data.lng };
      if (data?.customerId) {
        io.to(`customer:${data.customerId}`).emit('agent:location', payload);
      }
      if (data?.orderId) {
        io.to(`order:${data.orderId}`).emit('agent:location', payload);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: user=${id}`);
    });
  });
};

module.exports = initSocket;
