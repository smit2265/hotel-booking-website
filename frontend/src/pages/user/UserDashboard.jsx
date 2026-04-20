import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiArrowRight, FiHeart, FiMessageSquare, FiTag, FiDollarSign, FiMapPin } from 'react-icons/fi/index.js';
import { hotelService } from '../../services/hotelService';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import HotelCard from '../../components/HotelCard';
import { resolveImg, hotelImg } from '../../data/hotelImages';

const UserDashboard = () => {
  const { user } = useAuth();
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch bookings data
  const fetchBookingsData = async () => {
    try {
      const [hotelsRes, bookingsRes] = await Promise.all([
        hotelService.getPopularHotels(), 
        bookingService.getMyBookings()
      ]);
      setHotels(hotelsRes.hotels.slice(0, 3));
      setAllBookings(bookingsRes.bookings);
      setBookings(bookingsRes.bookings.slice(0, 5));
      setLoading(false);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchBookingsData();
  }, []);

  const completedCount = allBookings.filter(b => b.bookingStatus === 'completed').length;
  const uniqueHotels = new Set(allBookings.map(b => b.hotelId?._id)).size;
  const totalSpent = allBookings.filter(b => b.paymentStatus === 'paid' || b.bookingStatus === 'completed' || b.bookingStatus === 'confirmed').reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const v = (val) => loading ? '—' : val;
  const statusBadge = (s) => s === 'confirmed' ? 'badge-green' : s === 'cancelled' ? 'badge-red' : s === 'completed' ? 'badge-blue' : 'badge-gray';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="rounded-2xl p-6 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #059669 0%, #10b981 60%, #34d399 100%)' }}>
        <div className="absolute right-0 top-0 w-48 h-48 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-emerald-200 text-sm font-medium mb-1">Welcome back</p>
            <h2 className="text-2xl font-black text-white">{user?.name} 👋</h2>
            <p className="text-emerald-200 text-sm mt-1">Here's your booking overview</p>
          </div>
          <Link to="/hotels" className="btn bg-white text-emerald-700 hover:bg-emerald-50 font-bold shadow-sm">
            Browse Hotels
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings',  value: v(allBookings.length),  bg: 'bg-blue-50',    ic: 'text-blue-600',    border: 'border-l-blue-500',    icon: FiBook },
          { label: 'Hotels Visited',  value: v(uniqueHotels),        bg: 'bg-emerald-50', ic: 'text-emerald-600', border: 'border-l-emerald-500', icon: FiMapPin },
          { label: 'Completed Stays', value: v(completedCount),      bg: 'bg-violet-50',  ic: 'text-violet-600',  border: 'border-l-violet-500',  icon: FiHeart },
          { label: 'Total Spent',     value: v(`₹${totalSpent.toLocaleString('en-IN')}`), bg: 'bg-amber-50', ic: 'text-amber-600', border: 'border-l-amber-500', icon: FiDollarSign },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className={`stat-card border-l-4 ${s.border}`}>
              <div className={`w-10 h-10 ${s.bg} ${s.ic} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={18} />
              </div>
              <p className="text-2xl font-black text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500 font-medium">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { to: '/deals',          label: 'Deals',     desc: 'View current offers',   icon: FiTag,           bg: 'bg-amber-50',   ic: 'text-amber-600',   border: 'hover:border-amber-200' },
          { to: '/user/favorites', label: 'Favorites', desc: 'Your saved hotels',     icon: FiHeart,         bg: 'bg-red-50',     ic: 'text-red-500',     border: 'hover:border-red-200' },
          { to: '/user/feedback',  label: 'Feedback',  desc: 'Share your experience', icon: FiMessageSquare, bg: 'bg-violet-50',  ic: 'text-violet-600',  border: 'hover:border-violet-200' },
        ].map((link, i) => {
          const Icon = link.icon;
          return (
            <Link key={i} to={link.to}
              className={`card p-4 hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5 border ${link.border} group`}>
              <div className={`w-9 h-9 ${link.bg} ${link.ic} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={16} />
              </div>
              <p className="text-sm font-bold text-slate-700 group-hover:text-slate-900">{link.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{link.desc}</p>
            </Link>
          );
        })}
      </div>

      {/* Recent bookings */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="section-header mb-0">Recent Bookings</h3>
          <Link to="/user/bookings" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1 font-bold">
            View all <FiArrowRight size={12} />
          </Link>
        </div>
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-12 shimmer rounded-xl" />)}</div>
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FiBook size={24} /></div>
            <p className="text-sm text-slate-400 mb-3">No bookings yet</p>
            <Link to="/hotels" className="btn btn-primary btn-sm">Browse Hotels</Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {bookings.map(b => (
              <div key={b._id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                <div className="w-10 h-8 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                  <img src={resolveImg(b.hotelId?.images?.[0], b.hotelId?._id)}
                    alt="" className="w-full h-full object-cover"
                    onError={e => { e.target.src = hotelImg(b.hotelId?._id); }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{b.hotelId?.name}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(b.checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} — {new Date(b.checkOut).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-slate-700">₹{b.totalPrice?.toLocaleString('en-IN')}</p>
                  <span className={`badge text-xs ${statusBadge(b.bookingStatus)}`}>{b.bookingStatus}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Popular hotels */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-header mb-0">Popular Hotels</h3>
          <Link to="/hotels" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1 font-bold">
            View all <FiArrowRight size={12} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-64 shimmer rounded-2xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hotels.map(hotel => <HotelCard key={hotel._id} hotel={hotel} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
