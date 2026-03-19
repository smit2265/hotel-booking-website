const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createFeedback,
  getMyFeedback,
  getAllFeedback,
  markAsRead,
  deleteFeedback,
  getUnreadCount
} = require('../controllers/feedbackController');

// Partner and User routes - allow both to create and view their own feedback
router.post('/', protect, authorize('partner', 'user'), createFeedback);
router.get('/my', protect, authorize('partner', 'user'), getMyFeedback);

// Admin routes
router.get('/', protect, authorize('admin'), getAllFeedback);
router.get('/unread-count', protect, authorize('admin'), getUnreadCount);
router.put('/:id/read', protect, authorize('admin'), markAsRead);
router.delete('/:id', protect, authorize('admin'), deleteFeedback);

module.exports = router;
