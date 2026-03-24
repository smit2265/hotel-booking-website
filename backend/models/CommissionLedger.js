const mongoose = require('mongoose');

const commissionLedgerSchema = new mongoose.Schema({
  bookingId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
  paymentId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', default: null },
  hotelId:          { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
  partnerId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalPrice:    { type: Number, required: true },
  discountAmount:   { type: Number, default: 0 },
  finalPaidAmount:  { type: Number, required: true },
  commissionRate:   { type: Number, default: 15 },
  commissionAmount: { type: Number, required: true },
  hotelEarnings:    { type: Number, required: true },
  platformRevenue:  { type: Number, required: true },
  couponCode:       { type: String, default: null },
  paymentStatus:    { type: String, enum: ['pending', 'paid_out', 'refunded'], default: 'pending' },
  payoutId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Payout', default: null },
  createdAt:        { type: Date, default: Date.now }
});

commissionLedgerSchema.index({ partnerId: 1, paymentStatus: 1 });
commissionLedgerSchema.index({ hotelId: 1 });
commissionLedgerSchema.index({ createdAt: -1 });

module.exports = mongoose.model('CommissionLedger', commissionLedgerSchema);
