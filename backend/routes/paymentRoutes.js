const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createPaymentOrder,
  verifyPayment,
  getKey,
  getMyPayments,
  getPartnerPayments,
  getAllPayments
} = require('../controllers/paymentController');

router.get('/key', getKey);
router.post('/create-order', protect, createPaymentOrder);
router.post('/verify', protect, verifyPayment);
router.get('/my-payments', protect, getMyPayments);
router.get('/partner-payments', protect, getPartnerPayments);
router.get('/all', protect, getAllPayments);

module.exports = router;
