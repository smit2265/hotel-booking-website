import { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import { FiBook, FiBell, FiX } from 'react-icons/fi/index.js';

const statusBadge = (s) => s === 'confirmed' ? 'badge-green' : s === 'cancelled' ? 'badge-red' : s === 'completed' ? 'badge-blue' : 'badge-gray';

const CancelModal = ({ booking, onConfirm, onClose }) => {
  const [reason, setReason] = useState('');
  const PRESETS = ['Policy violation', 'Fraudulent booking', 'Room unavailable', 'System error / duplicate', 'Guest request'];
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h3 className="font-bold text-slate-800">Cancel Booking</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><FiX size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-600">Guest: <span className="font-semibold">{booking.guestDetails?.name || booking.userId?.name || '—'}</span> · {booking.hotelId?.name}</p>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">Select a reason <span className="text-red-500">*</span></label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESETS.map(p => (
                <button key={p} onClick={() => setReason(p)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    reason === p ? 'bg-red-50 border-red-400 text-red-700 font-semibold' : 'border-slate-200 text-slate-600 hover:border-slate-400'
                  }`}>{p}</button>
              ))}
            </div>
            <textarea
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-400 outline-none resize-none"
              rows={3} placeholder="Or type a custom reason..."
              value={reason} onChange={e => setReason(e.target.value)} />
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
            ⚠️ This reason will be sent to the guest via email.
          </div>
        </div>
        <div className="flex gap-3 px-5 pb-5">
          <button onClick={onClose} className="flex-1 btn btn-secondary">Go Back</button>
          <button disabled={!reason.trim()}
            onClick={() => onConfirm(reason)}
            className="flex-1 btn bg-red-600 hover:bg-red-700 text-white disabled:opacity-40 disabled:cursor-not-allowed">
            Confirm Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    try { const r = await adminService.getAllBookings(); setBookings(r.bookings || []); }
    catch { } finally { setLoading(false); }
  };

  const handleCancel = async (id, reason) => {
    try {
      const r = await adminService.cancelBooking(id, reason);
      setBookings(bookings.map(b => b._id === id ? { ...b, bookingStatus: 'cancelled', paymentStatus: r.booking?.paymentStatus || b.paymentStatus, refundAmount: r.refundAmount, refundType: r.refundType } : b));
      setCancelTarget(null);
      if (r.refundAmount > 0) alert(`Booking cancelled. Full refund of ₹${r.refundAmount.toLocaleString('en-IN')} issued.`);
      else alert('Booking cancelled. No payment was made.');
    }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const sendNotification = async (id) => {
    try { await adminService.sendBookingNotification(id); alert('Notification sent!'); }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const filtered = bookings.filter(b => filter === 'all' || b.bookingStatus === filter);
  const stats = [
    { label: 'Total',     value: bookings.length,                                                  border: 'border-l-blue-500',   bg: 'bg-blue-50',   ic: 'text-blue-600' },
    { label: 'Confirmed', value: bookings.filter(b => b.bookingStatus === 'confirmed').length,   border: 'border-l-emerald-500', bg: 'bg-emerald-50', ic: 'text-emerald-600' },
    { label: 'Completed', value: bookings.filter(b => b.bookingStatus === 'completed').length,   border: 'border-l-violet-500',  bg: 'bg-violet-50',  ic: 'text-violet-600' },
    { label: 'Cancelled', value: bookings.filter(b => b.bookingStatus === 'cancelled').length,   border: 'border-l-red-500',    bg: 'bg-red-50',    ic: 'text-red-600' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {cancelTarget && <CancelModal booking={cancelTarget} onConfirm={(reason) => handleCancel(cancelTarget._id, reason)} onClose={() => setCancelTarget(null)} />}
      <div><h2 className="page-title">All Bookings</h2><p className="page-subtitle">View and manage all hotel bookings</p></div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className={`stat-card border-l-4 ${s.border}`}>
            <p className={`text-2xl font-black ${s.ic}`}>{s.value}</p>
            <p className="text-xs text-slate-500 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap gap-2">
          {['all','confirmed','completed','cancelled'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`btn btn-sm capitalize ${filter === f ? 'btn-primary' : 'btn-secondary'}`}>{f}</button>
          ))}
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-10 shimmer rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No bookings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-auto w-full">
              <thead><tr><th>Hotel</th><th>Room Type</th><th>Rooms</th><th>Guest</th><th>Check-in</th><th>Check-out</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(b => (
                  <tr key={b._id}>
                    <td className="font-medium text-slate-800">{b.hotelId?.name || '—'}</td>
                    <td>{b.roomId?.roomType ? b.roomId.roomType.charAt(0).toUpperCase() + b.roomId.roomType.slice(1) : 'Standard'}</td>
                    <td>{b.numberOfRooms || 1}</td>
                    <td>{b.guestDetails?.name || b.userId?.name || '—'}</td>
                    <td>{b.checkIn ? new Date(b.checkIn).toLocaleDateString('en-IN') : '—'}</td>
                    <td>{b.checkOut ? new Date(b.checkOut).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="font-semibold">₹{b.totalPrice?.toLocaleString('en-IN')}</td>
                    <td><span className={`badge capitalize ${statusBadge(b.bookingStatus)}`}>{b.bookingStatus}</span></td>
                    <td>
                      <div className="flex gap-2">
                        {b.bookingStatus === 'confirmed' && (
                          <button className="btn btn-sm btn-secondary gap-1" title="Resend booking confirmation email" onClick={() => sendNotification(b._id)}><FiBell size={12} /> Notify</button>
                        )}
                        {b.bookingStatus !== 'cancelled' && b.bookingStatus !== 'completed' && (
                          <button className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50 gap-1" onClick={() => setCancelTarget(b)}><FiX size={12} /> Cancel</button>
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
    </div>
  );
};
export default AdminBookings;
