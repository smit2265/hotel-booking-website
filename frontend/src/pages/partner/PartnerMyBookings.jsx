import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import BookingCard from '../../components/BookingCard';
import { FiBook } from 'react-icons/fi/index.js';

const PartnerMyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    try { const r = await bookingService.getMyBookings(); setBookings(r.bookings); }
    catch { } finally { setLoading(false); }
  };

  const filtered = bookings.filter(b => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return new Date(b.checkIn) > new Date() && b.bookingStatus !== 'cancelled';
    if (filter === 'ongoing') return new Date(b.checkIn) <= new Date() && new Date(b.checkOut) >= new Date() && b.bookingStatus !== 'cancelled';
    if (filter === 'past') return new Date(b.checkOut) < new Date() && b.bookingStatus !== 'cancelled';
    return b.bookingStatus === filter;
  });

  const counts = {
    all: bookings.length,
    upcoming: bookings.filter(b => new Date(b.checkIn) > new Date() && b.bookingStatus !== 'cancelled').length,
    ongoing: bookings.filter(b => new Date(b.checkIn) <= new Date() && new Date(b.checkOut) >= new Date() && b.bookingStatus !== 'cancelled').length,
    past: bookings.filter(b => new Date(b.checkOut) < new Date() && b.bookingStatus !== 'cancelled').length,
    cancelled: bookings.filter(b => b.bookingStatus === 'cancelled').length,
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">My Bookings</h2><p className="page-subtitle">Your personal hotel bookings</p></div>

      <div className="flex flex-wrap gap-2">
        {[['all','All'],['upcoming','Upcoming'],['ongoing','Ongoing'],['past','Completed'],['cancelled','Cancelled']].map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`btn btn-sm ${filter === key ? 'btn-primary' : 'btn-secondary'}`}>
            {label} <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${filter === key ? 'bg-white/20' : 'bg-slate-200 text-slate-600'}`}>{counts[key]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-40 shimmer rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card py-16 text-center">
          <div className="empty-state-icon"><FiBook size={24} /></div>
          <p className="text-slate-500 mb-4">{filter === 'all' ? 'No bookings yet.' : `No ${filter} bookings.`}</p>
          {filter === 'all' && <Link to="/hotels" className="btn btn-primary">Browse Hotels</Link>}
        </div>
      ) : (
        <div>{filtered.map(booking => (
          <BookingCard key={booking._id} booking={booking} />
        ))}</div>
      )}
    </div>
  );
};
export default PartnerMyBookings;
