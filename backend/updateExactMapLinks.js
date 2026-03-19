const mongoose = require('mongoose');
const Hotel = require('./models/Hotel');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/hotelbooking';

mongoose.connect(mongoURI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

function createGoogleMapLink(location, address, name) {
  // Try to use the full address first, then fall back to location
  let searchTerm = '';
  
  if (address && address.trim()) {
    searchTerm = address.trim().replace(/ /g, '+');
  } else if (location && location.trim()) {
    searchTerm = location.trim().replace(/ /g, '+');
  } else if (name && name.trim()) {
    searchTerm = name.trim().replace(/ /g, '+');
  }
  
  if (searchTerm) {
    return `https://maps.google.com/maps?q=${searchTerm}+India`;
  }
  return null;
}

async function updateMapLinks() {
  try {
    // Find all hotels
    const hotels = await Hotel.find({});
    
    console.log(`Found ${hotels.length} hotels total`);
    
    let updated = 0;
    for (const hotel of hotels) {
      // Create mapLink using exact location/address
      const mapLink = createGoogleMapLink(hotel.location, hotel.address, hotel.name);
      
      if (mapLink) {
        hotel.mapLink = mapLink;
        await hotel.save();
        updated++;
        console.log(`Updated: ${hotel.name}`);
        console.log(`  Location: ${hotel.location}`);
        console.log(`  Address: ${hotel.address}`);
        console.log(`  MapLink: ${mapLink}`);
        console.log('---');
      } else {
        console.log(`Skipped: ${hotel.name} (no location/address)`);
      }
    }
    
    console.log(`\nTotal updated: ${updated} hotels`);
    
  } catch (error) {
    console.error('Error updating hotels:', error);
  } finally {
    mongoose.connection.close();
  }
}

updateMapLinks();
