const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const Hotel = require('./models/Hotel');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hotelbooking')
  .then(async () => {
    const hotels = await Hotel.find({}, 'name images').lean();
    hotels.forEach(h => {
      console.log(`NAME: ${h.name}`);
      console.log(`IMAGES: ${JSON.stringify(h.images)}`);
      console.log('---');
    });
    process.exit(0);
  })
  .catch(e => { console.error(e); process.exit(1); });
