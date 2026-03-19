const mongoose = require('mongoose');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');
const User = require('./models/User');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/hotelbooking';

// Indian states and their famous cities
const indiaStatesAndCities = [
  { state: 'Maharashtra', cities: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Shirdi'] },
  { state: 'Delhi', cities: ['New Delhi', 'Delhi'] },
  { state: 'Karnataka', cities: ['Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Coorg', 'Udupi'] },
  { state: 'Tamil Nadu', cities: ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Kodaikanal', 'Ooty'] },
  { state: 'Uttar Pradesh', cities: ['Lucknow', 'Varanasi', 'Agra', 'Allahabad', 'Kanpur', 'Mathura'] },
  { state: 'West Bengal', cities: ['Kolkata', 'Darjeeling', 'Siliguri', 'Durgapur', 'Asansol'] },
  { state: 'Gujarat', cities: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Somnath'] },
  { state: 'Rajasthan', cities: ['Jaipur', 'Jodhpur', 'Udaipur', 'Bikaner', 'Ajmer', 'Pushkar'] },
  { state: 'Kerala', cities: ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Munnar', 'Alappuzha', 'Wayanad'] },
  { state: 'Madhya Pradesh', cities: ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain'] },
  { state: 'Telangana', cities: ['Hyderabad', 'Warangal', 'Secunderabad', 'Karimnagar'] },
  { state: 'Andhra Pradesh', cities: ['Visakhapatnam', 'Vijayawada', 'Tirupati', 'Guntur', 'Amaravati'] },
  { state: 'Bihar', cities: ['Patna', 'Gaya', 'Bodh Gaya', 'Muzaffarpur', 'Bhagalpur'] },
  { state: 'Odisha', cities: ['Bhubaneswar', 'Cuttack', 'Puri', 'Rourkela', 'Sambalpur'] },
  { state: 'Punjab', cities: ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala'] },
  { state: 'Haryana', cities: ['Gurgaon', 'Faridabad', 'Panipat', 'Karnal', 'Rohtak'] },
  { state: 'Uttarakhand', cities: ['Dehradun', 'Haridwar', 'Rishikesh', 'Nainital', 'Mussoorie', 'Auli'] },
  { state: 'Himachal Pradesh', cities: ['Shimla', 'Manali', 'Dharamshala', 'Kullu', 'Mcleodganj'] },
  { state: 'Goa', cities: ['Panaji', 'Margao', 'Vasco da Gama', 'Calangute', 'Benaulim'] },
  { state: 'Assam', cities: ['Guwahati', 'Shillong', 'Dibrugarh', 'Jorhat', 'Kaziranga'] },
  { state: 'Jharkhand', cities: ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Hazaribagh'] },
  { state: 'Chhattisgarh', cities: ['Raipur', 'Bhilai', 'Bilaspur', 'Durg', 'Kawardha'] },
  { state: 'Sikkim', cities: ['Gangtok', 'Pelling', 'Namchi', 'Mangan'] },
  { state: 'Tripura', cities: ['Agartala', 'Udaipur', 'Dharmanagar'] },
  { state: 'Manipur', cities: ['Imphal', 'Thoubal', 'Bishnupur'] },
  { state: 'Meghalaya', cities: ['Shillong', 'Cherrapunji', 'Tura', 'Williamnagar'] },
  { state: 'Nagaland', cities: ['Kohima', 'Dimapur', 'Mokokchung', 'Wokha'] },
  { state: 'Arunachal Pradesh', cities: ['Itanagar', 'Tawang', 'Ziro', 'Pasighat'] },
  { state: 'Mizoram', cities: ['Aizawl', 'Lunglei', 'Champhai', 'Kolasib'] },
  { state: 'Puducherry', cities: ['Pondicherry', 'Karaikal', 'Yanam'] },
  { state: 'Jammu and Kashmir', cities: ['Srinagar', 'Jammu', 'Gulmarg', 'Pahalgam', 'Leh'] },
];

const hotelImages = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
];

const hotelAmenities = [
  'Free WiFi', 'Air Conditioning', 'Room Service', 'Restaurant', 'Parking',
  'Swimming Pool', 'Fitness Center', 'Spa', 'Business Center', 'Laundry',
  'Airport Shuttle', 'Concierge', 'Bar', 'Garden', 'Terrace'
];

const roomTypes = [
  { type: 'standard', name: 'Standard Room', basePrice: 1500, maxOccupancy: 2 },
  { type: 'deluxe', name: 'Deluxe Room', basePrice: 2500, maxOccupancy: 2 },
  { type: 'suite', name: 'Suite', basePrice: 4500, maxOccupancy: 4 },
  { type: 'presidential', name: 'Presidential Suite', basePrice: 7500, maxOccupancy: 4 },
];

const roomAmenitiesList = ['AC', 'TV', 'WiFi', 'Mini Bar', 'Safe', 'Balcony', 'City View', 'Mountain View'];

function getRandomItems(array, count) {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function addAllIndiaHotels() {
  try {
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Find partners
    const partner1 = await User.findOne({ email: 'smitvadadoriya1234@gmail.com' });
    const partner2 = await User.findOne({ email: 'harshidghaskata66@gmail.com' });

    if (!partner1 || !partner2) {
      console.log('Partners not found. Please check if accounts exist.');
      console.log('Partner 1:', partner1 ? 'Found' : 'Not Found');
      console.log('Partner 2:', partner2 ? 'Found' : 'Not Found');
      process.exit(1);
    }

    console.log(`Partner 1: ${partner1.name} (${partner1._id})`);
    console.log(`Partner 2: ${partner2.name} (${partner2._id})`);

    let hotelCount = 0;
    let roomCount = 0;

    // Assign partners to states (roughly 16 states each)
    const partners = [partner1, partner2];

    for (let i = 0; i < indiaStatesAndCities.length; i++) {
      const stateData = indiaStatesAndCities[i];
      const partner = partners[i % 2]; // Alternate between partners

      // Add 1 hotel per city
      for (const city of stateData.cities) {
        const hotelName = `${city} ${['Grand', 'Royal', 'Palace', 'Resort', 'Inn', 'Hotel', 'Stay', 'Luxury'][getRandomInt(0, 7)]} ${['Hotel', 'Resort', 'Inn', 'Suites', 'Lodge', 'Haven'][getRandomInt(0, 5)]}`;
        
        const hotel = await Hotel.create({
          name: hotelName,
          description: `Welcome to ${hotelName}, a premium hospitality destination in ${city}, ${stateData.state}. Experience world-class amenities, exceptional service, and comfortable accommodations in the heart of ${city}. Our hotel offers a perfect blend of luxury and comfort, making it an ideal choice for both business and leisure travelers.`,
          location: `${city}, ${stateData.state}`,
          address: `${getRandomInt(1, 500)}, ${city}, ${stateData.state}, India`,
          city: city,
          state: stateData.state,
          country: 'India',
          images: getRandomItems(hotelImages, getRandomInt(3, 5)),
          amenities: getRandomItems(hotelAmenities, getRandomInt(8, 12)),
          ownerId: partner._id,
          email: `booking@${hotelName.toLowerCase().replace(/\s/g, '')}.com`,
          rating: 4.0,
          reviewCount: getRandomInt(10, 100),
          isApproved: true,
        });

        hotelCount++;
        console.log(`Created hotel: ${hotel.name} in ${city}, ${stateData.state} for ${partner.name}`);

        // Add rooms for this hotel
        const roomsToCreate = getRandomInt(3, 5);
        
        for (let r = 0; r < roomsToCreate; r++) {
          const roomTypeData = roomTypes[r % roomTypes.length];
          
          await Room.create({
            hotelId: hotel._id,
            roomType: roomTypeData.type,
            price: roomTypeData.basePrice + getRandomInt(-200, 500),
            capacity: roomTypeData.maxOccupancy,
            images: getRandomItems(hotelImages, 2),
            amenities: getRandomItems(roomAmenitiesList, getRandomInt(4, 7)),
            totalRooms: getRandomInt(2, 8),
            availability: true,
          });

          roomCount++;
        }
      }
    }

    console.log(`\n✅ Successfully added:`);
    console.log(`   - ${hotelCount} hotels`);
    console.log(`   - ${roomCount} rooms`);
    console.log(`\nHotels distributed between:`);
    console.log(`   - ${partner1.name}: Added hotels in half the states`);
    console.log(`   - ${partner2.name}: Added hotels in remaining states`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addAllIndiaHotels();
