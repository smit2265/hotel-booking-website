import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import { reviewService } from '../../services/reviewService';
import BookingCard from '../../components/BookingCard';
import { FiBook } from 'react-icons/fi/index.js';

const UserBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [reviewedHotelIds, setReviewedHotelIds] = useState(new Set());
  const [reviewMap, setReviewMap] = useState({});
  const [cancelModal, setCancelModal] = useState({ show: false, bookingId: null, reason: '' });
  const [reviewModal, setReviewModal] = useState({ open: false, bookingId: null, hotelId: null, existingReview: null });
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBookings = async () => {
    try { 
      const r = await bookingService.getMyBookings(); 
      setBookings(r.bookings); 
      setLoading(false);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    }
  };

  // Initial load
  useEffect(() => { fetchBookings(); }, []);

  useEffect(() => {
    const ids = bookings.filter(b => b.bookingStatus === 'completed').map(b => b.hotelId?._id).filter(Boolean);
    if (!ids.length) return;
    Promise.all(ids.map(hid => reviewService.getMyReview(hid).then(d => d.review ? { hid, review: d.review } : null).catch(() => null)))
      .then(results => {
        const filtered = results.filter(Boolean);
        setReviewedHotelIds(new Set(filtered.map(x => x.hid)));
        setReviewMap(Object.fromEntries(filtered.map(x => [x.hid, x.review])));
      });
  }, [bookings]);

  const handleCancelBooking = async () => {
    if (!cancelModal.reason.trim()) return;
    try {
      const r = await bookingService.cancelBooking(cancelModal.bookingId, cancelModal.reason);
      setBookings(bookings.map(b => b._id === cancelModal.bookingId ? { ...b, bookingStatus: 'cancelled', paymentStatus: r.booking?.paymentStatus || b.paymentStatus, refundAmount: r.refundAmount, refundType: r.refundType } : b));
      setCancelModal({ show: false, bookingId: null, reason: '' });
      if (r.refundType === 'full') alert(`Full refund: ₹${r.refundAmount}`);
      else if (r.refundType === 'partial') alert(`Partial refund: ₹${r.refundAmount}`);
      else alert('No refund available.');
    } catch (err) { alert(err.response?.data?.message || 'Cancel failed'); }
  };

  const handleDeleteReview = async (hotelId) => {
    if (!window.confirm('Delete your review for this hotel?')) return;
    try {
      const review = reviewMap[hotelId];
      if (!review) return;
      await reviewService.deleteReview(review._id);
      setReviewedHotelIds(prev => { const s = new Set(prev); s.delete(hotelId); return s; });
      setReviewMap(prev => { const m = { ...prev }; delete m[hotelId]; return m; });
    } catch (err) { alert(err.response?.data?.message || 'Failed to delete review'); }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.comment.trim()) return;
    setSubmittingReview(true);
    try {
      if (reviewModal.existingReview) await reviewService.updateReview(reviewModal.existingReview._id, { rating: newReview.rating, comment: newReview.comment });
      else {
        const res = await reviewService.createReview({ hotelId: reviewModal.hotelId, bookingId: reviewModal.bookingId, rating: newReview.rating, comment: newReview.comment });
        setReviewMap(prev => ({ ...prev, [reviewModal.hotelId]: res.review }));
      }
      setReviewedHotelIds(prev => new Set([...prev, reviewModal.hotelId]));
      setReviewModal({ open: false, bookingId: null, hotelId: null, existingReview: null });
      setNewReview({ rating: 5, comment: '' });
      fetchBookings();
    } catch (err) { alert(err.response?.data?.message || 'Failed to submit review'); }
    finally { setSubmittingReview(false); }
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
      <div><h2 className="page-title">My Bookings</h2><p className="page-subtitle">Track and manage all your hotel stays</p></div>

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
          <BookingCard key={booking._id} booking={booking} reviewedHotelIds={reviewedHotelIds}
            onCancel={(id) => setCancelModal({ show: true, bookingId: id, reason: '' })}
            onDeleteReview={handleDeleteReview}
            onReview={async (bookingId, hotelId) => {
              try { const d = await reviewService.getMyReview(hotelId); setNewReview(d.review ? { rating: d.review.rating, comment: d.review.comment } : { rating: 5, comment: '' }); setReviewModal({ open: true, bookingId, hotelId, existingReview: d.review || null }); }
              catch { setNewReview({ rating: 5, comment: '' }); setReviewModal({ open: true, bookingId, hotelId, existingReview: null }); }
            }} />
        ))}</div>
      )}

      {/* Review Modal */}
      {reviewModal.open && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 480 }}>
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">{reviewModal.existingReview ? 'Edit Review' : 'Write a Review'}</h3>
            </div>
            <form onSubmit={handleSubmitReview} className="p-6 space-y-4">
              <div>
                <label className="label">Rating</label>
                <select className="input" value={newReview.rating} onChange={e => setNewReview({ ...newReview, rating: Number(e.target.value) })}>
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''} {'★'.repeat(n)}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Your Review</label>
                <textarea rows={4} className="input resize-none" maxLength={500} value={newReview.comment}
                  onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
                  placeholder="Describe your experience..." required />
                <p className="text-xs text-slate-400 mt-1">{newReview.comment.length}/500</p>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                  {submittingReview ? 'Submitting...' : reviewModal.existingReview ? 'Update Review' : 'Submit Review'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => { setReviewModal({ open: false, bookingId: null, hotelId: null, existingReview: null }); setNewReview({ rating: 5, comment: '' }); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelModal.show && (
        <div className="modal-overlay">
          <div className="modal-box p-6">
            <h3 className="font-bold text-slate-800 text-lg mb-2">Cancel Booking?</h3>
            <p className="text-slate-500 text-sm mb-4">This action cannot be undone.</p>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 text-sm text-amber-800 space-y-1">
              <p className="font-semibold mb-2">Refund Policy:</p>
              <p>• 100% refund — more than 48 hours before check-in</p>
              <p>• 50% refund — 24 to 48 hours before check-in</p>
              <p>• No refund — less than 24 hours before check-in</p>
            </div>
            <div className="mb-5">
              <label className="text-xs font-semibold text-slate-600 mb-2 block">Reason for cancellation <span className="text-red-500">*</span></label>
              {['Change of plans', 'Found a better option', 'Emergency / personal reason', 'Booked by mistake'].map(p => (
                <button key={p} onClick={() => setCancelModal(m => ({ ...m, reason: p }))}
                  className={`text-xs px-3 py-1.5 rounded-full border mr-2 mb-2 transition-colors ${
                    cancelModal.reason === p ? 'bg-red-50 border-red-400 text-red-700 font-semibold' : 'border-slate-200 text-slate-600 hover:border-slate-400'
                  }`}>{p}</button>
              ))}
              <textarea
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-400 outline-none resize-none mt-2"
                rows={2} placeholder="Or type a custom reason..."
                value={cancelModal.reason} onChange={e => setCancelModal(m => ({ ...m, reason: e.target.value }))} />
            </div>
            <div className="flex gap-3">
              <button className="btn btn-danger disabled:opacity-40 disabled:cursor-not-allowed" disabled={!cancelModal.reason.trim()} onClick={handleCancelBooking}>Confirm Cancel</button>
              <button className="btn btn-secondary" onClick={() => setCancelModal({ show: false, bookingId: null, reason: '' })}>Keep Booking</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default UserBookings;
