const mongoose = require('mongoose');

const payoutRequestSchema = new mongoose.Schema({
  partnerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason:      { type: String, required: true },
  amount:      { type: Number, required: true },
  status:      { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  adminNote:   { type: String, default: '' },
  createdAt:   { type: Date, default: Date.now },
  resolvedAt:  { type: Date, default: null }
});

module.exports = mongoose.model('PayoutRequest', payoutRequestSchema);
