const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAdminLedger,
  getPendingPayouts,
  processPayout,
  getAllPayouts,
  getMonthlyReport,
  getPartnerEarnings,
  getPartnerPayoutHistory
} = require('../controllers/payoutController');

// Admin routes
router.get('/admin/ledger',          protect, authorize('admin'), getAdminLedger);
router.get('/admin/pending-payouts', protect, authorize('admin'), getPendingPayouts);
router.post('/admin/process/:partnerId', protect, authorize('admin'), processPayout);
router.get('/admin/all-payouts',     protect, authorize('admin'), getAllPayouts);
router.get('/admin/monthly-report',  protect, authorize('admin'), getMonthlyReport);

// Partner routes
router.get('/partner/earnings',      protect, authorize('partner'), getPartnerEarnings);
router.get('/partner/payout-history',protect, authorize('partner'), getPartnerPayoutHistory);

module.exports = router;
