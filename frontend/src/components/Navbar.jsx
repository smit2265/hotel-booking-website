import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiLogOut, FiGrid, FiHome, FiSearch, FiTag, FiInfo, FiMail } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'partner') return '/partner/dashboard';
    return '/user/dashboard';
  };

  const navLinks = [
    { to: '/',        label: 'Home',    icon: FiHome   },
    { to: '/hotels',  label: 'Hotels',  icon: FiSearch },
    { to: '/deals',   label: 'Deals',   icon: FiTag    },
    { to: '/about',   label: 'About',   icon: FiInfo   },
    { to: '/contact', label: 'Contact', icon: FiMail   },
  ];

  const roleConfig = {
    admin:   { color: 'bg-red-100 text-red-700',         dot: 'bg-red-500' },
    partner: { color: 'bg-amber-100 text-amber-700',     dot: 'bg-amber-500' },
    user:    { color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  };

  const rc = roleConfig[user?.role] || { color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' };

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md border-b border-slate-200' : 'bg-white/95 backdrop-blur-md border-b border-slate-100'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
              <MdHotel className="text-white text-lg" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-lg font-black text-slate-800 tracking-tight">HotelHub</span>
              <span className="text-[9px] font-semibold text-primary-500 uppercase tracking-widest -mt-0.5">India</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map(({ to, label }) => {
              const active = location.pathname === to;
              return (
                <Link key={to} to={to}
                  className={`relative px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${active ? 'text-primary-700 bg-primary-50' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                  {label}
                  {active && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary-500" />
                  )}
                </Link>
              );
            })}
            {user && (
              <Link to={getDashboardLink()}
                className={`relative px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${location.pathname.includes('dashboard') ? 'text-primary-700 bg-primary-50' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                Dashboard
                {location.pathname.includes('dashboard') && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary-500" />
                )}
              </Link>
            )}
          </div>

          {/* Right */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <NotificationBell role={user.role} />
                <div className="avatar avatar-md shadow-sm">{user.name.charAt(0).toUpperCase()}</div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-800 leading-none">{user.name}</p>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize mt-0.5 inline-flex items-center gap-1 ${rc.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${rc.dot}`} />
                    {user.role}
                  </span>
                </div>
                <button onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                  <FiLogOut size={15} /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn btn-ghost text-sm">Sign In</Link>
                <Link to="/signup" className="btn btn-primary text-sm">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-600">
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white animate-slide-down">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${location.pathname === to ? 'bg-primary-50 text-primary-700' : 'text-slate-700 hover:bg-slate-100'}`}>
                <Icon size={15} /> {label}
              </Link>
            ))}
            {user ? (
              <>
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl mt-2"
                  style={{ background: 'linear-gradient(135deg, #eff6ff, #dbeafe)' }}>
                  <div className="avatar avatar-md flex-shrink-0">{user.name.charAt(0).toUpperCase()}</div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{user.name}</p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${rc.color}`}>{user.role}</span>
                  </div>
                </div>
                <Link to={getDashboardLink()} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100">
                  <FiGrid size={15} /> Dashboard
                </Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50">
                  <FiLogOut size={15} /> Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" className="btn btn-outline flex-1">Sign In</Link>
                <Link to="/signup" className="btn btn-primary flex-1">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
