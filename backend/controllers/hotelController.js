
const Hotel = require('../models/Hotel');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const User = require('../models/User');

// @desc    Get all hotels
// @route   GET /api/hotels
// @access  Public
exports.getHotels = async (req, res) => {
  try {
    const { location, minPrice, maxPrice, rating, search, page = 1, limit = 12 } = req.query;

    let query = {};

    // Filter by approved hotels only for public
    if (!req.user || req.user.role === 'user') {
      query.isApproved = true;
    }

    // Get blocked partner IDs to exclude their hotels
    const blockedPartners = await User.find({ role: 'partner', isBlocked: true }).select('_id');
    const blockedPartnerIds = blockedPartners.map(p => p._id);
    query.ownerId = { $nin: blockedPartnerIds };

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (minPrice || maxPrice) {
      query.$expr = {
        $and: [
          { $gte: [{ $min: '$rooms.price' }, Number(minPrice || 0)] },
          { $lte: [{ $max: '$rooms.price' }, Number(maxPrice || Number.MAX_VALUE)] }
        ]
      };
    }

    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const skip = (pageNumber - 1) * limitNumber;

const hotels = await Hotel.aggregate([
  { $lookup: { from: 'rooms', localField: '_id', foreignField: 'hotelId', as: 'rooms' } },
  { $match: query },
  { $lookup: { from: 'users', localField: 'ownerId', foreignField: '_id', as: 'ownerId' } },
  { $unwind: { path: '$ownerId', preserveNullAndEmptyArrays: true } },
  {
    $addFields: {
      pricePerNight: { $min: '$rooms.price' }
    }
  },
  { $skip: skip },
  { $limit: limitNumber },
  { $sort: { createdAt: -1 } },
  { $project: { name: 1, location: 1, address: 1, images: 1, rating: 1, reviewCount: 1, amenities: 1, pricePerNight: 1, isApproved: 1, ownerId: 1 } }
]);

const totalAggregation = await Hotel.aggregate([
  { $lookup: { from: 'rooms', localField: '_id', foreignField: 'hotelId', as: 'rooms' } },
  { $match: query },
  { $count: 'total' }
]);
const total = totalAggregation[0]?.total || 0;

    res.json({
      success: true,
      hotels,
      totalPages: Math.ceil(total / limitNumber),
      currentPage: pageNumber,
      total
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single hotel
// @route   GET /api/hotels/:id
// @access  Public
exports.getHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id).populate('ownerId', 'name email phone');

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Check if hotel is approved (for non-admin/partner users)
    const isOwner = req.user && hotel.ownerId._id.toString() === req.user._id.toString();
    if (!hotel.isApproved && (!req.user || (req.user.role !== 'admin' && !isOwner))) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Check if partner is blocked (for non-admin users)
    const owner = await User.findById(hotel.ownerId._id);
    if (owner && owner.isBlocked && (!req.user || req.user.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Get hotel rooms
    const rooms = await Room.find({ hotelId: hotel._id });

    // Calculate lowest price from rooms
    const lowestPrice = rooms.length > 0 ? Math.min(...rooms.map(r => r.price)) : 0;

    // Get dates from query params to calculate availability
    const { checkIn, checkOut } = req.query;

    // Calculate available rooms for each room type if dates provided
    let roomsWithAvailability = rooms;
    if (checkIn && checkOut) {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      roomsWithAvailability = await Promise.all(rooms.map(async (room) => {
        // Find bookings for this room in the date range
        const bookings = await Booking.find({
          roomId: room._id,
          bookingStatus: 'confirmed',
          $or: [
            { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } }
          ]
        });

        const bookedRooms = bookings.reduce((sum, b) => sum + b.numberOfRooms, 0);
        const availableRooms = (room.totalRooms || 1) - bookedRooms;

        return {
          ...room.toObject(),
          availableRooms: Math.max(0, availableRooms),
          isAvailable: availableRooms > 0
        };
      }));
    } else {
      // Just add totalRooms and availableRooms fields
      roomsWithAvailability = rooms.map(room => ({
        ...room.toObject(),
        totalRooms: room.totalRooms || 1,
        availableRooms: room.totalRooms || 1,
        isAvailable: room.availability
      }));
    }

    res.json({
      success: true,
      hotel: { ...hotel.toObject(), pricePerNight: lowestPrice },
      rooms: roomsWithAvailability
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new hotel
// @route   POST /api/hotels
// @access  Private (Partner/Admin)
exports.createHotel = async (req, res) => {
  try {
    let { name, description, location, address, email, amenities, ownerId } = req.body;
    
    // Parse amenities if it's a string (from FormData)
    if (typeof amenities === 'string') {
      try {
        amenities = JSON.parse(amenities);
      } catch (e) {
        amenities = [];
      }
    }

    // Get uploaded image URLs
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file =>
        file.path.startsWith('http') ? file.path : `/uploads/${file.filename}`
      );
    }
    
    // Also accept URL images in the request body (for backward compatibility)
    if (req.body.images) {
      let bodyImages = req.body.images;
      if (typeof bodyImages === 'string') {
        bodyImages = JSON.parse(bodyImages);
      }
      if (Array.isArray(bodyImages)) {
        images = [...images, ...bodyImages.filter(img => img && img.trim() !== '')];
      }
    }

    // If admin provides ownerId, use it; otherwise use the logged in user's ID
    const hotelOwnerId = req.user.role === 'admin' && ownerId ? ownerId : req.user._id;

    const hotel = await Hotel.create({
      name,
      description,
      location,
      address: address || location,
      email,
      images,
      amenities: amenities || [],
      ownerId: hotelOwnerId,
      isApproved: req.user.role === 'admin' ? true : false
    });

    res.status(201).json({
      success: true,
      hotel
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update hotel
// @route   PUT /api/hotels/:id
// @access  Private (Owner/Admin)
exports.updateHotel = async (req, res) => {
  try {
    let hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Check ownership
    console.log('Hotel owner:', hotel.ownerId);
    console.log('Request user:', req.user._id);
    console.log('User role:', req.user.role);
    
    if (hotel.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this hotel'
      });
    }

    console.log('Updating hotel with data:', req.body);
    
    // Process the update data
    let updateData = { ...req.body };
    
    // Parse amenities if it's a string (from FormData)
    if (typeof updateData.amenities === 'string') {
      try {
        updateData.amenities = JSON.parse(updateData.amenities);
      } catch (e) {
        delete updateData.amenities;
      }
    }

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      const uploadedImages = req.files.map(file =>
        file.path.startsWith('http') ? file.path : `/uploads/${file.filename}`
      );
      
      // Get existing images
      let existingImages = hotel.images || [];
      if (typeof updateData.images === 'string') {
        try {
          existingImages = JSON.parse(updateData.images);
        } catch (e) {
          existingImages = [];
        }
      } else if (Array.isArray(updateData.images)) {
        existingImages = updateData.images;
      }
      
      // Combine existing images with new uploads
      updateData.images = [...existingImages.filter(img => img && img.trim() !== ''), ...uploadedImages];
    } else if (updateData.images) {
      // Handle URL images from body
      if (typeof updateData.images === 'string') {
        try {
          updateData.images = JSON.parse(updateData.images);
        } catch (e) {
          // Keep as string if not valid JSON
        }
      }
    }
    
    hotel = await Hotel.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: false }
    );
    
    console.log('Hotel updated successfully:', hotel);

    res.json({
      success: true,
      hotel
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete hotel
// @route   DELETE /api/hotels/:id
// @access  Private (Owner/Admin)
exports.deleteHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Check ownership
    if (hotel.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this hotel'
      });
    }

    // Delete hotel and rooms
    await Room.deleteMany({ hotelId: hotel._id });
    await hotel.deleteOne();

    res.json({
      success: true,
      message: 'Hotel deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get partner hotels
// @route   GET /api/hotels/partner/my-hotels
// @access  Private (Partner)
exports.getPartnerHotels = async (req, res) => {
  try {
    const Room = require('../models/Room');
    
    // First get all partner hotels
    const hotels = await Hotel.find({ ownerId: req.user._id })
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });
    
    // Get all rooms in the database first to debug
    const allRooms = await Room.find({}).lean();
    console.log('Total rooms in database:', allRooms.length);
    if (allRooms.length > 0) {
      console.log('Sample room:', JSON.stringify(allRooms[0]));
    }
    
    // Get rooms for each hotel and find min price
    const hotelsWithPrice = await Promise.all(
      hotels.map(async (hotel) => {
        // Query rooms using hotelId as ObjectId
        const rooms = await Room.find({ hotelId: hotel._id });
        
        // Calculate min price
        let pricePerNight = 0;
        if (rooms && rooms.length > 0) {
          const prices = rooms.map(r => Number(r.price)).filter(p => p > 0);
          if (prices.length > 0) {
            pricePerNight = Math.min(...prices);
          }
        }
        
        return {
          ...hotel.toObject(),
          pricePerNight,
          _debugRoomsCount: rooms.length
        };
      })
    );
    
    res.json({
      success: true,
      hotels: hotelsWithPrice
    });
  } catch (error) {
    console.error('Error fetching partner hotels:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get popular hotels
// @route   GET /api/hotels/popular
// @access  Public
exports.getPopularHotels = async (req, res) => {
  try {
    const hotels = await Hotel.aggregate([
      { $match: { isApproved: true } },
      { $lookup: { from: 'rooms', localField: '_id', foreignField: 'hotelId', as: 'rooms' } },
      {
        $addFields: {
          pricePerNight: { $min: '$rooms.price' }
        }
      },
      { $sort: { rating: -1, reviewCount: -1 } },
      { $limit: 6 },
      { $project: { name: 1, location: 1, address: 1, images: 1, rating: 1, reviewCount: 1, amenities: 1, pricePerNight: 1, isApproved: 1 } }
    ]);

    res.json({
      success: true,
      hotels
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


