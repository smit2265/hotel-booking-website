import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome, FiBook, FiDollarSign, FiPlus, FiArrowRight, FiTrendingUp, FiCheckCircle, FiXCircle, FiArrowUpRight } from 'react-icons/fi';
import { hotelService } from '../../services/hotelService';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';

const PartnerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ hotels: 0, bookings: 0, todayRevenue: 0, totalRevenue: 0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([hotelService.getPartnerHotels(), bookingService.getPartnerBookings()])
      .then(([hotelsRes, bookingsRes]) => {
        const hotels = hotelsRes.hotels || [];
        const bookings = bookingsRes.bookings || [];
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const todayRevenue = bookings.filter(b => {
          if (b.bookingStatus !== 'confirmed') return false;
          const ci = new Date(b.checkIn); ci.setHours(0, 0, 0, 0);
          return ci.getTime() === today.getTime();
        }).reduce((s, b) => s + b.totalPrice, 0);
        const totalRevenue = bookings.filter(b => b.bookingStatus === 'confirmed').reduce((s, b) => s + b.totalPrice, 0);
        setStats({ hotels: hotels.length, bookings: bookings.length, todayRevenue, totalRevenue });
        setRecentBookings(bookings.slice(0, 6));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: 'My Hotels', value: loading ? '—' : stats.hotels, icon: FiHome, gradient: 'bg-gradient-to-br from-blue-500 to-blue-600', link: '/partner/hotels', desc: 'Listed hotels' },
    { label: 'Total Bookings', value: loading ? '—' : stats.bookings, icon: FiBook, gradient: 'bg-gradient-to-br from-emerald-500 to-emerald-600', link: '/partner/bookings', desc: 'All time' },
    { label: "Today's Revenue", value: loading ? '—' : `₹${stats.todayRevenue.toLocaleString('en-IN')}`, icon: FiDollarSign, gradient: 'bg-gradient-to-br from-amber-500 to-orange-500', link: '/partner/bookings', desc: "Today's check-ins" },
    { label: 'Total Revenue', value: loading ? '—' : `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: FiTrendingUp, gradient: 'bg-gradient-to-br from-violet-500 to-violet-600', link: '/partner/reports', desc: 'Confirmed bookings' },
  ];

  const statusBadge = (status) => {
    const map = {
      confirmed: 'badge badge-green',
      cancelled: 'badge badge-red',
      completed: 'badge badge-blue',
      pending: 'badge badge-yellow',
    };
    return map[status] || 'badge badge-gray';
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="bg-gradient-to-br from-gray-900 via-indigo-950 to-violet-950 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400 rounded-full -translate-y-40 translate-x-40 blur-3xl" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-indigo-300 text-sm font-semibold mb-1">Partner Dashboard 🏨</p>
              <h1 className="text-3xl font-black mb-2">Welcome, {user?.name}!</h1>
              <p className="text-gray-400">Manage your hotels and track your bookings.</p>
            </div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link to="/partner/add-hotel"
                className="inline-flex items-center gap-2 bg-white text-indigo-700 px-6 py-3 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all"
              >
                <FiPlus size={18} /> Add New Hotel
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -2 }}
            >
              <Link to={s.link}>
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                  <div className={`absolute top-0 right-0 w-28 h-28 rounded-full opacity-5 -translate-y-8 translate-x-8 ${s.gradient}`} />
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.gradient} shadow-lg`}>
                      <Icon className="text-white text-xl" />
                    </div>
                    <FiArrowUpRight className="text-gray-300 group-hover:text-indigo-500 transition-colors" size={18} />
                  </div>
                  <p className="text-2xl font-black text-gray-900 mb-1">{s.value}</p>
                  <p className="text-sm font-semibold text-gray-600">{s.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Bookings */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center">
                <FiBook className="text-indigo-600" size={16} />
              </div>
              <h3 className="font-bold text-gray-900">Recent Bookings</h3>
            </div>
            <Link to="/partner/bookings" className="text-sm text-indigo-600 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
              View All <FiArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-10 h-10 shimmer rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 shimmer rounded-lg w-1/3" />
                    <div className="h-3 shimmer rounded-lg w-1/4" />
                  </div>
                  <div className="h-6 shimmer rounded-lg w-16" />
                </div>
              ))}
            </div>
          ) : recentBookings.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {recentBookings.map((b, i) => (
                <motion.div key={b._id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.05 }}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-indigo-600 font-bold text-sm">{b.userId?.name?.charAt(0) || 'G'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{b.userId?.name || 'Guest'}</p>
                    <p className="text-xs text-gray-400 truncate">{b.hotelId?.name} · {b.roomId?.roomType}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-gray-900 text-sm">₹{b.totalPrice?.toLocaleString('en-IN')}</p>
                    <span className={statusBadge(b.bookingStatus)}>{b.bookingStatus}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <FiBook className="text-gray-300 text-2xl" />
              </div>
              <p className="text-gray-400 text-sm">No bookings yet</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default PartnerDashboard;
