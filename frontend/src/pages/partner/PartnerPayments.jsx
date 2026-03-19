import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiCalendar, FiMapPin, FiUser } from 'react-icons/fi';
import { paymentService } from '../../services/paymentService';

const statusStyle = {
  paid:    'bg-green-100 text-green-700',
  created: 'bg-yellow-100 text-yellow-700',
  failed:  'bg-red-100 text-red-700',
  refunded:'bg-blue-100 text-blue-700',
};

const methodIcon = { card: '💳', upi: '📱', netbanking: '🏦', wallet: '👛', unknown: '💰' };

const PartnerPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    paymentService.getPartnerPayments()
      .then(data => setPayments(data.payments || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = payments
    .filter(p => filter === 'all' || p.status === filter)
    .filter(p => !search || p.userId?.name?.toLowerCase().includes(search.toLowerCase()) || p.hotelId?.name?.toLowerCase().includes(search.toLowerCase()));

  const revenue = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <p className="text-gray-500 text-sm mt-1">Payments received for your hotels</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: `₹${revenue.toLocaleString('en-IN')}`, color: 'text-green-600' },
          { label: 'Transactions', value: payments.length, color: 'text-indigo-600' },
          { label: 'Successful', value: payments.filter(p => p.status === 'paid').length, color: 'text-green-600' },
          { label: 'Refunded', value: payments.filter(p => p.status === 'refunded').length, color: 'text-blue-600' },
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
          placeholder="Search guest or hotel..."
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-300 outline-none w-56" />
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
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <FiCreditCard className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No payments found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Payment ID', 'Guest', 'Hotel', 'Dates', 'Method', 'Amount', 'Status', 'Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((payment, i) => (
                <motion.tr key={payment._id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{(payment.paymentId || payment.orderId)?.slice(0, 18)}...</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xs font-bold">
                        {payment.userId?.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{payment.userId?.name || '—'}</p>
                        <p className="text-gray-400 text-xs">{payment.userId?.email || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{payment.hotelId?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {payment.bookingId?.checkIn ? new Date(payment.bookingId.checkIn).toLocaleDateString('en-IN') : '—'}
                    <br />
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

export default PartnerPayments;
