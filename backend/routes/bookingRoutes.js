const express = require('express');
const router = express.Router();
const { 
  createBooking, 
  getMyBookings, 
  getBooking, 
  cancelBooking,
  getPartnerBookings,
  getAllBookings,
  getUserBookings,
  updateBookingStatus
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createBooking);
router.get('/my-bookings', protect, getMyBookings);
router.get('/partner/bookings', protect, authorize('partner', 'admin'), getPartnerBookings);
router.get('/user/:userId', protect, authorize('admin', 'partner'), getUserBookings);
router.get('/', protect, authorize('admin'), getAllBookings);
router.get('/:id', protect, getBooking);
router.put('/:id/cancel', protect, cancelBooking);
router.put('/:id/status', protect, authorize('partner', 'admin'), updateBookingStatus);

// Email notification routes for admin panel
const { sendBookingNotification, sendCancellationNotification } = require('../controllers/notificationController');
router.post('/:bookingId/notify/booking', protect, authorize('admin'), sendBookingNotification);
router.post('/:bookingId/notify/cancellation', protect, authorize('admin'), sendCancellationNotification);

// Partner report routes
const { generatePartnerBookingsReport, generatePartnerRevenueReport } = require('../controllers/partnerReportController');
router.get('/partner/report/bookings', protect, authorize('partner'), generatePartnerBookingsReport);
router.get('/partner/report/revenue', protect, authorize('partner'), generatePartnerRevenueReport);

// Bill generation
const { generateBookingBill } = require('../controllers/billController');
router.get('/:bookingId/bill', protect, generateBookingBill);

module.exports = router;

