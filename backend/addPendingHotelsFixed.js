const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const UNIQUE_PENDING_IMAGES = [
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800'
];

const addPendingHotels = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const partner1 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });
    const partner2 = await User.findOne({ email: 'rudrachothani9@gmail.com' });

    if (!partner1 || !partner2) {
      console.log('Partners not found!');
      process.exit(1);
    }

    console.log('Found partners:', partner1.name, partner2.name);

    // Delete existing pending hotels for these partners
    await Hotel.deleteMany({ 
      ownerId: { $in: [partner1._id, partner2._id] }, 
      isApproved: false 
    });
    console.log('Cleared existing pending hotels');

    // Partner 1 pending hotel
    const pending1 = await Hotel.create({
      name: 'Harshid New Resort - Pending',
      location: 'Pune, Maharashtra',
      pricePerNight: 7200,
      description: 'New resort awaiting approval. Modern facilities with pool and gym.',
      images: [UNIQUE_PENDING_IMAGES[0]],
      amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant'],
      isApproved: false,
      ownerId: partner1._id,
      email: partner1.email,
      phone: '9876543210'
    });

    // Partner 2 pending hotel
    const pending2 = await Hotel.create({
      name: 'Rudra Luxury Stay - Pending',
      location: 'Surat, Gujarat',
      pricePerNight: 8900,
      description: 'Luxury stay under review. Spacious rooms with lake views.',
      images: [UNIQUE_PENDING_IMAGES[1]],
      amenities: ['Spa', 'WiFi', 'Restaurant', 'Parking'],
      isApproved: false,
      ownerId: partner2._id,
      email: partner2.email,
      phone: '9876543211'
    });

    console.log('✅ ADDED 1-1 PENDING HOTELS:');
    console.log(`Partner 1: ${pending1.name}`);
    console.log(`Partner 2: ${pending2.name}`);
    console.log('Now each partner has: 3 approved + 1 pending = 4 hotels total');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

addPendingHotels();

