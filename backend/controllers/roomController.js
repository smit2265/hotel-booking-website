const Room = require('../models/Room');
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');

// @desc    Get all rooms for a hotel
// @route   GET /api/rooms/hotel/:hotelId
// @access  Public
exports.getRoomsByHotel = async (req, res) => {
  try {
    const rooms = await Room.find({ hotelId: req.params.hotelId });

    // Calculate booked rooms for each room type
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const roomsWithBookings = await Promise.all(rooms.map(async (room) => {
      // Get confirmed bookings where checkOut >= today (still active)
      const bookings = await Booking.find({
        roomId: room._id,
        bookingStatus: 'confirmed',
        checkOut: { $gte: today }
      });

      const bookedRooms = bookings.reduce((sum, b) => sum + (b.numberOfRooms || 1), 0);
      const availableRooms = room.totalRooms - bookedRooms;

      return {
        ...room.toObject(),
        bookedRooms,
        availableRooms,
        isFullyBooked: availableRooms <= 0
      };
    }));

    res.json({
      success: true,
      rooms: roomsWithBookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public
exports.getRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate('hotelId');

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      room
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// @desc    Create new room
// @route   POST /api/rooms
// @access  Private (Partner/Admin)
exports.createRoom = async (req, res) => {
  try {
    const { hotelId, roomType, price, capacity, totalRooms, images, amenities } = req.body;

    // Check if hotel exists and user owns it
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    if (hotel.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add room to this hotel'
      });
    }

    if (!hotel.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Hotel must be approved before adding rooms'
      });
    }

    const room = await Room.create({
      hotelId,
      roomType,
      price,
      capacity,
      totalRooms: totalRooms || 1,
      images: images || [],
      amenities: amenities || []
    });

    res.status(201).json({
      success: true,
      room
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private (Owner/Admin)
exports.updateRoom = async (req, res) => {
  try {
    let room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check ownership through hotel
    const hotel = await Hotel.findById(room.hotelId);
    if (hotel.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this room'
      });
    }

    room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      room
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private (Owner/Admin)
exports.deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check ownership through hotel
    const hotel = await Hotel.findById(room.hotelId);
    if (hotel.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this room'
      });
    }

    await room.deleteOne();

    res.json({
      success: true,
      message: 'Room deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get room availability for specific dates
// @route   GET /api/rooms/hotel/:hotelId/availability
// @access  Public
exports.getRoomAvailability = async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;
    
    if (!checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Please provide checkIn and checkOut dates'
      });
    }

    const rooms = await Room.find({ hotelId: req.params.hotelId });
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    const roomsWithAvailability = await Promise.all(rooms.map(async (room) => {
      // Get bookings that overlap with the requested dates
      // Overlap exists if: existing.checkIn < new.checkOut AND existing.checkOut > new.checkIn
      const bookings = await Booking.find({
        roomId: room._id,
        bookingStatus: 'confirmed',
        $or: [
          { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } }
        ]
      });

      const bookedRooms = bookings.reduce((sum, b) => sum + (b.numberOfRooms || 1), 0);
      const availableRooms = room.totalRooms - bookedRooms;

      return {
        ...room.toObject(),
        bookedRooms,
        availableRooms,
        isFullyBooked: availableRooms <= 0
      };
    }));

    res.json({
      success: true,
      rooms: roomsWithAvailability
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

