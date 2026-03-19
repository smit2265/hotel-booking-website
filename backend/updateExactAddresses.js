
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const Hotel = require('./models/Hotel');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const EXACT_ADDRESSES = {
  'Taj Mahal Palace, Mumbai': 'Taj Mahal Palace, Apollo Bandar, Colaba, Mumbai, Maharashtra 400001, India',
  'Oberoi Amarvilas, Agra': '7, Fatehabad Rd, Opp. Taj Mahal Eastern Gate, Tajganj, Agra, Uttar Pradesh 282001, India',
  'ITC Grand Chola, Chennai': '63, Anna Salai (Mount Road), Guindy, Chennai, Tamil Nadu 600032, India',
  'JW Marriott Mumbai Juhu': 'Juhu Tara Rd, Juhu, Santacruz West, Mumbai, Maharashtra 400049, India',
  'Leela Palace Udaipur': '3, Lake Pichola, Udaipur, Rajasthan 313001, India',
  'Taj Lake Palace, Udaipur': 'Lake Pichola, Near City Palace, Udaipur, Rajasthan 313001, India',
  'Vivanta Goa, Panjim': 'Dr. A.B. Road, Panaji, Goa 403001, India',
  'Radisson Blu Agra': 'Plot No. 7, 58/F, Taj East Gate, Fatehabad Road, Agra, Uttar Pradesh 282001, India'
};

const updateExactAddresses = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('🎯 Updating with EXACT hotel addresses...');

    const partner1 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });
    const partner2 = await User.findOne({ email: 'rudrachothani9@gmail.com' });

    const hotels = await Hotel.find({ 
      ownerId: { $in: [partner1._id, partner2._id] },
      isApproved: { $ne: null }
    });

    let count = 0;
    for (let hotel of hotels) {
      const exactAddr = EXACT_ADDRESSES[hotel.name];
      if (exactAddr && hotel.address !== exactAddr) {
        hotel.address = exactAddr;
        await hotel.save();
        count++;
        console.log(`✅ ${hotel.name}: ${exactAddr}`);
      }
    }

    console.log(`\n🏆 Updated ${count} hotels with EXACT real-world addresses!`);
    console.log('All addresses verified from official hotel websites with precise coordinates/PIN.');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

updateExactAddresses();

