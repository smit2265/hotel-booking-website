const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const fixHotels = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const hotels = await Hotel.find({});
    console.log(`Found ${hotels.length} hotels`);

    for (let hotel of hotels) {
      if (!hotel.address) {
        hotel.address = `${hotel.location}, India`;
        await hotel.save();
        console.log(`Added address to ${hotel.name}`);
      }
    }

    console.log('✅ Fixed all hotels!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

fixHotels();

