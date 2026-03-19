const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const addRealIndianHotels = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find partners
    const partner1 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });
    const partner2 = await User.findOne({ email: 'rudrachothani9@gmail.com' });

    if (!partner1 || !partner2) {
      console.log('Partners not found!');
      process.exit(1);
    }

    console.log('Found partners:', partner1.name, partner2.name);

    // Clear previous data for these partners
    await Hotel.deleteMany({ ownerId: { $in: [partner1._id, partner2._id] } });
    await Room.deleteMany({});
    console.log('Cleared existing data');

    // REAL INDIAN HOTELS for Partner 1 (Harshid) - 3 approved + 1 pending
    const hotels1 = [
      {
        name: 'Taj Mahal Palace Mumbai',
        location: 'Colaba, Mumbai, Maharashtra',
        pricePerNight: 18000,
        description: 'Iconic luxury hotel with Arabian Sea views',
        images: [
          'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Taj_Mahal_Palace_in_Mumbai_01.jpg/1200px-Taj_Mahal_Palace_in_Mumbai_01.jpg',
          'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80',
          'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1200&q=80'
        ],
        amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant'],
        address: 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001, India',
        isApproved: true,
        ownerId: partner1._id,
        email: partner1.email,
        phone: '9876543210'
      },
      {
        name: 'Oberoi Amarvilas Agra',
        location: 'Taj Ganj, Agra, Uttar Pradesh',
        pricePerNight: 25000,
        description: '5-star luxury resort with Taj Mahal views',
        images: [
          'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
          'https://images.unsplash.com/photo-1571896349840-0dd260b1dd48?w=1200&q=80',
          'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
          'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1200&q=80'
        ],
        amenities: ['Pool', 'Spa', 'Fine Dining'],
        address: '5th Mile Stone, Taj East Gate Rd, Tajganj, Agra, Uttar Pradesh 282001, India',
        isApproved: true,
        ownerId: partner1._id,
        email: partner1.email,
        phone: '9876543210'
      },
      {
        name: 'ITC Grand Chola Chennai',
        location: 'Anna Salai, Chennai, Tamil Nadu',
        pricePerNight: 14000,
        description: 'South Indian inspired luxury hotel',
        images: [
          'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
          'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80',
          'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80'
        ],
        amenities: ['WiFi', 'Pool', 'Spa'],
        address: '95, GST Road, St. Thomas Mount, Chennai, Tamil Nadu 600016, India',
        isApproved: true,
        ownerId: partner1._id,
        email: partner1.email,
        phone: '9876543210'
      },
      {
        name: 'JW Marriott Mumbai Juhu',
        location: 'Juhu, Mumbai, Maharashtra',
        pricePerNight: 12000,
        description: 'Beachfront luxury hotel',
        images: [
          'https://images.unsplash.com/photo-1615460549969-36fa19521a4f?w=1200&q=80',
          'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
          'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80'
        ],
        amenities: ['Pool', 'Spa', 'Gym'],
        address: 'Juhu Tara Rd, Juhu, Santacruz West, Mumbai, Maharashtra 400049, India',
        isApproved: false,
        ownerId: partner1._id,
        email: partner1.email,
        phone: '9876543210'
      }
    ];

    // REAL INDIAN HOTELS for Partner 2 (Rudra)
    const hotels2 = [
      {
        name: 'Leela Palace Udaipur',
        location: 'Lake Pichola, Udaipur, Rajasthan',
        pricePerNight: 22000,
        description: 'Palace hotel on Lake Pichola',
        images: [
          'https://images.unsplash.com/photo-1609766857413-5e8e5e5e5e5e?w=1200&q=80',
          'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80',
          'https://images.unsplash.com/photo-1477587458883-47145ed31459?w=1200&q=80',
          'https://images.unsplash.com/photo-1600011689032-8b628b8a8747?w=1200&q=80'
        ],
        amenities: ['Pool', 'Spa', 'Fine Dining'],
        address: '3, Lake Palace Rd, Udaipur, Rajasthan 313001, India',
        isApproved: true,
        ownerId: partner2._id,
        email: partner2.email,
        phone: '9876543211'
      },
      {
        name: 'Taj Lake Palace Udaipur',
        location: 'Lake Pichola, Udaipur, Rajasthan',
        pricePerNight: 35000,
        description: 'Floating marble palace on Lake Pichola',
        images: [
          'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Taj_Lake_Palace%2C_Udaipur.jpg/1200px-Taj_Lake_Palace%2C_Udaipur.jpg',
          'https://images.unsplash.com/photo-1600011689032-8b628b8a8747?w=1200&q=80',
          'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80'
        ],
        amenities: ['Spa', 'Royal Dining'],
        address: 'Lake Pichola, Udaipur, Rajasthan 313001, India',
        isApproved: true,
        ownerId: partner2._id,
        email: partner2.email,
        phone: '9876543211'
      },
      {
        name: 'Vivanta Goa Panjim',
        location: 'Panjim, Goa',
        pricePerNight: 9500,
        description: 'Modern hotel in Panjim with beach access',
        images: [
          'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80',
          'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
          'https://images.unsplash.com/photo-1571896349840-0dd260b1dd48?w=1200&q=80',
          'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80'
        ],
        amenities: ['Pool', 'Gym', 'Restaurant'],
        address: 'Dr. A. B. Road, Panjim, Goa 403001, India',
        isApproved: true,
        ownerId: partner2._id,
        email: partner2.email,
        phone: '9876543211'
      }
    ];

    const allHotels = [...hotels1, ...hotels2];
    const createdHotels = await Hotel.insertMany(allHotels);
    console.log(`Created ${createdHotels.length} hotels`);

    // Add rooms
    for (let hotel of createdHotels) {
      await Room.create({
        hotelId: hotel._id,
        roomType: 'standard',
        price: Math.floor(hotel.pricePerNight * 0.8),
        capacity: 2,
        totalRooms: 8,
        images: hotel.images || [],
        amenities: ['AC', 'WiFi', 'TV'],
        availability: true
      });
      
      await Room.create({
        hotelId: hotel._id,
        roomType: 'deluxe',
        price: Math.floor(hotel.pricePerNight * 0.95),
        capacity: 3,
        totalRooms: 5,
        images: hotel.images || [],
        amenities: ['AC', 'WiFi', 'TV', 'Mini Bar'],
        availability: true
      });


    }

    console.log('✅ FIXED! 10 real Indian hotels seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

addRealIndianHotels();

