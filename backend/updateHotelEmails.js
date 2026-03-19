const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const updateHotelEmails = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get all hotels
    const hotels = await Hotel.find({});
    console.log(`Found ${hotels.length} hotels`);

    let updatedCount = 0;

    for (const hotel of hotels) {
      // Get the owner/partner's email
      let partnerEmail = '';
      
      if (hotel.ownerId) {
        const ownerId = typeof hotel.ownerId === 'object' ? hotel.ownerId._id : hotel.ownerId;
        const partner = await User.findById(ownerId);
        if (partner) {
          partnerEmail = partner.email;
        }
      }

      if (partnerEmail && hotel.email !== partnerEmail) {
        console.log(`Updating ${hotel.name}: ${hotel.email} -> ${partnerEmail}`);
        hotel.email = partnerEmail;
        await hotel.save();
        updatedCount++;
      }
    }

    console.log(`\n✅ Updated ${updatedCount} hotel emails to partner emails`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

updateHotelEmails();
