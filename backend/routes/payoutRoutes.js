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
  getPartnerPayoutHistory,
  createPayoutRequest,
  getMyPayoutRequests,
  getAllPayoutRequests,
  resolvePayoutRequest
} = require('../controllers/payoutController');

// Admin routes
router.get('/admin/ledger',                    protect, authorize('admin'), getAdminLedger);
router.get('/admin/pending-payouts',           protect, authorize('admin'), getPendingPayouts);
router.post('/admin/process/:partnerId',       protect, authorize('admin'), processPayout);
router.get('/admin/all-payouts',               protect, authorize('admin'), getAllPayouts);
router.get('/admin/monthly-report',            protect, authorize('admin'), getMonthlyReport);
router.get('/admin/requests',                  protect, authorize('admin'), getAllPayoutRequests);
router.put('/admin/requests/:id',              protect, authorize('admin'), resolvePayoutRequest);

// Partner routes
router.get('/partner/earnings',                protect, authorize('partner'), getPartnerEarnings);
router.get('/partner/payout-history',          protect, authorize('partner'), getPartnerPayoutHistory);
router.post('/partner/request',                protect, authorize('partner'), createPayoutRequest);
router.get('/partner/requests',                protect, authorize('partner'), getMyPayoutRequests);

module.exports = router;
