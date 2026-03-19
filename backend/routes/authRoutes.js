const express = require('express');
const router = express.Router();
const { signup, login, getMe, updateProfile, updatePassword, registerUser, registerPartner } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);

// Partner routes - partners can create users and other partners
router.post('/register-user', protect, authorize('partner', 'admin'), registerUser);
router.post('/register-partner', protect, authorize('partner', 'admin'), registerPartner);

module.exports = router;

