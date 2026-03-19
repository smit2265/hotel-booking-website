const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  addFavorite,
  removeFavorite,
  getFavorites,
  checkFavorite
} = require('../controllers/favoritesController');

router.use(protect);

// Get all favorites - must come first
router.get('/', getFavorites);

// Check if hotel is favorite - must come before :hotelId route
router.get('/:hotelId/check', checkFavorite);

// Add/remove favorite
router.post('/:hotelId', addFavorite);
router.delete('/:hotelId', removeFavorite);

module.exports = router;
