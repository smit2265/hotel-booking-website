const express = require('express');
const router = express.Router();
const { getActiveCoupons, validateCoupon, useCoupon } = require('../controllers/couponController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/', getActiveCoupons);
router.post('/validate', protect, validateCoupon);
router.post('/use', protect, useCoupon);

module.exports = router;
