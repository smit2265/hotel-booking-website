import { useState, useEffect } from 'react';
import { hotelService } from '../../services/hotelService';
import { reviewService } from '../../services/reviewService';
import { FiStar, FiFilter } from 'react-icons/fi/index.js';

const PartnerReviews = () => {
  const [hotels, setHotels] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState('');
  const [loading, setLoading] = useState(false);
  const [hotelsLoading, setHotelsLoading] = useState(true);

  useEffect(() => {
    hotelService.getPartnerHotels()
      .then(r => setHotels(r.hotels || []))
      .catch(() => {})
      .finally(() => setHotelsLoading(false));
  }, []);

  useEffect(() => {
    if (!hotels.length) return;
    setLoading(true);
    if (selectedHotel) {
      const hotel = hotels.find(h => h._id === selectedHotel);
      reviewService.getHotelReviews(selectedHotel)
        .then(r => setReviews((r.reviews || []).map(rev => ({ ...rev, _hotelName: hotel?.name || '' }))))
        .catch(() => setReviews([]))
        .finally(() => setLoading(false));
    } else {
      Promise.all(hotels.map(h => reviewService.getHotelReviews(h._id).then(r => (r.reviews || []).map(rev => ({ ...rev, _hotelName: h.name }))).catch(() => [])))
        .then(results => setReviews(results.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))))
        .finally(() => setLoading(false));
    }
  }, [selectedHotel, hotels]);

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="page-title">Hotel Reviews</h2>
        <p className="page-subtitle">View guest reviews for your hotels</p>
      </div>

      {/* Hotel Filter */}
      <div className="card p-4">
        <div className="flex items-center gap-3">
          <FiFilter size={16} className="text-slate-400 flex-shrink-0" />
          <select
            className="input flex-1 max-w-sm"
            value={selectedHotel}
            onChange={e => setSelectedHotel(e.target.value)}
            disabled={hotelsLoading}
          >
            <option value="">— Select a Hotel —</option>
            {hotels.map(h => (
              <option key={h._id} value={h._id}>{h.name} ({h.city})</option>
            ))}
          </select>
          {selectedHotel && avg && (
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-amber-500 text-lg">★</span>
              <span className="font-bold text-slate-800 text-lg">{avg}</span>
              <span className="text-slate-400 text-sm">/ 5 ({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
            </div>
          )}
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 shimmer rounded-xl" />)}</div>
      ) : reviews.length === 0 ? (
        <div className="card py-16 text-center">
          <FiStar className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-400">{selectedHotel ? 'No reviews yet for this hotel.' : 'No reviews found for your hotels.'}</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="divide-y divide-slate-50">
            {reviews.map(r => (
              <div key={r._id} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
                <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {r.userId?.name?.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-slate-800 text-sm">{r.userId?.name || 'Guest'}</p>
                    <span className="text-amber-500 text-xs">{stars(r.rating)}</span>
                    <span className="badge badge-gray text-xs">{r.rating}/5</span>
                  </div>
                  <p className="text-xs font-semibold text-primary-600 mb-1">🏨 {r._hotelName || r.hotelId?.name || '—'}</p>
                  <p className="text-slate-600 text-sm">{r.comment}</p>
                  <p className="text-xs text-slate-400 mt-1">{new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerReviews;
