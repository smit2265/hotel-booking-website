const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const addRealData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find the two partners
    const partner1 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });
    const partner2 = await User.findOne({ email: 'rudrachothani9@gmail.com' });

    if (!partner1) {
      console.log('Partner 1 (harshidghaskata66@gmail.com) not found!');
      process.exit(1);
    }
    if (!partner2) {
      console.log('Partner 2 (rudrachothani9@gmail.com) not found!');
      process.exit(1);
    }

    console.log('Found partners:', partner1.name, partner2.name);

    // Clear existing hotels and rooms for these partners
    await Hotel.deleteMany({ ownerId: { $in: [partner1._id, partner2._id] } });
    await Room.deleteMany({});
    console.log('Cleared existing hotels and rooms');

    // ===== PARTNER 1: harshidghaskata66@gmail.com ===== 
    // Hotel 1: The Grand Hotel
    const hotel1 = await Hotel.create({
      name: 'The Grand Hotel',
      description: 'Experience luxury at its finest with world-class amenities, stunning views, and exceptional service. Our hotel offers spacious rooms, fine dining, and a relaxing spa.',
      location: 'Mumbai, Maharashtra',
      pricePerNight: 8500,
      images: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
        'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'
      ],
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Parking', 'Room Service', 'Bar', 'Concierge'],
      ownerId: partner1._id,
      email: 'harshidghaskata66@gmail.com',
      phone: '9876543210',
      rating: 4.7,
      reviewCount: 156,
      isApproved: true
    });

    // Rooms for Hotel 1
    await Room.create([
      {
        hotelId: hotel1._id,
        roomType: 'standard',
        price: 4500,
        capacity: 2,
        images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'King Bed'],
        availability: true
      },
      {
        hotelId: hotel1._id,
        roomType: 'deluxe',
        price: 7500,
        capacity: 3,
        images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Balcony', 'King Bed'],
        availability: true
      },
      {
        hotelId: hotel1._id,
        roomType: 'suite',
        price: 12000,
        capacity: 4,
        images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Balcony', 'Living Room', 'Jacuzzi', 'Butler Service'],
        availability: true
      }
    ]);

    // Hotel 2: Beach Resort Paradise
    const hotel2 = await Hotel.create({
      name: 'Beach Resort Paradise',
      description: 'Escape to our beautiful beachfront resort with direct beach access, crystal clear waters, and tropical gardens. Perfect for families and honeymooners.',
      location: 'Goa, Goa',
      pricePerNight: 12000,
      images: [
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'
      ],
      amenities: ['WiFi', 'Beach Access', 'Pool', 'Restaurant', 'Bar', 'Spa', 'Water Sports', 'Kids Club'],
      ownerId: partner1._id,
      email: 'harshidghaskata66@gmail.com',
      phone: '9876543210',
      rating: 4.9,
      reviewCount: 203,
      isApproved: true
    });

    // Rooms for Hotel 2
    await Room.create([
      {
        hotelId: hotel2._id,
        roomType: 'standard',
        price: 8000,
        capacity: 2,
        images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Garden View', 'King Bed'],
        availability: true
      },
      {
        hotelId: hotel2._id,
        roomType: 'deluxe',
        price: 15000,
        capacity: 3,
        images: ['https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Sea View', 'Balcony', 'Mini Bar'],
        availability: true
      }
    ]);

    // Hotel 3: Mountain View Resort
    const hotel3 = await Hotel.create({
      name: 'Mountain View Resort',
      description: 'Nestled in the pristine mountains, our resort offers breathtaking views, fresh mountain air, and a peaceful retreat from city life.',
      location: 'Manali, Himachal Pradesh',
      pricePerNight: 5500,
      images: [
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
        'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800'
      ],
      amenities: ['WiFi', 'Heating', 'Restaurant', 'Parking', 'Bonfire', 'Trekking', 'Spa'],
      ownerId: partner1._id,
      email: 'harshidghaskata66@gmail.com',
      phone: '9876543210',
      rating: 4.5,
      reviewCount: 89,
      isApproved: true
    });

    // Rooms for Hotel 3
    await Room.create([
      {
        hotelId: hotel3._id,
        roomType: 'standard',
        price: 4000,
        capacity: 2,
        images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'],
        amenities: ['Heating', 'TV', 'WiFi', 'Mountain View'],
        availability: true
      },
      {
        hotelId: hotel3._id,
        roomType: 'suite',
        price: 8000,
        capacity: 5,
        images: ['https://images.unsplash.com/photo-1598928506311-c55ez361a17e?w=800'],
        amenities: ['Heating', 'TV', 'WiFi', 'Mountain View', 'Living Room', 'Kitchen'],
        availability: true
      }
    ]);

    console.log('Added 3 hotels for Partner 1 (harshidghaskata66@gmail.com)');

    // ===== PARTNER 2: rudrachothani9@gmail.com =====

    // Hotel 4: City Center Business Hotel
    const hotel4 = await Hotel.create({
      name: 'City Center Business Hotel',
      description: 'Modern luxury in the heart of the city. Perfect for business travelers with state-of-the-art facilities and convenient location.',
      location: 'Ahmedabad, Gujarat',
      pricePerNight: 6500,
      images: [
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
        'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800'
      ],
      amenities: ['WiFi', 'Gym', 'Business Center', 'Restaurant', 'Parking', 'Conference Room', 'Airport Shuttle'],
      ownerId: partner2._id,
      email: 'rudrachothani9@gmail.com',
      phone: '9876543211',
      rating: 4.3,
      reviewCount: 124,
      isApproved: true
    });

    // Rooms for Hotel 4
    await Room.create([
      {
        hotelId: hotel4._id,
        roomType: 'standard',
        price: 5000,
        capacity: 1,
        images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Work Desk', 'Coffee Maker'],
        availability: true
      },
      {
        hotelId: hotel4._id,
        roomType: 'deluxe',
        price: 7500,
        capacity: 2,
        images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Work Desk', 'Mini Bar', 'King Bed'],
        availability: true
      },
      {
        hotelId: hotel4._id,
        roomType: 'suite',
        price: 18000,
        capacity: 4,
        images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Work Desk', 'Mini Bar', 'Living Room', 'Jacuzzi', 'Private Balcony'],
        availability: true
      }
    ]);

    // Hotel 5: Heritage Palace Hotel
    const hotel5 = await Hotel.create({
      name: 'Heritage Palace Hotel',
      description: 'Experience the rich cultural heritage of Rajasthan in our beautifully restored palace hotel with traditional architecture and modern amenities.',
      location: 'Jaipur, Rajasthan',
      pricePerNight: 9500,
      images: [
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
        'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800'
      ],
      amenities: ['WiFi', 'Pool', 'Restaurant', 'Cultural Show', 'Parking', 'Spa', 'Yoga', 'Royal Decor'],
      ownerId: partner2._id,
      email: 'rudrachothani9@gmail.com',
      phone: '9876543211',
      rating: 4.8,
      reviewCount: 167,
      isApproved: true
    });

    // Rooms for Hotel 5
    await Room.create([
      {
        hotelId: hotel5._id,
        roomType: 'standard',
        price: 7000,
        capacity: 2,
        images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Traditional Decor', 'King Bed'],
        availability: true
      },
      {
        hotelId: hotel5._id,
        roomType: 'suite',
        price: 15000,
        capacity: 3,
        images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Balcony', 'Mini Bar', 'Living Room', 'Royal Decor'],
        availability: true
      }
    ]);

    // Hotel 6: Lakeside Retreat
    const hotel6 = await Hotel.create({
      name: 'Lakeside Retreat',
      description: 'A peaceful lakeside getaway with stunning views, boating facilities, and serene surroundings. Ideal for couples and nature lovers.',
      location: 'Udaipur, Rajasthan',
      pricePerNight: 7800,
      images: [
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'
      ],
      amenities: ['WiFi', 'Lake View', 'Restaurant', 'Boating', 'Parking', 'Spa', 'Candle Light Dinner'],
      ownerId: partner2._id,
      email: 'rudrachothani9@gmail.com',
      phone: '9876543211',
      rating: 4.6,
      reviewCount: 98,
      isApproved: true
    });

    // Rooms for Hotel 6
    await Room.create([
      {
        hotelId: hotel6._id,
        roomType: 'standard',
        price: 6500,
        capacity: 2,
        images: ['https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Lake View', 'Balcony'],
        availability: true
      },
      {
        hotelId: hotel6._id,
        roomType: 'deluxe',
        price: 11000,
        capacity: 3,
        images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'],
        amenities: ['AC', 'TV', 'WiFi', 'Lake View', 'Balcony', 'Mini Bar', 'Living Room'],
        availability: true
      }
    ]);

    console.log('Added 3 hotels for Partner 2 (rudrachothani9@gmail.com)');

    console.log('\n=====================================');
    console.log('✅ Real hotel and room data added successfully!');
    console.log('=====================================');
    console.log(`Partner 1: ${partner1.email} - 3 Hotels`);
    console.log(`Partner 2: ${partner2.email} - 3 Hotels`);
    console.log('=====================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error adding data:', error);
    process.exit(1);
  }
};

addRealData();
