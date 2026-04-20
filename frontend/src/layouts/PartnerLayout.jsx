import { Outlet, Link, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { FiExternalLink, FiChevronRight } from 'react-icons/fi/index.js';
import NotificationBell from '../components/NotificationBell';

const titles = {
  '/partner/dashboard': 'Dashboard', '/partner/hotels': 'My Hotels', '/partner/add-hotel': 'Add Hotel',
  '/partner/rooms': 'Rooms', '/partner/bookings': 'Bookings', '/partner/feedback': 'Feedback',
  '/partner/payments': 'Payments', '/partner/reports': 'Reports', '/partner/profile': 'Profile',
};

const PartnerLayout = () => {
  const location = useLocation();
  const { user } = useAuth();
  const title = titles[location.pathname] || 'Partner Panel';

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="partner" />
      <div className="ml-60 flex-1 flex flex-col min-h-screen">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #2563eb, #7c3aed, #ec4899)' }} />
          <div className="px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 font-medium">Partner</span>
              <FiChevronRight size={13} className="text-slate-300" />
              <span className="font-bold text-slate-800">{title}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/hotels" target="_blank"
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary-600 transition-colors font-medium">
                <FiExternalLink size={13} /> View Site
              </Link>
              <NotificationBell role="partner" />
              <div className="flex items-center gap-2.5">
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-800 leading-none">{user?.name}</p>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 capitalize mt-0.5 inline-block">partner</span>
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

export default PartnerLayout;
