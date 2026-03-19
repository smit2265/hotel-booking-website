const mongoose = require('mongoose');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/hotelbooking';

async function reduceHotels() {
  try {
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Get all hotels
    const allHotels = await Hotel.find({});
    console.log(`Total hotels: ${allHotels.length}`);

    // Keep only 40 hotels - keep every 4th hotel to get ~40
    const hotelsToKeep = [];
    const hotelsToDelete = [];

    allHotels.forEach((hotel, index) => {
      if (index < 40) {
        hotelsToKeep.push(hotel._id);
      } else {
        hotelsToDelete.push(hotel._id);
      }
    });

    console.log(`Keeping: ${hotelsToKeep.length} hotels`);
    console.log(`Deleting: ${hotelsToDelete.length} hotels`);

    // Delete rooms for hotels being removed
    const roomsDeleted = await Room.deleteMany({ hotelId: { $in: hotelsToDelete } });
    console.log(`Deleted ${roomsDeleted.deletedCount} rooms`);

    // Delete hotels
    const hotelsDeleted = await Hotel.deleteMany({ _id: { $in: hotelsToDelete } });
    console.log(`Deleted ${hotelsDeleted.deletedCount} hotels`);

    // Verify remaining hotels
    const remainingHotels = await Hotel.find({});
    console.log(`\n✅ Remaining hotels: ${remainingHotels.length}`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

reduceHotels();
