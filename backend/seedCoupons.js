const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Coupon = require('./models/Coupon');

const coupons = [
  {
    code: 'FIRST20',
    description: '20% Off on your first booking',
    discountType: 'percentage',
    discountValue: 20,
    minBookingAmount: 2000,
    maxDiscountAmount: 2000,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
    usageLimit: 100,
    isActive: true
  },
  {
    code: 'SAVE500',
    description: '₹500 Off on bookings above ₹3000',
    discountType: 'fixed',
    discountValue: 500,
    minBookingAmount: 3000,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
    usageLimit: 50,
    isActive: true
  },
  {
    code: 'WEEKEND25',
    description: '25% Off on weekend bookings',
    discountType: 'percentage',
    discountValue: 25,
    minBookingAmount: 2500,
    maxDiscountAmount: 1500,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days
    usageLimit: 75,
    isActive: true
  },
  {
    code: 'HOTEL1000',
    description: '₹1000 Off on luxury hotel bookings',
    discountType: 'fixed',
    discountValue: 1000,
    minBookingAmount: 5000,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    usageLimit: 25,
    isActive: true
  },
  {
    code: 'SUMMER30',
    description: '30% Off - Summer Special!',
    discountType: 'percentage',
    discountValue: 30,
    minBookingAmount: 3500,
    maxDiscountAmount: 2500,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
    usageLimit: 100,
    isActive: true
  }
];

const seedCoupons = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hotelbooking');
    console.log('MongoDB Connected');

    // Clear existing coupons
    await Coupon.deleteMany({});
    console.log('Existing coupons cleared');

    // Insert new coupons
    await Coupon.insertMany(coupons);
    console.log('Coupons seeded successfully!');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding coupons:', error);
    process.exit(1);
  }
};

seedCoupons();
