const User = require('../models/User');
const Hotel = require('../models/Hotel');

// @desc    Add hotel to favorites
// @route   POST /api/favorites/:hotelId
// @access  Private
exports.addFavorite = async (req, res) => {
  try {
    const hotelId = req.params.hotelId;
    
    // Check if hotel exists
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Check if already in favorites
    if (user.favorites.includes(hotelId)) {
      return res.status(400).json({
        success: false,
        message: 'Hotel already in favorites'
      });
    }

    user.favorites.push(hotelId);
    await user.save();

    res.json({
      success: true,
      message: 'Hotel added to favorites',
      favorites: user.favorites
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Remove hotel from favorites
// @route   DELETE /api/favorites/:hotelId
// @access  Private
exports.removeFavorite = async (req, res) => {
  try {
    const hotelId = req.params.hotelId;
    
    const user = await User.findById(req.user._id);
    
    // Check if in favorites
    if (!user.favorites.includes(hotelId)) {
      return res.status(400).json({
        success: false,
        message: 'Hotel not in favorites'
      });
    }

    user.favorites = user.favorites.filter(fav => fav.toString() !== hotelId);
    await user.save();

    res.json({
      success: true,
      message: 'Hotel removed from favorites',
      favorites: user.favorites
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user favorites
// @route   GET /api/favorites
// @access  Private
exports.getFavorites = async (req, res) => {
  try {
    const Room = require('../models/Room');
    const user = await User.findById(req.user._id)
      .populate({
        path: 'favorites',
        select: 'name location images rating reviewCount isApproved'
      });

    // Filter out any favorites that might be undefined (deleted hotels)
    let favorites = user.favorites.filter(fav => fav !== null);

    // For each favorite hotel, fetch the lowest price from Room
    favorites = await Promise.all(favorites.map(async (hotel) => {
      const rooms = await Room.find({ hotelId: hotel._id });
      const pricePerNight = rooms.length > 0 ? Math.min(...rooms.map(r => r.price)) : 0;
      return { ...hotel.toObject(), pricePerNight };
    }));

    res.json({
      success: true,
      favorites
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Check if hotel is in favorites
// @route   GET /api/favorites/:hotelId/check
// @access  Private
exports.checkFavorite = async (req, res) => {
  try {
    const hotelId = req.params.hotelId;
    const user = await User.findById(req.user._id);
    
    const isFavorite = user.favorites.includes(hotelId);

    res.json({
      success: true,
      isFavorite
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

