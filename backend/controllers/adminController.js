const User = require('../models/User');
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Room = require('../models/Room');
const CommissionLedger = require('../models/CommissionLedger');
const Notification = require('../models/Notification');
const { validateObjectId } = require('../middleware/auth');
const { sendWarningEmail, sendUserWarningEmail, sendPartnerWarningEmail, userWarningReasons, partnerWarningReasons } = require('../utils/warningEmail');
const { sendHotelApprovalEmail, sendPartnerApprovalNotification } = require('../utils/email');

const serverError = (res, error) => res.status(500).json({
  success: false,
  message: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
});

const currentMonthRange = () => {
  const now = new Date();
  return {
    start: new Date(now.getFullYear(), now.getMonth(), 1),
    end:   new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  };
};

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalPartners = await User.countDocuments({ role: 'partner' });
    const totalHotels = await Hotel.countDocuments();
    const approvedHotels = await Hotel.countDocuments({ isApproved: true });
    const totalBookings = await Booking.countDocuments();
    const confirmedBookings = await Booking.countDocuments({ bookingStatus: 'confirmed' });

    // Get current date
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);

    // getDashboardStats: use aggregation instead of loading all bookings into memory
    // Use commissionAmount - platform's 15% commission (excludes refunded)
    const revenueAgg = await CommissionLedger.aggregate([
      { $match: { paymentStatus: { $in: ['paid_out', 'pending'] } } },
      { $group: { _id: null, total: { $sum: '$commissionAmount' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    const todayRevenueAgg = await CommissionLedger.aggregate([
      { $match: { paymentStatus: { $in: ['paid_out', 'pending'] }, createdAt: { $gte: todayStart, $lt: todayEnd } } },
      { $group: { _id: null, total: { $sum: '$commissionAmount' } } }
    ]);
    const todayRevenue = todayRevenueAgg[0]?.total || 0;

    const yesterdayRevenueAgg = await CommissionLedger.aggregate([
      { $match: { paymentStatus: { $in: ['paid_out', 'pending'] }, createdAt: { $gte: yesterdayStart, $lt: todayStart } } },
      { $group: { _id: null, total: { $sum: '$commissionAmount' } } }
    ]);
    const yesterdayRevenue = yesterdayRevenueAgg[0]?.total || 0;

    // Calculate growth percentage
    let revenueGrowth = 0;
    if (yesterdayRevenue > 0) {
      revenueGrowth = ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100;
    } else if (todayRevenue > 0) {
      revenueGrowth = 100; // New revenue with no previous data
    }

    // Commission stats from ledger
    const commissionAgg = await CommissionLedger.aggregate([
      { $group: { _id: null,
          totalCommission:    { $sum: '$commissionAmount' },
          totalHotelEarnings: { $sum: '$hotelEarnings' },
          totalDiscount:      { $sum: { $ifNull: ['$discountAmount', 0] } },
          totalPlatformRev:   { $sum: { $ifNull: ['$platformRevenue', 0] } },
          pendingPayout:      { $sum: { $cond: [{ $eq: ['$paymentStatus', 'pending'] }, '$hotelEarnings', 0] } }
      }}
    ]);
    const commissionStats = commissionAgg[0] || { totalCommission: 0, totalHotelEarnings: 0, totalDiscount: 0, totalPlatformRev: 0, pendingPayout: 0 };

    res.json({
      success: true,
      stats: {
        totalUsers, totalPartners, totalHotels, approvedHotels, totalBookings, confirmedBookings,
        totalRevenue, todayRevenue, revenueGrowth: Math.round(revenueGrowth * 10) / 10,
        totalCommission:    commissionStats.totalCommission,
        totalHotelEarnings: commissionStats.totalHotelEarnings,
        totalDiscount:      commissionStats.totalDiscount,
        totalPlatformRev:   commissionStats.totalPlatformRev,
        pendingPayout:      commissionStats.pendingPayout
      }
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res) => {
  try {
    // Fetch all users including partners and admins
    const users = await User.find().populate('favorites', 'name location').sort({ createdAt: -1 });

    res.json({
      success: true,
      users
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get all partners
// @route   GET /api/admin/partners
// @access  Private (Admin)
exports.getAllPartners = async (req, res) => {
  try {
    const partners = await User.find({ role: 'partner' }).sort({ createdAt: -1 });
    
    // Fix N+1: fetch all hotels for all partners in one query
    const Hotel = require('../models/Hotel');
    const allPartnerHotels = await Hotel.find({ ownerId: { $in: partners.map(p => p._id) } }).lean();
    const hotelsByPartner = allPartnerHotels.reduce((acc, h) => {
      const key = h.ownerId.toString();
      if (!acc[key]) acc[key] = [];
      acc[key].push(h);
      return acc;
    }, {});
    const partnersWithHotels = partners.map(partner => ({
      ...partner.toObject(),
      hotels: hotelsByPartner[partner._id.toString()] || []
    }));

    res.json({
      success: true,
      partners: partnersWithHotels
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Block/unblock user
// @route   PUT /api/admin/users/:id/block
// @access  Private (Admin)
exports.toggleUserBlock = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot block admin'
      });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({
      success: true,
      message: user.isBlocked ? 'User blocked successfully' : 'User unblocked successfully',
      user
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Unblock user
// @route   PUT /api/admin/users/:id/unblock
// @access  Private (Admin)
exports.unblockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isBlocked = false;
    await user.save();

    res.json({
      success: true,
      message: 'User unblocked successfully',
      user
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Block/unblock partner
// @route   PUT /api/admin/partners/:id/block
// @access  Private (Admin)
exports.togglePartnerBlock = async (req, res) => {
  try {
    const partner = await User.findById(req.params.id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      });
    }

    if (partner.role !== 'partner') {
      return res.status(400).json({
        success: false,
        message: 'User is not a partner'
      });
    }

    partner.isBlocked = !partner.isBlocked;
    await partner.save();

    res.json({
      success: true,
      message: partner.isBlocked ? 'Partner blocked successfully' : 'Partner unblocked successfully',
      partner
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Unblock partner
// @route   PUT /api/admin/partners/:id/unblock
// @access  Private (Admin)
exports.unblockPartner = async (req, res) => {
  try {
    const partner = await User.findById(req.params.id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      });
    }

    if (partner.role !== 'partner') {
      return res.status(400).json({
        success: false,
        message: 'User is not a partner'
      });
    }

    partner.isBlocked = false;
    await partner.save();

    res.json({
      success: true,
      message: 'Partner unblocked successfully',
      partner
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Approve partner
// @route   PUT /api/admin/partners/:id/approve
// @access  Private (Admin)
exports.approvePartner = async (req, res) => {
  try {
    const partner = await User.findById(req.params.id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      });
    }

    if (partner.role !== 'partner') {
      return res.status(400).json({
        success: false,
        message: 'User is not a partner'
      });
    }

    partner.approvalStatus = 'approved';
    partner.isApproved = true;
    await partner.save();

    // Send email notification to partner
    sendPartnerApprovalNotification(partner, true).catch(err => console.error('Failed to send approval email:', err));

    res.json({
      success: true,
      message: 'Partner approved successfully',
      partner
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Reject partner
// @route   PUT /api/admin/partners/:id/reject
// @access  Private (Admin)
exports.rejectPartner = async (req, res) => {
  try {
    const partner = await User.findById(req.params.id);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      });
    }

    if (partner.role !== 'partner') {
      return res.status(400).json({
        success: false,
        message: 'User is not a partner'
      });
    }

    partner.approvalStatus = 'rejected';
    partner.isApproved = false;
    await partner.save();

    // Send email notification to partner
    sendPartnerApprovalNotification(partner, false).catch(err => console.error('Failed to send rejection email:', err));

    res.json({
      success: true,
      message: 'Partner rejected successfully',
      partner
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin'
      });
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get all hotels (Admin)
// @route   GET /api/admin/hotels
// @access  Private (Admin)
exports.getAllHotels = async (req, res) => {
  try {
    const { isApproved } = req.query;
    let query = {};
    
    if (isApproved !== undefined) {
      query.isApproved = isApproved === 'true';
    }

    const hotels = await Hotel.find(query)
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });
    
    // Get rooms only for the returned hotels
    const Room = require('../models/Room');
    const hotelIds = hotels.map(h => h._id);
    const rooms = await Room.find({ hotelId: { $in: hotelIds } }).lean();
    
    // Create a map of hotelId -> minPrice
    const priceMap = {};
    rooms.forEach(room => {
      const hotelIdStr = room.hotelId?.toString();
      if (hotelIdStr) {
        if (!priceMap[hotelIdStr] || room.price < priceMap[hotelIdStr]) {
          priceMap[hotelIdStr] = room.price;
        }
      }
    });
    
    // Add pricePerNight to each hotel
    const hotelsWithPrice = hotels.map(hotel => ({
      ...hotel.toObject(),
      pricePerNight: priceMap[hotel._id.toString()] || 0
    }));

    res.json({
      success: true,
      hotels: hotelsWithPrice
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Approve hotel
// @route   PUT /api/admin/hotels/:id/approve
// @access  Private (Admin)
exports.approveHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    ).populate('ownerId', 'name email');

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Send approval email to partner
    if (hotel.ownerId?.email) {
      sendHotelApprovalEmail(hotel.ownerId, hotel.name).catch(() => {});
    }

    // Create notification for partner
    if (hotel.ownerId?._id) {
      await Notification.create({
        userId: hotel.ownerId._id,
        type: 'hotel_approved',
        title: 'Hotel Approved! 🎉',
        message: `Your hotel "${hotel.name}" has been approved and is now live on HotelHub.`,
        relatedId: hotel._id,
        relatedType: 'hotel'
      });
    }

    res.json({
      success: true,
      message: 'Hotel approved successfully',
      hotel
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Reject hotel
// @route   PUT /api/admin/hotels/:id/reject
// @access  Private (Admin)
exports.rejectHotel = async (req, res) => {
  try {
    const { reason } = req.body;
    const hotel = await Hotel.findByIdAndUpdate(
      req.params.id,
      { isApproved: false },
      { new: true }
    ).populate('ownerId', 'name email');

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Send hotel rejection email to owner
    if (hotel.ownerId?.email) {
      const { sendHotelRejectionEmail } = require('../utils/email');
      sendHotelRejectionEmail(hotel.ownerId, hotel.name, reason).catch(() => {});
    }

    // Create notification for partner
    if (hotel.ownerId?._id) {
      const rejectMessage = reason 
        ? `Your hotel "${hotel.name}" has been rejected. Reason: ${reason}` 
        : `Your hotel "${hotel.name}" has been rejected.`;
      await Notification.create({
        userId: hotel.ownerId._id,
        type: 'hotel_rejected',
        title: 'Hotel Rejected',
        message: rejectMessage,
        relatedId: hotel._id,
        relatedType: 'hotel'
      });
    }

    res.json({
      success: true,
      message: 'Hotel rejected successfully',
      hotel
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Delete hotel (Admin)
// @route   DELETE /api/admin/hotels/:id
// @access  Private (Admin)
exports.deleteHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Delete related rooms and reviews
    await Room.deleteMany({ hotelId: hotel._id });
    await Review.deleteMany({ hotelId: hotel._id });
    await Booking.deleteMany({ hotelId: hotel._id });
    await hotel.deleteOne();

    res.json({
      success: true,
      message: 'Hotel deleted successfully'
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/admin/bookings
// @access  Private (Admin)
exports.getAllBookingsAdmin = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('hotelId', 'name location')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Cancel booking (Admin)
// @route   PUT /api/admin/bookings/:id/cancel
// @access  Private (Admin)
exports.cancelBookingAdmin = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }
    if (booking.bookingStatus === 'completed') {
      return res.status(400).json({ success: false, message: 'Cannot cancel a completed booking' });
    }

    // Admin cancellation → full refund only if user actually paid
    let refundAmount = 0;
    let refundType = 'none';
    if (booking.paymentStatus === 'paid') {
      refundAmount = booking.totalPrice;
      refundType = 'full';
    }

    booking.bookingStatus = 'cancelled';
    booking.paymentStatus = refundAmount > 0 ? 'refunded' : booking.paymentStatus;
    booking.refundAmount = refundAmount;
    booking.refundType = refundType;
    booking.cancelledAt = new Date();
    booking.cancelledBy = 'admin';
    booking.cancellationReason = req.body.reason || null;
    await booking.save();

    res.json({
      success: true,
      message: refundAmount > 0 ? `Booking cancelled with full refund of ₹${refundAmount}` : 'Booking cancelled (no payment was made)',
      refundAmount,
      refundType,
      booking
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get all reviews (Admin)
// @route   GET /api/admin/reviews
// @access  Private (Admin)
exports.getAllReviewsAdmin = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('userId', 'name email')
      .populate('hotelId', 'name location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reviews
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Delete review (Admin)
// @route   DELETE /api/admin/reviews/:id
// @access  Private (Admin)
exports.deleteReviewAdmin = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    await review.deleteOne();

    // Update hotel rating
    const hotel = await Hotel.findById(review.hotelId);
    if (hotel) {
      const reviews = await Review.find({ hotelId: hotel._id, isApproved: true });
      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      hotel.rating = reviews.length > 0 ? totalRating / reviews.length : 0;
      hotel.reviewCount = reviews.length;
      await hotel.save();
    }

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Send warning email to partner (Admin)
// @route   POST /api/admin/hotels/:id/warning
// @access  Private (Admin)
exports.sendWarningEmail = async (req, res) => {
  try {
    const { reasons, deadline } = req.body;
    
    if (!reasons || reasons.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one warning reason'
      });
    }

    const hotel = await Hotel.findById(req.params.id).populate('ownerId', 'name email');
    
    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    if (!hotel.ownerId || !hotel.ownerId.email) {
      return res.status(400).json({
        success: false,
        message: 'Partner email not found'
      });
    }

    sendWarningEmail(
      hotel.ownerId.email,
      hotel.ownerId.name,
      hotel.name,
      reasons,
      deadline || '3 days'
    ).catch(err => console.error('Warning email error:', err));

    res.json({ success: true, message: 'Warning email sent successfully' });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Send warning email to user (Admin)
// @route   POST /api/admin/users/:id/warning
// @access  Private (Admin)
exports.sendUserWarningEmail = async (req, res) => {
  try {
    const { reasons, deadline } = req.body;
    
    if (!reasons || reasons.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one warning reason'
      });
    }

    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.email) {
      return res.status(400).json({
        success: false,
        message: 'User email not found'
      });
    }

    sendUserWarningEmail(
      user.email,
      user.name,
      reasons,
      deadline || '3 days'
    ).catch(err => console.error('User warning email error:', err));

    res.json({ success: true, message: 'Warning email sent successfully' });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Send warning email to partner (Admin)
// @route   POST /api/admin/partners/:id/warning
// @access  Private (Admin)
exports.sendPartnerWarningEmail = async (req, res) => {
  try {
    const { reasons, deadline } = req.body;
    
    if (!reasons || reasons.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one warning reason'
      });
    }

    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Partner not found'
      });
    }

    if (!user.email) {
      return res.status(400).json({
        success: false,
        message: 'Partner email not found'
      });
    }

    sendPartnerWarningEmail(
      user.email,
      user.name,
      reasons,
      deadline || '3 days'
    ).catch(err => console.error('Partner warning email error:', err));

    res.json({ success: true, message: 'Warning email sent successfully' });
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Generate bookings report
// @route   GET /api/admin/reports/bookings
// @access  Private (Admin)
exports.generateBookingsReport = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    // Build date range query - only filter if dates are provided
    let query = {};
    if (startDate || endDate) {
      let dateQuery = {};
      if (startDate) {
        // Parse as local date by appending time
        const start = new Date(startDate + 'T00:00:00');
        dateQuery.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate + 'T23:59:59.999');
        dateQuery.$lte = end;
      }
      query.createdAt = dateQuery;
    }
    // If no dates provided, query all records
    
    if (status && status !== 'all') {
      query.bookingStatus = status;
    }

    const bookings = await Booking.find(query)
      .populate('hotelId', 'name location email')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    // Helper function to escape CSV fields
    const escapeCsvField = (field) => {
      if (field === null || field === undefined) return '';
      const str = String(field);
      if (str.includes(',') || str.includes('\n') || str.includes('"')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    // Generate CSV data
    const csvHeader = 'Booking ID,Hotel Name,Hotel Location,Guest Name,Guest Email,Room Type,Check-in,Check-out,Rooms,Original Price,Discount,Total Paid,Refund Amount,Refund Type,Status,Payment Status,Created Date';
    
    const csvRows = bookings.map(b => {
      return [
        escapeCsvField(b._id),
        escapeCsvField(b.hotelId?.name || 'N/A'),
        escapeCsvField(b.hotelId?.location || 'N/A'),
        escapeCsvField(b.guestDetails?.name || b.userId?.name || 'N/A'),
        escapeCsvField(b.guestDetails?.email || b.userId?.email || 'N/A'),
        escapeCsvField(b.roomId?.roomType || 'N/A'),
        escapeCsvField(new Date(b.checkIn).toLocaleDateString()),
        escapeCsvField(new Date(b.checkOut).toLocaleDateString()),
        escapeCsvField(b.numberOfRooms),
        escapeCsvField(b.originalPrice || b.totalPrice),
        escapeCsvField(b.discountApplied || 0),
        escapeCsvField(b.totalPrice),
        escapeCsvField(b.refundAmount || 0),
        escapeCsvField(b.refundType || 'none'),
        escapeCsvField(b.bookingStatus),
        escapeCsvField(b.paymentStatus === 'refunded' && b.refundType === 'partial' ? 'partial_refund' : b.paymentStatus),
        escapeCsvField(new Date(b.createdAt).toLocaleDateString())
      ].join(',');
    }).join('\n');

    const csv = csvHeader + '\n' + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=bookings_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Generate hotels report
// @route   GET /api/admin/reports/hotels
// @access  Private (Admin)
exports.generateHotelsReport = async (req, res) => {
  try {
    const { isApproved } = req.query;
    
    let query = {};
    if (isApproved === 'true' || isApproved === 'false') {
      query.isApproved = isApproved === 'true';
    }

    const hotels = await Hotel.find(query)
      .populate('ownerId', 'name email phone')
      .sort({ createdAt: -1 });

    // Helper function to escape CSV fields
    const escapeCsvField = (field) => {
      if (field === null || field === undefined) return '';
      const str = String(field);
      if (str.includes(',') || str.includes('\n') || str.includes('"')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    // Generate CSV data
    const csvHeader = 'Hotel Name,Location,City,State,Hotel Email,Owner Name,Owner Phone,Rating,Review Count,Approved Status,Created Date';
    
    const csvRows = hotels.map(h => {
      return [
        escapeCsvField(h.name),
        escapeCsvField(h.location),
        escapeCsvField(h.city || 'N/A'),
        escapeCsvField(h.state || 'N/A'),
        escapeCsvField(h.email),
        escapeCsvField(h.ownerId?.name || 'N/A'),
        escapeCsvField(h.ownerId?.phone || 'N/A'),
        escapeCsvField(h.rating),
        escapeCsvField(h.reviewCount),
        escapeCsvField(h.isApproved ? 'Approved' : 'Pending'),
        escapeCsvField(new Date(h.createdAt).toLocaleDateString())
      ].join(',');
    }).join('\n');

    const csv = csvHeader + '\n' + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=hotels_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Generate users report
// @route   GET /api/admin/reports/users
// @access  Private (Admin)
exports.generateUsersReport = async (req, res) => {
  try {
    const { role } = req.query;
    
    let query = {};
    if (role && role !== 'all') {
      query.role = role;
    }

    const users = await User.find(query).sort({ createdAt: -1 });

    // Helper function to escape CSV fields
    const escapeCsvField = (field) => {
      if (field === null || field === undefined) return '';
      const str = String(field);
      if (str.includes(',') || str.includes('\n') || str.includes('"')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    // Generate CSV data
    const csvHeader = 'Name,Email,Phone,Role,Blocked Status,Created Date';
    
    const csvRows = users.map(u => {
      return [
        escapeCsvField(u.name),
        escapeCsvField(u.email),
        escapeCsvField(u.phone || 'N/A'),
        escapeCsvField(u.role),
        escapeCsvField(u.isBlocked ? 'Blocked' : 'Active'),
        escapeCsvField(new Date(u.createdAt).toLocaleDateString())
      ].join(',');
    }).join('\n');

    const csv = csvHeader + '\n' + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=users_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Generate revenue report
// @route   GET /api/admin/reports/revenue
// @access  Private (Admin)
exports.generateRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    // Build date range query - only filter if dates are provided
    let query = { paymentStatus: 'paid' };
    if (startDate || endDate) {
      let dateQuery = {};
      if (startDate) {
        const start = new Date(startDate + 'T00:00:00');
        dateQuery.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate + 'T23:59:59.999');
        dateQuery.$lte = end;
      }
      query.createdAt = dateQuery;
    }
    // If no dates provided, query all records with paymentStatus='paid'

    if (status && status !== 'all') {
      query.bookingStatus = status;
    }

    const bookings = await Booking.find(query)
      .populate('hotelId', 'name')
      .sort({ createdAt: -1 });

    // Fetch ledger entries for these bookings
    const bookingIds = bookings.map(b => b._id);
    const ledgerEntries = await CommissionLedger.find({ bookingId: { $in: bookingIds } }).lean();
    const ledgerMap = ledgerEntries.reduce((acc, l) => { acc[l.bookingId.toString()] = l; return acc; }, {});

    const totalRevenue       = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const totalCommission    = ledgerEntries.reduce((sum, l) => sum + l.commissionAmount, 0);
    const totalHotelEarnings = ledgerEntries.reduce((sum, l) => sum + l.hotelEarnings, 0);
    const totalDiscount      = ledgerEntries.reduce((sum, l) => sum + (l.discountAmount || 0), 0);
    const totalPlatformRev   = ledgerEntries.reduce((sum, l) => sum + (l.platformRevenue || 0), 0);
    const totalBookings = bookings.length;
    const totalRooms    = bookings.reduce((sum, b) => sum + b.numberOfRooms, 0);

    const escapeCsvField = (field) => {
      if (field === null || field === undefined) return '';
      const str = String(field);
      if (str.includes(',') || str.includes('\n') || str.includes('"')) return `"${str.replace(/"/g, '""')}"`;
      return str;
    };

    const csvHeader = 'Booking ID,Hotel Name,Coupon,Original Price,Discount (Admin),Final Paid,Commission (15%),Hotel Earnings (85%),Platform Revenue,Check-in,Check-out,Rooms,Date';
    const csvRows = bookings.map(b => {
      const l = ledgerMap[b._id.toString()];
      return [
        escapeCsvField(b._id),
        escapeCsvField(b.hotelId?.name || 'N/A'),
        escapeCsvField(l?.couponCode || ''),
        escapeCsvField(l ? l.originalPrice : b.totalPrice),
        escapeCsvField(l ? l.discountAmount : 0),
        escapeCsvField(l ? l.finalPaidAmount : b.totalPrice),
        escapeCsvField(l ? l.commissionAmount : 'N/A'),
        escapeCsvField(l ? l.hotelEarnings : 'N/A'),
        escapeCsvField(l ? l.platformRevenue : 'N/A'),
        escapeCsvField(new Date(b.checkIn).toLocaleDateString()),
        escapeCsvField(new Date(b.checkOut).toLocaleDateString()),
        escapeCsvField(b.numberOfRooms),
        escapeCsvField(new Date(b.createdAt).toLocaleDateString())
      ].join(',');
    }).join('\n');

    const summary = '\n\nSUMMARY\nTotal Original Revenue,' + totalRevenue +
      '\nTotal Discount Given (Admin-funded),' + totalDiscount +
      '\nTotal Final Paid,' + (totalRevenue - totalDiscount) +
      '\nAdmin Commission (15% of original),' + totalCommission +
      '\nTotal Hotel Earnings (85%),' + totalHotelEarnings +
      '\nPlatform Net Revenue,' + totalPlatformRev +
      '\nTotal Bookings,' + totalBookings +
      '\nTotal Rooms Booked,' + totalRooms;
    const csv = csvHeader + '\n' + csvRows + summary;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=revenue_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    return serverError(res, error);
  }
};

// @desc    Get recent activities (Admin)
// @route   GET /api/admin/activities
// @access  Private (Admin)
exports.getRecentActivities = async (req, res) => {
  try {
    // Get recent bookings with user and hotel info
    const recentBookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('hotelId', 'name')
      .sort({ createdAt: -1 })
      .limit(5);
    
    const bookingsActivities = recentBookings.map(booking => ({
      type: 'booking',
      message: `New booking at ${booking.hotelId?.name || 'Unknown Hotel'}`,
      user: booking.userId?.name || 'Unknown User',
      date: booking.createdAt
    }));

    // Get recent hotels
    const recentHotels = await Hotel.find()
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 })
      .limit(3);
    
    const hotelsActivities = recentHotels.map(hotel => ({
      type: 'hotel',
      message: hotel.isApproved ? `New hotel approved: ${hotel.name}` : `New hotel pending: ${hotel.name}`,
      user: hotel.ownerId?.name || 'Unknown Partner',
      date: hotel.createdAt
    }));

    // Get recent users
    const recentUsers = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .limit(3);
    
    const usersActivities = recentUsers.map(user => ({
      type: 'user',
      message: `New user registered: ${user.name}`,
      user: user.name,
      date: user.createdAt
    }));

    // Get recent reviews
    const recentReviews = await Review.find()
      .populate('userId', 'name')
      .populate('hotelId', 'name')
      .sort({ createdAt: -1 })
      .limit(3);
    
    const reviewsActivities = recentReviews.map(review => ({
      type: 'review',
      message: `New review for ${review.hotelId?.name || 'Unknown Hotel'}`,
      user: review.userId?.name || 'Unknown User',
      date: review.createdAt
    }));

    // Combine all activities and sort by date
    const activities = [...bookingsActivities, ...hotelsActivities, ...usersActivities, ...reviewsActivities]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    res.json({
      success: true,
      activities
    });
  } catch (error) {
    return serverError(res, error);
  }
};
