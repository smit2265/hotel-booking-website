import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiHome, FiBook, FiDollarSign, FiTrendingUp, FiTrendingDown, FiArrowRight, FiActivity, FiPercent } from 'react-icons/fi/index.js';
import adminService from '../../services/adminService';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers:0, totalPartners:0, totalHotels:0, totalBookings:0, totalRevenue:0, todayRevenue:0, revenueGrowth:0, totalCommission:0, totalHotelEarnings:0, totalDiscount:0, totalPlatformRev:0, pendingPayout:0 });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminService.getDashboardStats(), adminService.getRecentActivities()])
      .then(([s, a]) => { setStats(s.stats); setActivities(a.activities || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const getTimeAgo = (date) => { const diff = Date.now() - new Date(date); const m = Math.floor(diff/60000), h = Math.floor(diff/3600000), d = Math.floor(diff/86400000); if (m<1) return 'Just now'; if (m<60) return `${m}m ago`; if (h<24) return `${h}h ago`; return `${d}d ago`; };
  const v = (val) => loading ? '—' : val;

  const mainStats = [
    { label: 'Total Users',   value: v(stats.totalUsers),    icon: FiUsers,     bg: 'bg-blue-50',    icon_c: 'text-blue-600',    border: 'border-l-blue-500',   link: '/admin/users' },
    { label: 'Partners',      value: v(stats.totalPartners), icon: FiUsers,     bg: 'bg-violet-50',  icon_c: 'text-violet-600',  border: 'border-l-violet-500', link: '/admin/partners' },
    { label: 'Hotels',        value: v(stats.totalHotels),   icon: FiHome,      bg: 'bg-emerald-50', icon_c: 'text-emerald-600', border: 'border-l-emerald-500',link: '/admin/hotels' },
    { label: 'Bookings',      value: v(stats.totalBookings), icon: FiBook,      bg: 'bg-amber-50',   icon_c: 'text-amber-600',   border: 'border-l-amber-500',  link: '/admin/bookings' },
    { label: 'Total Revenue', value: v(`₹${(stats.totalRevenue||0).toLocaleString('en-IN')}`), icon: FiDollarSign, bg: 'bg-primary-50', icon_c: 'text-primary-600', border: 'border-l-primary-500', link: '/admin/payments' },
  ];

  const platRev = stats.totalPlatformRev || 0;
  const financeStats = [
    { label: 'Commission (on Gross)', value: `₹${(stats.totalCommission||0).toLocaleString('en-IN')}`,  color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Hotel Earnings',        value: `₹${(stats.totalHotelEarnings||0).toLocaleString('en-IN')}`,color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Discounts (Admin Cost)',value: `₹${(stats.totalDiscount||0).toLocaleString('en-IN')}`,    color: 'text-amber-600',   bg: 'bg-amber-50' },
    { label: platRev >= 0 ? 'Platform Net Revenue' : 'Platform Net Loss', value: `${platRev < 0 ? '−' : ''}₹${Math.abs(platRev).toLocaleString('en-IN')}`, color: platRev >= 0 ? 'text-violet-600' : 'text-red-600', bg: platRev >= 0 ? 'bg-violet-50' : 'bg-red-50' },
    { label: 'Pending Payouts',       value: `₹${(stats.pendingPayout||0).toLocaleString('en-IN')}`,    color: 'text-red-600',     bg: 'bg-red-50' },
  ];

  const growth = stats.revenueGrowth || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="page-title">Dashboard</h2>
        <p className="page-subtitle">Platform overview and key metrics</p>
      </div>

      {/* Revenue banner */}
      <div className="rounded-2xl p-6 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #3b82f6 100%)' }}>
        <div className="absolute right-0 top-0 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-blue-200 text-sm font-medium mb-1">Today's Revenue</p>
            <p className="text-4xl font-black">{v(`₹${(stats.todayRevenue||0).toLocaleString('en-IN')}`)}</p>
            <p className="text-blue-300 text-xs mt-2">Total platform revenue: {v(`₹${(stats.totalRevenue||0).toLocaleString('en-IN')}`)}</p>
          </div>
          <div className="text-right">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold ${growth >= 0 ? 'bg-emerald-400/20 text-emerald-300' : 'bg-red-400/20 text-red-300'}`}>
              {growth >= 0 ? <FiTrendingUp size={15} /> : <FiTrendingDown size={15} />}
              {v(`${growth > 0 ? '+' : ''}${growth}%`)} vs yesterday
            </div>
            <div className="mt-3 flex items-center gap-2 justify-end">
              <FiPercent size={13} className="text-blue-300" />
              <span className="text-blue-200 text-xs">15% commission model</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {mainStats.map((s, i) => {
          const Icon = s.icon;
          return (
            <Link key={i} to={s.link}
              className={`stat-card border-l-4 ${s.border} hover:shadow-card-hover`}>
              <div className={`w-10 h-10 ${s.bg} ${s.icon_c} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={18} />
              </div>
              <p className="text-2xl font-black text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500 font-medium">{s.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Finance breakdown */}
      <div className="card p-5">
        <h3 className="section-header"><FiDollarSign size={16} /> Finance Breakdown</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {financeStats.map((c, i) => (
            <div key={i} className={`${c.bg} rounded-xl p-4`}>
              <p className="text-xs text-slate-500 mb-1.5 font-medium">{c.label}</p>
              <p className={`text-base font-black ${c.color}`}>{loading ? '—' : c.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick actions */}
        <div className="card p-5">
          <h3 className="section-header">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Manage Users',  desc: 'View and manage accounts',  link: '/admin/users',    color: 'hover:bg-blue-50 hover:border-blue-200' },
              { label: 'Manage Hotels', desc: 'Approve hotel listings',     link: '/admin/hotels',   color: 'hover:bg-emerald-50 hover:border-emerald-200' },
              { label: 'Reviews',       desc: 'Moderate hotel reviews',     link: '/admin/reviews',  color: 'hover:bg-amber-50 hover:border-amber-200' },
              { label: 'Payments',      desc: 'Track all transactions',     link: '/admin/payments', color: 'hover:bg-violet-50 hover:border-violet-200' },
            ].map((q, i) => (
              <Link key={i} to={q.link}
                className={`p-4 bg-slate-50 rounded-xl border border-transparent transition-all duration-200 group ${q.color}`}>
                <p className="text-sm font-bold text-slate-700 group-hover:text-slate-900">{q.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{q.desc}</p>
                <FiArrowRight size={13} className="text-slate-300 group-hover:text-slate-500 mt-2 transition-all group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>

        {/* Activity */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <div className="w-7 h-7 bg-primary-50 rounded-lg flex items-center justify-center">
              <FiActivity size={14} className="text-primary-600" />
            </div>
            <p className="font-bold text-slate-700">Recent Activity</p>
          </div>
          <div className="divide-y divide-slate-50">
            {activities.length > 0 ? activities.slice(0, 7).map((a, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                <div className="w-2 h-2 rounded-full bg-primary-400 flex-shrink-0 animate-pulse-soft" />
                <p className="text-sm text-slate-600 flex-1">{a.message}</p>
                <span className="text-xs text-slate-400 flex-shrink-0 bg-slate-100 px-2 py-0.5 rounded-full">{getTimeAgo(a.date)}</span>
              </div>
            )) : (
              <div className="empty-state">
                <div className="empty-state-icon"><FiActivity size={24} /></div>
                <p className="text-sm text-slate-400">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
