const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

const hotelsData = [
  {
    name: 'Taj Mahal Palace, Mumbai',
    location: 'Colaba, Mumbai, Maharashtra',
    pricePerNight: 18000,
    description: 'Iconic luxury hotel with Arabian Sea views, heritage architecture, and world-class service.',
    images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Taj_Mahal_Palace_in_Mumbai_01.jpg/800px-Taj_Mahal_Palace_in_Mumbai_01.jpg'],
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Sea View', '24h Room Service'],
    address: 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001, India',
    isApproved: true
  },
  {
    name: 'Oberoi Amarvilas, Agra',
    location: 'Taj Ganj, Agra, Uttar Pradesh',
    pricePerNight: 25000,
    description: '5-star luxury resort with Taj Mahal views from every room. Taj Heritage Collection.',
    images: ['https://images.unsplash.com/photo-1571896349840-0dd260b1dd48?w=800'],
    amenities: ['Taj Mahal View', 'Pool', 'Spa', 'Fine Dining', 'Infinity Pool'],
    address: '5th Mile Stone, Taj East Gate Rd, Tajganj, Agra, Uttar Pradesh 282001, India',
    isApproved: true
  },
  {
    name: 'ITC Grand Chola, Chennai',
    location: 'Anna Salai, Chennai, Tamil Nadu',
    pricePerNight: 14000,
    description: 'South Indian inspired luxury hotel with Chola dynasty architecture.',
    images: ['https://images.unsplash.com/photo-1564507592333-a0f0e091b817?w=800'],
    amenities: ['WiFi', 'Pool', 'Spa', 'Multiple Restaurants', 'Conference Facilities'],
    address: '95, GST Road, St. Thomas Mount, Chennai, Tamil Nadu 600016, India',
    isApproved: true
  },
  {
    name: 'Leela Palace Udaipur',
    location: 'Lake Pichola, Udaipur, Rajasthan',
    pricePerNight: 22000,
    description: 'Palace hotel on Lake Pichola with royal heritage experience.',
    images: ['https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=800'],
    amenities: ['Lake View', 'Pool', 'Spa', 'Boat Ride', 'Fine Dining'],
    address: '3, Lake Palace Rd, Udaipur, Rajasthan 313001, India',
    isApproved: true
  }
];

const addHotels = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find partners
    const partner1 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });
    const partner2 = await User.findOne({ email: 'rudrachothani9@gmail.com' });

    if (!partner1) {
      console.log('Partner1 not found!');
      process.exit(1);
    }

    // Clear existing data
    await Hotel.deleteMany({});
    await Room.deleteMany({});
    console.log('Cleared existing data');

    // Add hotels for partner1
    const hotels = hotelsData.map(hotel => ({
      ...hotel,
      ownerId: partner1._id,
      email: partner1.email,
      phone: '9876543210'
    }));

    const createdHotels = await Hotel.insertMany(hotels);
    console.log('Created', createdHotels.length, 'hotels');

    // Add rooms
    for (let hotel of createdHotels) {
      await Room.create({
        hotelId: hotel._id,
        roomType: 'standard',
        price: hotel.pricePerNight * 0.8,
        maxGuests: 2,
        totalRooms: 8,
        images: hotel.images,
        amenities: ['AC', 'WiFi', 'TV', 'Tea Kettle'],
        availability: true
      });
      
      await Room.create({
        hotelId: hotel._id,
        roomType: 'deluxe',
        price: hotel.pricePerNight * 0.95,
        maxGuests: 3,
        totalRooms: 5,
        images: hotel.images,
        amenities: ['AC', 'WiFi', 'TV', 'Mini Bar'],
        availability: true
      });
      
      await Room.create({
        hotelId: hotel._id,
        roomType: 'suite',
        price: hotel.pricePerNight,
        maxGuests: 4,
        totalRooms: 3,
        images: hotel.images,
        amenities: ['AC', 'WiFi', 'Jacuzzi', 'Living Room'],
        availability: true
      });
    }

    console.log('✅ SEED COMPLETE! 4 Hotels + Rooms added. Visit http://localhost:3000/hotels');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

addHotels();
