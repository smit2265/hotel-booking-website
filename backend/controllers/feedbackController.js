const Feedback = require('../models/Feedback');
const { sendContactFormAcknowledgment } = require('../utils/email');

// @desc    Create feedback
// @route   POST /api/feedback
// @access  Public (Contact form) or Private (Partner/User)
exports.createFeedback = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Subject and message are required'
      });
    }

    const feedback = await Feedback.create({
      senderId: req.user?._id || null,
      senderName: req.user?.name || name || 'Anonymous',
      senderEmail: req.user?.email || email || 'Unknown',
      recipientRole: 'admin',
      subject,
      message
    });

    // Send acknowledgment email to the sender
    const recipientEmail = req.user?.email || email;
    const recipientName = req.user?.name || name || 'Valued Customer';
    if (recipientEmail) {
      sendContactFormAcknowledgment(recipientName, recipientEmail, subject, message).catch(() => {});
    }

    res.status(201).json({
      success: true,
      feedback
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my feedback (for sender)
// @route   GET /api/feedback/my
// @access  Private (Partner)
exports.getMyFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ senderId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      feedback
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all feedback (Admin)
// @route   GET /api/feedback
// @access  Private (Admin)
exports.getAllFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate('senderId', 'name email role')
      .sort({ createdAt: -1 });

    const enriched = feedback.map(f => {
      const obj = f.toObject();
      if (obj.senderId) {
        if (!obj.senderName || obj.senderName === 'Anonymous') obj.senderName = obj.senderId.name;
        if (!obj.senderEmail || obj.senderEmail === 'Unknown') obj.senderEmail = obj.senderId.email;
      }
      return obj;
    });

    res.json({
      success: true,
      feedback: enriched
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Mark feedback as read (Admin)
// @route   PUT /api/feedback/:id/read
// @access  Private (Admin)
exports.markAsRead = async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    ).populate('senderId', 'name email role');

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    res.json({
      success: true,
      feedback
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete feedback (Admin)
// @route   DELETE /api/feedback/:id
// @access  Private (Admin)
exports.deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    await feedback.deleteOne();

    res.json({
      success: true,
      message: 'Feedback deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get unread feedback count (Admin)
// @route   GET /api/feedback/unread-count
// @access  Private (Admin)
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Feedback.countDocuments({ isRead: false });

    res.json({
      success: true,
      unreadCount: count
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
