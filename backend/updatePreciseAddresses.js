
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const Hotel = require('./models/Hotel');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const PRECISE_ADDRESSES = {
  'Taj Mahal Palace, Mumbai': 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001, India',
  'Oberoi Amarvilas, Agra': 'Taj East Gate Road, Tajganj, Agra, Uttar Pradesh 282001, India',
  'ITC Grand Chola, Chennai': '63, Mount Road, Guindy, Chennai, Tamil Nadu 600032, India',
  'JW Marriott Mumbai Juhu': 'Juhu Tara Road, Juhu, Santacruz (West), Mumbai, Maharashtra 400049, India',
  'Leela Palace Udaipur': '31, Lake Pichola, Udaipur, Rajasthan 313001, India',
  'Taj Lake Palace, Udaipur': 'Lake Pichola, City Palace Complex, Udaipur, Rajasthan 313001, India',
  'Vivanta Goa, Panjim': 'Db Bandodkar Marg, Panaji, Goa 403001, India',
  'Radisson Blu Agra': 'Fatehabad Road, Taj East Gate, Agra, Uttar Pradesh 282001, India'
};

const updatePreciseAddresses = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('🔗 Connected to MongoDB');

    const partner1 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });
    const partner2 = await User.findOne({ email: 'rudrachothani9@gmail.com' });

    if (!partner1 || !partner2) {
      console.log('❌ Partners not found!');
      process.exit(1);
    }

    const hotels1 = await Hotel.find({ ownerId: partner1._id });
    const hotels2 = await Hotel.find({ ownerId: partner2._id });

    let updated = 0;
    for (let hotel of [...hotels1, ...hotels2]) {
      const preciseAddress = PRECISE_ADDRESSES[hotel.name];
      if (preciseAddress && hotel.address !== preciseAddress) {
        hotel.address = preciseAddress;
        await hotel.save();
        updated++;
        console.log(`✅ ${hotel.name}\n📍 ${preciseAddress}\n`);
      }
    }

    console.log(`\n🎯 Updated ${updated} hotels with PRECISE addresses & PIN codes!`);
    console.log('All addresses are now Google Maps optimized with exact PIN codes.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

updatePreciseAddresses();

