const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const User = require('../models/User');

// Helper function to escape CSV fields
const escapeCsvField = (field) => {
  if (field === null || field === undefined) return '';
  const str = String(field);
  if (str.includes(',') || str.includes('\n') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

// @desc    Generate partner bookings report
// @route   GET /api/bookings/partner/report/bookings
// @access  Private (Partner)
exports.generatePartnerBookingsReport = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    // Get partner's hotels
    const hotels = await Hotel.find({ ownerId: req.user._id });
    const hotelIds = hotels.map(h => h._id);
    
    let query = { hotelId: { $in: hotelIds } };
    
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
      .populate('hotelId', 'name location')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    // Generate CSV data
    const csvHeader = 'Booking ID,Hotel Name,Guest Name,Guest Email,Room Type,Check-in,Check-out,Rooms,Guests,Total Price,Status,Payment Status,Created Date';
    
    const csvRows = bookings.map(b => {
      return [
        escapeCsvField(b._id),
        escapeCsvField(b.hotelId?.name || 'N/A'),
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
    res.setHeader('Content-Disposition', `attachment; filename=my_bookings_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Generate partner revenue report
// @route   GET /api/bookings/partner/report/revenue
// @access  Private (Partner)
exports.generatePartnerRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Get partner's hotels
    const hotels = await Hotel.find({ ownerId: req.user._id });
    const hotelIds = hotels.map(h => h._id);
    
    let query = { 
      hotelId: { $in: hotelIds },
      bookingStatus: 'confirmed',
      paymentStatus: 'paid'
    };
    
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
    res.setHeader('Content-Disposition', `attachment; filename=my_revenue_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
