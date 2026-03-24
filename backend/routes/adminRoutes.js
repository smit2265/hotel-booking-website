const express = require('express');
const router = express.Router();
const { 
  getDashboardStats,
  getAllUsers,
  getAllPartners,
  toggleUserBlock,
  unblockUser,
  togglePartnerBlock,
  unblockPartner,
  approvePartner,
  rejectPartner,
  deleteUser,
  getAllHotels,
  approveHotel,
  rejectHotel,
  deleteHotel,
  getAllBookingsAdmin,
  cancelBookingAdmin,
  getAllReviewsAdmin,
  deleteReviewAdmin,
  sendWarningEmail,
  sendUserWarningEmail,
  sendPartnerWarningEmail,
  getRecentActivities,
  generateBookingsReport,
  generateHotelsReport,
  generateUsersReport,
  generateRevenueReport
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Protect all routes
router.use(protect, authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);
router.get('/activities', getRecentActivities);

// Users management
router.get('/users', getAllUsers);
router.get('/partners', getAllPartners);
router.put('/users/:id/block', toggleUserBlock);
router.put('/users/:id/unblock', unblockUser);
router.put('/partners/:id/block', togglePartnerBlock);
router.put('/partners/:id/unblock', unblockPartner);
router.put('/partners/:id/approve', approvePartner);
router.put('/partners/:id/reject', rejectPartner);
router.put('/partners/:id/approve', approvePartner);
router.put('/partners/:id/reject', rejectPartner);
router.delete('/users/:id', deleteUser);
router.post('/users/:id/warning', sendUserWarningEmail);
router.post('/partners/:id/warning', sendPartnerWarningEmail);

// Hotels management
router.get('/hotels', getAllHotels);
router.put('/hotels/:id/approve', approveHotel);
router.put('/hotels/:id/reject', rejectHotel);
router.delete('/hotels/:id', deleteHotel);
router.post('/hotels/:id/warning', sendWarningEmail);

// Bookings management
router.get('/bookings', getAllBookingsAdmin);
router.put('/bookings/:id/cancel', cancelBookingAdmin);

// Reviews management
router.get('/reviews', getAllReviewsAdmin);
router.delete('/reviews/:id', deleteReviewAdmin);

// Reports
router.get('/reports/bookings', generateBookingsReport);
router.get('/reports/hotels', generateHotelsReport);
router.get('/reports/users', generateUsersReport);
router.get('/reports/revenue', generateRevenueReport);

module.exports = router;
