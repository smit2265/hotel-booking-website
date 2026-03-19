import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import { FiExternalLink, FiBell } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const getPageTitle = (pathname) => {
  const map = {
    '/admin/dashboard': 'Dashboard',
    '/admin/users': 'Manage Users',
    '/admin/partners': 'Manage Partners',
    '/admin/hotels': 'Manage Hotels',
    '/admin/add-hotel': 'Add Hotel',
    '/admin/bookings': 'All Bookings',
    '/admin/my-bookings': 'My Bookings',
    '/admin/reviews': 'Manage Reviews',
    '/admin/feedback': 'Partner Feedback',
    '/admin/coupons': 'Coupons',
    '/admin/payments': 'Payments',
    '/admin/reports': 'Reports',
    '/admin/add-user': 'Add User / Partner',
  };
  return map[pathname] || 'Admin Panel';
};

const AdminLayout = () => {
  const location = useLocation();
  const { user } = useAuth();
  const title = getPageTitle(location.pathname);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar role="admin" />

      <div className="ml-64 flex-1 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
          <div className="px-8 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{title}</h1>
              <p className="text-xs text-gray-400 mt-0.5">Admin Panel · StayEase</p>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/hotels" target="_blank"
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 transition-colors px-3 py-2 rounded-xl hover:bg-indigo-50"
              >
                <FiExternalLink size={14} /> View Site
              </Link>
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-full flex items-center justify-center shadow-sm">
                <span className="text-white text-sm font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 px-8 py-8">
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
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
