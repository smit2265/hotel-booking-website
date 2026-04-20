import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import { bookingService } from '../../services/bookingService';
import { FiUsers, FiUserX, FiUserCheck, FiTrash2, FiBook, FiSearch, FiAlertTriangle, FiUser, FiPlus } from 'react-icons/fi/index.js';

const statusBadge = (s) => s === 'confirmed' ? 'badge-green' : s === 'cancelled' ? 'badge-red' : s === 'completed' ? 'badge-blue' : 'badge-gray';

const AdminUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [actionModal, setActionModal] = useState({ show: false, type: '', userId: null });
  const [bookingsModal, setBookingsModal] = useState({ show: false, userName: '', bookings: [], loading: false });
  const [warningModal, setWarningModal] = useState(null);
  const [warningReasons, setWarningReasons] = useState([]);
  const [warningDeadline, setWarningDeadline] = useState('3 days');
  const [sendingWarning, setSendingWarning] = useState(false);

  const userWarningReasons = [
    { value: 'fake-booking', label: 'Fake or fraudulent bookings' },
    { value: 'abusive-behavior', label: 'Abusive behavior' },
    { value: 'no-show', label: 'Frequent no-shows' },
    { value: 'damage-property', label: 'Property damage' },
    { value: 'violation-of-terms', label: 'Violation of terms' },
    { value: 'refund-abuse', label: 'Refund abuse' }
  ];

  const handleSendWarning = async () => {
    if (warningReasons.length === 0) { alert('Please select at least one reason'); return; }
    setSendingWarning(true);
    try {
      await adminService.sendUserWarning(warningModal._id, warningReasons, warningDeadline);
      alert('Warning email sent successfully!');
      setWarningModal(null);
      setWarningReasons([]);
    } catch (err) { alert(err.response?.data?.message || 'Failed to send warning'); }
    finally { setSendingWarning(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try { 
      const r = await adminService.getUsers(); 
      setUsers(r.users || []); 
      setLoading(false);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchUserBookings = async (userId, userName) => {
    setBookingsModal({ show: true, userName, bookings: [], loading: true });
    try { const r = await bookingService.getUserBookings(userId); setBookingsModal(p => ({ ...p, bookings: r.bookings || [], loading: false })); }
    catch { setBookingsModal(p => ({ ...p, loading: false })); }
  };

  const handleAction = async () => {
    try {
      if (actionModal.type === 'block') await adminService.blockUser(actionModal.userId);
      else if (actionModal.type === 'unblock') await adminService.unblockUser(actionModal.userId);
      else await adminService.deleteUser(actionModal.userId);
      fetchUsers();
      setActionModal({ show: false, type: '', userId: null });
    } catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const filtered = users.filter(u => {
    const matchFilter = filter === 'all' ? true : filter === 'blocked' ? u.isBlocked : u.role === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.phone?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });
  const stats = [
    { label: 'Total',    value: users.length,                                  border: 'border-l-blue-500',   ic: 'text-blue-600' },
    { label: 'Users',    value: users.filter(u => u.role === 'user').length,    border: 'border-l-emerald-500', ic: 'text-emerald-600' },
    { label: 'Partners', value: users.filter(u => u.role === 'partner').length, border: 'border-l-violet-500',  ic: 'text-violet-600' },
    { label: 'Blocked',  value: users.filter(u => u.isBlocked).length,          border: 'border-l-red-500',    ic: 'text-red-600' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h2 className="page-title">Users</h2><p className="page-subtitle">Manage all registered users and partners</p></div>
        <button onClick={() => navigate('/admin/users/add')} className="btn btn-primary gap-1">
          <FiPlus size={16} /> Add User
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className={`stat-card border-l-4 ${s.border}`}>
            <p className={`text-2xl font-black ${s.ic}`}>{s.value}</p>
            <p className="text-xs text-slate-500 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
              placeholder="Search by name, email, phone..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {['all','user','partner','admin','blocked'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`btn btn-sm capitalize ${filter === f ? 'btn-primary' : 'btn-secondary'}`}>{f}</button>
          ))}
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-10 shimmer rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-auto w-full">
              <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th><th>Bookings</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u._id}>
                    <td className="font-medium text-slate-800">{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td><span className={`badge capitalize ${u.role === 'admin' ? 'badge-red' : u.role === 'partner' ? 'badge-yellow' : 'badge-blue'}`}>{u.role}</span></td>
                    <td><span className={`badge ${u.isBlocked ? 'badge-red' : 'badge-green'}`}>{u.isBlocked ? 'Blocked' : 'Active'}</span></td>
                    <td>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="btn btn-sm btn-secondary gap-1" onClick={() => fetchUserBookings(u._id, u.name)}>
                        <FiBook size={12} /> View
                      </button>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        {u.role !== 'admin' && (
                          <>
                            {u.isBlocked
                              ? <button className="btn btn-sm btn-secondary gap-1" onClick={() => setActionModal({ show: true, type: 'unblock', userId: u._id })}><FiUserCheck size={12} /> Unblock</button>
                              : <button className="btn btn-sm btn-secondary gap-1" onClick={() => setActionModal({ show: true, type: 'block', userId: u._id })}><FiUserX size={12} /> Block</button>
                            }
                            <button className="btn btn-sm border border-amber-200 text-amber-600 hover:bg-amber-50 gap-1" onClick={() => setWarningModal(u)}><FiAlertTriangle size={12} /> Warn</button>
                            <button className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50 gap-1" onClick={() => setActionModal({ show: true, type: 'delete', userId: u._id })}><FiTrash2 size={12} /> Delete</button>
                          </>
                        )}
                        {u.role === 'admin' && (
                          <span className="text-xs text-slate-500 font-medium">Admin - Cannot be modified</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Action Modal */}
      {actionModal.show && (
        <div className="modal-overlay">
          <div className="modal-box p-6">
            <h3 className="font-bold text-slate-800 text-lg mb-2 capitalize">{actionModal.type} User</h3>
            <p className="text-slate-500 text-sm mb-5">
              {actionModal.type === 'block' ? 'Block this user from accessing the platform?' : actionModal.type === 'unblock' ? 'Restore access for this user?' : 'Permanently delete this user? This cannot be undone.'}
            </p>
            <div className="flex gap-3">
              <button className="btn btn-secondary" onClick={() => setActionModal({ show: false, type: '', userId: null })}>Cancel</button>
              <button className={`btn ${actionModal.type === 'delete' ? 'btn-danger' : 'btn-primary'}`} onClick={handleAction}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Bookings Modal */}
      {bookingsModal.show && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 720 }}>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Bookings — {bookingsModal.userName}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setBookingsModal({ show: false, userName: '', bookings: [], loading: false })}>Close</button>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: 400 }}>
              {bookingsModal.loading ? <div className="p-6 space-y-3">{[1,2,3].map(i => <div key={i} className="h-8 shimmer rounded-xl" />)}</div>
                : bookingsModal.bookings.length === 0 ? <p className="p-6 text-slate-400 text-sm">No bookings found.</p>
                : (
                  <table className="table-auto w-full">
                    <thead><tr><th>Hotel</th><th>Check-in</th><th>Check-out</th><th>Room</th><th>Total</th><th>Status</th></tr></thead>
                    <tbody>
                      {bookingsModal.bookings.map(b => (
                        <tr key={b._id}>
                          <td>{b.hotelId?.name || '—'}</td>
                          <td>{new Date(b.checkIn).toLocaleDateString('en-IN')}</td>
                          <td>{new Date(b.checkOut).toLocaleDateString('en-IN')}</td>
                          <td className="capitalize">{b.roomId?.roomType || '—'}</td>
                          <td>₹{b.totalPrice?.toLocaleString('en-IN')}</td>
                          <td><span className={`badge capitalize ${statusBadge(b.bookingStatus)}`}>{b.bookingStatus}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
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
                  {userWarningReasons.map(r => (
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
export default AdminUsers;
