import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiCalendar, FiMapPin } from 'react-icons/fi';
import { paymentService } from '../../services/paymentService';

const statusStyle = {
  paid:    'bg-green-100 text-green-700',
  created: 'bg-yellow-100 text-yellow-700',
  failed:  'bg-red-100 text-red-700',
  refunded:'bg-blue-100 text-blue-700',
};

const methodIcon = { card: '💳', upi: '📱', netbanking: '🏦', wallet: '👛', unknown: '💰' };

const UserPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    paymentService.getMyPayments()
      .then(data => setPayments(data.payments || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? payments : payments.filter(p => p.status === filter);

  const total = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
        <p className="text-gray-500 text-sm mt-1">All your transactions</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Paid', value: `₹${total.toLocaleString('en-IN')}`, color: 'text-green-600' },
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

      {/* Filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['all', 'paid', 'created', 'failed', 'refunded'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300'}`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <FiCreditCard className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No payments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((payment, i) => (
            <motion.div key={payment._id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-2xl flex-shrink-0">
                  {methodIcon[payment.method] || '💰'}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{payment.hotelId?.name || 'Hotel'}</p>
                  <div className="flex items-center gap-1 text-gray-400 text-xs mt-0.5">
                    <FiMapPin size={11} /> {payment.hotelId?.location || '—'}
                  </div>
                  <div className="flex items-center gap-1 text-gray-400 text-xs mt-0.5">
                    <FiCalendar size={11} />
                    {payment.bookingId?.checkIn ? new Date(payment.bookingId.checkIn).toLocaleDateString('en-IN') : '—'}
                    {' → '}
                    {payment.bookingId?.checkOut ? new Date(payment.bookingId.checkOut).toLocaleDateString('en-IN') : '—'}
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:items-end gap-1.5">
                <p className="text-lg font-bold text-gray-900">₹{payment.amount?.toLocaleString('en-IN')}</p>
                <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${statusStyle[payment.status]}`}>
                  {payment.status}
                </span>
                <p className="text-xs text-gray-400 font-mono">{payment.paymentId || payment.orderId}</p>
                <p className="text-xs text-gray-400">{new Date(payment.createdAt).toLocaleString('en-IN')}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserPayments;
