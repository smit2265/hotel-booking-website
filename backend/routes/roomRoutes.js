const express = require('express');
const router = express.Router();
const { 
  getRoomsByHotel, 
  getRoom, 
  createRoom, 
  updateRoom, 
  deleteRoom,
  getRoomAvailability
} = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

router.get('/hotel/:hotelId', getRoomsByHotel);
router.get('/hotel/:hotelId/availability', getRoomAvailability);
router.get('/:id', getRoom);
router.post('/', protect, authorize('partner', 'admin'), createRoom);
router.put('/:id', protect, authorize('partner', 'admin'), updateRoom);
router.delete('/:id', protect, authorize('partner', 'admin'), deleteRoom);

module.exports = router;

