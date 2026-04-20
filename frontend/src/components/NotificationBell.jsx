import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiBook, FiMessageSquare, FiX, FiCheckCircle, FiXCircle, FiCalendar, FiUserPlus, FiCheck, FiDollarSign } from 'react-icons/fi/index.js';
import { bookingService } from '../services/bookingService';
import { feedbackService } from '../services/feedbackService';
import { notificationService } from '../services/notificationService';
import adminService from '../services/adminService';

const timeAgo = (date) => {
  const diff = Math.floor((Date.now() - new Date(date)) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

const buildUpcomingNotifs = (bookings, role) =>
  bookings.map(b => {
    const daysUntil = Math.ceil((new Date(b.checkIn) - new Date()) / (1000 * 60 * 60 * 24));
    const label = daysUntil <= 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`;
    return {
      id: 'upcoming_' + b._id,
      icon: FiCalendar,
      color: daysUntil <= 0 ? 'text-red-600 bg-red-50' : 'text-amber-600 bg-amber-50',
      title: role === 'partner' ? `Guest Check-in ${label}` : `Your Check-in ${label}`,
      desc: role === 'partner'
        ? `${b.userId?.name || 'Guest'} → ${b.hotelId?.name || 'your hotel'}`
        : `${b.hotelId?.name || 'Hotel'} · ${new Date(b.checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`,
      time: b.checkIn,
      link: role === 'partner' ? '/partner/bookings' : '/user/bookings',
      unread: true,
    };
  });

const buildAdminNotifications = (bookings, unreadFeedback, pendingPartners) => {
  const notifs = [];
  
  // Add partner approval notifications first (highest priority)
  if (pendingPartners && pendingPartners.length > 0) {
    pendingPartners.slice(0, 3).forEach(p => {
      notifs.push({
        id: 'partner_' + p._id,
        icon: FiUserPlus,
        color: 'text-amber-600 bg-amber-50',
        title: 'New Partner Registration',
        desc: `${p.name} (${p.email}) - awaiting approval`,
        time: p.createdAt,
        link: '/admin/partners',
        unread: true,
      });
    });
  }
  
  bookings.slice(0, 5).forEach(b => {
    if (b.bookingStatus === 'confirmed') {
      notifs.push({
        id: b._id,
        icon: FiBook,
        color: 'text-blue-600 bg-blue-50',
        title: 'New Booking',
        desc: `${b.guestDetails?.name || b.userId?.name || 'Guest'} booked ${b.hotelId?.name || 'a hotel'}`,
        time: b.createdAt,
        link: '/admin/bookings',
        unread: true,
      });
    } else if (b.bookingStatus === 'cancelled') {
      notifs.push({
        id: b._id + '_c',
        icon: FiXCircle,
        color: 'text-red-500 bg-red-50',
        title: 'Booking Cancelled',
        desc: `${b.guestDetails?.name || b.userId?.name || 'Guest'} cancelled at ${b.hotelId?.name || 'a hotel'}`,
        time: b.createdAt,
        link: '/admin/bookings',
        unread: false,
      });
    }
  });
  if (unreadFeedback > 0) {
    notifs.unshift({
      id: 'feedback',
      icon: FiMessageSquare,
      color: 'text-violet-600 bg-violet-50',
      title: 'Unread Messages',
      desc: `You have ${unreadFeedback} unread contact message${unreadFeedback > 1 ? 's' : ''}`,
      time: new Date().toISOString(),
      link: '/admin/feedback',
      unread: true,
    });
  }
  return notifs;
};

const buildPartnerNotifications = (bookings, upcoming) => {
  const upcomingNotifs = buildUpcomingNotifs(upcoming, 'partner');
  const recent = bookings.slice(0, 5).map(b => {
    const isCancelled = b.bookingStatus === 'cancelled';
    const isNew = b.bookingStatus === 'confirmed';
    return {
      id: b._id,
      icon: isCancelled ? FiXCircle : isNew ? FiCheckCircle : FiBook,
      color: isCancelled ? 'text-red-500 bg-red-50' : isNew ? 'text-emerald-600 bg-emerald-50' : 'text-blue-600 bg-blue-50',
      title: isCancelled ? 'Booking Cancelled' : isNew ? 'New Booking' : 'Booking Update',
      desc: `${b.guestDetails?.name || b.userId?.name || 'Guest'} — ${b.hotelId?.name || 'your hotel'}`,
      time: b.createdAt,
      link: '/partner/bookings',
      unread: isNew,
    };
  });
  // upcoming first, then recent (deduplicate by id)
  const recentIds = new Set(upcomingNotifs.map(n => n.id));
  return [...upcomingNotifs, ...recent.filter(n => !recentIds.has(n.id))];
};

const buildUserNotifications = (bookings, upcoming) => {
  const upcomingNotifs = buildUpcomingNotifs(upcoming, 'user');
  const recent = bookings.slice(0, 5).map(b => {
    const status = b.bookingStatus;
    const iconMap = {
      confirmed: { icon: FiCheckCircle, color: 'text-emerald-600 bg-emerald-50', title: 'Booking Confirmed' },
      cancelled:  { icon: FiXCircle,    color: 'text-red-500 bg-red-50',         title: 'Booking Cancelled' },
      completed:  { icon: FiBook,       color: 'text-blue-600 bg-blue-50',        title: 'Stay Completed' },
    };
    const cfg = iconMap[status] || iconMap.confirmed;
    return {
      id: b._id,
      icon: cfg.icon,
      color: cfg.color,
      title: cfg.title,
      desc: `${b.hotelId?.name || 'Hotel'} · ${new Date(b.checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`,
      time: b.createdAt,
      link: '/user/bookings',
      unread: status === 'confirmed',
    };
  });
  const recentIds = new Set(upcomingNotifs.map(n => n.id));
  return [...upcomingNotifs, ...recent.filter(n => !recentIds.has(n.id))];
};

const STORAGE_KEY = (role) => `notif_read_${role}`;

const getReadIds = (role) => {
  try { return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY(role)) || '[]')); }
  catch { return new Set(); }
};

const saveReadIds = (role, ids) => {
  localStorage.setItem(STORAGE_KEY(role), JSON.stringify([...ids]));
};

const NotificationBell = ({ role }) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [readIds, setReadIds] = useState(() => getReadIds(role));
  const ref = useRef(null);

  const load = useCallback(async () => {
    try {
      if (role === 'admin') {
        const [bookingsRes, feedbackRes, partnersRes, notifsRes] = await Promise.all([
          bookingService.getAllBookings(),
          feedbackService.getUnreadCount(),
          adminService.getPartners(),
          notificationService.getNotifications(),
        ]);
        const pendingPartners = (partnersRes.partners || []).filter(p => p.approvalStatus === 'pending');
        const dbNotifications = (notifsRes.notifications || []).map(n => ({
          id: n._id,
          icon: n.type === 'hotel_approved' ? FiCheckCircle : n.type === 'hotel_rejected' ? FiXCircle : n.type === 'payout_request' ? FiDollarSign : FiBell,
          color: n.type === 'hotel_approved' ? 'text-emerald-600 bg-emerald-50' : n.type === 'hotel_rejected' ? 'text-red-500 bg-red-50' : n.type === 'payout_request' ? 'text-amber-600 bg-amber-50' : 'text-blue-600 bg-blue-50',
          title: n.title,
          desc: n.message,
          time: n.createdAt,
          link: n.type === 'payout_request' ? '/admin/payments' : '/admin/partners',
          unread: !n.isRead,
        }));
        setNotifications([...dbNotifications, ...buildAdminNotifications(bookingsRes.bookings || [], feedbackRes.unreadCount || 0, pendingPartners)]);
      } else if (role === 'partner') {
        const [bookingsRes, upcomingRes, notifsRes] = await Promise.all([
          bookingService.getPartnerBookings(),
          bookingService.getUpcomingBookings(),
          notificationService.getNotifications(),
        ]);
        // Combine DB notifications with booking notifications
        const dbNotifications = (notifsRes.notifications || []).map(n => ({
          id: n._id,
          icon: n.type === 'hotel_approved' ? FiCheckCircle : n.type === 'hotel_rejected' ? FiXCircle : FiBell,
          color: n.type === 'hotel_approved' ? 'text-emerald-600 bg-emerald-50' : n.type === 'hotel_rejected' ? 'text-red-500 bg-red-50' : 'text-blue-600 bg-blue-50',
          title: n.title,
          desc: n.message,
          time: n.createdAt,
          link: '/partner/hotels',
          unread: !n.isRead,
        }));
        const bookingNotifs = buildPartnerNotifications(bookingsRes.bookings || [], upcomingRes.bookings || []);
        setNotifications([...dbNotifications, ...bookingNotifs]);
      } else {
        const [bookingsRes, upcomingRes] = await Promise.all([
          bookingService.getMyBookings(),
          bookingService.getUpcomingBookings(),
        ]);
        setNotifications(buildUserNotifications(bookingsRes.bookings || [], upcomingRes.bookings || []));
      }
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => {
    const newIds = new Set([...readIds, ...notifications.filter(n => n.unread).map(n => n.id)]);
    setReadIds(newIds);
    saveReadIds(role, newIds);
  };

  const unreadCount = notifications.filter(n => n.unread && !readIds.has(n.id)).length;
  const roleLink = role === 'admin' ? '/admin/bookings' : role === 'partner' ? '/partner/bookings' : '/user/bookings';
  const roleColor = role === 'admin' ? 'bg-red-500' : role === 'partner' ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => { setOpen(o => !o); markAllRead(); }}
        className="relative w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
      >
        <FiBell size={17} />
        {unreadCount > 0 && (
          <span className={`absolute -top-1 -right-1 w-4 h-4 ${roleColor} text-white text-[9px] font-black rounded-full flex items-center justify-center`}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-[100] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FiBell size={15} className="text-slate-600" />
              <span className="font-bold text-slate-800 text-sm">Notifications</span>
              {unreadCount > 0 && (
                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full text-white ${roleColor}`}>
                  {unreadCount} new
                </span>
              )}
            </div>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
              <FiX size={15} />
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 rounded-xl shimmer flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 shimmer rounded w-3/4" />
                      <div className="h-2.5 shimmer rounded w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 text-center">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <FiBell size={18} className="text-slate-400" />
                </div>
                <p className="text-sm text-slate-400 font-medium">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {notifications.map(n => {
                  const Icon = n.icon;
                  return (
                    <Link key={n.id} to={n.link} onClick={() => setOpen(false)}
                      className={`flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors ${n.unread && !readIds.has(n.id) ? 'bg-slate-50/60' : ''}`}>
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${n.color}`}>
                        <Icon size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-slate-800">{n.title}</p>
                          {n.unread && !readIds.has(n.id) && <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${roleColor}`} />}
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{n.desc}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{timeAgo(n.time)}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
