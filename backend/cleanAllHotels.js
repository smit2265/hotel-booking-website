const mongoose = require('mongoose');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/hotelbooking';

async function cleanAllHotels() {
  try {
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Delete all hotels
    const hotelsDeleted = await Hotel.deleteMany({});
    console.log(`Deleted ${hotelsDeleted.deletedCount} hotels`);

    // Delete all rooms
    const roomsDeleted = await Room.deleteMany({});
    console.log(`Deleted ${roomsDeleted.deletedCount} rooms`);

    // Delete all bookings
    const bookingsDeleted = await Booking.deleteMany({});
    console.log(`Deleted ${bookingsDeleted.deletedCount} bookings`);

    console.log('\nAll hotels, rooms, and bookings have been deleted successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

cleanAllHotels();
