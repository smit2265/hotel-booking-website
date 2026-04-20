import { useState, useEffect } from 'react';
import { feedbackService } from '../../services/feedbackService';
import { FiMail, FiTrash2, FiCheck } from 'react-icons/fi/index.js';

const AdminFeedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => { fetchFeedback(); }, []);

  const fetchFeedback = async () => {
    setLoading(true);
    try { const d = await feedbackService.getAllFeedback(); setFeedbackList(d.feedback || []); }
    catch { } finally { setLoading(false); }
  };

  const handleMarkRead = async (id) => {
    try { await feedbackService.markAsRead(id); fetchFeedback(); setSelected(p => p?._id === id ? { ...p, isRead: true } : p); }
    catch { alert('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this feedback?')) return;
    try { await feedbackService.deleteFeedback(id); setSelected(null); fetchFeedback(); }
    catch { alert('Failed'); }
  };

  const unread = feedbackList.filter(f => !f.isRead).length;

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="page-title">Feedback</h2>
        <p className="page-subtitle">{unread} unread message{unread !== 1 ? 's' : ''}</p>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-14 shimmer rounded-xl" />)}</div>
      ) : feedbackList.length === 0 ? (
        <div className="card py-16 text-center">
          <FiMail className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-400">No feedback yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* List */}
          <div className="card overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 font-semibold text-slate-700 text-sm">Messages</div>
            <div className="divide-y divide-slate-50 overflow-y-auto" style={{ maxHeight: 500 }}>
              {feedbackList.map(f => (
                <div key={f._id} onClick={() => setSelected(f)}
                  className={`px-5 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors ${selected?._id === f._id ? 'bg-primary-50' : ''}`}>
                  <div className="flex items-center justify-between mb-1">
                    <p className={`text-sm ${f.isRead ? 'text-slate-600' : 'font-semibold text-slate-800'}`}>{f.subject}</p>
                    {!f.isRead && <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-400">{f.senderName || f.senderId?.name || 'Anonymous'} · {new Date(f.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Detail */}
          <div className="card p-6">
            {selected ? (
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{selected.subject}</h3>
                    <p className="text-xs text-slate-400 mt-1">From: {selected.senderName || selected.senderId?.name || 'Anonymous'} ({selected.senderEmail || selected.senderId?.email || 'No email'})</p>
                    <p className="text-xs text-slate-400">{new Date(selected.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <span className={`badge ${selected.isRead ? 'badge-gray' : 'badge-blue'}`}>{selected.isRead ? 'Read' : 'Unread'}</span>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-4 mb-5">{selected.message}</p>
                <div className="flex gap-3">
                  {!selected.isRead && (
                    <button className="btn btn-primary gap-1" onClick={() => handleMarkRead(selected._id)}><FiCheck size={14} /> Mark as Read</button>
                  )}
                  <button className="btn border border-red-200 text-red-600 hover:bg-red-50 gap-1" onClick={() => handleDelete(selected._id)}><FiTrash2 size={14} /> Delete</button>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                <div className="text-center"><FiMail className="text-3xl mx-auto mb-2 text-slate-300" /><p>Select a message to read</p></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminFeedback;
