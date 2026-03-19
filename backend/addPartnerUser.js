const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-booking';

async function addPartner() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const User = require('./models/User');

    // Check if user already exists
    const existingUser = await User.findOne({ email: 'harshidghaskata66@gmail.com' });
    
    if (existingUser) {
      console.log('User already exists:', existingUser);
      // Update to partner role if not already
      if (existingUser.role !== 'partner') {
        existingUser.role = 'partner';
        existingUser.isBlocked = false;
        await existingUser.save();
        console.log('User updated to partner role');
      }
    } else {
      // Create new partner user
      const hashedPassword = await bcrypt.hash('Asd123@#', 10);
      const partner = await User.create({
        name: 'Harshid Ghaskata',
        email: 'harshidghaskata66@gmail.com',
        password: hashedPassword,
        role: 'partner',
        phone: '9876543210',
        isBlocked: false
      });
      console.log('Partner created:', partner);
    }

    console.log('\nLogin credentials:');
    console.log('Email: harshidghaskata66@gmail.com');
    console.log('Password: Asd123@#');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addPartner();
