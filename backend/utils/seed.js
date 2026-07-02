// Seeds the database with demo users (admin, agent, customer) so you can
// log in immediately without registering manually.
// Run with: npm run seed

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Agent = require('../models/Agent');

const seed = async () => {
  await connectDB();

  await User.deleteMany({ email: { $in: ['admin@demo.com', 'agent@demo.com', 'customer@demo.com'] } });
  await Agent.deleteMany({});

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'password123',
    role: 'admin',
  });

  const agentUser = await User.create({
    name: 'Agent User',
    email: 'agent@demo.com',
    password: 'password123',
    role: 'agent',
    phone: '9876543210',
  });

  await Agent.create({
    user: agentUser._id,
    phone: '9876543210',
    vehicle: { type: 'bike', number: 'TS09AB1234' },
    availability: true,
  });

  const customer = await User.create({
    name: 'Customer User',
    email: 'customer@demo.com',
    password: 'password123',
    role: 'customer',
  });

  console.log('Seed complete:');
  console.log('  Admin:    admin@demo.com / password123');
  console.log('  Agent:    agent@demo.com / password123');
  console.log('  Customer: customer@demo.com / password123');

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
