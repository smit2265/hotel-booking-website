import { useState, useEffect } from 'react';
import { feedbackService } from '../../services/feedbackService';
import { FiSend, FiMessageSquare } from 'react-icons/fi/index.js';

const PartnerFeedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ subject: '', message: '' });
  const [success, setSuccess] = useState('');

  useEffect(() => { fetchFeedback(); }, []);

  const fetchFeedback = async () => {
    setLoading(true);
    try { const d = await feedbackService.getMyFeedback(); setFeedbackList(d.feedback || []); }
    catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await feedbackService.createFeedback(formData);
      setFormData({ subject: '', message: '' }); setShowForm(false);
      setSuccess('Feedback sent successfully!'); fetchFeedback();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { alert(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h2 className="page-title">Feedback to Admin</h2><p className="page-subtitle">Send messages or report issues to admin</p></div>
        <button className="btn btn-primary gap-2" onClick={() => setShowForm(!showForm)}>
          <FiSend size={15} /> {showForm ? 'Cancel' : 'Send Feedback'}
        </button>
      </div>

      {success && <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm">{success}</div>}

      {showForm && (
        <div className="card p-6">
          <h3 className="font-semibold text-slate-800 mb-4">New Feedback</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="label">Subject</label><input className="input" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} maxLength={100} required /></div>
            <div><label className="label">Message</label><textarea rows={4} className="input resize-none" value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })} maxLength={1000} required /></div>
            <div className="flex gap-3">
              <button type="submit" className="btn btn-primary gap-2" disabled={submitting}><FiSend size={14} />{submitting ? 'Sending...' : 'Send to Admin'}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 font-semibold text-slate-700 text-sm">Your Feedback History</div>
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-12 shimmer rounded-xl" />)}</div>
        ) : feedbackList.length === 0 ? (
          <div className="py-12 text-center">
            <FiMessageSquare className="text-slate-300 text-3xl mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No feedback sent yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {feedbackList.map(f => (
              <div key={f._id} className="px-5 py-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-semibold text-slate-800 text-sm">{f.subject}</p>
                  <span className={`badge ${f.isRead ? 'badge-green' : 'badge-gray'}`}>{f.isRead ? 'Read by Admin' : 'Pending'}</span>
                </div>
                <p className="text-slate-500 text-sm line-clamp-2">{f.message}</p>
                <p className="text-xs text-slate-400 mt-1">{new Date(f.createdAt).toLocaleDateString('en-IN')}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default PartnerFeedback;
