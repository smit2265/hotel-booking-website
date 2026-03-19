
const mongoose = require('mongoose');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

mongoose.connect('mongodb://localhost:27017/hotelbooking').then(async () => {
  console.log('Connected to MongoDB');

  const partner1Id = '69ae72a0a1052e1ba33a1521'; // rudrachothani9@gmail.com
  const partner2Id = '69ae72d0a1052e1ba33a152e'; // harshidghaskata66@gmail.com

  // Partner 1 Hotels (Rudra)
  const hotel1 = await Hotel.create({
    name: 'Sea View Resort',
    description: 'Beautiful beachfront resort with stunning sea views and modern amenities.',
    location: 'Goa, Goa',
    pricePerNight: 4500,
    images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'],
    amenities: ['WiFi', 'Pool', 'Beach Access', 'Restaurant', 'Parking'],
    ownerId: partner1Id,
    rating: 4.5,
    reviewCount: 25,
    isApproved: true
  });

  const hotel2 = await Hotel.create({
    name: 'Mountain Paradise Hotel',
    description: 'Luxurious hotel in the mountains with breathtaking views.',
    location: 'Manali, Himachal Pradesh',
    pricePerNight: 3500,
    images: ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800'],
    amenities: ['WiFi', 'Heating', 'Restaurant', 'Bonfire', 'Parking'],
    ownerId: partner1Id,
    rating: 4.3,
    reviewCount: 18,
    isApproved: true
  });

  const hotel3 = await Hotel.create({
    name: 'City Comfort Inn',
    description: 'Modern hotel in the city center with all amenities.',
    location: 'Ahmedabad, Gujarat',
    pricePerNight: 2500,
    images: ['https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'],
    amenities: ['WiFi', 'Gym', 'Restaurant', 'Parking', 'AC'],
    ownerId: partner1Id,
    rating: 4.0,
    reviewCount: 12,
    isApproved: true
  });

  // Partner 2 Hotels (Harshid)
  const hotel4 = await Hotel.create({
    name: 'Royal Palace Hotel',
    description: 'Grand palace hotel with royal amenities and excellent service.',
    location: 'Jaipur, Rajasthan',
    pricePerNight: 6500,
    images: ['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800'],
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Cultural Show'],
    ownerId: partner2Id,
    rating: 4.7,
    reviewCount: 35,
    isApproved: true
  });

  const hotel5 = await Hotel.create({
    name: 'Lake Side Resort',
    description: 'Serene resort by the lake with peaceful atmosphere.',
    location: 'Udaipur, Rajasthan',
    pricePerNight: 5500,
    images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'],
    amenities: ['WiFi', 'Pool', 'Boating', 'Restaurant', 'Spa'],
    ownerId: partner2Id,
    rating: 4.6,
    reviewCount: 28,
    isApproved: true
  });

  const hotel6 = await Hotel.create({
    name: 'Business Express Hotel',
    description: 'Perfect hotel for business travelers with modern facilities.',
    location: 'Surat, Gujarat',
    pricePerNight: 3000,
    images: ['https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800'],
    amenities: ['WiFi', 'Gym', 'Business Center', 'Restaurant'],
    ownerId: partner2Id,
    rating: 4.2,
    reviewCount: 15,
    isApproved: true
  });

  console.log('Hotels created successfully!');

  // Add rooms for Partner 1 Hotels
  await Room.create({ hotelId: hotel1._id, roomType: 'standard', price: 4500, capacity: 2, amenities: ['AC', 'TV', 'WiFi'], availability: true });
  await Room.create({ hotelId: hotel1._id, roomType: 'deluxe', price: 6500, capacity: 3, amenities: ['AC', 'TV', 'WiFi', 'Balcony'], availability: true });
  await Room.create({ hotelId: hotel1._id, roomType: 'suite', price: 10000, capacity: 4, amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Jacuzzi'], availability: true });

  await Room.create({ hotelId: hotel2._id, roomType: 'standard', price: 3500, capacity: 2, amenities: ['Heating', 'TV', 'WiFi'], availability: true });
  await Room.create({ hotelId: hotel2._id, roomType: 'deluxe', price: 5000, capacity: 3, amenities: ['Heating', 'TV', 'WiFi', 'Mountain View'], availability: true });

  await Room.create({ hotelId: hotel3._id, roomType: 'standard', price: 2500, capacity: 2, amenities: ['AC', 'TV', 'WiFi'], availability: true });
  await Room.create({ hotelId: hotel3._id, roomType: 'deluxe', price: 3500, capacity: 2, amenities: ['AC', 'TV', 'WiFi', 'Work Desk'], availability: true });

  // Add rooms for Partner 2 Hotels
  await Room.create({ hotelId: hotel4._id, roomType: 'standard', price: 6500, capacity: 2, amenities: ['AC', 'TV', 'WiFi'], availability: true });
  await Room.create({ hotelId: hotel4._id, roomType: 'deluxe', price: 9000, capacity: 3, amenities: ['AC', 'TV', 'WiFi', 'Balcony'], availability: true });
  await Room.create({ hotelId: hotel4._id, roomType: 'suite', price: 15000, capacity: 4, amenities: ['AC', 'TV', 'WiFi', 'Private Pool'], availability: true });

  await Room.create({ hotelId: hotel5._id, roomType: 'standard', price: 5500, capacity: 2, amenities: ['AC', 'TV', 'WiFi', 'Lake View'], availability: true });
  await Room.create({ hotelId: hotel5._id, roomType: 'deluxe', price: 7500, capacity: 3, amenities: ['AC', 'TV', 'WiFi', 'Balcony'], availability: true });

  await Room.create({ hotelId: hotel6._id, roomType: 'standard', price: 3000, capacity: 2, amenities: ['AC', 'TV', 'WiFi'], availability: true });
  await Room.create({ hotelId: hotel6._id, roomType: 'deluxe', price: 4200, capacity: 2, amenities: ['AC', 'TV', 'WiFi', 'Work Desk'], availability: true });
  await Room.create({ hotelId: hotel6._id, roomType: 'suite', price: 6000, capacity: 3, amenities: ['AC', 'TV', 'WiFi', 'Living Room'], availability: true });

  console.log('Rooms created successfully!');
  console.log('Partner 1 (rudrachothani9@gmail.com): 3 hotels with rooms');
  console.log('Partner 2 (harshidghaskata66@gmail.com): 3 hotels with rooms');
  process.exit(0);
}).catch(e => console.log(e));

