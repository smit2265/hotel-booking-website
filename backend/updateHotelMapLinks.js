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

// Sample map links for major cities
const cityMapLinks = {
  // Maharashtra
  'Mumbai': 'https://maps.google.com/maps?q=Mumbai+Maharashtra+India',
  'Pune': 'https://maps.google.com/maps?q=Pune+Maharashtra+India',
  'Nagpur': 'https://maps.google.com/maps?q=Nagpur+Maharashtra+India',
  'Nashik': 'https://maps.google.com/maps?q=Nashik+Maharashtra+India',
  'Aurangabad': 'https://maps.google.com/maps?q=Aurangabad+Maharashtra+India',
  'Solapur': 'https://maps.google.com/maps?q=Solapur+Maharashtra+India',
  'Kolhapur': 'https://maps.google.com/maps?q=Kolhapur+Maharashtra+India',
  'Navi Mumbai': 'https://maps.google.com/maps?q=Navi+Mumbai+Maharashtra+India',
  'Thane': 'https://maps.google.com/maps?q=Thane+Maharashtra+India',
  'Amravati': 'https://maps.google.com/maps?q=Amravati+Maharashtra+India',
  
  // Delhi
  'New Delhi': 'https://maps.google.com/maps?q=New+Delhi+India',
  'Delhi': 'https://maps.google.com/maps?q=Delhi+India',
  
  // Karnataka
  'Bangalore': 'https://maps.google.com/maps?q=Bangalore+Karnataka+India',
  'Mysore': 'https://maps.google.com/maps?q=Mysore+Karnataka+India',
  'Mangalore': 'https://maps.google.com/maps?q=Mangalore+Karnataka+India',
  'Hubli': 'https://maps.google.com/maps?q=Hubli+Karnataka+India',
  'Belgaum': 'https://maps.google.com/maps?q=Belgaum+Karnataka+India',
  'Dharwad': 'https://maps.google.com/maps?q=Dharwad+Karnataka+India',
  
  // Tamil Nadu
  'Chennai': 'https://maps.google.com/maps?q=Chennai+Tamil+Nadu+India',
  'Coimbatore': 'https://maps.google.com/maps?q=Coimbatore+Tamil+Nadu+India',
  'Madurai': 'https://maps.google.com/maps?q=Madurai+Tamil+Nadu+India',
  'Tiruchirappalli': 'https://maps.google.com/maps?q=Tiruchirappalli+Tamil+Nadu+India',
  'Salem': 'https://maps.google.com/maps?q=Salem+Tamil+Nadu+India',
  
  // Gujarat
  'Ahmedabad': 'https://maps.google.com/maps?q=Ahmedabad+Gujarat+India',
  'Surat': 'https://maps.google.com/maps?q=Surat+Gujarat+India',
  'Vadodara': 'https://maps.google.com/maps?q=Vadodara+Gujarat+India',
  'Rajkot': 'https://maps.google.com/maps?q=Rajkot+Gujarat+India',
  'Gandhinagar': 'https://maps.google.com/maps?q=Gandhinagar+Gujarat+India',
  'Jamnagar': 'https://maps.google.com/maps?q=Jamnagar+Gujarat+India',
  'Junagadh': 'https://maps.google.com/maps?q=Junagadh+Gujarat+India',
  'Bhavnagar': 'https://maps.google.com/maps?q=Bhavnagar+Gujarat+India',
  
  // Rajasthan
  'Jaipur': 'https://maps.google.com/maps?q=Jaipur+Rajasthan+India',
  'Jodhpur': 'https://maps.google.com/maps?q=Jodhpur+Rajasthan+India',
  'Udaipur': 'https://maps.google.com/maps?q=Udaipur+Rajasthan+India',
  'Kota': 'https://maps.google.com/maps?q=Kota+Rajasthan+India',
  'Bikaner': 'https://maps.google.com/maps?q=Bikaner+Rajasthan+India',
  'Ajmer': 'https://maps.google.com/maps?q=Ajmer+Rajasthan+India',
  
  // West Bengal
  'Kolkata': 'https://maps.google.com/maps?q=Kolkata+West+Bengal+India',
  'Howrah': 'https://maps.google.com/maps?q=Howrah+West+Bengal+India',
  'Durgapur': 'https://maps.google.com/maps?q=Durgapur+West+Bengal+India',
  'Asansol': 'https://maps.google.com/maps?q=Asansol+West+Bengal+India',
  'Siliguri': 'https://maps.google.com/maps?q=Siliguri+West+Bengal+India',
  
  // Uttar Pradesh
  'Lucknow': 'https://maps.google.com/maps?q=Lucknow+Uttar+Pradesh+India',
  'Kanpur': 'https://maps.google.com/maps?q=Kanpur+Uttar+Pradesh+India',
  'Varanasi': 'https://maps.google.com/maps?q=Varanasi+Uttar+Pradesh+India',
  'Agra': 'https://maps.google.com/maps?q=Agra+Uttar+Pradesh+India',
  'Allahabad': 'https://maps.google.com/maps?q=Allahabad+Uttar+Pradesh+India',
  'Meerut': 'https://maps.google.com/maps?q=Meerut+Uttar+Pradesh+India',
  'Aligarh': 'https://maps.google.com/maps?q=Aligarh+Uttar+Pradesh+India',
  'Bareilly': 'https://maps.google.com/maps?q=Bareilly+Uttar+Pradesh+India',
  'Moradabad': 'https://maps.google.com/maps?q=Moradabad+Uttar+Pradesh+India',
  
  // Madhya Pradesh
  'Bhopal': 'https://maps.google.com/maps?q=Bhopal+Madhya+Pradesh+India',
  'Indore': 'https://maps.google.com/maps?q=Indore+Madhya+Pradesh+India',
  'Jabalpur': 'https://maps.google.com/maps?q=Jabalpur+Madhya+Pradesh+India',
  'Gwalior': 'https://maps.google.com/maps?q=Gwalior+Madhya+Pradesh+India',
  'Ujjain': 'https://maps.google.com/maps?q=Ujjain+Madhya+Pradesh+India',
  
  // Kerala
  'Thiruvananthapuram': 'https://maps.google.com/maps?q=Thiruvananthapuram+Kerala+India',
  'Kochi': 'https://maps.google.com/maps?q=Kochi+Kerala+India',
  'Kozhikode': 'https://maps.google.com/maps?q=Kozhikode+Kerala+India',
  'Thrissur': 'https://maps.google.com/maps?q=Thrissur+Kerala+India',
  'Kollam': 'https://maps.google.com/maps?q=Kollam+Kerala+India',
  
  // Goa
  'Panaji': 'https://maps.google.com/maps?q=Panaji+Goa+India',
  'Margao': 'https://maps.google.com/maps?q=Margao+Goa+India',
  'Vasco da Gama': 'https://maps.google.com/maps?q=Vasco+da+Gama+Goa+India',
  'Ponda': 'https://maps.google.com/maps?q=Ponda+Goa+India',
  'Mapusa': 'https://maps.google.com/maps?q=Mapusa+Goa+India',
  
  // Telangana
  'Hyderabad': 'https://maps.google.com/maps?q=Hyderabad+Telangana+India',
  'Warangal': 'https://maps.google.com/maps?q=Warangal+Telangana+India',
  'Karimnagar': 'https://maps.google.com/maps?q=Karimnagar+Telangana+India',
  'Khammam': 'https://maps.google.com/maps?q=Khammam+Telangana+India',
  
  // Andhra Pradesh
  'Visakhapatnam': 'https://maps.google.com/maps?q=Visakhapatnam+Andhra+Pradesh+India',
  'Vijayawada': 'https://maps.google.com/maps?q=Vijayawada+Andhra+Pradesh+India',
  'Guntur': 'https://maps.google.com/maps?q=Guntur+Andhra+Pradesh+India',
  'Tirupati': 'https://maps.google.com/maps?q=Tirupati+Andhra+Pradesh+India',
  'Nellore': 'https://maps.google.com/maps?q=Nellore+Andhra+Pradesh+India',
  
  // Odisha
  'Bhubaneswar': 'https://maps.google.com/maps?q=Bhubaneswar+Odisha+India',
  'Cuttack': 'https://maps.google.com/maps?q=Cuttack+Odisha+India',
  'Rourkela': 'https://maps.google.com/maps?q=Rourkela+Odisha+India',
  'Berhampur': 'https://maps.google.com/maps?q=Berhampur+Odisha+India',
  'Sambalpur': 'https://maps.google.com/maps?q=Sambalpur+Odisha+India',
  
  // Punjab
  'Ludhiana': 'https://maps.google.com/maps?q=Ludhiana+Punjab+India',
  'Amritsar': 'https://maps.google.com/maps?q=Amritsar+Punjab+India',
  'Jalandhar': 'https://maps.google.com/maps?q=Jalandhar+Punjab+India',
  'Patiala': 'https://maps.google.com/maps?q=Patiala+Punjab+India',
  'Bathinda': 'https://maps.google.com/maps?q=Bathinda+Punjab+India',
  
  // Haryana
  'Gurgaon': 'https://maps.google.com/maps?q=Gurgaon+Haryana+India',
  'Faridabad': 'https://maps.google.com/maps?q=Faridabad+Haryana+India',
  'Panipat': 'https://maps.google.com/maps?q=Panipat+Haryana+India',
  'Karnal': 'https://maps.google.com/maps?q=Karnal+Haryana+India',
  'Rohtak': 'https://maps.google.com/maps?q=Rohtak+Haryana+India',
  
  // Uttarakhand
  'Dehradun': 'https://maps.google.com/maps?q=Dehradun+Uttarakhand+India',
  'Haridwar': 'https://maps.google.com/maps?q=Haridwar+Uttarakhand+India',
  'Rishikesh': 'https://maps.google.com/maps?q=Rishikesh+Uttarakhand+India',
  'Nainital': 'https://maps.google.com/maps?q=Nainital+Uttarakhand+India',
  'Mussoorie': 'https://maps.google.com/maps?q=Mussoorie+Uttarakhand+India',
  
  // Himachal Pradesh
  'Shimla': 'https://maps.google.com/maps?q=Shimla+Himachal+Pradesh+India',
  'Manali': 'https://maps.google.com/maps?q=Manali+Himachal+Pradesh+India',
  'Dharamshala': 'https://maps.google.com/maps?q=Dharamshala+Himachal+Pradesh+India',
  'Kullu': 'https://maps.google.com/maps?q=Kullu+Himachal+Pradesh+India',
  'Mandi': 'https://maps.google.com/maps?q=Mandi+Himachal+Pradesh+India',
  
  // Jammu and Kashmir
  'Srinagar': 'https://maps.google.com/maps?q=Srinagar+Jammu+and+Kashmir+India',
  'Jammu': 'https://maps.google.com/maps?q=Jammu+Jammu+and+Kashmir+India',
  'Gulmarg': 'https://maps.google.com/maps?q=Gulmarg+Jammu+and+Kashmir+India',
  'Pahalgam': 'https://maps.google.com/maps?q=Pahalgam+Jammu+and+Kashmir+India',
  'Leh': 'https://maps.google.com/maps?q=Leh+Ladakh+India',
  
  // Bihar
  'Patna': 'https://maps.google.com/maps?q=Patna+Bihar+India',
  'Gaya': 'https://maps.google.com/maps?q=Gaya+Bihar+India',
  'Bhagalpur': 'https://maps.google.com/maps?q=Bhagalpur+Bihar+India',
  'Muzaffarpur': 'https://maps.google.com/maps?q=Muzaffarpur+Bihar+India',
  'Darbhanga': 'https://maps.google.com/maps?q=Darbhanga+Bihar+India',
  
  // Jharkhand
  'Ranchi': 'https://maps.google.com/maps?q=Ranchi+Jharkhand+India',
  'Jamshedpur': 'https://maps.google.com/maps?q=Jamshedpur+Jharkhand+India',
  'Dhanbad': 'https://maps.google.com/maps?q=Dhanbad+Jharkhand+India',
  'Bokaro': 'https://maps.google.com/maps?q=Bokaro+Jharkhand+India',
  'Hazaribagh': 'https://maps.google.com/maps?q=Hazaribagh+Jharkhand+India',
  
  // Chhattisgarh
  'Raipur': 'https://maps.google.com/maps?q=Raipur+Chhattisgarh+India',
  'Bhilai': 'https://maps.google.com/maps?q=Bhilai+Chhattisgarh+India',
  'Bilaspur': 'https://maps.google.com/maps?q=Bilaspur+Chhattisgarh+India',
  'Durg': 'https://maps.google.com/maps?q=Durg+Chhattisgarh+India',
  'Rajnandgaon': 'https://maps.google.com/maps?q=Rajnandgaon+Chhattisgarh+India',
  
  // Assam
  'Guwahati': 'https://maps.google.com/maps?q=Guwahati+Assam+India',
  'Silchar': 'https://maps.google.com/maps?q=Silchar+Assam+India',
  'Dibrugarh': 'https://maps.google.com/maps?q=Dibrugarh+Assam+India',
  'Jorhat': 'https://maps.google.com/maps?q=Jorhat+Assam+India',
  'Tezpur': 'https://maps.google.com/maps?q=Tezpur+Assam+India',
};

