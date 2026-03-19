import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiMapPin, FiStar, FiArrowRight, FiWifi, FiCoffee, FiShield, FiTag, FiPercent, FiCalendar, FiUsers } from 'react-icons/fi';
import { MdHotel, MdPool, MdLocalParking } from 'react-icons/md';
import { hotelService } from '../services/hotelService';
import { getActiveCoupons } from '../services/couponService';
import HotelCard from '../components/HotelCard';
import Navbar from '../components/Navbar';

const indianCities = ['Mumbai', 'Delhi', 'Goa', 'Jaipur', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Srinagar', 'Kerala'];

const cityImages = {
  Mumbai: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400',
  Delhi: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400',
  Goa: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400',
  Jaipur: 'https://images.unsplash.com/photo-1477587458883-47145ed31459?w=400',
  Bangalore: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400',
  Chennai: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400',
};

const HomePage = () => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({ location: '', checkIn: '', checkOut: '', guests: 1 });
  const [popularHotels, setPopularHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState([]);

  useEffect(() => {
    Promise.all([hotelService.getPopularHotels(), getActiveCoupons()])
      .then(([hotelsRes, couponsRes]) => {
        setPopularHotels(hotelsRes.hotels);
        setCoupons(couponsRes.coupons || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchData.location) params.append('location', searchData.location);
    if (searchData.guests) params.append('guests', searchData.guests);
    navigate(`/hotels?${params.toString()}`);
  };

  const features = [
    { icon: FiShield, title: 'Secure Booking', desc: 'Your payments are 100% safe and encrypted', color: 'bg-blue-50 text-blue-600' },
    { icon: FiStar, title: 'Best Prices', desc: 'We guarantee the lowest prices available', color: 'bg-amber-50 text-amber-600' },
    { icon: FiWifi, title: 'Free WiFi', desc: 'Stay connected at all our partner hotels', color: 'bg-indigo-50 text-indigo-600' },
    { icon: FiCoffee, title: 'Breakfast Included', desc: 'Start your day with a complimentary meal', color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <div className="relative min-h-[620px] flex items-center">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920" alt="Hero"
            className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/20" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="max-w-2xl mb-10"
          >
            <motion.span initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-medium px-4 py-2 rounded-full mb-6"
            >
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              500+ Hotels across India
            </motion.span>
            <h1 className="text-5xl md:text-6xl font-black text-white leading-tight mb-5">
              Find Your Perfect<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Stay in India</span>
            </h1>
            <p className="text-gray-300 text-xl">Discover amazing hotels at the best prices. Book your dream vacation today!</p>
          </motion.div>

          {/* Search Box */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}>
            <form onSubmit={handleSearch}
              className="bg-white rounded-2xl shadow-2xl p-3 flex flex-col md:flex-row gap-2 max-w-4xl"
            >
              <div className="relative flex-1">
                <FiMapPin className="absolute top-3.5 left-4 text-gray-400" size={16} />
                <input type="text" placeholder="Where in India?" className="input pl-11 border-0 bg-slate-50 focus:bg-white"
                  value={searchData.location} onChange={e => setSearchData({ ...searchData, location: e.target.value })}
                  list="cities" />
                <datalist id="cities">{indianCities.map(c => <option key={c} value={c} />)}</datalist>
              </div>
              <div className="relative flex-1">
                <FiCalendar className="absolute top-3.5 left-4 text-gray-400" size={16} />
                <input type="date" className="input pl-11 border-0 bg-slate-50 focus:bg-white"
                  value={searchData.checkIn} onChange={e => setSearchData({ ...searchData, checkIn: e.target.value })}
                  min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="relative flex-1">
                <FiCalendar className="absolute top-3.5 left-4 text-gray-400" size={16} />
                <input type="date" className="input pl-11 border-0 bg-slate-50 focus:bg-white"
                  value={searchData.checkOut} onChange={e => setSearchData({ ...searchData, checkOut: e.target.value })}
                  min={searchData.checkIn || new Date().toISOString().split('T')[0]} />
              </div>
              <div className="relative w-full md:w-32">
                <FiUsers className="absolute top-3.5 left-4 text-gray-400" size={16} />
                <select className="input pl-11 border-0 bg-slate-50 focus:bg-white"
                  value={searchData.guests} onChange={e => setSearchData({ ...searchData, guests: e.target.value })}
                >
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}
                </select>
              </div>
              <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="btn btn-primary px-8 py-3 text-base whitespace-nowrap"
              >
                <FiSearch size={16} /> Search
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Popular Destinations */}
      <div className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-indigo-600 font-semibold text-sm mb-2">EXPLORE INDIA</p>
            <h2 className="text-4xl font-black text-gray-900 mb-3">Popular Destinations</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Explore top-rated hotels in these amazing cities across India</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {indianCities.slice(0, 6).map((city, i) => (
              <motion.button key={city} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                whileHover={{ y: -4 }}
                onClick={() => navigate(`/hotels?location=${city}`)}
                className="group relative rounded-2xl overflow-hidden aspect-square shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <img src={cityImages[city] || `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=300`}
                  alt={city} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
                  <p className="text-white font-bold text-sm">{city}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-indigo-600 font-semibold text-sm mb-2">WHY CHOOSE US</p>
            <h2 className="text-4xl font-black text-gray-900 mb-3">Everything You Need</h2>
            <p className="text-gray-500 max-w-xl mx-auto">We offer the best amenities to make your stay comfortable and memorable</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all"
                >
                  <div className={`w-12 h-12 ${f.color} rounded-2xl flex items-center justify-center mb-4`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-gray-500 text-sm">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Coupons */}
      {coupons.length > 0 && (
        <div className="py-20 bg-gradient-to-br from-indigo-600 to-violet-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="text-center mb-10"
            >
              <p className="text-indigo-200 font-semibold text-sm mb-2">EXCLUSIVE DEALS</p>
              <h2 className="text-4xl font-black text-white mb-3">Available Coupons</h2>
              <p className="text-indigo-200">Save big on your hotel bookings with these exclusive offers!</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.slice(0, 6).map((coupon, i) => (
                <motion.div key={coupon._id} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -2 }}
                  className="bg-white rounded-2xl p-5 shadow-lg"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-xl text-sm font-black mb-2">
                        {coupon.code}
                      </span>
                      <p className="text-gray-600 text-sm">{coupon.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <p className="text-2xl font-black text-emerald-600">
                        {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                      </p>
                      <p className="text-xs text-gray-400 font-semibold">OFF</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100">
                    <span className="flex items-center gap-1">
                      <FiCalendar size={11} /> Valid until {new Date(coupon.validUntil).toLocaleDateString('en-IN')}
                    </span>
                    {coupon.minBookingAmount > 0 && <span>Min ₹{coupon.minBookingAmount}</span>}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Popular Hotels */}
      <div className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-12">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <p className="text-indigo-600 font-semibold text-sm mb-2">HANDPICKED FOR YOU</p>
              <h2 className="text-4xl font-black text-gray-900">Popular Hotels</h2>
              <p className="text-gray-500 mt-2">Our most booked accommodations across India</p>
            </motion.div>
            <Link to="/hotels" className="hidden md:flex btn btn-outline gap-2">
              View All <FiArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <div key={i} className="h-80 shimmer rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularHotels.slice(0, 6).map((hotel, i) => <HotelCard key={hotel._id} hotel={hotel} index={i} />)}
            </div>
          )}

          <div className="text-center mt-8 md:hidden">
            <Link to="/hotels" className="btn btn-outline">View All Hotels</Link>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-20 bg-gradient-to-br from-gray-900 via-indigo-950 to-violet-950 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-400 rounded-full -translate-y-48 translate-x-48 blur-3xl" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
            <p className="text-indigo-300 font-semibold text-sm mb-4">FOR HOTEL OWNERS</p>
            <h2 className="text-4xl font-black text-white mb-4">List Your Hotel on StayEase</h2>
            <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of hotel partners and reach millions of travelers across India. Start earning more today!
            </p>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link to="/signup?role=partner"
                className="inline-flex items-center gap-2 bg-white text-indigo-700 px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-white/20 transition-all"
              >
                Become a Partner <FiArrowRight size={18} />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
                  <MdHotel className="text-white text-lg" />
                </div>
                <span className="text-2xl font-black">StayEase</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                India's trusted platform for finding and booking the best hotels across the country.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-gray-300">Quick Links</h4>
              <ul className="space-y-2.5 text-gray-400 text-sm">
                {[{ to: '/hotels', label: 'Browse Hotels' }, { to: '/signup', label: 'Sign Up' }, { to: '/login', label: 'Login' }].map(({ to, label }) => (
                  <li key={to}><Link to={to} className="hover:text-white transition-colors">{label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-gray-300">Contact</h4>
              <ul className="space-y-2.5 text-gray-400 text-sm">
                <li>support@stayease.in</li>
                <li>+91 98765 43210</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
            © 2024 StayEase India. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
