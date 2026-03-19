import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertCircle, FiStar, FiSend, FiX, FiSearch } from 'react-icons/fi';
import { bookingService } from '../../services/bookingService';
import { reviewService } from '../../services/reviewService';
import { useAuth } from '../../context/AuthContext';
import BookingCard from '../../components/BookingCard';

const FILTERS = [
  { key: 'all', label: 'All Bookings', color: 'indigo' },
  { key: 'upcoming', label: 'Upcoming', color: 'emerald' },
  { key: 'past', label: 'Completed', color: 'blue' },
  { key: 'cancelled', label: 'Cancelled', color: 'rose' },
];

const UserBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [reviewedHotelIds, setReviewedHotelIds] = useState(new Set());
  const [cancelModal, setCancelModal] = useState({ show: false, bookingId: null });
  const [reviewModal, setReviewModal] = useState({ open: false, bookingId: null, hotelId: null, existingReview: null });
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const { user } = useAuth();

  useEffect(() => { fetchBookings(); }, []);

  // After bookings load, check which completed hotels already have a review
  useEffect(() => {
    const completedHotelIds = bookings
      .filter(b => b.bookingStatus === 'completed')
      .map(b => b.hotelId?._id)
      .filter(Boolean);
    if (!completedHotelIds.length) return;
    Promise.all(completedHotelIds.map(hid => reviewService.getMyReview(hid).then(d => d.review ? hid : null).catch(() => null)))
      .then(results => setReviewedHotelIds(new Set(results.filter(Boolean))));
  }, [bookings]);

  const fetchBookings = async () => {
    try {
      const response = await bookingService.getMyBookings();
      setBookings(response.bookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.comment.trim()) return;
    setSubmittingReview(true);
    try {
      if (reviewModal.existingReview) {
        await reviewService.updateReview(reviewModal.existingReview._id, {
          rating: newReview.rating,
          comment: newReview.comment
        });
        alert('Review updated successfully!');
        setReviewedHotelIds(prev => new Set([...prev, reviewModal.hotelId]));
      } else {
        await reviewService.createReview({
          hotelId: reviewModal.hotelId,
          bookingId: reviewModal.bookingId,
          rating: newReview.rating,
          comment: newReview.comment
        });
        alert('Review submitted successfully!');
        setReviewedHotelIds(prev => new Set([...prev, reviewModal.hotelId]));
      }
      setReviewModal({ open: false, bookingId: null, hotelId: null, existingReview: null });
      setNewReview({ rating: 5, comment: '' });
      fetchBookings();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCancelBooking = async () => {
    try {
      const response = await bookingService.cancelBooking(cancelModal.bookingId);
      setBookings(bookings.map(b =>
        b._id === cancelModal.bookingId
          ? { ...b, bookingStatus: 'cancelled', refundAmount: response.refundAmount, refundType: response.refundType }
          : b
      ));
      setCancelModal({ show: false, bookingId: null });
      if (response.refundType === 'full') alert(`Full refund: ₹${response.refundAmount}`);
      else if (response.refundType === 'partial') alert(`Partial refund: ₹${response.refundAmount}`);
      else alert('No refund available.');
    } catch (error) {
      alert(error.response?.data?.message || 'Cancel failed');
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return new Date(booking.checkIn) > new Date() && booking.bookingStatus !== 'cancelled';
    if (filter === 'past') return new Date(booking.checkOut) < new Date();
    return booking.bookingStatus === filter;
  });

  const counts = {
    all: bookings.length,
    upcoming: bookings.filter(b => new Date(b.checkIn) > new Date() && b.bookingStatus !== 'cancelled').length,
    past: bookings.filter(b => new Date(b.checkOut) < new Date()).length,
    cancelled: bookings.filter(b => b.bookingStatus === 'cancelled').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-500 mt-1">Manage your reservations and reviews</p>

          {/* Filter Tabs */}
          <div className="flex gap-2 mt-6 flex-wrap">
            {FILTERS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filter === key
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {label}
                <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
                  filter === key ? 'bg-white/20 text-white' : 'bg-white text-gray-500'
                }`}>
                  {counts[key]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl h-40 animate-pulse shadow-sm" />
            ))}
          </div>
        ) : filteredBookings.length > 0 ? (
          <div className="space-y-4">
            <AnimatePresence>
              {filteredBookings.map((booking, i) => (
                <motion.div
                  key={booking._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <BookingCard
                    booking={booking}
                    reviewedHotelIds={reviewedHotelIds}
                    onCancel={(id) => setCancelModal({ show: true, bookingId: id })}
                    onReview={async (bookingId, hotelId) => {
                  try {
                    const data = await reviewService.getMyReview(hotelId);
                    setNewReview(data.review ? { rating: data.review.rating, comment: data.review.comment } : { rating: 5, comment: '' });
                    setReviewModal({ open: true, bookingId, hotelId, existingReview: data.review || null });
                  } catch {
                    setNewReview({ rating: 5, comment: '' });
                    setReviewModal({ open: true, bookingId, hotelId, existingReview: null });
                  }
                }}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiSearch className="w-7 h-7 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">No bookings found</h2>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              {filter === 'all' ? "You haven't made any bookings yet." : `No ${filter} bookings to show.`}
            </p>
            {filter === 'all' && (
              <a
                href="/hotels"
                className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
              >
                Explore Hotels
              </a>
            )}
          </div>
        )}
      </div>

      {/* Review Modal */}
      <AnimatePresence>
        {reviewModal.open && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{reviewModal.existingReview ? 'Edit Your Review' : 'Write a Review'}</h2>
                  <p className="text-sm text-gray-500">{reviewModal.existingReview ? 'Update your experience' : 'Share your experience with others'}</p>
                </div>
                <button
                  onClick={() => { setReviewModal({ open: false, bookingId: null, hotelId: null, existingReview: null }); setNewReview({ rating: 5, comment: '' }); }}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <FiX className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="p-6 space-y-5">
                {/* Star Rating */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Your Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                        className="focus:outline-none transition-transform hover:scale-110"
                      >
                        <FiStar
                          className={`w-8 h-8 transition-colors ${
                            star <= newReview.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-gray-500 self-center">
                      {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][newReview.rating]}
                    </span>
                  </div>
                </div>

                {/* Comment */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Your Review</label>
                  <textarea
                    value={newReview.comment}
                    onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                    placeholder="Describe your experience — cleanliness, service, location..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 resize-none text-sm text-gray-700 placeholder-gray-400 transition-all"
                    rows={4}
                    maxLength={500}
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-400">{newReview.comment.length}/500</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingReview || !newReview.comment.trim() || newReview.rating === 0}
                  className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {submittingReview ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
                  ) : (
                    <><FiSend className="w-4 h-4" /> {reviewModal.existingReview ? 'Update Review' : 'Submit Review'}</>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cancel Modal */}
      <AnimatePresence>
        {cancelModal.show && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <FiX className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Cancel Booking?</h3>
                    <p className="text-sm text-gray-500">This action cannot be undone.</p>
                  </div>
                </div>

                {/* Refund Policy */}
                <div className="bg-gray-50 rounded-xl p-4 mb-5">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Refund Policy</p>
                  <div className="space-y-2">
                    {[
                      { pct: '100%', label: 'Full Refund', time: 'More than 48 hrs before check-in', color: 'text-green-600', bg: 'bg-green-50' },
                      { pct: '50%', label: 'Partial Refund', time: '24–48 hrs before check-in', color: 'text-amber-600', bg: 'bg-amber-50' },
                      { pct: '0%', label: 'No Refund', time: 'Less than 24 hrs before check-in', color: 'text-red-600', bg: 'bg-red-50' },
                    ].map(({ pct, label, time, color, bg }) => (
                      <div key={pct} className={`flex items-center gap-3 p-2.5 rounded-lg ${bg}`}>
                        <span className={`text-base font-black w-10 ${color}`}>{pct}</span>
                        <div>
                          <p className={`text-xs font-semibold ${color}`}>{label}</p>
                          <p className="text-xs text-gray-500">{time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleCancelBooking}
                    className="flex-1 bg-red-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-red-700 transition-colors"
                  >
                    Confirm Cancel
                  </button>
                  <button
                    onClick={() => setCancelModal({ show: false, bookingId: null })}
                    className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-colors"
                  >
                    Keep Booking
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserBookings;
