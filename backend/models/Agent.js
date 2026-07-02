const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    vehicle: {
      type: { type: String, enum: ['bike', 'scooter', 'van', 'truck'], default: 'bike' },
      number: { type: String, default: '' },
    },
    phone: { type: String, default: '' },
    availability: { type: Boolean, default: true },
    currentLocation: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    totalDeliveries: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    rating: { type: Number, default: 5, min: 0, max: 5 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Agent', agentSchema);
