const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  sendBookingNotification,
  sendCancellationNotification
} = require('../controllers/notificationController');

// All routes require authentication
router.use(protect);

// Notification management
router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllAsRead);

// Email notifications (admin only)
router.post('/booking/:bookingId', sendBookingNotification);
router.post('/cancellation/:bookingId', sendCancellationNotification);

module.exports = router;
