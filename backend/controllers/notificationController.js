const Notification = require('../models/Notification');
const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const User = require('../models/User');
const Room = require('../models/Room');
const { sendBookingConfirmation, sendCancellationEmail, sendHotelApprovalEmail } = require('../utils/email');

// @desc    Get notifications for a user
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get unread notification count
// @route   GET /api/notifications/unread-count
// @access  Private
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({ 
      userId: req.user._id, 
      isRead: false 
    });

    res.json({ success: true, unreadCount: count });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send booking notification
// @route   POST /api/notifications/booking/:bookingId
// @access  Private (Admin)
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

    const hotel = booking.hotelId;
    const user = booking.userId;
    const room = booking.roomId;

    if (!hotel.email || !user.email) {
      return res.status(400).json({
        success: false,
        message: 'Missing hotel or user details'
      });
    }

    await sendBookingConfirmation(booking, hotel, user, room);
    res.json({ success: true, message: 'Booking notification sent' });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send notification: ' + error.message
    });
  }
};

// @desc    Send cancellation notification
// @route   POST /api/notifications/cancellation/:bookingId
// @access  Private (Admin)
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

    const hotel = booking.hotelId;
    const user = booking.userId;
    const room = booking.roomId;

    if (!hotel.email || !user.email) {
      return res.status(400).json({
        success: false,
        message: 'Missing hotel or user details'
      });
    }

    await sendCancellationEmail(booking, hotel, user, room);
    res.json({
      success: true,
      message: 'Cancellation notification sent'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send notification: ' + error.message
    });
  }
};

// Helper function to create notification
exports.createNotification = async (userId, type, title, message, relatedId = null, relatedType = null) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      relatedId,
      relatedType
    });
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error.message);
    return null;
  }
};
