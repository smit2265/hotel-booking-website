const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Hotel = require('./models/Hotel');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking';

// High quality location-specific image sets
const locationImages = {
  mumbai: [
    'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=1200&q=80',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1200&q=80',
  ],
  delhi: [
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80',
    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
    'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1200&q=80',
  ],
  bangalore: [
    'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80',
  ],
  chennai: [
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80',
  ],
  udaipur: [
    'https://images.unsplash.com/photo-1477587458883-47145ed31459?w=1200&q=80',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Taj_Lake_Palace%2C_Udaipur.jpg/1200px-Taj_Lake_Palace%2C_Udaipur.jpg',
    'https://images.unsplash.com/photo-1600011689032-8b628b8a8747?w=1200&q=80',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
  ],
  jaipur: [
    'https://images.unsplash.com/photo-1477587458883-47145ed31459?w=1200&q=80',
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80',
    'https://images.unsplash.com/photo-1600011689032-8b628b8a8747?w=1200&q=80',
    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
  ],
  goa: [
    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
    'https://images.unsplash.com/photo-1615460549969-36fa19521a4f?w=1200&q=80',
    'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
  ],
  agra: [
    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
    'https://images.unsplash.com/photo-1571896349840-0dd260b1dd48?w=1200&q=80',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
    'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1200&q=80',
  ],
  kerala: [
    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
    'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
    'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
  ],
  kolkata: [
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
  ],
  pune: [
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80',
    'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80',
  ],
  manali: [
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    'https://images.unsplash.com/photo-1571896349840-0dd260b1dd48?w=1200&q=80',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
  ],
  dehradun: [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
  ],
  corbett: [
    'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
    'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
  ],
  default: [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80',
  ],
};

const getImagesForHotel = (hotel) => {
  const text = `${hotel.name} ${hotel.location} ${hotel.city} ${hotel.address}`.toLowerCase();
  for (const [key, images] of Object.entries(locationImages)) {
    if (key !== 'default' && text.includes(key)) return images;
  }
  return locationImages.default;
};

const updateImages = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const hotels = await Hotel.find({});
    console.log(`Found ${hotels.length} hotels\n`);

    for (const hotel of hotels) {
      const images = getImagesForHotel(hotel);
      await Hotel.findByIdAndUpdate(hotel._id, { images });
      console.log(`✅ ${hotel.name} → ${hotel.location}`);
    }

    console.log(`\n✅ Done! Updated all ${hotels.length} hotels with location-specific images.`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

updateImages();
