const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const User = require('../models/User');
const Room = require('../models/Room');
const { sendBookingConfirmation, sendCancellationEmail } = require('../utils/email');

exports.sendBookingNotification = async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const booking = await Booking.findById(bookingId)
      .populate('hotelId')
      .populate('roomId')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if hotel and user are properly populated
    if (!booking.hotelId || !booking.userId) {
      return res.status(400).json({
        success: false,
        message: 'Missing hotel or user details in booking'
      });
    }

    const hotel = booking.hotelId;
    const user = booking.userId;
    const room = booking.roomId;

    // Check if hotel has email
    if (!hotel.email) {
      return res.status(400).json({
        success: false,
        message: 'Hotel email not found'
      });
    }

    // Check if user has email
    if (!user.email) {
      return res.status(400).json({
        success: false,
        message: 'User email not found'
      });
    }

    await sendBookingConfirmation(booking, hotel, user, room);
    res.json({
      success: true,
      message: 'Booking notification sent to hotel owner and user'
    });
  } catch (error) {
    console.error('Error sending booking notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send notification: ' + error.message
    });
  }
};

exports.sendCancellationNotification = async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const booking = await Booking.findById(bookingId)
      .populate('hotelId')
      .populate('roomId')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if hotel and user are properly populated
    if (!booking.hotelId || !booking.userId) {
      return res.status(400).json({
        success: false,
        message: 'Missing hotel or user details in booking'
      });
    }

    const hotel = booking.hotelId;
    const user = booking.userId;
    const room = booking.roomId;

    // Check if hotel has email
    if (!hotel.email) {
      return res.status(400).json({
        success: false,
        message: 'Hotel email not found'
      });
    }

    // Check if user has email
    if (!user.email) {
      return res.status(400).json({
        success: false,
        message: 'User email not found'
      });
    }

    await sendCancellationEmail(booking, hotel, user, room);
    res.json({
      success: true,
      message: 'Cancellation notification sent to hotel owner and user'
    });
  } catch (error) {
    console.error('Error sending cancellation notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send notification: ' + error.message
    });
  }
};

