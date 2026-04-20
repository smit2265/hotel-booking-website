import { Outlet, Link, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { FiExternalLink, FiChevronRight } from 'react-icons/fi/index.js';
import NotificationBell from '../components/NotificationBell';

const titles = {
  '/user/dashboard': 'Dashboard', '/user/bookings': 'My Bookings', '/user/favorites': 'Favorites',
  '/user/profile': 'Profile', '/user/payments': 'Payments', '/user/feedback': 'Feedback',
};

const UserLayout = () => {
  const location = useLocation();
  const { user } = useAuth();
  const title = titles[location.pathname] || 'My Account';

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="user" />
      <div className="ml-60 flex-1 flex flex-col min-h-screen">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #059669, #10b981, #34d399)' }} />
          <div className="px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 font-medium">My Account</span>
              <FiChevronRight size={13} className="text-slate-300" />
              <span className="font-bold text-slate-800">{title}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/hotels" target="_blank"
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary-600 transition-colors font-medium">
                <FiExternalLink size={13} /> Browse Hotels
              </Link>
              <NotificationBell role="user" />
              <div className="flex items-center gap-2.5">
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-800 leading-none">{user?.name}</p>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 capitalize mt-0.5 inline-block">user</span>
                </div>
                <div className="avatar avatar-md shadow-sm">{user?.name?.charAt(0).toUpperCase()}</div>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
