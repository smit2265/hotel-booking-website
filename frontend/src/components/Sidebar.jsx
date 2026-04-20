import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiBook, FiMapPin, FiUsers, FiStar, FiPlus, FiGrid, FiLogOut, FiMessageSquare, FiUserPlus, FiTag, FiFileText, FiHeart, FiSettings, FiDollarSign } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';

const Sidebar = ({ role }) => {
  const location = useLocation();
  const { logout, user } = useAuth();

  const adminLinks = [
    { section: 'Overview', color: 'text-blue-500', items: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: FiHome },
    ]},
    { section: 'Management', color: 'text-violet-500', items: [
      { path: '/admin/users',     label: 'Users',     icon: FiUsers },
      { path: '/admin/partners',  label: 'Partners',  icon: FiUsers },
      { path: '/admin/hotels',    label: 'Hotels',    icon: FiGrid },
      { path: '/admin/rooms',    label: 'Rooms',     icon: FiGrid },
      { path: '/admin/add-hotel', label: 'Add Hotel', icon: FiPlus },
    ]},
    { section: 'Bookings & Finance', color: 'text-emerald-500', items: [
      { path: '/admin/bookings',  label: 'All Bookings',  icon: FiBook },
      { path: '/admin/my-bookings',  label: 'My Bookings',  icon: FiBook },
      { path: '/admin/payments',  label: 'Payments',  icon: FiDollarSign },
      { path: '/admin/coupons',   label: 'Coupons',   icon: FiTag },
      { path: '/admin/reports',   label: 'Reports',   icon: FiFileText },
    ]},
    { section: 'Content', color: 'text-amber-500', items: [
      { path: '/admin/reviews',   label: 'Reviews',   icon: FiStar },
      { path: '/admin/feedback',  label: 'Feedback',  icon: FiMessageSquare },
      { path: '/admin/add-user',  label: 'Add User',  icon: FiUserPlus },
      { path: '/admin/profile',   label: 'Profile',   icon: FiSettings },
    ]},
  ];

  const partnerLinks = [
    { section: 'Overview', color: 'text-blue-500', items: [
      { path: '/partner/dashboard', label: 'Dashboard', icon: FiHome },
    ]},
    { section: 'Hotels', color: 'text-emerald-500', items: [
      { path: '/partner/hotels',    label: 'My Hotels', icon: FiGrid },
      { path: '/partner/rooms',     label: 'Rooms',     icon: FiGrid },
      { path: '/partner/add-hotel', label: 'Add Hotel', icon: FiPlus },
    ]},
    { section: 'Business', color: 'text-amber-500', items: [
      { path: '/partner/bookings',  label: 'All Bookings',  icon: FiBook },
      { path: '/partner/my-bookings',  label: 'My Bookings',  icon: FiBook },
      { path: '/partner/payments',  label: 'Payments',  icon: FiDollarSign },
      { path: '/partner/reports',   label: 'Reports',   icon: FiFileText },
      { path: '/partner/reviews',   label: 'Reviews',   icon: FiStar },
    ]},
    { section: 'Account', color: 'text-violet-500', items: [
      { path: '/partner/feedback',  label: 'Feedback',  icon: FiMessageSquare },
      { path: '/partner/profile',   label: 'Profile',   icon: FiSettings },
    ]},
  ];

  const userLinks = [
    { section: 'Menu', color: 'text-primary-500', items: [
      { path: '/user/dashboard', label: 'Dashboard', icon: FiHome },
      { path: '/user/bookings',  label: 'My Bookings', icon: FiBook },
      { path: '/user/favorites', label: 'Favorites',   icon: FiHeart },
      { path: '/user/payments',  label: 'Payments',    icon: FiDollarSign },
      { path: '/user/feedback',  label: 'Feedback',    icon: FiMessageSquare },
      { path: '/user/profile',   label: 'Profile',     icon: FiSettings },
    ]},
  ];

  const sections = role === 'admin' ? adminLinks : role === 'partner' ? partnerLinks : userLinks;

  const roleConfig = {
    admin:   { badge: 'bg-red-100 text-red-700',         label: 'Admin Panel' },
    partner: { badge: 'bg-amber-100 text-amber-700',     label: 'Partner Panel' },
    user:    { badge: 'bg-emerald-100 text-emerald-700', label: 'User Panel' },
  };
  const rc = roleConfig[role] || { badge: 'bg-slate-100 text-slate-600', label: 'Panel' };

  return (
    <div className="w-60 bg-white border-r border-slate-200 h-screen fixed left-0 top-0 flex flex-col z-40"
      style={{ boxShadow: '2px 0 12px rgba(0,0,0,0.04)' }}>

      {/* Logo */}
      <div className="px-5 py-4 border-b border-slate-100">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
            <MdHotel className="text-white text-base" />
          </div>
          <div>
            <span className="font-black text-slate-800 text-sm tracking-tight">HotelHub</span>
            <p className="text-[9px] font-semibold text-primary-500 uppercase tracking-widest leading-none">India</p>
          </div>
        </Link>
      </div>

      {/* User card */}
      <div className="mx-3 mt-3 mb-1 rounded-xl p-3 border border-slate-100"
        style={{ background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)' }}>
        <div className="flex items-center gap-2.5">
          <div className="avatar avatar-sm flex-shrink-0">{user?.name?.charAt(0).toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-slate-800 truncate leading-tight">{user?.name}</p>
            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full capitalize ${rc.badge}`}>{rc.label}</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        {sections.map((section) => (
          <div key={section.section}>
            <p className={`text-[10px] font-bold uppercase tracking-widest px-3 mb-1.5 ${section.color}`}>
              {section.section}
            </p>
            {section.items.map((link) => {
              const Icon = link.icon;
              const active = location.pathname === link.path;
              return (
                <Link key={link.path} to={link.path}
                  className={`nav-link mb-0.5 ${active ? 'nav-link-active' : ''}`}>
                  <Icon size={15} className={`flex-shrink-0 ${active ? 'text-primary-600' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                  {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-3 border-t border-slate-100">
        <button onClick={() => { logout(); window.location.href = '/login'; }}
          className="nav-link w-full text-red-500 hover:bg-red-50 hover:text-red-600 font-semibold">
          <FiLogOut size={15} /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
