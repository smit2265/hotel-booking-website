import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiBook, FiDollarSign, FiPlus, FiArrowRight, FiTrendingUp, FiInfo } from 'react-icons/fi/index.js';
import { hotelService } from '../../services/hotelService';
import { bookingService } from '../../services/bookingService';
import { payoutService } from '../../services/payoutService';
import { useAuth } from '../../context/AuthContext';

const PartnerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ hotels:0, bookings:0, totalRevenue:0, netEarnings:0, commissionDeducted:0, pendingBalance:0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch partner stats
  const fetchPartnerStats = async () => {
    try {
      const [hotelsRes, bookingsRes, earningsRes] = await Promise.all([
        hotelService.getPartnerHotels(), 
        bookingService.getPartnerBookings(), 
        payoutService.getPartnerEarnings()
      ]);
      const hotels = hotelsRes.hotels || [];
      const bookings = bookingsRes.bookings || [];
      const es = earningsRes.stats || {};
      const totalRevenue = (earningsRes.ledger || []).filter(l => l.paymentStatus !== 'refunded').reduce((s, l) => s + (l.originalPrice || 0), 0);
      setStats({ hotels: hotels.length, bookings: bookings.length, totalRevenue, netEarnings: es.totalEarned||0, commissionDeducted: es.totalCommission||0, pendingBalance: es.pendingBalance||0 });
      setRecentBookings(bookings.slice(0, 6));
      setLoading(false);
    } catch (err) {
      console.error('Error fetching partner stats:', err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchPartnerStats();
  }, []);


  const v = (val) => loading ? '—' : val;
  const statusBadge = (s) => s === 'confirmed' ? 'badge-green' : s === 'cancelled' ? 'badge-red' : s === 'completed' ? 'badge-blue' : 'badge-gray';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl p-6 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #3b82f6 100%)' }}>
        <div className="absolute right-0 top-0 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-1">Welcome back, {user?.name}! 👋</h2>
          <p className="text-blue-200 text-sm">Here's what's happening with your hotels today.</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Dashboard Overview</h2>
          <p className="page-subtitle">Track your hotel performance</p>
        </div>
        <Link to="/partner/add-hotel" className="btn btn-primary gap-1.5">
          <FiPlus size={16} /> Add Hotel
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'My Hotels',     value: v(stats.hotels),       icon: FiHome,      bg: 'bg-emerald-50', ic: 'text-emerald-600', border: 'border-l-emerald-500', link: '/partner/hotels' },
          { label: 'Bookings',      value: v(stats.bookings),     icon: FiBook,      bg: 'bg-blue-50',    ic: 'text-blue-600',    border: 'border-l-blue-500',    link: '/partner/bookings' },
          { label: 'Gross Revenue (Original)', value: v(`₹${stats.totalRevenue.toLocaleString('en-IN')}`), icon: FiDollarSign, bg: 'bg-amber-50', ic: 'text-amber-600', border: 'border-l-amber-500', link: '/partner/payments' },
          { label: 'Net Earnings',  value: v(`₹${stats.netEarnings.toLocaleString('en-IN')}`),  icon: FiTrendingUp, bg: 'bg-primary-50', ic: 'text-primary-600', border: 'border-l-primary-500', link: '/partner/payments' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <Link key={i} to={s.link} className={`stat-card border-l-4 ${s.border} hover:shadow-card-hover`}>
              <div className={`w-10 h-10 ${s.bg} ${s.ic} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={18} />
              </div>
              <p className="text-2xl font-black text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500 font-medium">{s.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Earnings breakdown */}
      <div className="rounded-2xl p-5 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #3b82f6 100%)' }}>
        <div className="absolute right-0 top-0 w-48 h-48 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="flex items-center gap-3 mb-4 relative z-10">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <FiTrendingUp size={20} />
          </div>
          <h3 className="font-bold text-blue-100">Earnings Breakdown</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 relative z-10">
          {[
            { label: 'Commission Deducted (15% of Gross)', value: v(`₹${stats.commissionDeducted.toLocaleString('en-IN')}`), bg: 'bg-white/10' },
            { label: 'Pending Balance',           value: v(`₹${stats.pendingBalance.toLocaleString('en-IN')}`),    bg: 'bg-white/10' },
            { label: 'Net Earnings (Final Paid − Commission)', value: v(`₹${stats.netEarnings.toLocaleString('en-IN')}`), bg: 'bg-white/20' },
          ].map((c, i) => (
            <div key={i} className={`${c.bg} rounded-xl p-4`}>
              <p className="text-xs text-blue-200 mb-1 font-medium">{c.label}</p>
              <p className="text-xl font-black text-white">{c.value}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-blue-200 mt-3 relative z-10">Platform charges 15% commission on the original room price. You receive the final paid amount minus that commission, paid out monthly.</p>
      </div>

      {/* Recent bookings */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="section-header mb-0">Recent Bookings</h3>
          <Link to="/partner/bookings" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1 font-bold">
            View all <FiArrowRight size={12} />
          </Link>
        </div>
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-10 shimmer rounded-xl" />)}</div>
        ) : recentBookings.length > 0 ? (
          <div className="divide-y divide-slate-50">
            {recentBookings.map(b => (
              <div key={b._id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                <div className="avatar avatar-sm">{b.userId?.name?.charAt(0) || 'G'}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{b.userId?.name || 'Guest'}</p>
                  <p className="text-xs text-slate-400 truncate">{b.hotelId?.name}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-slate-700">₹{b.totalPrice?.toLocaleString('en-IN')}</p>
                  <span className={`badge text-xs ${statusBadge(b.bookingStatus)}`}>{b.bookingStatus}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon"><FiBook size={24} /></div>
            <p className="text-sm text-slate-400">No bookings yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerDashboard;
