import { useState, useEffect } from 'react';
import { paymentService } from '../../services/paymentService';

const statusBadge = (s) => s === 'paid' ? 'badge-green' : s === 'refunded' ? 'badge-yellow' : s === 'partial_refund' ? 'badge-yellow' : 'badge-gray';

const UserPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    paymentService.getMyPayments()
      .then(pData => { setPayments(pData.payments || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const isRefunded = (s) => s === 'refunded' || s === 'partial_refund';
  const filtered = filter === 'all'
    ? payments.filter(p => p.status !== 'created')
    : filter === 'refunded'
      ? payments.filter(p => isRefunded(p.status))
      : payments.filter(p => p.status === filter);
  const total = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">Payment History</h2><p className="page-subtitle">All your transactions and receipts</p></div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Paid',    value: `₹${total.toLocaleString('en-IN')}`,                    border: 'border-l-emerald-500', ic: 'text-emerald-600' },
          { label: 'Transactions',  value: payments.length,                                        border: 'border-l-blue-500',   ic: 'text-blue-600' },
          { label: 'Successful',    value: payments.filter(p => p.status === 'paid').length,       border: 'border-l-violet-500', ic: 'text-violet-600' },
          { label: 'Refunded',      value: payments.filter(p => isRefunded(p.status)).length,      border: 'border-l-amber-500',  ic: 'text-amber-600' },
        ].map((s, i) => (
          <div key={i} className={`stat-card border-l-4 ${s.border}`}>
            <p className={`text-2xl font-black ${s.ic}`}>{s.value}</p>
            <p className="text-xs text-slate-500 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap gap-2">
          {['all','paid','refunded'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`btn btn-sm capitalize ${filter === f ? 'btn-primary' : 'btn-secondary'}`}>{f === 'refunded' ? 'Refunded' : f === 'paid' ? 'Paid' : 'All'}</button>
          ))}
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-10 shimmer rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No payments found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-auto w-full">
              <thead><tr><th>Hotel</th><th>Check-in</th><th>Check-out</th><th>Original</th><th>Discount</th><th>Paid</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {filtered.map(p => {
                  return (
                    <tr key={p._id}>
                      <td className="font-medium text-slate-800">{p.hotelId?.name || '—'}</td>
                      <td>{p.bookingId?.checkIn ? new Date(p.bookingId.checkIn).toLocaleDateString('en-IN') : '—'}</td>
                      <td>{p.bookingId?.checkOut ? new Date(p.bookingId.checkOut).toLocaleDateString('en-IN') : '—'}</td>
                      <td>{p.bookingId?.originalPrice > 0 ? `₹${p.bookingId.originalPrice.toLocaleString('en-IN')}` : `₹${p.amount?.toLocaleString('en-IN')}`}</td>
                      <td className="text-emerald-600">{p.bookingId?.discountApplied > 0 ? `-₹${p.bookingId.discountApplied.toLocaleString('en-IN')}` : '—'}</td>
                      <td className="font-semibold">₹{p.amount?.toLocaleString('en-IN')}</td>
                      <td className="capitalize">{p.method}</td>
                      <td>
                        <span className={`badge capitalize ${statusBadge(p.status)}`}>
                          {p.status === 'partial_refund'
                            ? `Partial Refund (₹${p.refundAmount?.toLocaleString('en-IN')})`
                            : p.status === 'refunded'
                              ? `Refunded${p.refundAmount > 0 ? ` (₹${p.refundAmount?.toLocaleString('en-IN')})` : ''}`
                              : p.status === 'failed' ? 'Pending' : p.status === 'created' ? 'Pending' : p.status}
                        </span>
                      </td>
                      <td>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
export default UserPayments;
