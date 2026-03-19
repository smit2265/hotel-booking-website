const express = require('express');
const router = express.Router();
const { 
  getHotelReviews, 
  createReview, 
  updateReview, 
  deleteReview,
  getAllReviews,
  approveReview,
  getMyReview
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.get('/hotel/:hotelId', getHotelReviews);
router.get('/my-review/:hotelId', protect, getMyReview);
router.get('/', protect, authorize('admin'), getAllReviews);
router.post('/', protect, createReview);
router.put('/:id', protect, updateReview);
router.put('/:id/approve', protect, authorize('admin'), approveReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;

