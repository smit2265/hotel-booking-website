
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Hotel = require('../models/Hotel');
const User = require('../models/User');
const Payment = require('../models/Payment');
const CommissionLedger = require('../models/CommissionLedger');
const { validateObjectId } = require('../middleware/auth');
const { sendBookingConfirmation, sendCancellationEmail } = require('../utils/email');
const { calcCommission, COMMISSION_RATE } = require('../utils/commission');

const serverError = (res, error) => res.status(500).json({
  success: false,
  message: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
});

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { hotelId, roomId, checkIn, checkOut, numberOfGuests, numberOfRooms, guestDetails, couponCode, discount, originalPrice, totalPrice } = req.body;

    if (!validateObjectId(roomId) || !validateObjectId(hotelId)) {
      return res.status(400).json({ success: false, message: 'Invalid hotel or room ID' });
    }

    // Check if room exists
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check if room is available
    if (!room.availability) {
      return res.status(400).json({
        success: false,
        message: 'Room is not available'
      });
    }

    // Calculate total price
    const hotel = await Hotel.findById(hotelId);
    const [checkInHour, checkInMin] = (hotel?.checkInTime || '10:00').split(':').map(Number);
    const [checkOutHour, checkOutMin] = (hotel?.checkOutTime || '09:00').split(':').map(Number);

    const checkInDate = new Date(checkIn);
    checkInDate.setHours(checkInHour, checkInMin, 0, 0);

    const checkOutDate = new Date(checkOut);
    checkOutDate.setHours(checkOutHour, checkOutMin, 0, 0);

    if (isNaN(checkInDate) || isNaN(checkOutDate)) {
      return res.status(400).json({ success: false, message: 'Invalid date format' });
    }

    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

    if (nights < 1) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    // Recalculate price server-side to prevent frontend manipulation
    const serverCalculatedPrice = room.price * nights * (numberOfRooms || 1);

    // Apply discount server-side only if coupon is present
    let finalTotalPrice = serverCalculatedPrice;
    if (couponCode && discount && discount > 0) {
      // Cap discount at server price to prevent negative totals
      const cappedDiscount = Math.min(Number(discount), serverCalculatedPrice);
      finalTotalPrice = serverCalculatedPrice - cappedDiscount;
    }

    // Check for conflicting bookings (only confirmed ones)
    const conflictingBookings = await Booking.find({
      roomId,
      bookingStatus: { $in: ['confirmed'] },
      $or: [
        { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } }
      ]
    });

    const bookedRooms = conflictingBookings.reduce((sum, b) => sum + b.numberOfRooms, 0);
    const totalAvailableRooms = (room.totalRooms || 1) - bookedRooms;

    if (totalAvailableRooms < numberOfRooms) {
      return res.status(400).json({
        success: false,
        message: `Only ${totalAvailableRooms} rooms available for selected dates`
      });
    }

    // Check for double booking - prevent same user from booking same room for overlapping dates
    const userExistingBooking = await Booking.findOne({
      userId: req.user._id,
      roomId,
      bookingStatus: { $in: ['confirmed'] },
      $or: [
        { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } }
      ]
    });

    if (userExistingBooking) {
      return res.status(400).json({
        success: false,
        message: 'You already have a booking for this room for these dates'
      });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      hotelId,
      roomId,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      totalPrice: finalTotalPrice,
      numberOfGuests: numberOfGuests || 1,
      numberOfRooms: numberOfRooms || 1,
      guestDetails: {
        name: guestDetails?.name?.trim() || '',
        email: guestDetails?.email?.trim() || '',
        phone: guestDetails?.phone?.trim() || ''
      },
      bookingStatus: 'confirmed',
      paymentStatus: 'pending',
      couponCode: couponCode || null,
      discountApplied: couponCode ? Math.min(Number(discount) || 0, serverCalculatedPrice) : 0,
      originalPrice: serverCalculatedPrice
    });

    // Record coupon usage if coupon was applied
    if (couponCode) {
      try {
        const Coupon = require('../models/Coupon');
        const CouponUsage = require('../models/CouponUsage');
        const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
        if (coupon) {
          await CouponUsage.create({ userId: req.user._id, couponId: coupon._id, bookingId: booking._id, discountApplied: discount || 0 });
          await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usageCount: 1 } });
        }
      } catch (couponError) {
        // non-fatal
      }
    }

    // Send automatic confirmation emails (async - don't wait)
    try {
      const populated = await Booking.findById(booking._id).populate('hotelId').populate('roomId').populate('userId', 'name email phone');
      const user = await User.findById(populated.userId._id);
      const roomDoc = await Room.findById(populated.roomId._id);
      // Fire and forget - don't await
      sendBookingConfirmation(populated, hotel, user, roomDoc).catch(() => {});
    } catch (emailError) {
      // non-fatal
    }


    res.status(201).json({
      success: true,
      booking
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const now = new Date();
    await Booking.updateMany(
      { userId: req.user._id, bookingStatus: 'confirmed', checkOut: { $lt: now } },
      { $set: { bookingStatus: 'completed' } }
    );

    const bookings = await Booking.find({ userId: req.user._id })
      .populate('hotelId', 'name location images')
      .populate('roomId', 'roomType')
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    }
    const booking = await Booking.findById(req.params.id)
      .populate('hotelId')
      .populate('roomId')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check ownership
    if (booking.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      const hotel = await Hotel.findById(booking.hotelId._id);
      if (!hotel || hotel.ownerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this booking'
        });
      }
    }

    res.json({
      success: true,
      booking
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    }
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check ownership - allow user, admin, or hotel owner (partner) to cancel
    const isOwner = booking.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    // Check if user is partner and owns the hotel
    let isPartner = false;
    if (req.user.role === 'partner') {
      const hotel = await Hotel.findById(booking.hotelId);
      if (hotel && hotel.ownerId.toString() === req.user._id.toString()) {
        isPartner = true;
      }
    }

    if (!isOwner && !isAdmin && !isPartner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    if (booking.bookingStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed booking'
      });
    }

    // Calculate refund
    const now = new Date();
    const checkInDate = new Date(booking.checkIn);
    const hoursUntilCheckIn = (checkInDate - now) / (1000 * 60 * 60);

    let refundAmount = 0;
    let refundType = 'none';

    if (isPartner || isAdmin) {
      if (booking.paymentStatus === 'paid') {
        refundAmount = booking.totalPrice;  // full refund = what user paid (post-discount)
        refundType = 'full';
      } else {
        refundType = 'none';
      }
    } else if (booking.paymentStatus === 'paid') {
      if (hoursUntilCheckIn > 48) {
        refundAmount = booking.totalPrice;  // 100% of what user paid
        refundType = 'full';
      } else if (hoursUntilCheckIn >= 24) {
        refundAmount = Math.round(booking.totalPrice * 0.5);  // 50% of what user paid
        refundType = 'partial';
      } else {
        refundType = 'none';
      }
    }

    // Update booking with cancellation details
    booking.bookingStatus = 'cancelled';
    booking.paymentStatus = refundAmount > 0 ? 'refunded' : booking.paymentStatus;
    booking.refundAmount = refundAmount;
    booking.refundType = refundType || 'none';
    booking.cancelledAt = new Date();
    booking.cancellationReason = req.body.reason || null;
    booking.cancelledBy = isAdmin ? 'admin' : isPartner ? 'partner' : 'user';
    await booking.save();

    // Update Payment record
    if (refundAmount > 0) {
      const paymentStatus = refundType === 'full' ? 'refunded' : 'partial_refund';
      await Payment.findOneAndUpdate(
        { bookingId: booking._id },
        { status: paymentStatus, refundAmount }
      );
    }

    // Update CommissionLedger - no commission on full refund
    let commissionAmount = 0, hotelEarnings = 0, platformRevenue = 0;
    if (refundType !== 'full') {
      const originalPrice  = booking.originalPrice || booking.totalPrice;
      const discountAmount = booking.discountApplied || 0;
      const comm = calcCommission({
        originalPrice,
        discountAmount,
        finalPaidAmount: booking.totalPrice,
        refundType
      });
      commissionAmount = comm.commissionAmount;
      hotelEarnings = comm.hotelEarnings;
      platformRevenue = comm.platformRevenue;
    }
    const ledgerStatus = refundType === 'full' ? 'refunded' : 'pending';

    await CommissionLedger.findOneAndUpdate(
      { bookingId: booking._id },
      { commissionAmount, hotelEarnings, platformRevenue, paymentStatus: ledgerStatus }
    );

    // Send cancellation email (fire and forget)
    Booking.findById(booking._id).populate('hotelId').populate('roomId').populate('userId', 'name email phone')
      .then(async (populatedBooking) => {
        const [hotel, user, room] = await Promise.all([
          Hotel.findById(populatedBooking.hotelId._id),
          User.findById(populatedBooking.userId._id),
          Room.findById(populatedBooking.roomId._id)
        ]);
        return sendCancellationEmail(populatedBooking, hotel, user, room, req.body.reason, isAdmin ? 'admin' : isPartner ? 'partner' : 'user');
      }).catch(() => {});

    res.json({
      success: true,
      message: refundType === 'full' && refundAmount > 0 ? 'Booking cancelled with full refund' :
        refundType === 'partial' ? 'Booking cancelled with 50% refund' :
        refundType === 'full' && refundAmount === 0 ? 'Booking cancelled (no payment was made)' :
          'Booking cancelled - no refund available',
      refundAmount,
      refundType,
      booking
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get partner bookings
// @route   GET /api/bookings/partner/bookings
// @access  Private (Partner)
exports.getPartnerBookings = async (req, res) => {
  try {
    const hotels = await Hotel.find({ ownerId: req.user._id });
    const hotelIds = hotels.map(h => h._id);

    const now = new Date();
    await Booking.updateMany(
      { hotelId: { $in: hotelIds }, bookingStatus: 'confirmed', checkOut: { $lt: now } },
      { $set: { bookingStatus: 'completed' } }
    );

    const bookings = await Booking.find({ hotelId: { $in: hotelIds } })
      .populate('hotelId', 'name location images')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Private (Admin)
exports.getAllBookings = async (req, res) => {
  try {
    const now = new Date();
    await Booking.updateMany(
      { bookingStatus: 'confirmed', checkOut: { $lt: now } },
      { $set: { bookingStatus: 'completed' } }
    );

    const bookings = await Booking.find()
      .populate('hotelId', 'name location')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get user's booking history (Admin/Partner can view any user)
// @route   GET /api/bookings/user/:userId
// @access  Private (Admin/Partner)
exports.getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    // If partner, only show bookings for their hotels
    if (req.user.role === 'partner') {
      const hotels = await Hotel.find({ ownerId: req.user._id });
      const hotelIds = hotels.map(h => h._id);

      const bookings = await Booking.find({
        userId,
        hotelId: { $in: hotelIds }
      })
        .populate('hotelId', 'name location images')
        .populate('roomId', 'roomType')
        .populate('userId', 'name email phone')
        .sort({ createdAt: -1 });

      return res.json({ success: true, bookings });
    }

    // If admin, show all bookings for that user
    const bookings = await Booking.find({ userId })
      .populate('hotelId', 'name location images')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get upcoming check-ins (within next 3 days) for user or partner
// @route   GET /api/bookings/upcoming
// @access  Private
exports.getUpcomingBookings = async (req, res) => {
  try {
    const now = new Date();
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    let query = {
      bookingStatus: 'confirmed',
      checkIn: { $gte: now, $lte: threeDaysLater },
    };

    if (req.user.role === 'partner') {
      const hotels = await Hotel.find({ ownerId: req.user._id });
      query.hotelId = { $in: hotels.map(h => h._id) };
    } else {
      query.userId = req.user._id;
    }

    const bookings = await Booking.find(query)
      .populate('hotelId', 'name location images')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email')
      .sort({ checkIn: 1 });

    res.json({ success: true, bookings });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Update booking status (confirm/complete)
// @route   PUT /api/bookings/:id/status
// @access  Private (Partner/Admin)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    }
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is partner (owns the hotel) or admin
    const isAdmin = req.user.role === 'admin';
    let isPartner = false;

    if (req.user.role === 'partner') {
      const hotel = await Hotel.findById(booking.hotelId);
      if (hotel && hotel.ownerId.toString() === req.user._id.toString()) {
        isPartner = true;
      }
    }

    if (!isAdmin && !isPartner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking'
      });
    }

    const VALID_STATUSES = ['confirmed', 'completed', 'cancelled'];
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid booking status' });
    }

    // Update status
    booking.bookingStatus = status;
    await booking.save();

    res.json({
      success: true,
      message: `Booking ${status} successfully`,
      booking
    });
  } catch (error) {
    return serverError(res, error);
  }
};


