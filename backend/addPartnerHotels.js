const mongoose = require('mongoose');
const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const hotelsData = {
  // Partner 1: rudrachothani9@gmail.com - Hotels across different Indian states
  'Hotels in Maharashtra': [
    {
      name: 'Taj Mahal Palace Mumbai',
      location: 'Mumbai, Maharashtra',
      description: 'Iconic luxury hotel overlooking the Arabian Sea',
      address: 'Apollo Bunder, Mumbai - 400001',
      pricePerNight: 15000,
      rating: 4.8,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Room Service'],
      images: ['https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Taj_Mahal_Palace_Hotel.jpg/1200px-Taj_Mahal_Palace_Hotel.jpg']
    },
    {
      name: 'The St. Regis Mumbai',
      location: 'Mumbai, Maharashtra',
      description: 'Luxury hotel in the heart of Lower Parel',
      address: '462 Senapati Bapat Marg, Mumbai - 400013',
      pricePerNight: 12000,
      rating: 4.7,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']
    }
  ],
  'Hotels in Goa': [
    {
      name: 'Grand Hyatt Goa',
      location: 'Benaulim, Goa',
      description: 'Luxury beach resort with stunning views',
      address: 'Candarpor, Goa - 403716',
      pricePerNight: 8500,
      rating: 4.6,
      amenities: ['WiFi', 'Pool', 'Beach', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['/hotel_images/Grand-Hyatt-Goa.webp']
    },
    {
      name: 'Taj Holiday Village Resort & Spa',
      location: 'Candolim, Goa',
      description: 'Beachside resort with Portuguese architecture',
      address: 'Sinquerim, Candolim, Goa - 403515',
      pricePerNight: 7500,
      rating: 4.5,
      amenities: ['WiFi', 'Pool', 'Beach', 'Spa', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800']
    }
  ],
  'Hotels in Rajasthan': [
    {
      name: 'The Leela Palace Udaipur',
      location: 'Udaipur, Rajasthan',
      description: 'Luxury palace hotel on Lake Pichola',
      address: 'Lake Palace Road, Udaipur - 313001',
      pricePerNight: 18000,
      rating: 4.9,
      amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Lake View'],
      images: ['/hotel_images/The-Leela-Palace-Udaipur.webp']
    },
    {
      name: 'Taj Lake Palace Udaipur',
      location: 'Udaipur, Rajasthan',
      description: 'Romantic palace hotel in the middle of Lake Pichola',
      address: 'Lake Pichola, Udaipur - 313001',
      pricePerNight: 22000,
      rating: 4.9,
      amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Butler Service'],
      images: ['/hotel_images/Taj-Lake-Palace-Udaipur.avif']
    }
  ],
  'Hotels in Delhi': [
    {
      name: 'The Leela Palace New Delhi',
      location: 'New Delhi, Delhi',
      description: 'Luxury hotel near Diplomatic Enclave',
      address: 'Diplomatic Enclave, Chanakyapuri, New Delhi - 110021',
      pricePerNight: 11000,
      rating: 4.7,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800']
    },
    {
      name: 'Taj Palace New Delhi',
      location: 'New Delhi, Delhi',
      description: '5-star hotel near India Gate',
      address: '2 Sardar Patel Marg, New Delhi - 110021',
      pricePerNight: 9500,
      rating: 4.6,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']
    }
  ],
  'Hotels in Karnataka': [
    {
      name: 'The Taj MG Road Bangalore',
      location: 'Bangalore, Karnataka',
      description: 'Luxury hotel in the heart of Bangalore',
      address: '41/3, Mahatma Gandhi Road, Bangalore - 560001',
      pricePerNight: 8000,
      rating: 4.5,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']
    },
    {
      name: 'Taj West End Bangalore',
      location: 'Bangalore, Karnataka',
      description: 'Historic luxury hotel in Bangalore',
      address: 'Race Course Road, Bangalore - 560001',
      pricePerNight: 9000,
      rating: 4.6,
      amenities: ['WiFi', 'Pool', 'Garden', 'Spa', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800']
    }
  ],
  // Partner 2: harshidghaskata66@gmail.com - Hotels across different Indian states
  'Hotels in Kerala': [
    {
      name: 'Taj Green Cove Resort & Spa Kovalam',
      location: 'Kovalam, Kerala',
      description: 'Beachfront resort with Ayurvedic spa',
      address: 'Kovalam Beach Road, Kovalam - 695521',
      pricePerNight: 9500,
      rating: 4.7,
      amenities: ['WiFi', 'Pool', 'Beach', 'Spa', 'Restaurant', 'Ayurvedic Center'],
      images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800']
    },
    {
      name: 'Taj Malabar Resort & Spa Cochin',
      location: 'Kochi, Kerala',
      description: 'Heritage hotel with backwater views',
      address: 'Willingdon Island, Kochi - 682003',
      pricePerNight: 7500,
      rating: 4.5,
      amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Backwater View'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']
    }
  ],
  'Hotels in Tamil Nadu': [
    {
      name: 'The Leela Palace Chennai',
      location: 'Chennai, Tamil Nadu',
      description: 'Luxury hotel near the Marina Beach',
      address: 'Adyar, Chennai - 600020',
      pricePerNight: 8500,
      rating: 4.6,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800']
    },
    {
      name: 'Taj Connemara Chennai',
      location: 'Chennai, Tamil Nadu',
      description: 'Heritage luxury hotel in the city center',
      address: 'Binny Road, Chennai - 600002',
      pricePerNight: 7000,
      rating: 4.4,
      amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Heritage'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']
    }
  ],
  'Hotels in West Bengal': [
    {
      name: 'Taj Bengal Kolkata',
      location: 'Kolkata, West Bengal',
      description: 'Luxury hotel in the heart of the city',
      address: 'Belvedere Road, Alipore, Kolkata - 700027',
      pricePerNight: 7500,
      rating: 4.5,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']
    },
    {
      name: 'The Leela Palace Kolkata',
      location: 'Kolkata, West Bengal',
      description: 'Modern luxury hotel in New Town',
      address: 'Action Area II D, New Town, Kolkata - 700156',
      pricePerNight: 9000,
      rating: 4.6,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800']
    }
  ],
  'Hotels in Uttar Pradesh': [
    {
      name: 'Taj Hotel & Convention Centre Agra',
      location: 'Agra, Uttar Pradesh',
      description: 'Luxury hotel with Taj Mahal views',
      address: 'Taj Nagri Phase II, Fatehbad Road, Agra - 282001',
      pricePerNight: 6500,
      rating: 4.5,
      amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Taj Mahal View'],
      images: ['/hotel_images/Radisson-Blu-Agra.jpg']
    },
    {
      name: 'Taj Convention Centre Varanasi',
      location: 'Varanasi, Uttar Pradesh',
      description: 'Luxury hotel on the ghats of Ganges',
      address: 'Nadesar Palace Grounds, Varanasi - 221002',
      pricePerNight: 8000,
      rating: 4.6,
      amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'River View'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']
    }
  ],
  'Hotels in Gujarat': [
    {
      name: 'Taj Hotel & Convention Centre Ahmedabad',
      location: 'Ahmedabad, Gujarat',
      description: 'Luxury hotel in the city center',
      address: 'SBR, Near City Navrangpura, Ahmedabad - 380009',
      pricePerNight: 6500,
      rating: 4.5,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800']
    },
    {
      name: 'Taj Resort Gandhinagar',
      location: 'Gandhinagar, Gujarat',
      description: 'Luxury resort near the capital city',
      address: 'Gandhinagar - 382007',
      pricePerNight: 5500,
      rating: 4.4,
      amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Garden'],
      images: ['https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800']
    }
  ]
};

async function addHotels() {
  try {
    await mongoose.connect('mongodb://localhost:27017/hotelbooking');
    console.log('Connected to MongoDB');

    // Find the partners
    const partner1 = await User.findOne({ email: 'rudrachothani9@gmail.com' });
    const partner2 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });

    if (!partner1 || !partner2) {
      console.log('Partners not found. Creating...');
      return;
    }

    console.log('Partner 1:', partner1.email, partner1._id);
    console.log('Partner 2:', partner2.email, partner2._id);

    let hotelCount = 0;

    // Add hotels for Partner 1 (rudrachothani9@gmail.com)
    const partner1Categories = ['Hotels in Maharashtra', 'Hotels in Goa', 'Hotels in Rajasthan', 'Hotels in Delhi', 'Hotels in Karnataka'];
    
    for (const category of partner1Categories) {
      const hotels = hotelsData[category];
      for (const hotelData of hotels) {
        const hotel = new Hotel({
          ...hotelData,
          ownerId: partner1._id,
          email: partner1.email,
          isApproved: true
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
          totalRooms: 10,
          availability: true
        });
        await room.save();

        console.log(`Added: ${hotelData.name} (${category})`);
      }
    }

    // Add hotels for Partner 2 (harshidghaskata66@gmail.com)
    const partner2Categories = ['Hotels in Kerala', 'Hotels in Tamil Nadu', 'Hotels in West Bengal', 'Hotels in Uttar Pradesh', 'Hotels in Gujarat'];
    
    for (const category of partner2Categories) {
      const hotels = hotelsData[category];
      for (const hotelData of hotels) {
        const hotel = new Hotel({
          ...hotelData,
          ownerId: partner2._id,
          email: partner2.email,
          isApproved: true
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
          totalRooms: 10,
          availability: true
        });
        await room.save();

        console.log(`Added: ${hotelData.name} (${category})`);
      }
    }

    console.log(`\nTotal hotels added: ${hotelCount}`);
    console.log(`Partner 1 (rudrachothani9@gmail.com): 10 hotels`);
    console.log(`Partner 2 (harshidghaskata66@gmail.com): 10 hotels`);

    await mongoose.disconnect();
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
  }
}

addHotels();
