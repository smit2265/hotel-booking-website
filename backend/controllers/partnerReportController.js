const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const User = require('../models/User');

const currentMonthRange = () => {
  const now = new Date();
  return {
    start: new Date(now.getFullYear(), now.getMonth(), 1),
    end:   new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  };
};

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
    
    // Build query - handle partial date filters
    let query = { hotelId: { $in: hotelIds } };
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
    // If no dates provided, query all records
    
    if (status && status !== 'all') {
      query.bookingStatus = status;
    }

    const bookings = await Booking.find(query)
      .populate('hotelId', 'name location')
      .populate('roomId', 'roomType')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    // Generate CSV data
    const csvHeader = 'Booking ID,Hotel Name,Guest Name,Guest Email,Room Type,Check-in,Check-out,Rooms,Original Price,Discount,Total Paid,Refund Amount,Refund Type,Status,Payment Status,Created Date';
    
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
    res.setHeader('Content-Disposition', `attachment; filename=my_bookings_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Generate partner revenue & earnings report (merged)
// @route   GET /api/bookings/partner/report/revenue
// @access  Private (Partner)
exports.generatePartnerRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;

    const hotels = await Hotel.find({ ownerId: req.user._id });
    const hotelIds = hotels.map(h => h._id);

    // Build query - handle partial date filters
    let query = { hotelId: { $in: hotelIds } };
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
    // If no dates provided, query all records
    
    if (status && status !== 'all') query.bookingStatus = status;

    const bookings = await Booking.find(query)
      .populate('hotelId', 'name')
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    const bookingIds = bookings.map(b => b._id);
    const CommissionLedger = require('../models/CommissionLedger');
    const ledgerEntries = await CommissionLedger.find({ bookingId: { $in: bookingIds } }).lean();
    const ledgerMap = ledgerEntries.reduce((acc, l) => { acc[l.bookingId.toString()] = l; return acc; }, {});

    const totalOriginal   = ledgerEntries.reduce((s, l) => s + (l.originalPrice || 0), 0);
    const totalDiscount   = ledgerEntries.reduce((s, l) => s + (l.discountAmount || 0), 0);
    const totalFinalPaid  = ledgerEntries.reduce((s, l) => s + (l.finalPaidAmount || 0), 0);
    const totalCommission = ledgerEntries.reduce((s, l) => s + (l.commissionAmount || 0), 0);
    const totalEarnings   = ledgerEntries.reduce((s, l) => s + (l.hotelEarnings || 0), 0);
    const totalBookings   = bookings.length;
    const totalRooms      = bookings.reduce((sum, b) => sum + b.numberOfRooms, 0);

    const csvHeader = 'Booking ID,Hotel,Guest,Check-in,Check-out,Rooms,Original Price,Discount (Admin),Final Paid,Commission (15%),Your Earnings,Booking Status,Payment Status,Date';
    const csvRows = bookings.map(b => {
      const l = ledgerMap[b._id.toString()];
      const payStatus = b.paymentStatus === 'refunded' && b.refundType === 'partial' ? 'partial_refund' : b.paymentStatus;
      return [
        escapeCsvField(b._id),
        escapeCsvField(b.hotelId?.name || 'N/A'),
        escapeCsvField(b.guestDetails?.name || b.userId?.name || 'N/A'),
        escapeCsvField(new Date(b.checkIn).toLocaleDateString()),
        escapeCsvField(new Date(b.checkOut).toLocaleDateString()),
        escapeCsvField(b.numberOfRooms),
        escapeCsvField(l ? l.originalPrice : (b.originalPrice || b.totalPrice)),
        escapeCsvField(l ? l.discountAmount : (b.discountApplied || 0)),
        escapeCsvField(l ? l.finalPaidAmount : b.totalPrice),
        escapeCsvField(l ? l.commissionAmount : 'N/A'),
        escapeCsvField(l ? l.hotelEarnings : 'N/A'),
        escapeCsvField(b.bookingStatus),
        escapeCsvField(payStatus),
        escapeCsvField(new Date(b.createdAt).toLocaleDateString())
      ].join(',');
    }).join('\n');

    const summary = '\n\nSUMMARY' +
      '\nTotal Original Revenue,' + totalOriginal +
      '\nTotal Discount (Admin-funded),' + totalDiscount +
      '\nTotal Final Paid,' + totalFinalPaid +
      '\nCommission (15% of Gross),' + totalCommission +
      '\nYour Net Earnings,' + totalEarnings +
      '\nTotal Bookings,' + totalBookings +
      '\nTotal Rooms Booked,' + totalRooms;

    const csv = csvHeader + '\n' + csvRows + summary;
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=revenue_earnings_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};