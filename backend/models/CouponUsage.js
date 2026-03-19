const mongoose = require('mongoose');

const couponUsageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  couponId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon',
    required: true
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  discountApplied: {
    type: Number,
    required: true
  },
  usedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure unique user-coupon combinations
couponUsageSchema.index({ userId: 1, couponId: 1 }, { unique: true });

module.exports = mongoose.model('CouponUsage', couponUsageSchema);
