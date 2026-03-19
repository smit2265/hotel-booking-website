const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Hotel = require('../models/Hotel');

// @desc    Create demo payment order
// @route   POST /api/payments/create-order
// @access  Private
exports.createPaymentOrder = async (req, res) => {
  try {
    const { bookingId, amount, method } = req.body;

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

    // Create Payment record
    await Payment.create({
      bookingId,
      userId: req.user._id,
      hotelId: booking.hotelId,
      orderId,
      paymentId,
      amount,
      method: method || 'unknown',
      status: 'created'
    });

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
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId } = req.body;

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

    // Update Payment record to paid
    await Payment.findOneAndUpdate(
      { orderId: razorpayOrderId },
      { status: 'paid', paymentId: razorpayPaymentId, paidAt: new Date() }
    );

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
      .populate('bookingId', 'checkIn checkOut bookingStatus')
      .populate('hotelId', 'name location images')
      .sort({ createdAt: -1 });

    res.json({ success: true, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payments for partner's hotels
// @route   GET /api/payments/partner-payments
// @access  Private (Partner)
exports.getPartnerPayments = async (req, res) => {
  try {
    const hotels = await Hotel.find({ ownerId: req.user._id });
    const hotelIds = hotels.map(h => h._id);

    const payments = await Payment.find({ hotelId: { $in: hotelIds } })
      .populate('bookingId', 'checkIn checkOut bookingStatus')
      .populate('hotelId', 'name location images')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, payments });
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
      .populate('bookingId', 'checkIn checkOut bookingStatus')
      .populate('hotelId', 'name location')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, payments });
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
