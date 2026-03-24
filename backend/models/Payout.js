const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  partnerId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month:         { type: Number, required: true },   // 1-12
  year:          { type: Number, required: true },
  totalEarnings: { type: Number, required: true },
  ledgerIds:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'CommissionLedger' }],
  status:        { type: String, enum: ['pending', 'paid'], default: 'pending' },
  paidAt:        { type: Date, default: null },
  bankDetails:   {
    accountHolderName: String,
    accountNumber:     String,
    ifscCode:          String,
    bankName:          String,
    upiId:             String
  },
  createdAt:     { type: Date, default: Date.now }
});

payoutSchema.index({ partnerId: 1, year: -1, month: -1 });

module.exports = mongoose.model('Payout', payoutSchema);
