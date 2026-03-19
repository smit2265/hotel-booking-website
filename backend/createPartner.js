const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const createPartnerAndHotels = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create partner user if not exists
    let partner = await User.findOne({ email: 'rudrachothani9@gmail.com' });
    
    if (!partner) {
      const hashedPassword = await bcrypt.hash('Asd123@#', 10);
      partner = await User.create({
        name: 'Rudra Chothani',
        email: 'rudrachothani9@gmail.com',
        password: hashedPassword,
        role: 'partner',
        phone: '9876543211'
      });
      console.log('Created partner:', partner.name);
    } else {
      // Update to partner role if not already
      if (partner.role !== 'partner') {
        partner.role = 'partner';
        await partner.save();
        console.log('Updated user to partner role');
      }
      console.log('Partner already exists:', partner.name);
    }

    // Clear existing hotels for this partner
    await Hotel.deleteMany({ ownerId: partner._id });
    await Room.deleteMany({});
    console.log('Cleared existing hotels');

    // 4 APPROVED HOTELS (Real Indian Hotels)
    const approvedHotels = [
      {
        name: 'Leela Palace Udaipur',
        location: 'Lake Pichola, Udaipur, Rajasthan',
        pricePerNight: 22000,
        description: 'Luxury palace hotel on Lake Pichola with stunning views',
        images: [
          'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=800',
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'
        ],
        amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Room Service', 'Bar'],
        address: '3, Lake Palace Road, Udaipur, Rajasthan 313001, India',
        isApproved: true,
        ownerId: partner._id,
        email: partner.email
      },
      {
        name: 'Taj Lake Palace Udaipur',
        location: 'Lake Pichola, Udaipur, Rajasthan',
        pricePerNight: 35000,
        description: 'Iconic floating marble palace on Lake Pichola',
        images: [
          'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'
        ],
        amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Royal Dining', 'Butler Service'],
        address: 'Lake Pichola, Udaipur, Rajasthan 313001, India',
        isApproved: true,
        ownerId: partner._id,
        email: partner.email
      },
      {
        name: 'Vivanta Goa Panjim',
        location: 'Panjim, Goa',
        pricePerNight: 9500,
        description: 'Modern hotel in Panjim with beach access and pool',
        images: [
          'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'
        ],
        amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant', 'Bar', 'Room Service'],
        address: 'Dr. A. B. Road, Panjim, Goa 403001, India',
        isApproved: true,
        ownerId: partner._id,
        email: partner.email
      },
      {
        name: 'Taj Mahal Palace Mumbai',
        location: 'Colaba, Mumbai, Maharashtra',
        pricePerNight: 18000,
        description: 'Iconic luxury hotel with Arabian Sea views',
        images: [
          'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Taj_Mahal_Palace_in_Mumbai_01.jpg/800px-Taj_Mahal_Palace_in_Mumbai_01.jpg'
        ],
        amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Room Service'],
        address: 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001, India',
        isApproved: true,
        ownerId: partner._id,
        email: partner.email
      }
    ];

    // 2 PENDING HOTELS
    const pendingHotels = [
      {
        name: 'Radisson Blu Agra',
        location: 'Taj Ganj, Agra, Uttar Pradesh',
        pricePerNight: 7500,
        description: 'Luxury hotel near Taj Mahal with modern amenities',
        images: [
          'https://images.unsplash.com/photo-1571896349840-0dd260b1dd48?w=800'
        ],
        amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant', 'Room Service'],
        address: 'Taj Ganj, Agra, Uttar Pradesh 282001, India',
        isApproved: false,
        ownerId: partner._id,
        email: partner.email
      },
      {
        name: 'Grand Hyatt Goa',
        location: 'Benaulim, South Goa',
        pricePerNight: 11000,
        description: 'Beachfront resort with multiple pools and spa',
        images: [
          'https://images.unsplash.com/photo-1564507592333-a0f0e091b817?w=800'
        ],
        amenities: ['WiFi', 'Multiple Pools', 'Spa', 'Gym', 'Restaurant', 'Bar'],
        address: 'Benaulim, South Goa, Goa 403716, India',
        isApproved: false,
        ownerId: partner._id,
        email: partner.email
      }
    ];

    const allHotels = [...approvedHotels, ...pendingHotels];
    const createdHotels = await Hotel.insertMany(allHotels);
    console.log(`Created ${createdHotels.length} hotels (4 approved, 2 pending)`);

    // Add rooms for each hotel - using fixed prices like the original seed
    const roomTypes = ['standard', 'deluxe', 'suite'];
    const roomPrices = {
      'standard': 3000,
      'deluxe': 5000,
      'suite': 8000
    };

    for (let hotel of createdHotels) {
      // Create 2 room types per hotel
      for (let i = 0; i < 2; i++) {
        const roomType = roomTypes[i];
        await Room.create({
          hotelId: hotel._id,
          roomType: roomType,
          price: roomPrices[roomType],
          capacity: 2 + i,
          images: hotel.images || [],
          amenities: ['AC', 'TV', 'WiFi', i > 0 ? 'Mini Bar' : ''],
          availability: true
        });
      }
    }

    console.log('✅ Created 6 hotels with rooms successfully!');
    console.log('Partner credentials:');
    console.log('Email: rudrachothani9@gmail.com');
    console.log('Password: Asd123@#');
    console.log('\nHotels added:');
    console.log('- 4 Approved: Leela Palace Udaipur, Taj Lake Palace Udaipur, Vivanta Goa Panjim, Taj Mahal Palace Mumbai');
    console.log('- 2 Pending: Radisson Blu Agra, Grand Hyatt Goa');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

createPartnerAndHotels();
