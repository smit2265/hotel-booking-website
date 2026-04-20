import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import { FiUserX, FiUserCheck, FiTrash2, FiGrid, FiMail, FiPhone, FiSearch, FiX, FiHome, FiAlertTriangle, FiCheck } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';

const GRADIENTS = [
  'linear-gradient(135deg,#3b82f6,#1d4ed8)',
  'linear-gradient(135deg,#7c3aed,#5b21b6)',
  'linear-gradient(135deg,#059669,#047857)',
  'linear-gradient(135deg,#d97706,#b45309)',
  'linear-gradient(135deg,#db2777,#9d174d)',
  'linear-gradient(135deg,#0891b2,#0e7490)',
];

const getGradient = (name) => GRADIENTS[(name?.charCodeAt(0) || 0) % GRADIENTS.length];

const AdminPartners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [hotelsModal, setHotelsModal] = useState(null);
  const [warningModal, setWarningModal] = useState(null);
  const [warningReasons, setWarningReasons] = useState([]);
  const [warningDeadline, setWarningDeadline] = useState('3 days');
  const [sendingWarning, setSendingWarning] = useState(false);

  const partnerWarningReasons = [
    { value: 'incorrect-information', label: 'Incorrect or misleading information' },
    { value: 'poor-service', label: 'Poor customer service' },
    { value: 'pricing-issues', label: 'Pricing discrepancies' },
    { value: 'no-show', label: 'Failure to honor bookings' },
    { value: 'fake-reviews', label: 'Suspicious reviews' },
    { value: 'violation-of-terms', label: 'Violation of terms' },
    { value: 'unresponsive', label: 'Unresponsive' },
  ];

  const handleSendWarning = async () => {
    if (warningReasons.length === 0) { alert('Please select at least one reason'); return; }
    setSendingWarning(true);
    try {
      await adminService.sendPartnerWarning(warningModal._id, warningReasons, warningDeadline);
      alert('Warning email sent successfully!');
      setWarningModal(null);
      setWarningReasons([]);
    } catch (err) { alert(err.response?.data?.message || 'Failed to send warning'); }
    finally { setSendingWarning(false); }
  };

  useEffect(() => { fetchPartners(); }, []);

  const fetchPartners = async () => {
    try { const r = await adminService.getPartners(); setPartners(r.partners || []); }
    catch { } finally { setLoading(false); }
  };

  const handleBlock = async (id) => {
    if (!window.confirm('Block this partner?')) return;
    try { await adminService.blockPartner(id); setPartners(p => p.map(x => x._id === id ? { ...x, isBlocked: true } : x)); }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const handleUnblock = async (id) => {
    if (!window.confirm('Unblock this partner?')) return;
    try { await adminService.unblockPartner(id); setPartners(p => p.map(x => x._id === id ? { ...x, isBlocked: false } : x)); }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this partner? They will be able to access the partner panel.')) return;
    try { 
      await adminService.approvePartner(id); 
      setPartners(p => p.map(x => x._id === id ? { ...x, approvalStatus: 'approved', isApproved: true } : x)); 
      alert('Partner approved successfully!');
    }
    catch (err) { alert(err.response?.data?.message || 'Failed to approve partner'); }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Reject this partner? They will not be able to access the partner panel.')) return;
    try { 
      await adminService.rejectPartner(id); 
      setPartners(p => p.map(x => x._id === id ? { ...x, approvalStatus: 'rejected', isApproved: false } : x)); 
      alert('Partner rejected!');
    }
    catch (err) { alert(err.response?.data?.message || 'Failed to reject partner'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this partner? This cannot be undone.')) return;
    try { await adminService.deleteUser(id); setPartners(p => p.filter(x => x._id !== id)); }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const filtered = partners
    .filter(p => filter === 'all' ? true : filter === 'blocked' ? p.isBlocked : !p.isBlocked)
    .filter(p => !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h2 className="page-title">Partners</h2>
        <p className="page-subtitle">Manage hotel partner accounts</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Partners', value: partners.length,                                           bg: '#eff6ff', ic: '#2563eb' },
          { label: 'Active',        value: partners.filter(p => p.approvalStatus === 'approved' && !p.isBlocked).length, bg: '#ecfdf5', ic: '#059669' },
          { label: 'Blocked',       value: partners.filter(p => p.isBlocked).length,                 bg: '#fef2f2', ic: '#dc2626' },
          { label: 'Total Hotels',  value: partners.reduce((s, p) => s + (p.hotels?.length||0),0),   bg: '#fffbeb', ic: '#d97706' },
        ].map((s, i) => (
          <div key={i} className="card p-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: s.bg }}>
              <FiHome size={18} style={{ color: s.ic }} />
            </div>
            <p className="text-2xl font-black text-slate-800">{s.value}</p>
            <p className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {['all', 'active', 'blocked'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`btn btn-sm capitalize ${filter === f ? 'btn-primary' : 'btn-secondary'}`}>{f}</button>
          ))}
        </div>
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input className="input pl-9 py-2 text-sm w-52" placeholder="Search by name or email…"
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <FiX size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 shimmer rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card py-16 text-center">
          <div className="empty-state-icon mx-auto mb-3"><FiGrid size={24} /></div>
          <p className="text-slate-500 font-medium">No partners found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(p => {
            const grad = getGradient(p.name);
            const hotelCount = p.hotels?.length || 0;
            const approvedCount = p.hotels?.filter(h => h.isApproved).length || 0;
            return (
              <div key={p._id} className="bg-white rounded-2xl border border-slate-100 flex flex-col"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>

                {/* Banner with avatar inside — no overlap */}
                <div className="rounded-t-2xl px-5 py-4 flex items-center justify-between" style={{ background: grad }}>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl font-black flex-shrink-0"
                      style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.5)' }}>
                      {p.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base leading-tight">{p.name}</h3>
                      <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.7)' }}>
                        Joined {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0"
                    style={{ 
                      background: p.isBlocked ? '#fee2e2' : p.approvalStatus === 'pending' ? '#fef3c7' : p.approvalStatus === 'rejected' ? '#fee2e2' : 'rgba(255,255,255,0.92)', 
                      color: p.isBlocked ? '#dc2626' : p.approvalStatus === 'pending' ? '#d97706' : p.approvalStatus === 'rejected' ? '#dc2626' : '#059669' 
                    }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: p.isBlocked ? '#dc2626' : p.approvalStatus === 'pending' ? '#d97706' : p.approvalStatus === 'rejected' ? '#dc2626' : '#059669' }} />
                    {p.isBlocked ? 'Blocked' : p.approvalStatus === 'pending' ? 'Pending' : p.approvalStatus === 'rejected' ? 'Rejected' : 'Active'}
                  </span>
                </div>

                {/* Body */}
                <div className="px-5 py-4 flex flex-col flex-1">

                  {/* Contact */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <FiMail size={12} className="text-slate-400 flex-shrink-0" />
                      <span className="truncate">{p.email}</span>
                    </div>
                    {p.phone && (
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <FiPhone size={12} className="text-slate-400 flex-shrink-0" />
                        <span>{p.phone}</span>
                      </div>
                    )}
                  </div>

                  {/* Mini stats */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="bg-slate-50 rounded-xl p-3 text-center">
                      <p className="text-xl font-black text-slate-800">{hotelCount}</p>
                      <p className="text-xs text-slate-400 font-medium">Hotels</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3 text-center">
                      <p className="text-xl font-black text-emerald-600">{approvedCount}</p>
                      <p className="text-xs text-slate-400 font-medium">Approved</p>
                    </div>
                  </div>

                  {/* View hotels */}
                  {hotelCount > 0 && (
                    <button onClick={() => setHotelsModal(p)}
                      className="btn btn-secondary btn-sm w-full gap-1.5 mb-3">
                      <MdHotel size={14} /> View {hotelCount} Hotel{hotelCount > 1 ? 's' : ''}
                    </button>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 mt-auto">
                    {p.approvalStatus === 'pending' && (
                      <>
                        <button onClick={() => handleApprove(p._id)}
                          className="btn btn-sm flex-1 gap-1.5"
                          style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' }}>
                          <FiCheck size={13} /> Approve
                        </button>
                        <button onClick={() => handleReject(p._id)}
                          className="btn btn-sm flex-1 gap-1.5"
                          style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                          <FiX size={13} /> Reject
                        </button>
                      </>
                    )}
                    {p.approvalStatus === 'approved' && (
                      <>
                        {p.isBlocked ? (
                          <button onClick={() => handleUnblock(p._id)}
                            className="btn btn-sm flex-1 gap-1.5"
                            style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' }}>
                            <FiUserCheck size={13} /> Unblock
                          </button>
                        ) : (
                          <button onClick={() => handleBlock(p._id)}
                            className="btn btn-sm flex-1 gap-1.5"
                            style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fde68a' }}>
                            <FiUserX size={13} /> Block
                          </button>
                        )}
                        <button onClick={() => setWarningModal(p)}
                          className="btn btn-sm px-3"
                          style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fde68a' }}>
                          <FiAlertTriangle size={14} />
                        </button>
                        <button onClick={() => handleDelete(p._id)}
                          className="btn btn-sm px-3"
                          style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                          <FiTrash2 size={14} />
                        </button>
                      </>
                    )}
                    {p.approvalStatus === 'rejected' && (
                      <button onClick={() => handleApprove(p._id)}
                        className="btn btn-sm flex-1 gap-1.5"
                        style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' }}>
                        <FiCheck size={13} /> Approve
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hotels modal */}
      {hotelsModal && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 460 }}>
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm"
                  style={{ background: getGradient(hotelsModal.name) }}>
                  {hotelsModal.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-slate-800 text-sm">{hotelsModal.name}</p>
                  <p className="text-xs text-slate-400">{hotelsModal.hotels?.length || 0} hotel{hotelsModal.hotels?.length !== 1 ? 's' : ''} listed</p>
                </div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setHotelsModal(null)}>Close</button>
            </div>
            <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
              {!hotelsModal.hotels?.length ? (
                <p className="text-slate-400 text-sm text-center py-8">No hotels listed yet.</p>
              ) : hotelsModal.hotels.map(h => (
                <div key={h._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MdHotel size={15} className="text-primary-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{h.name}</p>
                      <p className="text-xs text-slate-400">{h.location}</p>
                    </div>
                  </div>
                  <span className={`badge ${h.isApproved ? 'badge-green' : 'badge-yellow'}`}>
                    {h.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Warning Modal */}
      {warningModal && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 450 }}>
            <div className="px-6 py-4 border-b border-slate-100 bg-amber-50">
              <h3 className="font-bold text-amber-800 flex items-center gap-2"><FiAlertTriangle size={20} /> Send Warning</h3>
              <p className="text-sm text-amber-600 mt-1">Sending warning to: {warningModal.name}</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">Select Reasons</label>
                <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                  {partnerWarningReasons.map(r => (
                    <label key={r.value} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4" checked={warningReasons.includes(r.value)} onChange={e => setWarningReasons(e.target.checked ? [...warningReasons, r.value] : warningReasons.filter(x => x !== r.value))} />
                      {r.label}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Deadline</label>
                <select className="input" value={warningDeadline} onChange={e => setWarningDeadline(e.target.value)}>
                  <option>1 day</option>
                  <option>3 days</option>
                  <option>7 days</option>
                  <option>14 days</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button className="btn btn-primary flex-1" onClick={handleSendWarning} disabled={sendingWarning}>
                  {sendingWarning ? 'Sending...' : 'Send Warning'}
                </button>
                <button className="btn btn-secondary" onClick={() => { setWarningModal(null); setWarningReasons([]); }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPartners;
