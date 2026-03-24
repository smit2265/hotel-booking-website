const express = require('express');
const router = express.Router();
const { 
  getHotels, 
  getHotel, 
  createHotel, 
  updateHotel, 
  deleteHotel,
  getPartnerHotels,
  getPopularHotels,
  getCitiesByState,
  getAllStates
} = require('../controllers/hotelController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/multerConfig');

const handleUpload = (req, res, next) => {
  upload.array('images', 10)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message || 'File upload error' });
    }
    next();
  });
};

router.get('/states', getAllStates);
router.get('/cities/:state', getCitiesByState);
router.get('/popular', getPopularHotels);
router.get('/partner/my-hotels', protect, authorize('partner', 'admin'), getPartnerHotels);
router.get('/', getHotels);
router.get('/:id', getHotel);
router.post('/', protect, authorize('partner', 'admin'), handleUpload, createHotel);
router.put('/:id', protect, authorize('partner', 'admin'), handleUpload, updateHotel);
router.delete('/:id', protect, authorize('partner', 'admin'), deleteHotel);

module.exports = router;

