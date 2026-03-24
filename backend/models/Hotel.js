const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide hotel name'],
    trim: true,
    maxlength: [100, 'Hotel name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide description']
  },

  location: {
    type: String,
    required: [true, 'Please provide location']
  },
  address: {
    type: String,
    required: [true, 'Please provide full address']
  },
  city: {
    type: String,
    default: ''
  },
  state: {
    type: String,
    default: ''
  },
  country: {
    type: String,
    default: 'India'
  },
  mapLink: {
    type: String,
    default: ''
  },
  checkInTime: {
    type: String,
    default: '10:00'
  },
  checkOutTime: {
    type: String,
    default: '09:00'
  },


  images: [{
    type: String
  }],
  amenities: [{
    type: String
  }],
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  email: {
    type: String,
    required: [true, 'Please provide hotel contact email'],
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
hotelSchema.index({ location: 'text', name: 'text' });
hotelSchema.index({ ownerId: 1 });
hotelSchema.index({ city: 1 });
hotelSchema.index({ isApproved: 1, rating: -1 });

module.exports = mongoose.model('Hotel', hotelSchema);

