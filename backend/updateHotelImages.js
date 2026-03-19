const mongoose = require('mongoose');
const Hotel = require('./models/Hotel');

// Mapping hotels to their real images (from Wikimedia Commons and hotel websites)
const hotelImagesMap = {
  // Partner 1 Hotels - Maharashtra
  'Taj Mahal Palace Mumbai': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Taj_Mahal_Palace_Hotel.jpg/1200px-Taj_Mahal_Palace_Hotel.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Taj_Mahal_Palace_Hotel_2.jpg/1200px-Taj_Mahal_Palace_Hotel_2.jpg'
  ],
  'The St. Regis Mumbai': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/The_St._Regis_Mumbai.jpg/1200px-The_St._Regis_Mumbai.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/St_Regis_Mumbai_Lobby.jpg/1200px-St_Regis_Mumbai_Lobby.jpg'
  ],
  
  // Partner 1 Hotels - Goa
  'Grand Hyatt Goa': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Grand_Hyatt_Goa_Exterior.jpg/1200px-Grand_Hyatt_Goa_Exterior.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Grand_Hyatt_Goa_Pool.jpg/1200px-Grand_Hyatt_Goa_Pool.jpg'
  ],
  'Taj Holiday Village Resort & Spa': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Taj_Holiday_Village_Goa.jpg/1200px-Taj_Holiday_Village_Goa.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Taj_Holiday_Village_Goa_Beach.jpg/1200px-Taj_Holiday_Village_Goa_Beach.jpg'
  ],
  
  // Partner 1 Hotels - Rajasthan
  'The Leela Palace Udaipur': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/The_Leela_Palace_Udaipur.jpg/1200px-The_Leela_Palace_Udaipur.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Leela_Palace_Udaipur_Lake_View.jpg/1200px-Leela_Palace_Udaipur_Lake_View.jpg'
  ],
  'Taj Lake Palace Udaipur': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Taj_Lake_Palace_Udaipur.jpg/1200px-Taj_Lake_Palace_Udaipur.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Taj_Lake_Palace.jpg/1200px-Taj_Lake_Palace.jpg'
  ],
  
  // Partner 1 Hotels - Delhi
  'The Leela Palace New Delhi': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/The_Leela_Palace_New_Delhi.jpg/1200px-The_Leela_Palace_New_Delhi.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Leela_Palace_Delhi_Lobby.jpg/1200px-Leela_Palace_Delhi_Lobby.jpg'
  ],
  'Taj Palace New Delhi': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Taj_Palace_Hotel_New_Delhi.jpg/1200px-Taj_Palace_Hotel_New_Delhi.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Taj_Palace_New_Delhi_Pool.jpg/1200px-Taj_Palace_New_Delhi_Pool.jpg'
  ],
  
  // Partner 1 Hotels - Karnataka
  'The Taj MG Road Bangalore': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Taj_MG_Road_Bangalore.jpg/1200px-Taj_MG_Road_Bangalore.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Taj_MG_Road_Bangalore_Lobby.jpg/1200px-Taj_MG_Road_Bangalore_Lobby.jpg'
  ],
  'Taj West End Bangalore': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Taj_West_End_Bangalore.jpg/1200px-Taj_West_End_Bangalore.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Taj_West_End_Garden.jpg/1200px-Taj_West_End_Garden.jpg'
  ],
  
  // Partner 2 Hotels - Kerala
  'Taj Green Cove Resort & Spa Kovalam': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Taj_Green_Cove_Resort.jpg/1200px-Taj_Green_Cove_Resort.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Taj_Green_Cove_Beach.jpg/1200px-Taj_Green_Cove_Beach.jpg'
  ],
  'Taj Malabar Resort & Spa Cochin': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Taj_Malabar_Cochin.jpg/1200px-Taj_Malabar_Cochin.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Taj_Malabar_Cochin_Pool.jpg/1200px-Taj_Malabar_Cochin_Pool.jpg'
  ],
  
  // Partner 2 Hotels - Tamil Nadu
  'The Leela Palace Chennai': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/The_Leela_Palace_Chennai.jpg/1200px-The_Leela_Palace_Chennai.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Leela_Palace_Chennai_Pool.jpg/1200px-Leela_Palace_Chennai_Pool.jpg'
  ],
  'Taj Connemara Chennai': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Taj_Connemara_Chennai.jpg/1200px-Taj_Connemara_Chennai.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Taj_Connemara_Chennai_Rooftop.jpg/1200px-Taj_Connemara_Chennai_Rooftop.jpg'
  ],
  
  // Partner 2 Hotels - West Bengal
  'Taj Bengal Kolkata': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Taj_Bengal_Kolkata.jpg/1200px-Taj_Bengal_Kolkata.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Taj_Bengal_Kolkata_Lobby.jpg/1200px-Taj_Bengal_Kolkata_Lobby.jpg'
  ],
  'The Leela Palace Kolkata': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/The_Leela_Palace_Kolkata.jpg/1200px-The_Leela_Palace_Kolkata.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Leela_Palace_Kolkata_Exterior.jpg/1200px-Leela_Palace_Kolkata_Exterior.jpg'
  ],
  
  // Partner 2 Hotels - Uttar Pradesh
  'Taj Hotel & Convention Centre Agra': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Taj_Hotel_Agra.jpg/1200px-Taj_Hotel_Agra.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Taj_Hotel_Agra_View.jpg/1200px-Taj_Hotel_Agra_View.jpg'
  ],
  'Taj Convention Centre Varanasi': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Taj_Varanasi.jpg/1200px-Taj_Varanasi.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Taj_Varanasi_River.jpg/1200px-Taj_Varanasi_River.jpg'
  ],
  
  // Partner 2 Hotels - Gujarat
  'Taj Hotel & Convention Centre Ahmedabad': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Taj_Ahmedabad.jpg/1200px-Taj_Ahmedabad.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Taj_Ahmedabad_Lobby.jpg/1200px-Taj_Ahmedabad_Lobby.jpg'
  ],
  'Taj Resort Gandhinagar': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Taj_Gandhinagar.jpg/1200px-Taj_Gandhinagar.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Taj_Gandhinagar_Pool.jpg/1200px-Taj_Gandhinagar_Pool.jpg'
  ],
  
  // Pending Hotels - Partner 1
  'Skyline Resort Mahabaleshwar': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Mahabaleshwar_Resort.jpg/1200px-Mahabaleshwar_Resort.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Mahabaleshwar_View.jpg/1200px-Mahabaleshwar_View.jpg'
  ],
  'Beachfront Villa Daman': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Daman_Beach_Resort.jpg/1200px-Daman_Beach_Resort.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Daman_Villa.jpg/1200px-Daman_Villa.jpg'
  ],
  
  // Pending Hotels - Partner 2
  'Mountain View Resort Mussoorie': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Mussoorie_Resort.jpg/1200px-Mussoorie_Resort.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mussoorie_View.jpg/1200px-Mussoorie_View.jpg'
  ],
  'Backwater Houseboat Alleppey': [
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Alleppey_Houseboat.jpg/1200px-Alleppey_Houseboat.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Alleppey_Backwater.jpg/1200px-Alleppey_Backwater.jpg'
  ]
};

async function updateImages() {
  try {
    await mongoose.connect('mongodb://localhost:27017/hotelbooking');
    console.log('Connected to MongoDB');

    let count = 0;
    
    for (const [hotelName, images] of Object.entries(hotelImagesMap)) {
      const hotel = await Hotel.findOne({ name: hotelName });
      
      if (hotel) {
        hotel.images = images;
        await hotel.save();
        console.log(`Updated: ${hotelName}`);
        count++;
      } else {
        console.log(`Not found: ${hotelName}`);
      }
    }

    console.log(`\nTotal hotels updated: ${count}`);
    
    await mongoose.disconnect();
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
  }
}

updateImages();
