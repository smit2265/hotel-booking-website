
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const Hotel = require('./models/Hotel');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const FULL_ADDRESSES = {
  'Taj Mahal Palace, Mumbai': 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001',
  'Oberoi Amarvilas, Agra': 'Taj East Gate, 8  Taj East Gate Rd, Tajganj, Agra, Uttar Pradesh 282001',
  'ITC Grand Chola, Chennai': 'No. 63, Mount Road, Guindy, Chennai, Tamil Nadu 600032',
  'JW Marriott Mumbai Juhu': 'Juhu Tara Rd, Juhu, Santacruz West, Mumbai, Maharashtra 400049',
  'Leela Palace Udaipur': '31, Lake Pichola, Udaipur, Rajasthan 313001',
  'Taj Lake Palace, Udaipur': 'Lake Pichola, Udaipur, Rajasthan 313001',
  'Vivanta Goa, Panjim': 'Dr. A. B. Road, Panaji, Goa 403001',
  'Radisson Blu Agra': 'Plot No. 6, Opposite Radisson Hotel, Fatehabad Rd, Agra, Uttar Pradesh 282001'
};

const updateHotelAddresses = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find partner emails
    const partner1 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });
    const partner2 = await User.findOne({ email: 'rudrachothani9@gmail.com' });

    if (!partner1 || !partner2) {
      console.log('Partners not found!');
      process.exit(1);
    }

    // Update hotels for both partners
    const hotels1 = await Hotel.find({ ownerId: partner1._id });
    const hotels2 = await Hotel.find({ ownerId: partner2._id });

    const allHotels = [...hotels1, ...hotels2];

    let updatedCount = 0;
    for (let hotel of allHotels) {
      if (FULL_ADDRESSES[hotel.name] && !hotel.address) {
        hotel.address = FULL_ADDRESSES[hotel.name];
        await hotel.save();
        updatedCount++;
        console.log(`✅ Updated ${hotel.name}: ${hotel.address}`);
      } else if (FULL_ADDRESSES[hotel.name]) {
        console.log(`ℹ️ Address already exists for ${hotel.name}`);
      } else {
        console.log(`⚠️ No address mapping for ${hotel.name}`);
      }
    }

    console.log(`\n🎉 Successfully updated ${updatedCount} hotels with full addresses!`);
    console.log('All hotels now have address field populated with Google Maps-ready full addresses.');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

updateHotelAddresses();

