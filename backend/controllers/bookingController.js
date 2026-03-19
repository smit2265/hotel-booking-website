
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Hotel = require('../models/Hotel');
const User = require('../models/User');
const { sendBookingConfirmation, sendCancellationEmail } = require('../utils/email');

// Email notifications removed - handled by admin panel only
// const { sendBookingConfirmation, sendCancellationEmail } = require('../utils/email');

// sendCancelEmail function removed - sendCancellationEmail used directly
const sendCancelEmail = async (bookingId) => {
  try {
    const booking = await Booking.findById(bookingId)

      .populate('hotelId')
      .populate('roomId')
      .populate('userId', 'name email phone');
    
    if (!booking) return false;
    
    const hotel = await Hotel.findById(booking.hotelId._id);
    const user = await User.findById(booking.userId._id);
    const room = await Room.findById(booking.roomId._id);
    
    if (hotel && user) {
      await sendCancellationEmail(booking, hotel, user, room);
    }
    return true;
  } catch (error) {
    console.error('Error sending cancellation email:', error.message);
    return false;
  }
};

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { hotelId, roomId, checkIn, checkOut, numberOfGuests, numberOfRooms, guestDetails, couponCode, discount, originalPrice, totalPrice } = req.body;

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
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

    if (nights < 1) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    // Use totalPrice sent from frontend (already discounted if coupon applied)
    // If not provided, calculate it locally
    const finalTotalPrice = totalPrice || (room.price * nights * numberOfRooms);

    // Check for conflicting bookings (only confirmed ones)
    const conflictingBookings = await Booking.find({
      roomId,
      bookingStatus: 'confirmed',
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
      bookingStatus: 'confirmed',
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
      numberOfGuests,
      numberOfRooms,
      guestDetails,
      bookingStatus: 'confirmed',
      paymentStatus: 'pending',
      couponCode: couponCode || null,
      discountApplied: discount || 0,
      originalPrice: originalPrice || totalPrice
    });

    // Record coupon usage if coupon was applied
    if (couponCode) {
      try {
        const Coupon = require('../models/Coupon');
        const CouponUsage = require('../models/CouponUsage');
        
        // Find the coupon
        const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
        if (coupon) {
          // Record usage
          await CouponUsage.create({
            userId: req.user._id,
            couponId: coupon._id,
            bookingId: booking._id,
            discountApplied: discount || 0
          });
          
          // Increment usage count
          await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usageCount: 1 } });
          console.log('Coupon usage recorded for:', couponCode);
        }
      } catch (couponError) {
        console.log('Error recording coupon usage:', couponError.message);
      }
    }

    // Populate booking for email
    const populatedBooking = await Booking.findById(booking._id)
      .populate('hotelId')
      .populate('roomId')
      .populate('userId', 'name email phone');

    // Get hotel and user details
    const hotel = await Hotel.findById(hotelId);
    const user = await User.findById(req.user._id);

