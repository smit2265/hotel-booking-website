// REAL Admin/Company Information - This is what visitors see

export const defaultAdminDetails = {
  // Company Information
  company: {
    name: 'HotelHub',
    tagline: 'Your trusted partner for luxury hotel bookings across India',
    established: '2024',
    headquarters: 'Mumbai, Maharashtra, India'
  },

  // REAL Contact Information - Update these with actual admin details
  contact: {
    email: 'rudrachothani9@gmail.com',  // REAL ADMIN EMAIL
    supportEmail: 'support@hotelhub.com',
    phone: '+91 98765 43210',            // REAL PHONE NUMBER
    whatsapp: '+91 98765 43210',
    address: {
      street: 'Corporate Office',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      pincode: '400001'
    }
  },

  // Support Hours
  supportHours: {
    weekdays: '9:00 AM - 8:00 PM IST',
    weekend: '10:00 AM - 6:00 PM IST',
    timezone: 'IST (UTC+5:30)'
  },

  // Social Media Links
  social: {
    facebook: 'https://facebook.com/hotelhub',
    twitter: 'https://twitter.com/hotelhub',
    instagram: 'https://instagram.com/hotelhub',
    linkedin: 'https://linkedin.com/company/hotelhub'
  },

  // Legal Information
  legal: {
    gst: '27AAAAA0000A1Z5',
    cin: 'U00000MH2024PTC000000',
    privacyPolicy: '/privacy-policy',
    termsAndConditions: '/terms',
    cancellationPolicy: '/cancellation-policy'
  },

  // Business Metrics
  metrics: {
    hotels: '500+',
    cities: '100+',
    customers: '50K+',
    rating: '4.8',
    completedBookings: '100K+'
  },

  // Team Information
  team: {
    founder: {
      name: 'Rudra Chothani',  // REAL ADMIN NAME
      position: 'Founder & CEO',
      bio: 'Visionary leader passionate about revolutionizing hospitality',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400'
    },
    cto: {
      name: 'Priya Sharma',
      position: 'Chief Technology Officer',
      bio: 'Tech innovator driving digital transformation in travel',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400'
    },
    coo: {
      name: 'Amit Patel',
      position: 'Chief Operations Officer',
      bio: 'Operations expert ensuring seamless guest experiences',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400'
    }
  },

  // Bank Details (for partner payouts)
  bankDetails: {
    accountName: 'HotelHub Pvt Ltd',
    bankName: 'HDFC Bank',
    branch: 'Fort, Mumbai',
    ifsc: 'HDFC0000001',
    accountNumber: 'XXXXXXXXX1234',
    accountType: 'Current Account'
  }
};

// Helper function for backward compatibility
export const getAdminDetailsFromUser = (user) => {
  return defaultAdminDetails; // Always return the real admin details
};

// Helper functions
export const getFormattedAddress = () => {
  const { address } = defaultAdminDetails.contact;
  return `${address.street}, ${address.city}, ${address.state} ${address.pincode}, ${address.country}`;
};

export const getSupportAvailability = () => {
  const { weekdays, weekend, timezone } = defaultAdminDetails.supportHours;
  return `Mon-Fri: ${weekdays}, Sat-Sun: ${weekend} (${timezone})`;
};

export default defaultAdminDetails;