async function updateMapLinks() {
  try {
    // Find all hotels that don't have mapLink or have empty mapLink
    const hotels = await Hotel.find({ 
      $or: [
        { mapLink: { $exists: false } },
        { mapLink: '' },
        { mapLink: null }
      ]
    });
    
    console.log(`Found ${hotels.length} hotels without mapLink`);
    
    let updated = 0;
    for (const hotel of hotels) {
      // Try to find mapLink based on city
      let mapLink = null;
      
      // First try city field
      if (hotel.city && cityMapLinks[hotel.city]) {
        mapLink = cityMapLinks[hotel.city];
      }
      // Then try location field
      else if (hotel.location) {
        // Extract city name from location
        const locationParts = hotel.location.split(',');
        const cityName = locationParts[0].trim();
        if (cityMapLinks[cityName]) {
          mapLink = cityMapLinks[cityName];
        }
      }
      
      if (mapLink) {
        hotel.mapLink = mapLink;
        await hotel.save();
        updated++;
        console.log(`Updated: ${hotel.name} - ${mapLink}`);
      } else {
        console.log(`No mapLink found for: ${hotel.name} (location: ${hotel.location}, city: ${hotel.city})`);
      }
    }
    
    console.log(`\nTotal updated: ${updated} out of ${hotels.length} hotels`);
    
  } catch (error) {
    console.error('Error updating hotels:', error);
  } finally {
    mongoose.connection.close();
  }
}

updateMapLinks();
