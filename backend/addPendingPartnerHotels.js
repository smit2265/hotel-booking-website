const mongoose = require('mongoose');
const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const pendingHotelsData = [
  // Pending hotels for Partner 1
  {
    name: 'Skyline Resort Mahabaleshwar',
    location: 'Mahabaleshwar, Maharashtra',
    description: 'Hill station resort with panoramic views',
    address: 'Mahabaleshwar - 412806',
    pricePerNight: 5500,
    rating: 4.3,
    amenities: ['WiFi', 'Pool', 'Mountain View', 'Restaurant'],
    email: 'rudrachothani9@gmail.com',
    partner: 'partner1'
  },
  {
    name: 'Beachfront Villa Daman',
    location: 'Daman, Gujarat',
    description: 'Coastal villa with private beach access',
    address: 'Daman - 396210',
    pricePerNight: 4500,
    rating: 4.2,
    amenities: ['WiFi', 'Beach', 'Private Pool', 'Restaurant'],
    email: 'rudrachothani9@gmail.com',
    partner: 'partner1'
  },
  // Pending hotels for Partner 2
  {
    name: 'Mountain View Resort Mussoorie',
    location: 'Mussoorie, Uttarakhand',
    description: 'Himalayan resort with breathtaking views',
    address: 'Mussoorie - 248179',
    pricePerNight: 6000,
    rating: 4.4,
    amenities: ['WiFi', 'Mountain View', 'Spa', 'Restaurant'],
    email: 'harshidghaskata66@gmail.com',
    partner: 'partner2'
  },
  {
    name: 'Backwater Houseboat Alleppey',
    location: 'Alleppey, Kerala',
    description: 'Authentic Kerala houseboat experience',
    address: 'Alleppey - 688001',
    pricePerNight: 7500,
    rating: 4.6,
    amenities: ['WiFi', 'Backwater View', 'Houseboat', 'Meals Included'],
    email: 'harshidghaskata66@gmail.com',
    partner: 'partner2'
  }
];

async function addPendingHotels() {
  try {
    await mongoose.connect('mongodb://localhost:27017/hotelbooking');
    console.log('Connected to MongoDB');

    // Find the partners
    const partner1 = await User.findOne({ email: 'rudrachothani9@gmail.com' });
    const partner2 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });

    console.log('Partner 1:', partner1.email, partner1._id);
    console.log('Partner 2:', partner2.email, partner2._id);

    let hotelCount = 0;

    for (const hotelData of pendingHotelsData) {
      const partner = hotelData.partner === 'partner1' ? partner1 : partner2;
      
      const hotel = new Hotel({
        name: hotelData.name,
        location: hotelData.location,
        description: hotelData.description,
        address: hotelData.address,
        pricePerNight: hotelData.pricePerNight,
        rating: hotelData.rating,
        amenities: hotelData.amenities,
        ownerId: partner._id,
        email: partner.email,
        isApproved: false, // Pending
        images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800']
      });
      
      await hotel.save();
      hotelCount++;

      // Add a room for the hotel
      const room = new Room({
        hotelId: hotel._id,
        roomType: 'standard',
        price: hotelData.pricePerNight,
        capacity: 2,
        amenities: hotelData.amenities.slice(0, 4),
        totalRooms: 5,
        availability: true
      });
      await room.save();

      console.log(`Added (Pending): ${hotelData.name} - ${hotelData.location}`);
    }

    console.log(`\nTotal pending hotels added: ${hotelCount}`);
    console.log(`Partner 1 (rudrachothani9@gmail.com): 2 pending hotels`);
    console.log(`Partner 2 (harshidghaskata66@gmail.com): 2 pending hotels`);

    await mongoose.disconnect();
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
  }
}

addPendingHotels();
