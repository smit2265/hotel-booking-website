const User = require('../models/User');
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Room = require('../models/Room');
const { sendCancellationEmail } = require('../utils/email');
const { sendWarningEmail } = require('../utils/warningEmail');

// Helper function to send cancellation email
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

    // Calculate total revenue (all time)
    const bookings = await Booking.find({ bookingStatus: 'confirmed', paymentStatus: 'paid' });
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);

    // Calculate today's revenue
    const todayBookings = await Booking.find({
      bookingStatus: 'confirmed',
      paymentStatus: 'paid',
      createdAt: { $gte: todayStart, $lt: todayEnd }
    });
    const todayRevenue = todayBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    // Calculate yesterday's revenue
    const yesterdayBookings = await Booking.find({
      bookingStatus: 'confirmed',
      paymentStatus: 'paid',
      createdAt: { $gte: yesterdayStart, $lt: todayStart }
    });
    const yesterdayRevenue = yesterdayBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    // Calculate growth percentage
    let revenueGrowth = 0;
    if (yesterdayRevenue > 0) {
      revenueGrowth = ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100;
    } else if (todayRevenue > 0) {
      revenueGrowth = 100; // New revenue with no previous data
    }

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalPartners,
        totalHotels,
        approvedHotels,
        totalBookings,
        confirmedBookings,
        totalRevenue,
        todayRevenue,
        revenueGrowth: Math.round(revenueGrowth * 10) / 10
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res) => {
  try {
    // Fetch all users including partners and admins
    const users = await User.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all partners
// @route   GET /api/admin/partners
// @access  Private (Admin)
exports.getAllPartners = async (req, res) => {
  try {
    const partners = await User.find({ role: 'partner' }).sort({ createdAt: -1 });
    
    // Get hotels for each partner
    const Hotel = require('../models/Hotel');
    const partnersWithHotels = await Promise.all(
      partners.map(async (partner) => {
        const hotels = await Hotel.find({ ownerId: partner._id });
        return {
          ...partner.toObject(),
          hotels
        };
      })
    );

    res.json({
      success: true,
      partners: partnersWithHotels
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    
    // Get all rooms and calculate min price for each hotel
    const Room = require('../models/Room');
    const rooms = await Room.find({}).lean();
    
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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

    res.json({
      success: true,
      message: 'Hotel approved successfully',
      hotel
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reject hotel
// @route   PUT /api/admin/hotels/:id/reject
// @access  Private (Admin)
exports.rejectHotel = async (req, res) => {
  try {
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

    res.json({
      success: true,
      message: 'Hotel rejected successfully',
      hotel
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel booking (Admin)
// @route   PUT /api/admin/bookings/:id/cancel
// @access  Private (Admin)
exports.cancelBookingAdmin = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    booking.bookingStatus = 'cancelled';
    booking.paymentStatus = 'refunded';
    await booking.save();

// No automatic emails - admin sends manually from panel
    console.log('Booking cancelled by admin. Send notifications manually from panel.');

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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

    const result = await sendWarningEmail(
      hotel.ownerId.email,
      hotel.ownerId.name,
      hotel.name,
      reasons,
      deadline || '3 days'
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Warning email sent successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send warning email'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Generate bookings report
// @route   GET /api/admin/reports/bookings
// @access  Private (Admin)
exports.generateBookingsReport = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    let query = {};
    
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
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
    const csvHeader = 'Booking ID,Hotel Name,Hotel Location,Guest Name,Guest Email,Room Type,Check-in,Check-out,Rooms,Guests,Total Price,Status,Payment Status,Created Date';
    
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
        escapeCsvField(b.numberOfGuests),
        escapeCsvField(b.totalPrice),
        escapeCsvField(b.bookingStatus),
        escapeCsvField(b.paymentStatus),
        escapeCsvField(new Date(b.createdAt).toLocaleDateString())
      ].join(',');
    }).join('\n');

    const csv = csvHeader + '\n' + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=bookings_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Generate hotels report
// @route   GET /api/admin/reports/hotels
// @access  Private (Admin)
exports.generateHotelsReport = async (req, res) => {
  try {
    const { isApproved } = req.query;
    
    let query = {};
    if (isApproved !== undefined) {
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
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Generate revenue report
// @route   GET /api/admin/reports/revenue
// @access  Private (Admin)
exports.generateRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let query = { bookingStatus: 'confirmed', paymentStatus: 'paid' };
    
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const bookings = await Booking.find(query)
      .populate('hotelId', 'name')
      .sort({ createdAt: -1 });

    // Calculate totals
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const totalBookings = bookings.length;
    const totalGuests = bookings.reduce((sum, b) => sum + b.numberOfGuests, 0);
    const totalRooms = bookings.reduce((sum, b) => sum + b.numberOfRooms, 0);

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
    const csvHeader = 'Booking ID,Hotel Name,Check-in,Check-out,Rooms,Guests,Total Price,Created Date';
    
    const csvRows = bookings.map(b => {
      return [
        escapeCsvField(b._id),
        escapeCsvField(b.hotelId?.name || 'N/A'),
        escapeCsvField(new Date(b.checkIn).toLocaleDateString()),
        escapeCsvField(new Date(b.checkOut).toLocaleDateString()),
        escapeCsvField(b.numberOfRooms),
        escapeCsvField(b.numberOfGuests),
        escapeCsvField(b.totalPrice),
        escapeCsvField(new Date(b.createdAt).toLocaleDateString())
      ].join(',');
    }).join('\n');

    // Add summary at the end
    const summary = '\n\nSUMMARY\nTotal Revenue,' + totalRevenue + '\nTotal Bookings,' + totalBookings + '\nTotal Guests,' + totalGuests + '\nTotal Rooms Booked,' + totalRooms;

    const csv = csvHeader + '\n' + csvRows + summary;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=revenue_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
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
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
