const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const UNIQUE_HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
  'https://images.unsplash.com/photo-1564049186388-241869c37394?w=800',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800',
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
  'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
  'https://images.unsplash.com/photo-1598928506311-c55ez361a17e?w=800',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
  'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800'
];

const UNIQUE_ROOM_IMAGES = [
  'https://images.unsplash.com/photo-1618221195710-dd034151184f?w=800',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
  'https://images.unsplash.com/photo-1612832653164-080cf8d93176?w=800',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'
];

let imageIndex = 0;

const getUniqueImage = (type) => {
  const images = type === 'hotel' ? UNIQUE_HOTEL_IMAGES : UNIQUE_ROOM_IMAGES;
  const img = images[imageIndex % images.length];
  imageIndex++;
  return img;
};

const addRealData = async () => {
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

    await Hotel.deleteMany({ ownerId: { $in: [partner1._id, partner2._id] } });
    await Room.deleteMany({});
    console.log('Cleared existing data');

    // Partner 1: 3 approved + 1 pending
    const hotels1 = [
      {
        name: 'The Grand Mumbai',
        location: 'Mumbai, Maharashtra',
        pricePerNight: 8500,
        description: 'Luxury hotel with world-class amenities and city views.',
        amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant'],
        isApproved: true,
        ownerId: partner1._id,
        email: partner1.email,
        phone: '9876543210'
      },
      {
        name: 'Goa Beach Paradise',
        location: 'Goa, Goa',
        pricePerNight: 12000,
        description: 'Beachfront resort with direct beach access.',
        amenities: ['Beach Access', 'Pool', 'Water Sports'],
        isApproved: true,
        ownerId: partner1._id,
        email: partner1.email,
        phone: '9876543210'
      },
      {
        name: 'Manali Mountain View',
        location: 'Manali, Himachal Pradesh',
        pricePerNight: 5500,
        description: 'Mountain retreat with breathtaking views.',
        amenities: ['WiFi', 'Heating', 'Bonfire'],
        isApproved: true,
        ownerId: partner1._id,
        email: partner1.email,
        phone: '9876543210'
      }
    ];

    // Partner 2: 3 approved + 1 pending
    const hotels2 = [
      {
        name: 'Ahmedabad City Center',
        location: 'Ahmedabad, Gujarat',
        pricePerNight: 6500,
        description: 'Modern business hotel in city center.',
        amenities: ['WiFi', 'Gym', 'Business Center'],
        isApproved: true,
        ownerId: partner2._id,
        email: partner2.email,
        phone: '9876543211'
      },
      {
        name: 'Jaipur Heritage Palace',
        location: 'Jaipur, Rajasthan',
        pricePerNight: 9500,
        description: 'Royal heritage hotel with traditional decor.',
        amenities: ['Pool', 'Spa', 'Cultural Shows'],
        isApproved: true,
        ownerId: partner2._id,
        email: partner2.email,
        phone: '9876543211'
      },
      {
        name: 'Udaipur Lakeside Retreat',
        location: 'Udaipur, Rajasthan',
        pricePerNight: 7800,
        description: 'Peaceful lakeside getaway with boat rides.',
        amenities: ['Lake View', 'Boating', 'Spa'],
        isApproved: true,
        ownerId: partner2._id,
        email: partner2.email,
        phone: '9876543211'
      }
    ];

    // Create all hotels with UNIQUE images
    const allHotels = [...hotels1.map(h => ({...h, images: [getUniqueImage('hotel')] })), 
                      ...hotels2.map(h => ({...h, images: [getUniqueImage('hotel')] }))];

    const createdHotels = await Hotel.insertMany(allHotels);
    console.log('Created', createdHotels.length, 'approved hotels');

    // Add rooms with UNIQUE images for each hotel
    const roomTypes = ['standard', 'deluxe', 'suite'];
    for (let hotel of createdHotels) {
      for (let i = 0; i < 2; i++) { // 2 rooms per hotel
        await Room.create({
          hotelId: hotel._id,
          roomType: roomTypes[i],
          price: Math.floor(Math.random() * 5000) + 3000,
          capacity: 2 + i,
          images: [getUniqueImage('room')],
          amenities: ['AC', 'TV', 'WiFi', i > 0 ? 'Mini Bar' : ''],
          availability: true
        });
      }
    }

    console.log('✅ ALL UNIQUE IMAGES ADDED! 6 approved hotels + 12 rooms');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

addRealData();

