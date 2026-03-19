const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const Review = require('./models/Review');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const cleanup = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // // Delete all users
    // await User.deleteMany({});
    // console.log('✅ All users deleted');

    // Delete all hotels
    await Hotel.deleteMany({});
    console.log('✅ All hotels deleted');

    // Delete all rooms
    await Room.deleteMany({});
    console.log('✅ All rooms deleted');

    // Delete all bookings
    await Booking.deleteMany({});
    console.log('✅ All bookings deleted');

    // Delete all reviews
    await Review.deleteMany({});
    console.log('✅ All reviews deleted');

    console.log('\n=====================================');
    console.log('✅ All data deleted successfully!');
    console.log('=====================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error deleting data:', error);
    process.exit(1);
  }
};

cleanup();
