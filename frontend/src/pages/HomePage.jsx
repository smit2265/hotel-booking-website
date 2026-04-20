import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiMapPin, FiCalendar, FiUsers, FiArrowRight, FiShield, FiStar, FiWifi, FiCoffee, FiMail, FiPhone } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';
import { hotelService } from '../services/hotelService';
import { getActiveCoupons } from '../services/couponService';
import HotelCard from '../components/HotelCard';
import Navbar from '../components/Navbar';
import defaultAdminDetails from '../data/adminDetails';

const indianCities = ['Mumbai', 'Delhi', 'Goa', 'Jaipur', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Srinagar', 'Kerala'];

const cityImages = {
  Mumbai:    'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400',
  Delhi:     'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400',
  Goa:       'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400',
  Jaipur:    'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=400',
  Bangalore: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400',
  Chennai:   'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400',
  Hyderabad: 'https://images.unsplash.com/photo-1563448927898-5b7e4e5e5e5e?w=400',
  Kolkata:   'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
  Srinagar:  'https://images.unsplash.com/photo-1548013146-72479768bada?w=400',
  Kerala:    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400',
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
    { icon: FiShield, title: 'Safe Payment', desc: 'Your payments are 100% secure and encrypted', color: 'bg-blue-50 text-blue-600' },
    { icon: FiStar,   title: 'Best Prices',  desc: 'Lowest prices guaranteed on all hotels',      color: 'bg-amber-50 text-amber-600' },
    { icon: FiWifi,   title: 'Free WiFi',    desc: 'Free WiFi available at all partner hotels',   color: 'bg-violet-50 text-violet-600' },
    { icon: FiCoffee, title: 'Breakfast',    desc: 'Free breakfast included at many hotels',      color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero */}
      <div className="relative min-h-[580px] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920" alt="Hero"
            className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/50 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-20 w-full">
          <div className="max-w-2xl animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 text-white text-sm font-medium px-4 py-2 rounded-full mb-6">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse-soft" />
              500+ Hotels across India
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-5">
              Find Your Perfect<br />
              <span className="text-primary-400">Stay in India</span>
            </h1>
            <p className="text-slate-300 text-lg mb-10">Discover amazing hotels at the best prices. Book your dream vacation today!</p>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch}
            className="bg-white rounded-2xl shadow-modal p-3 flex flex-col md:flex-row gap-2 max-w-4xl animate-slide-up">
            <div className="relative flex-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1 pl-2">City or Destination</label>
              <FiMapPin className="absolute top-8 left-4 text-slate-400" size={16} />
              <input type="text" placeholder="Enter city or destination" className="input pl-11 border-0 bg-slate-50 focus:bg-white mt-1"
                value={searchData.location} onChange={e => setSearchData({ ...searchData, location: e.target.value })} list="cities" />
              <datalist id="cities">{indianCities.map(c => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="relative flex-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1 pl-2">Check-in Date</label>
              <FiCalendar className="absolute top-8 left-4 text-slate-400" size={16} />
              <input
                type="date"
                className="input pl-11 border-0 bg-slate-50 focus:bg-white mt-1"
                value={searchData.checkIn}
                onChange={e => setSearchData({ ...searchData, checkIn: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="relative flex-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1 pl-2">Check-out Date</label>
              <FiCalendar className="absolute top-8 left-4 text-slate-400" size={16} />
              <input
                type="date"
                className="input pl-11 border-0 bg-slate-50 focus:bg-white mt-1"
                value={searchData.checkOut}
                onChange={e => setSearchData({ ...searchData, checkOut: e.target.value })}
                min={searchData.checkIn || new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="relative w-full md:w-32">
              <label className="block text-xs font-semibold text-slate-500 mb-1 pl-2">Guests</label>
              <FiUsers className="absolute top-8 left-4 text-slate-400" size={16} />
              <select className="input pl-11 border-0 bg-slate-50 focus:bg-white mt-1"
                value={searchData.guests} onChange={e => setSearchData({ ...searchData, guests: e.target.value })}>
                {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary px-8 py-3 text-base whitespace-nowrap">
              <FiSearch size={16} /> Search
            </button>
          </form>
        </div>
      </div>

      {/* Trust marquee */}
      <div className="bg-white border-y border-slate-100 overflow-hidden py-3">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(2)].map((_, ri) => (
            <div key={ri} className="flex items-center gap-10 px-10">
              {['500+ Hotels Across India', '50,000+ Happy Guests', 'Best Price Guarantee', 'Instant Booking Confirmation', '24/7 Customer Support', 'Free Cancellation Available', '4.8★ Average Rating'].map((t, i) => (
                <span key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0" />{t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Popular Cities */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-primary-600 font-semibold text-sm mb-2 uppercase tracking-wide">Explore India</p>
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Popular Destinations</h2>
            <p className="text-slate-500 max-w-xl mx-auto">Find top-rated hotels in these amazing cities</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {indianCities.slice(0, 6).map((city) => (
              <button key={city} onClick={() => navigate(`/hotels?location=${city}`)}
                className="group relative rounded-2xl overflow-hidden aspect-square shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
                <img src={cityImages[city] || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=300'}
                  alt={city} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
                <p className="absolute bottom-3 left-3 text-white font-semibold text-sm">{city}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-primary-600 font-semibold text-sm mb-2 uppercase tracking-wide">Why Choose Us</p>
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Everything You Need</h2>
            <p className="text-slate-500 max-w-xl mx-auto">We offer the best features to make your stay comfortable</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="card p-6 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5">
                  <div className={`w-12 h-12 ${f.color} rounded-2xl flex items-center justify-center mb-4`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-2">{f.title}</h3>
                  <p className="text-slate-500 text-sm">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Coupons */}
      {coupons.length > 0 && (
        <div className="py-16 bg-gradient-to-br from-primary-600 to-primary-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <p className="text-primary-200 font-semibold text-sm mb-2 uppercase tracking-wide">Exclusive Deals</p>
              <h2 className="text-3xl font-bold text-white mb-3">Available Coupons</h2>
              <p className="text-primary-200">Save big on your hotel bookings with these offers!</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.slice(0, 6).map((coupon) => (
                <div key={coupon._id} className="bg-white rounded-2xl p-5 shadow-card">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="badge badge-blue text-sm font-bold mb-2 block w-fit">{coupon.code}</span>
                      <p className="text-slate-600 text-sm">{coupon.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <p className="text-2xl font-bold text-emerald-600">
                        {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                      </p>
                      <p className="text-xs text-slate-400 font-semibold">OFF</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-100">
                    <span>Valid till {new Date(coupon.validUntil).toLocaleDateString('en-IN')}</span>
                    {coupon.minBookingAmount > 0 && <span>Min ₹{coupon.minBookingAmount}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Popular Hotels */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-primary-600 font-semibold text-sm mb-2 uppercase tracking-wide">Handpicked For You</p>
              <h2 className="text-3xl font-bold text-slate-800">Popular Hotels</h2>
              <p className="text-slate-500 mt-2">Our most booked hotels across India</p>
            </div>
            <Link to="/hotels" className="hidden md:flex btn btn-outline gap-2">
              View All <FiArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1,2,3].map(i => <div key={i} className="h-80 shimmer rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularHotels.slice(0, 6).map(hotel => <HotelCard key={hotel._id} hotel={hotel} />)}
            </div>
          )}

          <div className="text-center mt-8 md:hidden">
            <Link to="/hotels" className="btn btn-outline">View All Hotels</Link>
          </div>
        </div>
      </div>

      {/* Partner CTA */}
      <div className="py-16" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #1e3a8a 100%)' }}>
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-slate-400 font-semibold text-sm mb-4 uppercase tracking-wide">For Hotel Owners</p>
          <h2 className="text-3xl font-bold text-white mb-4">List Your Hotel on HotelHub</h2>
          <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of hotel partners and reach millions of travelers across India.
          </p>
          <Link to="/signup?role=partner" className="btn btn-primary btn-lg">
            Become a Partner <FiArrowRight size={18} />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
                  <MdHotel className="text-white text-lg" />
                </div>
                <span className="text-xl font-bold">HotelHub</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                India's trusted platform for finding and booking the best hotels.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm text-slate-300">Quick Links</h4>
              <ul className="space-y-2.5 text-slate-400 text-sm">
                {[{ to: '/hotels', label: 'Browse Hotels' }, { to: '/signup', label: 'Sign Up' }, { to: '/login', label: 'Login' }].map(({ to, label }) => (
                  <li key={to}><Link to={to} className="hover:text-white transition-colors">{label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm text-slate-300">Contact</h4>
              <ul className="space-y-2.5 text-slate-400 text-sm">
                <li className="flex items-center gap-2"><FiMail size={13} />
                  <a href={`mailto:${defaultAdminDetails.contact.email}`} className="hover:text-white transition-colors">{defaultAdminDetails.contact.email}</a>
                </li>
                <li className="flex items-center gap-2"><FiPhone size={13} />
                  <a href={`tel:${defaultAdminDetails.contact.phone}`} className="hover:text-white transition-colors">{defaultAdminDetails.contact.phone}</a>
                </li>
                <li className="flex items-center gap-2"><FiMapPin size={13} />
                  {defaultAdminDetails.contact.address.city}, {defaultAdminDetails.contact.address.state}
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-sm">
            <span>© {defaultAdminDetails.company.established} HotelHub India. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <Link to="/privacy-policy" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-slate-300 transition-colors">Terms of Use</Link>
              <Link to="/cancellation-policy" className="hover:text-slate-300 transition-colors">Cancellations</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
