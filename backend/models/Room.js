const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  hotelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: true
  },
  roomType: {
    type: String,
    required: [true, 'Please provide room type'],
    enum: ['standard', 'deluxe', 'suite', 'presidential']
  },
  price: {
    type: Number,
    required: [true, 'Please provide price']
  },
  capacity: {
    type: Number,
    required: [true, 'Please provide capacity'],
    default: 2
  },
  images: [{
    type: String
  }],
  amenities: [{
    type: String
  }],
  totalRooms: {
    type: Number,
    default: 1,
    min: 1
  },
  availability: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
roomSchema.index({ hotelId: 1 });
roomSchema.index({ hotelId: 1, availability: 1 });

module.exports = mongoose.model('Room', roomSchema);

