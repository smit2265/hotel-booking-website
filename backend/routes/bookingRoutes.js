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
  updateBookingStatus,
  getUpcomingBookings
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');
const { sendBookingNotification, sendCancellationNotification } = require('../controllers/notificationController');
const { generatePartnerBookingsReport, generatePartnerRevenueReport } = require('../controllers/partnerReportController');
const { generateBookingBill } = require('../controllers/billController');

// All specific/static routes MUST come before /:id to avoid route shadowing
router.post('/', protect, createBooking);
router.get('/', protect, authorize('admin'), getAllBookings);
router.get('/my-bookings', protect, getMyBookings);
router.get('/upcoming', protect, getUpcomingBookings);
router.get('/partner/bookings', protect, authorize('partner', 'admin'), getPartnerBookings);
router.get('/partner/report/bookings', protect, authorize('partner'), generatePartnerBookingsReport);
router.get('/partner/report/revenue', protect, authorize('partner'), generatePartnerRevenueReport);
router.get('/user/:userId', protect, authorize('admin', 'partner'), getUserBookings);
router.get('/:bookingId/bill', protect, generateBookingBill);

// Dynamic /:id routes come last
router.get('/:id', protect, getBooking);
router.put('/:id/cancel', protect, cancelBooking);
router.put('/:id/status', protect, authorize('partner', 'admin'), updateBookingStatus);
router.post('/:bookingId/notify/booking', protect, authorize('admin'), sendBookingNotification);
router.post('/:bookingId/notify/cancellation', protect, authorize('admin'), sendCancellationNotification);

module.exports = router;

