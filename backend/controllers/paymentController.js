const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Hotel = require('../models/Hotel');
const CommissionLedger = require('../models/CommissionLedger');
const { calcCommission, COMMISSION_RATE } = require('../utils/commission');

// @desc    Create demo payment order
// @route   POST /api/payments/create-order
// @access  Private
exports.createPaymentOrder = async (req, res) => {
  try {
    const { bookingId, amount, method, cardDetails, upiDetails, bankDetails, walletDetails } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const orderId = 'order_DEMO' + crypto.randomBytes(8).toString('hex').toUpperCase();
    const paymentId = 'pay_DEMO' + crypto.randomBytes(8).toString('hex').toUpperCase();

    const signature = crypto
      .createHmac('sha256', 'demo_secret')
      .update(orderId + '|' + paymentId)
      .digest('hex');

    // Prepare payment details based on method
    const paymentDetails = {
      bookingId,
      userId: req.user._id,
      hotelId: booking.hotelId,
      orderId,
      paymentId,
      amount,
      method: method || 'unknown',
      status: 'created',
      transactionTime: new Date()
    };

    // Add card details if provided
    if (method === 'card' && cardDetails) {
      paymentDetails.cardType = cardDetails.cardType || 'Debit Card';
      paymentDetails.cardNetwork = cardDetails.cardNetwork || 'Visa';
      paymentDetails.cardLast4 = cardDetails.cardLast4 || paymentId.slice(-4);
    }

    // Add UPI details if provided
    if (method === 'upi' && upiDetails) {
      paymentDetails.upiId = upiDetails.upiId || `user@upi`;
    }

    // Add bank details if provided
    if (method === 'netbanking' && bankDetails) {
      paymentDetails.bankName = bankDetails.bankName || 'HDFC Bank';
    }

    // Add wallet details if provided
    if (method === 'wallet' && walletDetails) {
      paymentDetails.walletName = walletDetails.walletName || 'Paytm';
    }

    // Create Payment record with all details
    await Payment.create(paymentDetails);

    booking.razorpayOrderId = orderId;
    await booking.save();

    res.json({ success: true, orderId, paymentId, signature, amount: Math.round(amount * 100), currency: 'INR', keyId: 'rzp_test_demo' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Payment initialization failed', error: error.message });
  }
};

// @desc    Verify demo payment & mark Payment as paid
// @route   POST /api/payments/verify
// @access  Private
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId, paymentMethod, cardDetails, upiDetails, bankDetails, walletDetails } = req.body;

    const expectedSignature = crypto
      .createHmac('sha256', 'demo_secret')
      .update(razorpayOrderId + '|' + razorpayPaymentId)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      await Payment.findOneAndUpdate({ orderId: razorpayOrderId }, { status: 'failed' });
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.paymentStatus = 'paid';
    booking.razorpayPaymentId = razorpayPaymentId;
    booking.razorpaySignature = razorpaySignature;
    await booking.save();

    // Prepare payment update data
    const paymentUpdateData = { 
      status: 'paid', 
      paymentId: razorpayPaymentId, 
      paidAt: new Date(),
      transactionTime: new Date()
    };

    // Add method details if provided
    if (paymentMethod) {
      paymentUpdateData.method = paymentMethod;
    }

    // Add card details if provided
    if (paymentMethod === 'card' && cardDetails) {
      paymentUpdateData.cardType = cardDetails.cardType || 'Debit Card';
      paymentUpdateData.cardNetwork = cardDetails.cardNetwork || 'Visa';
      paymentUpdateData.cardLast4 = cardDetails.cardLast4 || razorpayPaymentId.slice(-4);
    }

    // Add UPI details if provided
    if (paymentMethod === 'upi' && upiDetails) {
      paymentUpdateData.upiId = upiDetails.upiId || 'user@upi';
    }

    // Add bank details if provided
    if (paymentMethod === 'netbanking' && bankDetails) {
      paymentUpdateData.bankName = bankDetails.bankName || 'HDFC Bank';
    }

    // Add wallet details if provided
    if (paymentMethod === 'wallet' && walletDetails) {
      paymentUpdateData.walletName = walletDetails.walletName || 'Paytm';
    }

    // Update Payment record to paid
    const paymentRecord = await Payment.findOneAndUpdate(
      { orderId: razorpayOrderId },
      paymentUpdateData,
      { new: true }
    );

    // Create commission ledger entry (handle cancelled bookings based on refund)
    if (paymentRecord && booking.bookingStatus !== 'cancelled') {
      try {
        const hotel = await Hotel.findById(booking.hotelId);
        const originalPrice   = booking.originalPrice || paymentRecord.amount;
        const discountAmount  = booking.discountApplied || 0;
        const finalPaidAmount = paymentRecord.amount;
        const { commissionAmount, hotelEarnings, platformRevenue } = calcCommission({
          originalPrice, discountAmount, finalPaidAmount, refundType: 'none'
        });
        await CommissionLedger.create({
          bookingId:        booking._id,
          paymentId:        paymentRecord._id,
          hotelId:          booking.hotelId,
          partnerId:        hotel.ownerId,
          userId:           booking.userId,
          originalPrice,
          discountAmount,
          finalPaidAmount,
          commissionRate:   COMMISSION_RATE,
          commissionAmount,
          hotelEarnings,
          platformRevenue,
          couponCode:       booking.couponCode || null,
          paymentStatus:    'pending'
        });
      } catch (e) {
        console.error('Commission ledger creation failed:', e.message);
      }
    }

    res.json({ success: true, message: 'Payment verified successfully', booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Payment verification failed', error: error.message });
  }
};

// @desc    Get payments for logged-in user
// @route   GET /api/payments/my-payments
// @access  Private
exports.getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate('bookingId', 'checkIn checkOut bookingStatus paymentStatus refundAmount refundType originalPrice discountApplied')
      .populate('hotelId', 'name location images')
      .sort({ createdAt: -1 });

    // Sync payment status with booking's actual paymentStatus
    const normalizedPayments = payments.map(p => {
      const obj = p.toObject();
      const bookingPayStatus = p.bookingId?.paymentStatus;
      const bookingRefund = p.bookingId?.refundAmount || 0;
      if (bookingPayStatus === 'refunded' && bookingRefund === obj.amount) {
        obj.status = 'refunded';
        obj.refundAmount = bookingRefund;
      } else if (bookingPayStatus === 'refunded' && bookingRefund < obj.amount && bookingRefund > 0) {
        obj.status = 'partial_refund';
        obj.refundAmount = bookingRefund;
      }
      // Include payment method details
      obj.cardType = p.cardType;
      obj.cardNetwork = p.cardNetwork;
      obj.cardLast4 = p.cardLast4;
      obj.bankName = p.bankName;
      obj.upiId = p.upiId;
      obj.walletName = p.walletName;
      return obj;
    });

    // Also include old bookings that have paymentStatus 'paid' but no Payment record
    const paymentBookingIds = new Set(payments.map(p => p.bookingId?._id?.toString()));
    const oldBookings = await Booking.find({
      userId: req.user._id,
      paymentStatus: { $in: ['paid', 'refunded'] },
      _id: { $nin: [...paymentBookingIds] }
    }).populate('hotelId', 'name location images');

    const syntheticPayments = oldBookings.map(b => {
      const isPartial = b.refundType === 'partial';
      const isFull    = b.refundType === 'full';
      return {
        _id: 'booking_' + b._id,
        bookingId: { _id: b._id, checkIn: b.checkIn, checkOut: b.checkOut, bookingStatus: b.bookingStatus },
        hotelId: b.hotelId,
        orderId: b.razorpayOrderId || 'order_legacy',
        paymentId: b.razorpayPaymentId || null,
        amount: b.totalPrice,
        currency: 'INR',
        method: 'unknown',
        status: isFull ? 'refunded' : isPartial ? 'partial_refund' : 'paid',
        refundAmount: b.refundAmount || 0,
        createdAt: b.createdAt,
        paidAt: b.createdAt
      };
    });

    res.json({ success: true, payments: [...normalizedPayments, ...syntheticPayments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/payments/partner-payments
// @access  Private (Partner)
exports.getPartnerPayments = async (req, res) => {
  try {
    const hotels = await Hotel.find({ ownerId: req.user._id });
    const hotelIds = hotels.map(h => h._id);

    const payments = await Payment.find({ hotelId: { $in: hotelIds } })
      .populate('bookingId', 'checkIn checkOut bookingStatus paymentStatus refundAmount refundType originalPrice discountApplied')
      .populate('hotelId', 'name location images')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    // Sync payment status with booking's actual paymentStatus
    const normalizedPayments = payments.map(p => {
      const obj = p.toObject();
      const bookingPayStatus = p.bookingId?.paymentStatus;
      const bookingRefund = p.bookingId?.refundAmount || 0;
      if (bookingPayStatus === 'refunded' && bookingRefund === obj.amount) {
        obj.status = 'refunded'; obj.refundAmount = bookingRefund;
      } else if (bookingPayStatus === 'refunded' && bookingRefund < obj.amount && bookingRefund > 0) {
        obj.status = 'partial_refund'; obj.refundAmount = bookingRefund;
      }
      // Include payment method details
      obj.cardType = p.cardType;
      obj.cardNetwork = p.cardNetwork;
      obj.cardLast4 = p.cardLast4;
      obj.bankName = p.bankName;
      obj.upiId = p.upiId;
      obj.walletName = p.walletName;
      return obj;
    });

    const paymentBookingIds = new Set(payments.map(p => p.bookingId?._id?.toString()));
    const oldBookings = await Booking.find({
      hotelId: { $in: hotelIds },
      paymentStatus: { $in: ['paid', 'refunded'] },
      _id: { $nin: [...paymentBookingIds] }
    }).populate('hotelId', 'name location images').populate('userId', 'name email');

    const syntheticPayments = oldBookings.map(b => {
      const isPartial = b.refundType === 'partial';
      const isFull    = b.refundType === 'full';
      return {
        _id: 'booking_' + b._id,
        bookingId: { _id: b._id, checkIn: b.checkIn, checkOut: b.checkOut, bookingStatus: b.bookingStatus },
        hotelId: b.hotelId, userId: b.userId,
        orderId: b.razorpayOrderId || 'order_legacy',
        paymentId: b.razorpayPaymentId || null,
        amount: b.totalPrice, currency: 'INR', method: 'unknown',
        status: isFull ? 'refunded' : isPartial ? 'partial_refund' : 'paid',
        refundAmount: b.refundAmount || 0,
        createdAt: b.createdAt, paidAt: b.createdAt
      };
    });

    res.json({ success: true, payments: [...normalizedPayments, ...syntheticPayments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all payments (Admin)
// @route   GET /api/payments/all
// @access  Private (Admin)
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('bookingId', 'checkIn checkOut bookingStatus paymentStatus refundAmount refundType originalPrice discountApplied')
      .populate('hotelId', 'name location')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    // Sync payment status with booking's actual paymentStatus and include payment details
    const normalizedPayments = payments.map(p => {
      const obj = p.toObject();
      const bookingPayStatus = p.bookingId?.paymentStatus;
      const bookingRefund = p.bookingId?.refundAmount || 0;
      if (bookingPayStatus === 'refunded' && bookingRefund === obj.amount) {
        obj.status = 'refunded'; obj.refundAmount = bookingRefund;
      } else if (bookingPayStatus === 'refunded' && bookingRefund < obj.amount && bookingRefund > 0) {
        obj.status = 'partial_refund'; obj.refundAmount = bookingRefund;
      }
      // Include payment method details
      obj.cardType = p.cardType;
      obj.cardNetwork = p.cardNetwork;
      obj.cardLast4 = p.cardLast4;
      obj.bankName = p.bankName;
      obj.upiId = p.upiId;
      obj.walletName = p.walletName;
      return obj;
    });

    const paymentBookingIds = new Set(payments.map(p => p.bookingId?._id?.toString()));
    const oldBookings = await Booking.find({
      paymentStatus: { $in: ['paid', 'refunded'] },
      _id: { $nin: [...paymentBookingIds] }
    }).populate('hotelId', 'name location').populate('userId', 'name email');

    const syntheticPayments = oldBookings.map(b => {
      const isPartial = b.refundType === 'partial';
      const isFull    = b.refundType === 'full';
      return {
        _id: 'booking_' + b._id,
        bookingId: { _id: b._id, checkIn: b.checkIn, checkOut: b.checkOut, bookingStatus: b.bookingStatus },
        hotelId: b.hotelId, userId: b.userId,
        orderId: b.razorpayOrderId || 'order_legacy',
        paymentId: b.razorpayPaymentId || null,
        amount: b.totalPrice, currency: 'INR', method: 'unknown',
        status: isFull ? 'refunded' : isPartial ? 'partial_refund' : 'paid',
        refundAmount: b.refundAmount || 0,
        createdAt: b.createdAt, paidAt: b.createdAt
      };
    });

    res.json({ success: true, payments: [...normalizedPayments, ...syntheticPayments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get key
// @route   GET /api/payments/key
// @access  Public
exports.getKey = async (req, res) => {
  res.json({ success: true, keyId: 'rzp_test_demo' });
};
