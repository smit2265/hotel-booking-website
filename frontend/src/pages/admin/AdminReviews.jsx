import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import { FiStar, FiTrash2 } from 'react-icons/fi/index.js';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchReviews(); }, []);

  const fetchReviews = async () => {
    try { const r = await adminService.getAllReviews(); setReviews(r.reviews || []); }
    catch { } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try { await adminService.deleteReview(id); setReviews(reviews.filter(r => r._id !== id)); }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">Reviews</h2><p className="page-subtitle">Moderate hotel reviews from guests</p></div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 shimmer rounded-xl" />)}</div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No reviews found.</div>
        ) : (
          <div className="divide-y divide-slate-50">
            {reviews.map(r => (
              <div key={r._id} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
                <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {r.userId?.name?.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-slate-800 text-sm">{r.userId?.name || 'Anonymous'}</p>
                    <span className="text-amber-500 text-xs">{stars(r.rating)}</span>
                    <span className="badge badge-gray text-xs">{r.rating}/5</span>
                  </div>
                  <p className="text-slate-700 text-xs font-semibold mb-1 flex items-center gap-1">
                    🏨 {r.hotelId?.name || '—'}
                  </p>
                  <p className="text-slate-600 text-sm">{r.comment}</p>
                  <p className="text-xs text-slate-400 mt-1">{new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <button className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50 gap-1 flex-shrink-0" onClick={() => handleDelete(r._id)}>
                  <FiTrash2 size={12} /> Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default AdminReviews;
