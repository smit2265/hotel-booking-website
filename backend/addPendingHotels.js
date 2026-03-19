const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const Hotel = require('./models/Hotel');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const addPendingHotels = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find partners
    const partner1 = await User.findOne({ email: 'rudrachothani9@gmail.com' });
    const partner2 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });

    if (!partner1 || !partner2) {
      console.log('Partners not found!');
      process.exit(1);
    }

    console.log('Found partners:', partner1.name, partner2.name);

    // Add pending hotel for partner 1 (rudrachothani9@gmail.com)
    const hotel1 = await Hotel.create({
      name: 'Sunset Beach Resort',
      description: 'A beautiful beachfront resort with amazing sunset views',
      location: 'Goa, Goa',
      pricePerNight: 4500,
      images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'],
      amenities: ['WiFi', 'Pool', 'Beach Access', 'Restaurant', 'Bar'],
      ownerId: partner1._id,
      email: 'rudrachothani9@gmail.com',
      isApproved: false
    });
    console.log('Created pending hotel for partner 1:', hotel1.name);

    // Add pending hotel for partner 2 (harshidghaskata66@gmail.com)
    const hotel2 = await Hotel.create({
      name: 'Mountain Paradise Hotel',
      description: 'A serene mountain retreat with breathtaking views',
      location: 'Manali, Himachal Pradesh',
      pricePerNight: 3800,
      images: ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800'],
      amenities: ['WiFi', 'Heating', 'Restaurant', 'Bonfire', 'Parking'],
      ownerId: partner2._id,
      email: 'harshidghaskata66@gmail.com',
      isApproved: false
    });
    console.log('Created pending hotel for partner 2:', hotel2.name);

    console.log('\n✅ Successfully created 2 pending hotels!');
    console.log('\nPending Hotels:');
    console.log('1. Sunset Beach Resort - Owner: rudrachothani9@gmail.com');
    console.log('2. Mountain Paradise Hotel - Owner: harshidghaskata66@gmail.com');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

addPendingHotels();
