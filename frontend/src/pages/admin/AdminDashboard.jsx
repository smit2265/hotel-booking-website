import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUsers, FiHome, FiBook, FiStar, FiArrowRight, FiDollarSign, FiTrendingUp, FiActivity, FiArrowUpRight } from 'react-icons/fi';
import adminService from '../../services/adminService';

const StatCard = ({ label, value, icon: Icon, gradient, link, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    whileHover={{ y: -2, boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}
  >
    <Link to={link}>
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm group cursor-pointer overflow-hidden relative">
        <div className={`absolute top-0 right-0 w-32 h-32 rounded-full opacity-5 -translate-y-8 translate-x-8 ${gradient}`} />
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${gradient} shadow-lg`}>
            <Icon className="text-white text-xl" />
          </div>
          <FiArrowUpRight className="text-gray-300 group-hover:text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" size={18} />
        </div>
        <p className="text-3xl font-black text-gray-900 mb-1">{value}</p>
        <p className="text-sm font-semibold text-gray-600">{label}</p>
        <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      </div>
    </Link>
  </motion.div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalPartners: 0, totalHotels: 0, totalBookings: 0, totalRevenue: 0, todayRevenue: 0, revenueGrowth: 0 });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminService.getDashboardStats(), adminService.getRecentActivities()])
      .then(([statsRes, actRes]) => {
        setStats(statsRes.stats);
        setActivities(actRes.activities || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getTimeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const m = Math.floor(diff / 60000), h = Math.floor(diff / 3600000), d = Math.floor(diff / 86400000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    if (h < 24) return `${h}h ago`;
    return `${d}d ago`;
  };

  const statCards = [
    { label: 'Total Users', value: loading ? '—' : stats.totalUsers, icon: FiUsers, gradient: 'bg-gradient-to-br from-blue-500 to-blue-600', link: '/admin/users', description: 'Registered users' },
    { label: 'Partners', value: loading ? '—' : stats.totalPartners, icon: FiUsers, gradient: 'bg-gradient-to-br from-violet-500 to-violet-600', link: '/admin/partners', description: 'Hotel partners' },
    { label: 'Hotels', value: loading ? '—' : stats.totalHotels, icon: FiHome, gradient: 'bg-gradient-to-br from-emerald-500 to-emerald-600', link: '/admin/hotels', description: 'Listed hotels' },
    { label: 'Bookings', value: loading ? '—' : stats.totalBookings, icon: FiBook, gradient: 'bg-gradient-to-br from-amber-500 to-orange-500', link: '/admin/bookings', description: 'Total bookings' },
  ];

  const quickLinks = [
    { label: 'Manage Users', desc: 'View, block or delete user accounts', icon: FiUsers, color: 'text-blue-600', bg: 'bg-blue-50', hover: 'hover:bg-blue-500', link: '/admin/users' },
    { label: 'Manage Hotels', desc: 'Approve, reject and manage listings', icon: FiHome, color: 'text-emerald-600', bg: 'bg-emerald-50', hover: 'hover:bg-emerald-500', link: '/admin/hotels' },
    { label: 'Manage Reviews', desc: 'Moderate hotel reviews and ratings', icon: FiStar, color: 'text-violet-600', bg: 'bg-violet-50', hover: 'hover:bg-violet-500', link: '/admin/reviews' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="bg-gradient-to-br from-gray-900 via-indigo-950 to-violet-950 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-400 rounded-full -translate-y-48 translate-x-48 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-400 rounded-full translate-y-32 -translate-x-32 blur-3xl" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-indigo-300 text-sm font-semibold mb-1">Welcome back 👋</p>
              <h1 className="text-3xl font-black mb-2">Admin Dashboard</h1>
              <p className="text-gray-400">Here's what's happening on your platform today.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 min-w-[200px]">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <FiDollarSign className="text-white text-lg" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Today's Revenue</p>
                  <p className="text-2xl font-black text-white">
                    ₹{loading ? '...' : (stats.todayRevenue || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-semibold">
                <FiTrendingUp size={14} />
                {loading ? '...' : (stats.revenueGrowth > 0 ? `+${stats.revenueGrowth}%` : `${stats.revenueGrowth}%`)} vs yesterday
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((s, i) => <StatCard key={i} {...s} delay={i * 0.08} />)}
      </div>

      {/* Quick Links */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickLinks.map((q, i) => {
            const Icon = q.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.08 }}
                whileHover={{ y: -2 }}
              >
                <Link to={q.link}>
                  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                    <div className={`w-11 h-11 ${q.bg} rounded-xl flex items-center justify-center mb-4 group-hover:${q.hover} group-hover:text-white transition-all`}>
                      <Icon className={`${q.color} group-hover:text-white transition-colors`} size={20} />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-1">{q.label}</h3>
                    <p className="text-sm text-gray-500 mb-3">{q.desc}</p>
                    <span className={`text-sm font-semibold ${q.color} flex items-center gap-1 group-hover:gap-2 transition-all`}>
                      Go to {q.label.split(' ')[1]} <FiArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Activity Feed */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center">
              <FiActivity className="text-indigo-600" size={16} />
            </div>
            <h3 className="font-bold text-gray-900">Recent Activity</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {activities.length > 0 ? activities.slice(0, 6).map((a, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 + i * 0.05 }}
                className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors"
              >
                <div className="relative flex-shrink-0">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                </div>
                <p className="text-sm text-gray-600 flex-1">{a.message}</p>
                <span className="text-xs text-gray-400 flex-shrink-0">{getTimeAgo(a.date)}</span>
              </motion.div>
            )) : (
              <div className="px-6 py-8 text-center text-gray-400 text-sm">No recent activity</div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
