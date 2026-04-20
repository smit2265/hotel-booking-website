import { useState } from 'react';
import { authService } from '../../services/authService';
import { FiUserPlus, FiCheck, FiAlertCircle } from 'react-icons/fi/index.js';

const PartnerUsers = () => {
  const [tab, setTab] = useState('addUser');
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg({ type: '', text: '' });
    try {
      const r = tab === 'addUser' ? await authService.registerUser(formData) : await authService.registerPartner(formData);
      if (r.success) { setMsg({ type: 'success', text: r.message }); setFormData({ name: '', email: '', password: '', phone: '' }); }
      else setMsg({ type: 'error', text: r.message });
    } catch (err) { setMsg({ type: 'error', text: err.response?.data?.message || 'An error occurred' }); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-5 animate-fade-in w-full">
      <div><h2 className="page-title">Add User / Partner</h2><p className="page-subtitle">Create new user or partner accounts</p></div>

      <div className="flex bg-slate-100 rounded-xl p-1">
        {[['addUser', 'Add User'], ['addPartner', 'Add Partner']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${tab === key ? 'bg-white text-primary-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {label}
          </button>
        ))}
      </div>

      {msg.text && (
        <div className={`p-4 rounded-xl text-sm flex items-center gap-2 ${msg.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
          {msg.type === 'success' ? <FiCheck size={15} /> : <FiAlertCircle size={15} />} {msg.text}
        </div>
      )}

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center"><FiUserPlus size={18} /></div>
          <h3 className="font-semibold text-slate-800">{tab === 'addUser' ? 'Create New User' : 'Create New Partner'}</h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Full Name</label><input className="input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required /></div>
          <div><label className="label">Email Address</label><input type="email" className="input" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required /></div>
          <div><label className="label">Password (min 6 characters)</label><input type="password" className="input" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required minLength={6} /></div>
          <div><label className="label">Phone Number (optional)</label><input type="tel" className="input" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} /></div>
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? 'Creating...' : tab === 'addUser' ? 'Create User Account' : 'Create Partner Account'}
          </button>
        </form>
      </div>
    </div>
  );
};
export default PartnerUsers;
