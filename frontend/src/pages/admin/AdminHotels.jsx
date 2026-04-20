import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import { resolveImg, hotelImg } from '../../data/hotelImages';
import { FiCheck, FiEdit2, FiTrash2, FiEye, FiMapPin, FiStar, FiSearch, FiAlertTriangle } from 'react-icons/fi/index.js';

const AdminHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [detailsModal, setDetailsModal] = useState(null);
  const [warningModal, setWarningModal] = useState(null);
  const [warningReasons, setWarningReasons] = useState([]);
  const [warningDeadline, setWarningDeadline] = useState('3 days');
  const [sendingWarning, setSendingWarning] = useState(false);
  const navigate = useNavigate();

  const warningReasonsList = [
    { value: 'incorrect-information', label: 'Incorrect or misleading information' },
    { value: 'poor-service', label: 'Poor customer service' },
    { value: 'pricing-issues', label: 'Pricing discrepancies' },
    { value: 'no-show', label: 'Failure to honor bookings' },
    { value: 'fake-reviews', label: 'Suspicious reviews' },
    { value: 'violation-of-terms', label: 'Violation of terms' },
    { value: 'inappropriate-content', label: 'Inappropriate content' },
    { value: 'unresponsive', label: 'Unresponsive' }
  ];

  const handleSendWarning = async () => {
    if (warningReasons.length === 0) { alert('Please select at least one reason'); return; }
    setSendingWarning(true);
    try {
      await adminService.sendWarning(warningModal._id, warningReasons, warningDeadline);
      alert('Warning email sent successfully!');
      setWarningModal(null);
      setWarningReasons([]);
    } catch (err) { alert(err.response?.data?.message || 'Failed to send warning'); }
    finally { setSendingWarning(false); }
  };

  useEffect(() => { fetchHotels(); }, []);

  const fetchHotels = async () => {
    try { const r = await adminService.getAllHotels(); setHotels(r.hotels || []); }
    catch { } finally { setLoading(false); }
  };

  const handleApprove = async (id) => {
    try { await adminService.approveHotel(id); setHotels(hotels.map(h => h._id === id ? { ...h, isApproved: true } : h)); setDetailsModal(null); }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Reject this hotel?')) return;
    try { await adminService.deleteHotel(id); setHotels(hotels.filter(h => h._id !== id)); setDetailsModal(null); }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const filtered = hotels.filter(h => {
    const matchFilter = filter === 'all' ? true : filter === 'approved' ? h.isApproved : !h.isApproved;
    const q = search.toLowerCase();
    const matchSearch = !q || h.name?.toLowerCase().includes(q) || h.city?.toLowerCase().includes(q) || h.state?.toLowerCase().includes(q) || h.ownerId?.name?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });
  const approvedCount = hotels.filter(h => h.isApproved).length;
  const pendingCount = hotels.filter(h => !h.isApproved).length;

  const stats = filter === 'approved'
    ? [
        { label: 'Approved Hotels', value: approvedCount },
        { label: 'Total Hotels', value: hotels.length },
      ]
    : filter === 'pending'
    ? [
        { label: 'Pending Hotels', value: pendingCount },
        { label: 'Total Hotels', value: hotels.length },
      ]
    : [
        { label: 'Total', value: hotels.length },
        { label: 'Approved', value: approvedCount },
        { label: 'Pending', value: pendingCount },
      ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">Hotels</h2><p className="page-subtitle">Manage and approve hotel listings</p></div>

      <div className={`grid gap-4 ${stats.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <p className="text-2xl font-bold text-slate-800">{loading ? '—' : s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
              placeholder="Search by name, city, owner..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {['all','approved','pending'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`btn btn-sm capitalize ${filter === f ? 'btn-primary' : 'btn-secondary'}`}>{f}</button>
          ))}
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 shimmer rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No hotels found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-auto w-full">
              <thead><tr><th>Hotel</th><th>Location</th><th>Owner</th><th>Price/Night</th><th>Rating</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(h => (
                  <tr key={h._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <img src={resolveImg(h.images?.[0], h._id)} alt={h.name}
                          className="w-12 h-9 rounded-lg object-cover flex-shrink-0"
                          onError={e => { e.target.src = hotelImg(h._id); }} />
                        <span className="font-medium text-slate-800">{h.name}</span>
                      </div>
                    </td>
                    <td><span className="flex items-center gap-1 text-slate-500"><FiMapPin size={12} />{h.city}, {h.state}</span></td>
                    <td>{h.ownerId?.name || '—'}</td>
                    <td className="font-semibold">₹{h.pricePerNight?.toLocaleString('en-IN')}</td>
                    <td><span className="flex items-center gap-1"><FiStar size={12} className="text-amber-500" />{h.rating?.toFixed(1) || '0.0'}</span></td>
                    <td><span className={`badge ${h.isApproved ? 'badge-green' : 'badge-yellow'}`}>{h.isApproved ? 'Approved' : 'Pending'}</span></td>
                    <td>
                      <div className="flex gap-2 flex-wrap">
                        <button className="btn btn-sm btn-secondary gap-1" onClick={() => setDetailsModal(h)}><FiEye size={12} /> View</button>
                        {!h.isApproved && <button className="btn btn-sm border border-emerald-200 text-emerald-700 hover:bg-emerald-50 gap-1" onClick={() => handleApprove(h._id)}><FiCheck size={12} /> Approve</button>}
                        <button className="btn btn-sm btn-secondary gap-1" onClick={() => navigate(`/admin/edit-hotel/${h._id}`)}><FiEdit2 size={12} /> Edit</button>
                        {h.isApproved && <button className="btn btn-sm border border-amber-200 text-amber-600 hover:bg-amber-50 gap-1" onClick={() => setWarningModal(h)}><FiAlertTriangle size={12} /> Warn</button>}
                        {!h.isApproved && <button className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50 gap-1" onClick={() => handleDelete(h._id)}><FiTrash2 size={12} /> Reject</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {detailsModal && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 600 }}>
            <img src={resolveImg(detailsModal.images?.[0], detailsModal._id)} alt={detailsModal.name}
              className="w-full h-52 object-cover"
              onError={e => { e.target.src = hotelImg(detailsModal._id); }} />
            <div className="p-6 space-y-2">
              <h3 className="text-xl font-bold text-slate-800">{detailsModal.name}</h3>
              <p className="text-slate-500 text-sm flex items-center gap-1"><FiMapPin size={13} />{detailsModal.location}</p>
              <div className="grid grid-cols-2 gap-3 text-sm py-3">
                <div><p className="text-xs text-slate-400">Price/Night</p><p className="font-semibold text-slate-800">₹{detailsModal.pricePerNight?.toLocaleString('en-IN')}</p></div>
                <div><p className="text-xs text-slate-400">Rating</p><p className="font-semibold text-slate-800">{detailsModal.rating?.toFixed(1)} ({detailsModal.reviewCount || 0} reviews)</p></div>
                <div><p className="text-xs text-slate-400">Owner</p><p className="font-semibold text-slate-800">{detailsModal.ownerId?.name}</p></div>
                <div><p className="text-xs text-slate-400">Email</p><p className="font-semibold text-slate-800">{detailsModal.ownerId?.email}</p></div>
              </div>
              {detailsModal.description && <p className="text-slate-600 text-sm">{detailsModal.description}</p>}
              {detailsModal.amenities?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {detailsModal.amenities.map((a, i) => <span key={i} className="badge badge-gray">{a}</span>)}
                </div>
              )}
              <div className="flex gap-3 pt-3">
                {!detailsModal.isApproved && <button className="btn btn-primary gap-1" onClick={() => handleApprove(detailsModal._id)}><FiCheck size={14} /> Approve</button>}
                <button className="btn btn-secondary" onClick={() => setDetailsModal(null)}>Close</button>
              </div>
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
              {warningReasonsList.map(r => (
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
export default AdminHotels;
