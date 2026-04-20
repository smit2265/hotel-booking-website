
const Hotel = require('../models/Hotel');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { validateObjectId } = require('../middleware/auth');
const { sendHotelRejectionEmail } = require('../utils/email');

const serverError = (res, error) => res.status(500).json({
  success: false,
  message: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
});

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

    const pageNumber = Math.max(1, parseInt(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit) || 12));
    const skip = (pageNumber - 1) * limitNumber;

const hotels = await Hotel.aggregate([
  { $lookup: { from: 'rooms', localField: '_id', foreignField: 'hotelId', as: 'rooms' } },
  { $match: query },
  { $lookup: { from: 'users', localField: 'ownerId', foreignField: '_id', as: 'ownerId' } },
  { $unwind: { path: '$ownerId', preserveNullAndEmptyArrays: true } },
  { $addFields: { pricePerNight: { $min: '$rooms.price' } } },
  { $sort: { createdAt: -1 } },
  { $skip: skip },
  { $limit: limitNumber },
  { $project: { name: 1, location: 1, address: 1, city: 1, state: 1, images: 1, rating: 1, reviewCount: 1, amenities: 1, pricePerNight: 1, isApproved: 1, ownerId: 1 } }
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
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid hotel ID' });
    }
    const hotel = await Hotel.findById(req.params.id).populate('ownerId', 'name email phone');

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Check if hotel is approved (for non-admin/partner users)
    const isOwner = req.user && hotel.ownerId && hotel.ownerId._id && hotel.ownerId._id.toString() === req.user._id.toString();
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

      if (isNaN(checkInDate) || isNaN(checkOutDate) || checkOutDate <= checkInDate) {
        return res.status(400).json({ success: false, message: 'Invalid date range' });
      }

      roomsWithAvailability = await Promise.all(rooms.map(async (room) => {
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
    let { name, description, location, address, city, state, country, mapLink, checkInTime, checkOutTime, email, amenities, ownerId } = req.body;
    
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

    // Default hotel email to owner's email if not provided
    const owner = await User.findById(hotelOwnerId, 'email').lean();
    const hotelEmail = (email && email.trim()) ? email.trim() : owner?.email;

    if (!hotelEmail) {
      return res.status(400).json({ success: false, message: 'Hotel email is required. Please provide a contact email.' });
    }

    if (!name || !description || !location) {
      return res.status(400).json({ success: false, message: 'Name, description and location are required.' });
    }

    const hotel = await Hotel.create({
      name,
      description,
      location,
      address: address || location,
      city: city || '',
      state: state || '',
      country: country || 'India',
      mapLink: mapLink || '',
      checkInTime: checkInTime || '14:00',
      checkOutTime: checkOutTime || '11:00',
      email: hotelEmail,
      images,
      amenities: amenities || [],
      ownerId: hotelOwnerId,
      isApproved: req.user.role === 'admin' ? true : false
    });

    // Send hotel registration confirmation email
    if (owner) {
      const { sendHotelRegistrationEmail } = require('../utils/email');
      sendHotelRegistrationEmail(owner, hotel.name).catch(() => {});
    }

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
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid hotel ID' });
    }
    let hotel = await Hotel.findById(req.params.id);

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
        message: 'Not authorized to update this hotel'
      });
    }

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
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid hotel ID' });
    }
    const hotel = await Hotel.findById(req.params.id).populate('ownerId');

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Check ownership
    if (hotel.ownerId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this hotel'
      });
    }

    // Send rejection email if admin is deleting/rejecting a pending hotel
    if (req.user.role === 'admin' && !hotel.isApproved) {
      await sendHotelRejectionEmail(hotel.ownerId, hotel.name, 'Your hotel did not meet our requirements.');
    }

    // Delete hotel and rooms (bookings kept for records)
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
    
    const hotels = await Hotel.find({ ownerId: req.user._id })
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });
    
    const hotelIds = hotels.map(h => h._id);
    const allRooms = await Room.find({ hotelId: { $in: hotelIds } }).lean();

    const roomsByHotel = allRooms.reduce((acc, room) => {
      const key = room.hotelId.toString();
      if (!acc[key]) acc[key] = [];
      acc[key].push(room);
      return acc;
    }, {});
    
    const hotelsWithPrice = hotels.map((hotel) => {
      const rooms = roomsByHotel[hotel._id.toString()] || [];
      const prices = rooms.map(r => Number(r.price)).filter(p => p > 0);
      return {
        ...hotel.toObject(),
        pricePerNight: prices.length > 0 ? Math.min(...prices) : 0
      };
    });
    
    res.json({
      success: true,
      hotels: hotelsWithPrice
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all cities in a specific state
// @route   GET /api/hotels/cities/:state
// @access  Public
exports.getCitiesByState = async (req, res) => {
  try {
    const { state } = req.params;
    
    if (!state) {
      return res.status(400).json({ 
        success: false, 
        message: 'State parameter is required' 
      });
    }

    // Get unique cities from approved hotels in the specified state
    const cities = await Hotel.distinct('city', { 
      state: { $regex: new RegExp(`^${state}$`, 'i') },
      isApproved: true,
      city: { $exists: true, $ne: '' }
    });

    res.json({
      success: true,
      cities: cities.filter(c => c && c.trim() !== '').sort()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all states with hotels
// @route   GET /api/hotels/states
// @access  Public
exports.getAllStates = async (req, res) => {
  try {
    // Get unique states from approved hotels
    const states = await Hotel.distinct('state', { 
      isApproved: true,
      state: { $exists: true, $ne: '' }
    });

    res.json({
      success: true,
      states: states.filter(s => s && s.trim() !== '').sort()
    });
  } catch (error) {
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
      { $lookup: { from: 'bookings', localField: '_id', foreignField: 'hotelId', as: 'bookings' } },
      {
        $addFields: {
          pricePerNight: { $min: '$rooms.price' },
          bookingCount: { $size: '$bookings' }
        }
      },
      { $sort: { bookingCount: -1, rating: -1, reviewCount: -1 } },
      { $limit: 6 },
      { $project: { name: 1, location: 1, address: 1, city: 1, state: 1, images: 1, rating: 1, reviewCount: 1, amenities: 1, pricePerNight: 1, isApproved: 1, bookingCount: 1 } }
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


