const express = require('express');
const router = express.Router();
const { 
  getHotels, 
  getHotel, 
  createHotel, 
  updateHotel, 
  deleteHotel,
  getPartnerHotels,
  getPopularHotels
} = require('../controllers/hotelController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/multerConfig');

router.get('/popular', getPopularHotels);
router.get('/partner/my-hotels', protect, authorize('partner', 'admin'), getPartnerHotels);
router.get('/', getHotels);
router.get('/:id', getHotel);
router.post('/', protect, authorize('partner', 'admin'), upload.array('images', 10), createHotel);
router.put('/:id', protect, authorize('partner', 'admin'), upload.array('images', 10), updateHotel);
router.delete('/:id', protect, authorize('partner', 'admin'), deleteHotel);

module.exports = router;

