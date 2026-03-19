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
      .populate('roomId', 'roomType pricePerNight')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if the user is the one who made the booking
    if (booking.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to download this bill'
      });
    }

    const hotel = booking.hotelId;
    const user = booking.userId;
    const room = booking.roomId;

    // Calculate nights
    const checkInDate = new Date(booking.checkIn);
    const checkOutDate = new Date(booking.checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

    // Calculate discount if coupon was applied
    const originalPrice = booking.originalPrice || (room?.pricePerNight || 0) * nights * booking.numberOfRooms;
    const discountAmount = originalPrice - booking.totalPrice;

    // Generate bill content
    const billContent = `
================================================================================
                            HOTEL BOOKING INVOICE
================================================================================

Invoice Number: ${booking._id}
Booking Date: ${new Date(booking.createdAt).toLocaleDateString()}

--------------------------------------------------------------------------------
HOTEL DETAILS
--------------------------------------------------------------------------------
Hotel Name: ${hotel.name}
Address: ${hotel.address}, ${hotel.city}, ${hotel.state}
Phone: ${hotel.phone || 'N/A'}

--------------------------------------------------------------------------------
GUEST DETAILS
--------------------------------------------------------------------------------
Name: ${user.name}
Email: ${user.email}
Phone: ${user.phone || 'N/A'}

--------------------------------------------------------------------------------
BOOKING DETAILS
--------------------------------------------------------------------------------
Booking ID: ${booking._id}
Room Type: ${room?.roomType || 'Standard'}
Check-in Date: ${checkInDate.toLocaleDateString()}
Check-out Date: ${checkOutDate.toLocaleDateString()}
Number of Nights: ${nights}
Number of Rooms: ${booking.numberOfRooms}
Number of Guests: ${booking.numberOfGuests}

--------------------------------------------------------------------------------
PAYMENT DETAILS
--------------------------------------------------------------------------------
Price per Night: ₹${room?.pricePerNight || (originalPrice / nights / booking.numberOfRooms).toFixed(2)}
Number of Rooms: ${booking.numberOfRooms}
Number of Nights: ${nights}
Subtotal (Original Price): ₹${originalPrice}
${booking.couponCode ? `Coupon Applied: ${booking.couponCode}
Discount: -₹${discountAmount}` : ''}

--------------------------------------------------------------------------------
TOTAL AMOUNT PAID: ₹${booking.totalPrice}
--------------------------------------------------------------------------------
Payment Status: ${booking.paymentStatus === 'paid' ? 'PAID' : 'PENDING'}
Booking Status: ${booking.bookingStatus.toUpperCase()}

--------------------------------------------------------------------------------
Terms & Conditions:
1. This is a computer-generated invoice and does not require a signature.
2. Please present this invoice at the time of check-in.
3. For any queries, contact the hotel directly.
4. Cancellation policy applies as per hotel rules.

================================================================================
                    Thank you for booking with HotelBook!
================================================================================
    `.trim();

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename=booking_bill_${booking._id}.txt`);
    res.send(billContent);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
