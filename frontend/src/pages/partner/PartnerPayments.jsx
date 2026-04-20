import { useState, useEffect } from 'react';
import { paymentService } from '../../services/paymentService';
import { payoutService } from '../../services/payoutService';
import { FiDollarSign, FiPercent, FiClock, FiBook, FiInfo, FiCheck, FiSend, FiAlertCircle } from 'react-icons/fi/index.js';

const MONTHS = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const statusBadge = (s) => s === 'paid' ? 'badge-green' : s === 'refunded' ? 'badge-yellow' : s === 'partial_refund' ? 'badge-yellow' : s === 'paid_out' ? 'badge-blue' : 'badge-gray';

const PartnerPayments = () => {
  const [tab, setTab] = useState('transactions');
  const [payments, setPayments] = useState([]);
  const [ledger, setLedger] = useState([]);
  const [stats, setStats] = useState({});
  const [payouts, setPayouts] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [reqForm, setReqForm] = useState({ amount: '', reason: '' });
  const [reqLoading, setReqLoading] = useState(false);
  const [reqMsg, setReqMsg] = useState(null);

  useEffect(() => {
    Promise.all([
      paymentService.getPartnerPayments(),
      payoutService.getPartnerEarnings(),
      payoutService.getPayoutHistory(),
      payoutService.getMyPayoutRequests()
    ])
      .then(([p, e, ph, pr]) => {
        const ld = e.ledger || []; const s = e.stats || {};
        const active = ld.filter(i => i.paymentStatus !== 'refunded');
        const frontendTotalEarnings = active.reduce((a, i) => a + (Number(i.hotelEarnings) || 0), 0);
        const frontendTotalCommission = active.reduce((a, i) => a + (Number(i.commissionAmount) || 0), 0);
        const frontendTotalBookings = active.length;
        const frontendPendingEarnings = active.filter(i => i.paymentStatus === 'pending').reduce((a, i) => a + (Number(i.hotelEarnings) || 0), 0);
        const frontendPaidOutEarnings = active.filter(i => i.paymentStatus === 'paid_out').reduce((a, i) => a + (Number(i.hotelEarnings) || 0), 0);
        setStats({ 
          totalEarnings: s.totalEarnings !== undefined ? s.totalEarnings : frontendTotalEarnings, 
          totalCommission: s.totalCommission !== undefined ? s.totalCommission : frontendTotalCommission, 
          totalBookings: s.totalBookings !== undefined ? s.totalBookings : frontendTotalBookings, 
          pendingEarnings: s.pendingEarnings !== undefined ? s.pendingEarnings : frontendPendingEarnings,
          paidOutEarnings: s.paidOutEarnings !== undefined ? s.paidOutEarnings : frontendPaidOutEarnings
        });
        setPayments(p.payments || []);
        setLedger(ld);
        setPayouts(ph.payouts || []);
        setMyRequests(pr.requests || []);
      }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const reqStatusBadge = (s) => s === 'approved' ? 'badge-green' : s === 'rejected' ? 'badge-red' : 'badge-yellow';

  const refreshAll = async () => {
    const [p, e, ph, pr] = await Promise.all([
      paymentService.getPartnerPayments(),
      payoutService.getPartnerEarnings(),
      payoutService.getPayoutHistory(),
      payoutService.getMyPayoutRequests()
    ]);
    const ld = e.ledger || []; const s = e.stats || {};
    const active = ld.filter(i => i.paymentStatus !== 'refunded');
    const frontendTotalEarnings = active.reduce((a, i) => a + (Number(i.hotelEarnings) || 0), 0);
    const frontendTotalCommission = active.reduce((a, i) => a + (Number(i.commissionAmount) || 0), 0);
    const frontendTotalBookings = active.length;
    const frontendPendingEarnings = active.filter(i => i.paymentStatus === 'pending').reduce((a, i) => a + (Number(i.hotelEarnings) || 0), 0);
    const frontendPaidOutEarnings = active.filter(i => i.paymentStatus === 'paid_out').reduce((a, i) => a + (Number(i.hotelEarnings) || 0), 0);
    setStats({
      totalEarnings:   s.totalEarnings   !== undefined ? s.totalEarnings   : frontendTotalEarnings,
      totalCommission: s.totalCommission !== undefined ? s.totalCommission : frontendTotalCommission,
      totalBookings:   s.totalBookings   !== undefined ? s.totalBookings   : frontendTotalBookings,
      pendingEarnings: s.pendingEarnings !== undefined ? s.pendingEarnings : frontendPendingEarnings,
      paidOutEarnings: s.paidOutEarnings !== undefined ? s.paidOutEarnings : frontendPaidOutEarnings,
    });
    setPayments(p.payments || []);
    setLedger(ld);
    setPayouts(ph.payouts || []);
    setMyRequests(pr.requests || []);
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    setReqLoading(true); setReqMsg(null);
    try {
      await payoutService.createPayoutRequest({ amount: Number(reqForm.amount), reason: reqForm.reason });
      setReqMsg({ type: 'success', text: 'Payout request submitted successfully. Admin will review it shortly.' });
      setReqForm({ amount: '', reason: '' });
      await refreshAll();
    } catch (err) {
      setReqMsg({ type: 'error', text: err.response?.data?.message || 'Failed to submit request.' });
    } finally { setReqLoading(false); }
  };

  const ledgerMap = ledger.reduce((acc, l) => { if (l.bookingId?._id) acc[l.bookingId._id] = l; return acc; }, {});
  const isRefunded = (s) => s === 'refunded' || s === 'partial_refund';
  const filtered = payments.filter(p => filter === 'all' || (filter === 'refunded' ? isRefunded(p.status) : p.status === filter)).filter(p => !search || p.userId?.name?.toLowerCase().includes(search.toLowerCase()) || p.hotelId?.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">Payments & Earnings</h2><p className="page-subtitle">Track your revenue and payouts</p></div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Net Earnings',             value: `₹${(stats.totalEarnings||0).toLocaleString('en-IN')}`,   border: 'border-l-emerald-500', bg: 'bg-emerald-50', ic: 'text-emerald-600', icon: FiDollarSign },
          { label: 'Commission (15% of Gross)', value: `₹${(stats.totalCommission||0).toLocaleString('en-IN')}`, border: 'border-l-red-400',    bg: 'bg-red-50',    ic: 'text-red-500', icon: FiPercent },
          { label: 'Pending Balance',    value: `₹${(stats.pendingEarnings||0).toLocaleString('en-IN')}`, border: 'border-l-amber-500',  bg: 'bg-amber-50',  ic: 'text-amber-600', icon: FiClock },
          { label: 'Total Payouts',      value: `₹${payouts.reduce((a, p) => a + (Number(p.totalEarnings) || 0), 0).toLocaleString('en-IN')}`,   border: 'border-l-violet-500', bg: 'bg-violet-50',   ic: 'text-violet-600', icon: FiDollarSign },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className={`stat-card border-l-4 ${s.border} ${s.bg}`}>
              <div className={`w-10 h-10 ${s.bg} ${s.ic} rounded-xl flex items-center justify-center mb-2`}>
                <Icon size={18} />
              </div>
              <p className={`text-2xl font-black ${s.ic}`}>{s.value}</p>
              <p className="text-xs text-slate-500 font-medium">{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl p-5 text-white relative overflow-hidden mb-1"
        style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #3b82f6 100%)' }}>
        <div className="absolute right-0 top-0 w-32 h-32 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="relative z-10 flex items-start gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <FiInfo size={20} className="text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white mb-1">How Your Earnings Work</h3>
            <p className="text-blue-100 text-sm font-medium">Platform charges <strong className="text-white">15% commission on the original room price</strong>. You receive the final paid amount minus that commission, paid out monthly by admin.</p>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap gap-2">
          {[['transactions','Transactions'],['earnings','Earnings Ledger'],['payouts','Payout History'],['request','Request Payout']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} className={`btn btn-sm ${tab === key ? 'btn-primary' : 'btn-secondary'}`}>{label}</button>
          ))}
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-10 shimmer rounded-xl" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            {tab === 'transactions' && (
              <>
                <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap gap-2">
                  <input className="input py-1.5 text-sm w-48" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
                  {['all','paid','refunded'].map(f => <button key={f} onClick={() => setFilter(f)} className={`btn btn-sm capitalize ${filter === f ? 'btn-primary' : 'btn-secondary'}`}>{f === 'refunded' ? 'Refunded/Partial' : f}</button>)}
                </div>
                {filtered.length === 0 ? <p className="p-5 text-slate-400 text-sm">No transactions found.</p> : (
                  <table className="table-auto w-full">
                    <thead><tr><th>Payment ID</th><th>Guest</th><th>Hotel</th><th>Original</th><th>Discount</th><th>Paid</th><th>Commission</th><th>Your Earnings</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      {filtered.map(p => { const l = ledgerMap[p.bookingId?._id]; return (
                        <tr key={p._id}>
                          <td className="font-mono text-xs">{(p.paymentId||p.orderId||'—').slice(0,14)}</td>
                          <td>{p.userId?.name||'—'}</td><td>{p.hotelId?.name||'—'}</td>
                          <td>{p.bookingId?.originalPrice > 0 ? `₹${p.bookingId.originalPrice.toLocaleString('en-IN')}` : `₹${p.amount?.toLocaleString('en-IN')}`}</td>
                          <td className="text-red-500">{p.bookingId?.discountApplied > 0 ? `-₹${p.bookingId.discountApplied.toLocaleString('en-IN')}` : '—'}</td>
                          <td className="font-semibold">₹{p.amount?.toLocaleString('en-IN')}</td>
                          <td className="text-red-500">{l ? `-₹${l.commissionAmount?.toLocaleString('en-IN')}` : '—'}</td>
                          <td className="text-emerald-600 font-semibold">{l ? `₹${l.hotelEarnings?.toLocaleString('en-IN')}` : '—'}</td>
                          <td><span className={`badge ${statusBadge(p.status)}`}>{p.status === 'partial_refund' ? `Partial Refund (₹${p.refundAmount?.toLocaleString('en-IN')})` : p.status === 'refunded' ? `Refunded${p.refundAmount > 0 ? ` (₹${p.refundAmount?.toLocaleString('en-IN')})` : ''}` : p.status}</span></td>
                          <td>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      );})}
                    </tbody>
                  </table>
                )}
              </>
            )}

            {tab === 'earnings' && (
              ledger.length === 0 ? <p className="p-5 text-slate-400 text-sm">No earnings yet.</p> : (
                <table className="table-auto w-full">
                  <thead><tr><th>Hotel</th><th>Guest</th><th>Original</th><th>Discount</th><th>Final</th><th>Commission</th><th>Your Earnings</th><th>Status</th></tr></thead>
                  <tbody>
                    {ledger.map(l => (
                      <tr key={l._id}>
                        <td>{l.hotelId?.name||'—'}</td><td>{l.userId?.name||'—'}</td>
                        <td>₹{(l.originalPrice||l.totalAmount)?.toLocaleString('en-IN')}</td>
                        <td className="text-red-500">{l.discountAmount > 0 ? `-₹${l.discountAmount?.toLocaleString('en-IN')}` : '—'}</td>
                        <td className="font-semibold">₹{(l.finalPaidAmount||l.totalAmount)?.toLocaleString('en-IN')}</td>
                        <td className="text-red-500">-₹{l.commissionAmount?.toLocaleString('en-IN')}</td>
                        <td className="text-emerald-600 font-semibold">₹{l.hotelEarnings?.toLocaleString('en-IN')}</td>
                        <td><span className={`badge capitalize ${statusBadge(l.paymentStatus)}`}>{l.paymentStatus === 'paid_out' ? 'Paid Out' : l.paymentStatus === 'refunded' ? 'Refunded' : 'Pending'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}

            {tab === 'request' && (
              <div className="p-5 space-y-6">
                {/* Submit new request */}
                <div className="card p-5 border border-amber-200 bg-amber-50">
                  <h3 className="font-bold text-slate-800 mb-1 flex items-center gap-2"><FiSend size={16} className="text-amber-600" /> Request Payout</h3>
                  <p className="text-sm text-slate-500 mb-4">Submit a payout request to admin. Amount must not exceed your pending balance of <strong className="text-emerald-600">₹{(stats.pendingEarnings||0).toLocaleString('en-IN')}</strong>.</p>
                  {reqMsg && (
                    <div className={`flex items-center gap-2 p-3 rounded-xl mb-4 text-sm font-medium ${reqMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                      {reqMsg.type === 'success' ? <FiCheck size={15}/> : <FiAlertCircle size={15}/>} {reqMsg.text}
                    </div>
                  )}
                  <form onSubmit={submitRequest} className="space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Amount (₹)</label>
                      <input type="text" inputMode="numeric" pattern="[0-9]*" required
                        className="input w-full" placeholder="Enter amount"
                        value={reqForm.amount} onChange={e => setReqForm(f => ({...f, amount: e.target.value.replace(/[^0-9]/g, '')}))}/>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Reason</label>
                      <textarea required rows={3} className="input w-full resize-none"
                        placeholder="Explain why you need this payout (e.g. emergency, business expense...)"
                        value={reqForm.reason} onChange={e => setReqForm(f => ({...f, reason: e.target.value}))}/>
                    </div>
                    <button type="submit" disabled={reqLoading} className="btn btn-primary flex items-center gap-2">
                      <FiSend size={14}/> {reqLoading ? 'Submitting...' : 'Submit Request'}
                    </button>
                  </form>
                </div>

                {/* My requests history */}
                <div>
                  <h3 className="font-bold text-slate-800 mb-3">My Payout Requests</h3>
                  {myRequests.length === 0 ? (
                    <p className="text-slate-400 text-sm">No requests submitted yet.</p>
                  ) : (
                    <table className="table-auto w-full">
                      <thead><tr><th>Amount</th><th>Reason</th><th>Status</th><th>Submitted</th><th>Resolved</th><th>Note</th></tr></thead>
                      <tbody>
                        {myRequests.map(r => (
                          <tr key={r._id}>
                            <td className="font-semibold text-emerald-600">₹{Number(r.amount).toLocaleString('en-IN')}</td>
                            <td className="max-w-xs truncate">{r.reason}</td>
                            <td><span className={`badge capitalize ${reqStatusBadge(r.status)}`}>{r.status}</span></td>
                            <td>{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                            <td>{r.resolvedAt ? new Date(r.resolvedAt).toLocaleDateString('en-IN') : '—'}</td>
                            <td className="text-xs">
                              {r.status === 'rejected' && <span className="text-amber-600 font-medium">Balance restored to Pending</span>}
                              {r.status === 'approved' && <span className="text-emerald-600 font-medium">{r.adminNote || 'Payout processed'}</span>}
                              {r.status === 'pending' && <span className="text-slate-400">Awaiting admin</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {tab === 'payouts' && (
              payouts.length === 0 ? <p className="p-5 text-slate-400 text-sm">No payouts received yet. Payouts are processed monthly by admin.</p> : (
                <table className="table-auto w-full">
                  <thead><tr><th>Month</th><th>Bookings</th><th>Amount</th><th>Bank</th><th>Date</th></tr></thead>
                  <tbody>
                    {payouts.map(p => (
                      <tr key={p._id}>
                        <td className="font-medium">{MONTHS[p.month]} {p.year}</td>
                        <td>{p.ledgerIds?.length || 0}</td>
                        <td className="font-semibold text-emerald-600">₹{p.totalEarnings?.toLocaleString('en-IN')}</td>
                        <td>{p.bankDetails?.bankName || '—'}</td>
                        <td>{p.paidAt ? new Date(p.paidAt).toLocaleDateString('en-IN') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default PartnerPayments;
