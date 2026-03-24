const express = require('express');
const router = express.Router();
const { signup, login, getMe, getProfile, updateProfile, updatePassword, registerUser, registerPartner, forgotPassword, resetPassword } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { success: false, message: 'Too many attempts, please try again after 15 minutes' }
});

router.post('/signup', loginLimiter, signup);
router.post('/login', loginLimiter, login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', protect, getMe);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);

// Partner routes - partners can create users and other partners
router.post('/register-user', protect, authorize('partner', 'admin'), registerUser);
router.post('/register-partner', protect, authorize('partner', 'admin'), registerPartner);

module.exports = router;

