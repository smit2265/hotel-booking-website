const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const User = require('../models/User');
const Room = require('../models/Room');

// @desc    Generate booking bill/invoice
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

    const checkInDate  = new Date(booking.checkIn);
    const checkOutDate = new Date(booking.checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

    // originalPrice = room price × nights × rooms (before discount)
    const originalPrice  = booking.originalPrice || (room?.price || 0) * nights * booking.numberOfRooms;
    const discountAmount = booking.discountApplied || 0;
    const pricePerNight  = room?.price || (nights * booking.numberOfRooms > 0 ? (originalPrice / (nights * booking.numberOfRooms)).toFixed(2) : 0);

    const sep  = '--------------------------------------------------------------------------------';
    const sep2 = '================================================================================';

    const couponLine = booking.couponCode
      ? `Coupon Applied: ${booking.couponCode}\nDiscount (Admin-funded): -Rs.${discountAmount}`
      : '';

    const billContent = [
      sep2,
      '                            HOTEL BOOKING INVOICE',
      sep2,
      '',
      `Invoice Number : ${booking._id}`,
      `Booking Date   : ${new Date(booking.createdAt).toLocaleDateString()}`,
      '',
      sep,
      'HOTEL DETAILS',
      sep,
      `Hotel Name : ${hotel.name}`,
      `Address    : ${hotel.address || ''}, ${hotel.city || ''}, ${hotel.state || ''}`,
      `Phone      : ${hotel.phone || 'N/A'}`,
      '',
      sep,
      'GUEST DETAILS',
      sep,
      `Name  : ${user.name}`,
      `Email : ${user.email}`,
      `Phone : ${user.phone || 'N/A'}`,
      '',
      sep,
      'BOOKING DETAILS',
      sep,
      `Booking ID       : ${booking._id}`,
      `Room Type        : ${room?.roomType || 'Standard'}`,
      `Check-in Date    : ${checkInDate.toLocaleDateString()}`,
      `Check-out Date   : ${checkOutDate.toLocaleDateString()}`,
      `Number of Nights : ${nights}`,
      `Number of Rooms  : ${booking.numberOfRooms}`,
      '',
      sep,
      'PAYMENT DETAILS',
      sep,
      `Price per Night        : Rs.${pricePerNight}`,
      `Number of Rooms        : ${booking.numberOfRooms}`,
      `Number of Nights       : ${nights}`,
      `Subtotal (Original)    : Rs.${originalPrice}`,
      couponLine,
      '',
      sep,
      `TOTAL AMOUNT PAID: Rs.${booking.totalPrice}`,
      sep,
      `Payment Status : ${booking.paymentStatus === 'paid' ? 'PAID' : booking.paymentStatus.toUpperCase()}`,
      `Booking Status : ${booking.bookingStatus.toUpperCase()}`,
      '',
      sep,
      'Terms & Conditions:',
      '1. This is a computer-generated invoice and does not require a signature.',
      '2. Please present this invoice at the time of check-in.',
      '3. For any queries, contact the hotel directly.',
      '4. Cancellation policy applies as per hotel rules.',
      '',
      sep2,
      '                    Thank you for booking with HotelHub!',
      sep2,
    ].filter(line => line !== null && line !== undefined).join('\n');

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename=booking_bill_${booking._id}.txt`);
    res.send(billContent);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