// Send automatic confirmation emails
    try {
      const populatedBooking = await Booking.findById(booking._id)
        .populate('hotelId')
        .populate('roomId')
        .populate('userId', 'name email phone');
      
      const hotel = await Hotel.findById(populatedBooking.hotelId._id);
      const user = await User.findById(populatedBooking.userId._id);
      const room = await Room.findById(populatedBooking.roomId._id);
      
      await sendBookingConfirmation(populatedBooking, hotel, user, room);
      console.log('Confirmation emails sent successfully');
    } catch (emailError) {
      console.log('Email sending failed:', emailError.message);
    }


    res.status(201).json({
      success: true,
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('hotelId', 'name location images')
      .populate('roomId', 'roomType')
      .sort({ createdAt: -1 });

    // Auto-update bookings with passed checkout dates to 'completed'
    const now = new Date();
    for (const booking of bookings) {
      if (booking.bookingStatus === 'confirmed' && new Date(booking.checkOut) < now) {
        booking.bookingStatus = 'completed';
        await booking.save();
      }
    }

    // Re-fetch updated bookings
    const updatedBookings = await Booking.find({ userId: req.user._id })
      .populate('hotelId', 'name location images')
      .populate('roomId', 'roomType')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings: updatedBookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
  try {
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
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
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

    // Calculate refund based on cancellation time
    const now = new Date();
    const checkInDate = new Date(booking.checkIn);
    const hoursUntilCheckIn = (checkInDate - now) / (1000 * 60 * 60); // hours until check-in

    let refundAmount = 0;
    let refundType = '';

    if (hoursUntilCheckIn > 48) {
      // Cancel more than 48 hours before check-in: Full refund
      refundAmount = booking.totalPrice;
      refundType = 'full';
    } else if (hoursUntilCheckIn >= 24 && hoursUntilCheckIn <= 48) {
      // Cancel between 24-48 hours before check-in: 50% refund
      refundAmount = Math.round(booking.totalPrice * 0.5);
      refundType = 'partial';
    } else {
      // Cancel less than 24 hours before check-in: No refund
      refundAmount = 0;
      refundType = 'none';
    }

    // Update booking with cancellation details
    booking.bookingStatus = 'cancelled';
    booking.paymentStatus = refundAmount > 0 ? 'refunded' : 'paid';
    booking.refundAmount = refundAmount;
    booking.refundType = refundType;
    booking.cancelledAt = new Date();
    await booking.save();

    // Send cancellation email
    try {
      const populatedBooking = await Booking.findById(booking._id).populate('hotelId').populate('roomId').populate('userId', 'name email phone');
      const hotel = await Hotel.findById(populatedBooking.hotelId._id);
      const user = await User.findById(populatedBooking.userId._id);
      const room = await Room.findById(populatedBooking.roomId._id);
      await sendCancellationEmail(populatedBooking, hotel, user, room);
    } catch (error) {
      console.log('Email sending failed:', error.message);
    }

    res.json({
      success: true,
      message: refundType === 'full' ? 'Booking cancelled with full refund' : 
              refundType === 'partial' ? 'Booking cancelled with 50% refund' : 
              'Booking cancelled - no refund available',
      refundAmount,
      refundType,
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get partner bookings
// @route   GET /api/bookings/partner/bookings
// @access  Private (Partner)
exports.getPartnerBookings = async (req, res) => {
  try {
    // Find hotels owned by partner
    const hotels = await Hotel.find({ ownerId: req.user._id });
    const hotelIds = hotels.map(h => h._id);

    const bookings = await Booking.find({ hotelId: { $in: hotelIds } })
      .populate('hotelId', 'name location images')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    // Auto-update bookings with passed checkout dates to 'completed'
    const now = new Date();
    for (const booking of bookings) {
      if (booking.bookingStatus === 'confirmed' && new Date(booking.checkOut) < now) {
        booking.bookingStatus = 'completed';
        await booking.save();
      }
    }

    // Re-fetch updated bookings
    const updatedBookings = await Booking.find({ hotelId: { $in: hotelIds } })
      .populate('hotelId', 'name location images')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings: updatedBookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Private (Admin)
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('hotelId', 'name location')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    // Auto-update bookings with passed checkout dates to 'completed'
    const now = new Date();
    for (const booking of bookings) {
      if (booking.bookingStatus === 'confirmed' && new Date(booking.checkOut) < now) {
        booking.bookingStatus = 'completed';
        await booking.save();
      }
    }

    // Re-fetch updated bookings
    const updatedBookings = await Booking.find()
      .populate('hotelId', 'name location')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings: updatedBookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update booking status (confirm/complete)
// @route   PUT /api/bookings/:id/status
// @access  Private (Partner/Admin)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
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

    // Update status
    booking.bookingStatus = status;
    await booking.save();

    res.json({
      success: true,
      message: `Booking ${status} successfully`,
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


