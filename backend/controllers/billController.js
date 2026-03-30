const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const User = require('../models/User');
const Room = require('../models/Room');
const Payment = require('../models/Payment');
const { generateBookingBillPDF } = require('../utils/pdfBill');

// @desc    Generate booking bill/invoice in PDF format
// @route   GET /api/bookings/:bookingId/bill
// @access  Private (User who made the booking)
exports.generateBookingBill = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId)
      .populate('hotelId', 'name location email address city state phone')
      .populate('roomId', 'roomType price')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to download this bill' });
    }

    const hotel = booking.hotelId;
    const user  = booking.userId;
    const room  = booking.roomId;

    // Fetch payment details for the bill
    const payment = await Payment.findOne({ bookingId: booking._id })
      .sort({ createdAt: -1 });

    // Generate PDF bill with payment details
    const pdfBuffer = await generateBookingBillPDF(booking, hotel, user, room, payment);

    // Send PDF as response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Hotel_Booking_Invoice_${booking._id.toString().slice(-8).toUpperCase()}.pdf`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
