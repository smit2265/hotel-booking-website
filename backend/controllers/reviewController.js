const Review = require('../models/Review');
const Hotel = require('../models/Hotel');

// @desc    Get reviews for a hotel
// @route   GET /api/reviews/hotel/:hotelId
// @access  Public
exports.getHotelReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ hotelId: req.params.hotelId, isApproved: true })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
exports.createReview = async (req, res) => {
  try {
    const { hotelId, rating, comment, bookingId } = req.body;

    // Check if hotel exists
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Verify booking — must be completed and belong to this user
    const Booking = require('../models/Booking');
    const booking = await Booking.findOne({
      _id: bookingId,
      userId: req.user._id,
      hotelId,
    });

    if (!booking) {
      return res.status(403).json({
        success: false,
        message: 'No valid booking found for this hotel'
      });
    }

    if (booking.bookingStatus === 'cancelled') {
      return res.status(403).json({
        success: false,
        message: 'You cannot review a cancelled booking'
      });
    }

    if (booking.bookingStatus !== 'completed') {
      return res.status(403).json({
        success: false,
        message: 'You can only review after your stay is completed'
      });
    }

    // Check if user already reviewed
    const existingReview = await Review.findOne({
      userId: req.user._id,
      hotelId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this hotel'
      });
    }

    const review = await Review.create({
      userId: req.user._id,
      hotelId,
      bookingId: bookingId || null,
      rating,
      comment,
      isApproved: true
    });

    // Update hotel rating
    const hotelReviews = await Review.find({ hotelId, isApproved: true });
    const totalRating = hotelReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / hotelReviews.length;

    await Hotel.findByIdAndUpdate(hotelId, {
      rating: avgRating,
      reviewCount: hotelReviews.length
    });

    res.status(201).json({
      success: true,
      review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
exports.updateReview = async (req, res) => {
  try {
    let review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check ownership
    if (review.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this review'
      });
    }

    const { rating, comment } = req.body;
    review = await Review.findByIdAndUpdate(
      req.params.id,
      { rating, comment },
      { new: true, runValidators: true }
    );

    // Update hotel rating
    const hotelReviews = await Review.find({ hotelId: review.hotelId, isApproved: true });
    const totalRating = hotelReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / hotelReviews.length;

    await Hotel.findByIdAndUpdate(review.hotelId, {
      rating: avgRating,
      reviewCount: hotelReviews.length
    });

    res.json({
      success: true,
      review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check ownership - user can delete their own review, admin can delete any, partner can delete for their hotels
    const isOwner = review.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    let isPartner = false;
    if (req.user.role === 'partner') {
      const hotel = await Hotel.findById(review.hotelId);
      if (hotel && hotel.ownerId) {
        const ownerId = typeof hotel.ownerId === 'object' ? hotel.ownerId.toString() : hotel.ownerId;
        isPartner = ownerId === req.user._id.toString();
      }
    }

    if (!isOwner && !isAdmin && !isPartner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    const hotelId = review.hotelId;
    await review.deleteOne();

    // Update hotel rating
    const hotelReviews = await Review.find({ hotelId, isApproved: true });
    if (hotelReviews.length > 0) {
      const totalRating = hotelReviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = totalRating / hotelReviews.length;

      await Hotel.findByIdAndUpdate(hotelId, {
        rating: avgRating,
        reviewCount: hotelReviews.length
      });
    } else {
      await Hotel.findByIdAndUpdate(hotelId, {
        rating: 0,
        reviewCount: 0
      });
    }

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get current user's review for a hotel
// @route   GET /api/reviews/my-review/:hotelId
// @access  Private
exports.getMyReview = async (req, res) => {
  try {
    const review = await Review.findOne({
      userId: req.user._id,
      hotelId: req.params.hotelId
    });
    res.json({ success: true, review: review || null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all reviews (Admin)
// @route   GET /api/reviews
// @access  Private (Admin)
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('userId', 'name email')
      .populate('hotelId', 'name location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Approve/Unapprove review (Admin)
// @route   PUT /api/reviews/:id/approve
// @access  Private (Admin)
exports.approveReview = async (req, res) => {
  try {
    const { isApproved } = req.body;

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { new: true }
    ).populate('userId', 'name email').populate('hotelId', 'name location');

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Update hotel rating
    const hotelReviews = await Review.find({ hotelId: review.hotelId._id, isApproved: true });
    if (hotelReviews.length > 0) {
      const totalRating = hotelReviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = totalRating / hotelReviews.length;

      await Hotel.findByIdAndUpdate(review.hotelId._id, {
        rating: avgRating,
        reviewCount: hotelReviews.length
      });
    }

    res.json({
      success: true,
      review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

