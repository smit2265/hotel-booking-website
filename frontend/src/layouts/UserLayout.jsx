import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHome, FiBook, FiUser, FiHeart, FiMessageSquare, FiLogOut, FiMenu, FiX, FiDollarSign } from 'react-icons/fi';
import { MdHotel } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const UserLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { path: '/user/dashboard', label: 'Dashboard', icon: FiHome },
    { path: '/user/bookings', label: 'My Bookings', icon: FiBook },
    { path: '/user/favorites', label: 'Favorites', icon: FiHeart },
    { path: '/user/profile', label: 'Profile', icon: FiUser },
    { path: '/user/payments', label: 'Payments', icon: FiDollarSign },
    { path: '/user/feedback', label: 'Feedback', icon: FiMessageSquare },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-200">
            <MdHotel className="text-white text-lg" />
          </div>
          <span className="text-xl font-bold gradient-text">StayEase</span>
        </Link>
      </div>

      {/* User Card */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl p-4 text-white">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-3">
            <span className="text-white text-xl font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
          </div>
          <p className="font-bold text-base leading-tight">{user?.name}</p>
          <p className="text-indigo-200 text-xs mt-0.5 truncate">{user?.email}</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {isActive && (
                <motion.div layoutId="userActiveNav" className="absolute inset-0 bg-indigo-600 rounded-xl"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
              )}
              <Icon size={16} className="relative z-10" />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Links */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-0.5">
        <Link to="/" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors">
          <FiHome size={15} /> Back to Home
        </Link>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-50 transition-colors"
        >
          <FiLogOut size={15} /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center">
            <MdHotel className="text-white text-sm" />
          </div>
          <span className="font-bold gradient-text">StayEase</span>
        </Link>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-xl hover:bg-gray-100">
          {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-white z-50 md:hidden shadow-2xl"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex w-64 flex-shrink-0">
          <div className="w-64 bg-white border-r border-gray-100 fixed top-0 bottom-0 shadow-sm">
            <SidebarContent />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 md:ml-0 min-h-screen">
          <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLayout;
