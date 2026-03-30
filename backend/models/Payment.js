const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  hotelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: true
  },
  orderId: {
    type: String,
    required: true
  },
  paymentId: {
    type: String,
    default: null
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  method: {
    type: String,
    enum: ['card', 'upi', 'netbanking', 'wallet', 'unknown'],
    default: 'unknown'
  },
  // Payment details for realistic billing
  cardType: {
    type: String,
    enum: ['Credit Card', 'Debit Card', 'Prepaid Card', null],
    default: null
  },
  cardNetwork: {
    type: String,
    enum: ['Visa', 'Mastercard', 'RuPay', 'American Express', 'Discover', null],
    default: null
  },
  cardLast4: {
    type: String,
    default: null
  },
  bankName: {
    type: String,
    default: null
  },
  upiId: {
    type: String,
    default: null
  },
  walletName: {
    type: String,
    default: null
  },
  // Transaction details
  transactionTime: {
    type: Date,
    default: null
  },
  gateway: {
    type: String,
    default: 'Razorpay'
  },
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  status: {
    type: String,
    enum: ['created', 'paid', 'failed', 'refunded', 'partial_refund'],
    default: 'created'
  },
  refundAmount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  paidAt: {
    type: Date,
    default: null
  }
});

module.exports = mongoose.model('Payment', paymentSchema);
