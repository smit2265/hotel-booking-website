import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiDownload } from 'react-icons/fi';
import { paymentService } from '../../services/paymentService';

const statusStyle = {
  paid:    'bg-green-100 text-green-700',
  created: 'bg-yellow-100 text-yellow-700',
  failed:  'bg-red-100 text-red-700',
  refunded:'bg-blue-100 text-blue-700',
};

const methodIcon = { card: '💳', upi: '📱', netbanking: '🏦', wallet: '👛', unknown: '💰' };

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    paymentService.getAllPayments()
      .then(data => setPayments(data.payments || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = payments
    .filter(p => filter === 'all' || p.status === filter)
    .filter(p => !search ||
      p.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.hotelId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.paymentId?.toLowerCase().includes(search.toLowerCase())
    );

  const totalRevenue = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const totalRefunded = payments.filter(p => p.status === 'refunded').reduce((s, p) => s + p.amount, 0);

  const exportCSV = () => {
    const rows = [
      ['Payment ID', 'Order ID', 'User', 'Email', 'Hotel', 'Amount', 'Method', 'Status', 'Date'],
      ...filtered.map(p => [
        p.paymentId || '', p.orderId || '',
        p.userId?.name || '', p.userId?.email || '',
        p.hotelId?.name || '',
        p.amount, p.method, p.status,
        new Date(p.createdAt).toLocaleDateString('en-IN')
      ])
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'payments.csv'; a.click();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Payments</h1>
          <p className="text-gray-500 text-sm mt-1">Complete payment transaction history</p>
        </div>
        <button onClick={exportCSV}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
          <FiDownload size={14} /> Export CSV
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, color: 'text-green-600' },
          { label: 'Transactions', value: payments.length, color: 'text-indigo-600' },
          { label: 'Successful', value: payments.filter(p => p.status === 'paid').length, color: 'text-green-600' },
          { label: 'Total Refunded', value: `₹${totalRefunded.toLocaleString('en-IN')}`, color: 'text-blue-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-gray-500 text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search user, hotel, payment ID..."
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-300 outline-none w-64" />
        <div className="flex gap-2 flex-wrap">
          {['all', 'paid', 'created', 'failed', 'refunded'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <FiCreditCard className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No payments found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['#', 'Payment ID', 'User', 'Hotel', 'Dates', 'Method', 'Amount', 'Status', 'Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((payment, i) => (
                <motion.tr key={payment._id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">
                    <div>{(payment.paymentId || '—')?.slice(0, 16)}</div>
                    <div className="text-gray-300">{payment.orderId?.slice(0, 16)}</div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{payment.userId?.name || '—'}</p>
                    <p className="text-gray-400 text-xs">{payment.userId?.email || '—'}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{payment.hotelId?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {payment.bookingId?.checkIn ? new Date(payment.bookingId.checkIn).toLocaleDateString('en-IN') : '—'}
                    {' → '}
                    {payment.bookingId?.checkOut ? new Date(payment.bookingId.checkOut).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="px-4 py-3 text-lg">{methodIcon[payment.method]}</td>
                  <td className="px-4 py-3 font-bold text-gray-900">₹{payment.amount?.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${statusStyle[payment.status]}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{new Date(payment.createdAt).toLocaleDateString('en-IN')}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminPayments;
