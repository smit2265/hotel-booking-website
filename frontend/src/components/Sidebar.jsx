import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiHome, FiBook, FiMapPin, FiUsers, FiStar, FiPlus,
  FiGrid, FiLogOut, FiMessageSquare, FiUserPlus, FiTag,
  FiFileText, FiHeart, FiSettings, FiDollarSign
} from 'react-icons/fi';
import { MdHotel } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ role }) => {
  const location = useLocation();
  const { logout, user } = useAuth();

  const partnerLinks = [
    { section: 'Overview', items: [
      { path: '/partner/dashboard', label: 'Dashboard', icon: FiHome },
    ]},
    { section: 'Hotels', items: [
      { path: '/partner/hotels', label: 'My Hotels', icon: FiGrid },
      { path: '/partner/add-hotel', label: 'Add Hotel', icon: FiPlus },
    ]},
    { section: 'Bookings', items: [
      { path: '/partner/bookings', label: 'Hotel Bookings', icon: FiBook },
      { path: '/partner/my-bookings', label: 'My Bookings', icon: FiHeart },
    ]},
    { section: 'More', items: [
      { path: '/partner/feedback', label: 'Feedback', icon: FiMessageSquare },
      { path: '/partner/payments', label: 'Payments', icon: FiDollarSign },
      { path: '/partner/reports', label: 'Reports', icon: FiFileText },
    ]},
  ];

  const adminLinks = [
    { section: 'Overview', items: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: FiHome },
    ]},
    { section: 'Management', items: [
      { path: '/admin/users', label: 'Users', icon: FiUsers },
      { path: '/admin/partners', label: 'Partners', icon: FiStar },
      { path: '/admin/hotels', label: 'Hotels', icon: FiMapPin },
      { path: '/admin/add-hotel', label: 'Add Hotel', icon: FiPlus },
    ]},
    { section: 'Bookings', items: [
      { path: '/admin/bookings', label: 'All Bookings', icon: FiBook },
      { path: '/admin/my-bookings', label: 'My Bookings', icon: FiHeart },
    ]},
    { section: 'Content', items: [
      { path: '/admin/reviews', label: 'Reviews', icon: FiStar },
      { path: '/admin/feedback', label: 'Feedback', icon: FiMessageSquare },
      { path: '/admin/coupons', label: 'Coupons', icon: FiTag },
      { path: '/admin/payments', label: 'Payments', icon: FiDollarSign },
      { path: '/admin/reports', label: 'Reports', icon: FiFileText },
      { path: '/admin/add-user', label: 'Add User', icon: FiUserPlus },
    ]},
  ];

  const sections = role === 'admin' ? adminLinks : partnerLinks;

  return (
    <div className="bg-gray-900 min-h-screen w-64 fixed left-0 top-0 flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-800">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/50">
            <MdHotel className="text-white text-lg" />
          </div>
          <div>
            <span className="text-white font-bold text-lg leading-none block">StayEase</span>
            <span className="text-gray-500 text-xs capitalize">{role} Panel</span>
          </div>
        </Link>
      </div>

      {/* User Info */}
      <div className="px-4 py-3 border-b border-gray-800">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-gray-800/50">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-gray-400 text-xs truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {sections.map((section) => (
          <div key={section.section}>
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-3 mb-1.5">{section.section}</p>
            <div className="space-y-0.5">
              {section.items.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40'
                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute inset-0 bg-indigo-600 rounded-xl"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <Icon size={16} className="relative z-10 flex-shrink-0" />
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-red-900/30 hover:text-red-400 transition-all duration-200"
        >
          <FiLogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
