import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBook, FiMapPin, FiArrowRight, FiClock, FiCheckCircle, FiXCircle, FiStar } from 'react-icons/fi';
import { hotelService } from '../../services/hotelService';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import HotelCard from '../../components/HotelCard';

const UserDashboard = () => {
  const { user } = useAuth();
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([hotelService.getPopularHotels(), bookingService.getMyBookings()])
      .then(([hotelsRes, bookingsRes]) => {
        setHotels(hotelsRes.hotels.slice(0, 3));
        setAllBookings(bookingsRes.bookings);
        setBookings(bookingsRes.bookings.slice(0, 4));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusBadge = (status) => {
    const map = { confirmed: 'badge badge-green', pending: 'badge badge-yellow', cancelled: 'badge badge-red', completed: 'badge badge-blue' };
    return map[status] || 'badge badge-gray';
  };

  const statusIcon = (status) => {
    if (status === 'confirmed') return <FiCheckCircle size={12} />;
    if (status === 'cancelled') return <FiXCircle size={12} />;
    return <FiClock size={12} />;
  };

  const completedCount = allBookings.filter(b => b.bookingStatus === 'completed').length;
  const uniqueHotels = new Set(allBookings.map(b => b.hotelId?._id)).size;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="bg-gradient-to-br from-gray-900 via-indigo-950 to-violet-950 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400 rounded-full -translate-y-40 translate-x-40 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-400 rounded-full translate-y-32 -translate-x-32 blur-3xl" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-indigo-300 text-sm font-semibold mb-1">Welcome back 👋</p>
              <h1 className="text-3xl font-black mb-2">{user?.name}!</h1>
              <p className="text-gray-400">Ready for your next adventure? Explore amazing hotels.</p>
            </div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link to="/hotels"
                className="inline-flex items-center gap-2 bg-white text-indigo-700 px-6 py-3 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all"
              >
                Explore Hotels <FiArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { label: 'Total Bookings', value: loading ? '—' : allBookings.length, icon: FiBook, gradient: 'bg-gradient-to-br from-blue-500 to-blue-600' },
          { label: 'Hotels Visited', value: loading ? '—' : uniqueHotels, icon: FiMapPin, gradient: 'bg-gradient-to-br from-emerald-500 to-emerald-600' },
          { label: 'Completed Stays', value: loading ? '—' : completedCount, icon: FiStar, gradient: 'bg-gradient-to-br from-amber-500 to-orange-500' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.gradient} shadow-lg flex-shrink-0`}>
                  <Icon className="text-white text-xl" />
                </div>
                <div>
                  <p className="text-2xl font-black text-gray-900">{s.value}</p>
                  <p className="text-sm text-gray-500">{s.label}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Bookings */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center">
                <FiBook className="text-indigo-600" size={16} />
              </div>
              <h3 className="font-bold text-gray-900">Recent Bookings</h3>
            </div>
            <Link to="/user/bookings" className="text-sm text-indigo-600 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
              View All <FiArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2].map(i => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-20 h-16 shimmer rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 shimmer rounded-lg w-1/3" />
                    <div className="h-3 shimmer rounded-lg w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <FiBook className="text-gray-300 text-2xl" />
              </div>
              <p className="text-gray-500 text-sm mb-4">No bookings yet</p>
              <Link to="/hotels" className="btn btn-primary text-sm">Browse Hotels</Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {bookings.map((b, i) => (
                <motion.div key={b._id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.06 }}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                    <img
                      src={b.hotelId?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200'}
                      alt={b.hotelId?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-sm truncate">{b.hotelId?.name}</p>
                    <p className="text-xs text-gray-400 truncate">{b.hotelId?.location}</p>
                    <p className="text-xs text-indigo-500 font-medium mt-0.5">
                      {new Date(b.checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} →{' '}
                      {new Date(b.checkOut).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-black text-gray-900 text-sm">₹{b.totalPrice?.toLocaleString('en-IN')}</p>
                    <span className={statusBadge(b.bookingStatus)}>
                      {statusIcon(b.bookingStatus)} {b.bookingStatus}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Popular Hotels */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900">Popular Hotels</h2>
          <Link to="/hotels" className="text-sm text-indigo-600 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
            View All <FiArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => <div key={i} className="h-72 shimmer rounded-2xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {hotels.map((hotel, i) => <HotelCard key={hotel._id} hotel={hotel} index={i} />)}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default UserDashboard;
