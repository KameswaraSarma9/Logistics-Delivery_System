const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    address: { type: String, required: true },
    lat: { type: Number },
    lng: { type: Number },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent', default: null },
    pickup: { type: locationSchema, required: true },
    drop: { type: locationSchema, required: true },
    packageType: {
      type: String,
      enum: ['document', 'small', 'medium', 'large', 'fragile'],
      required: true,
    },
    weightKg: { type: Number, default: 1 },
    status: {
      type: String,
      enum: [
        'pending',
        'accepted',
        'rejected',
        'picked_up',
        'in_transit',
        'delivered',
        'cancelled',
      ],
      default: 'pending',
    },
    price: { type: Number, required: true },
    distanceKm: { type: Number, default: 0 },
    etaMinutes: { type: Number, default: 0 },
    statusHistory: [
      {
        status: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status });
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
