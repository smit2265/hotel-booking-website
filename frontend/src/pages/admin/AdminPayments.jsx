import { useState, useEffect } from 'react';
import { paymentService } from '../../services/paymentService';
import { payoutService } from '../../services/payoutService';
import { FiDownload } from 'react-icons/fi';

const MONTHS = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const statusBadge = (s) => s === 'paid' ? 'badge-green' : s === 'refunded' ? 'badge-yellow' : s === 'partial_refund' ? 'badge-yellow' : s === 'paid_out' ? 'badge-blue' : 'badge-gray';

const AdminPayments = () => {
  const [tab, setTab] = useState('transactions');
  const [payments, setPayments] = useState([]);
  const [ledger, setLedger] = useState([]);
  const [ledgerStats, setLedgerStats] = useState({});
  const [pending, setPending] = useState([]);
  const [allPayouts, setAllPayouts] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [processing, setProcessing] = useState(null);
  const [payoutDates, setPayoutDates] = useState({});
  const [calculatedPayouts, setCalculatedPayouts] = useState({});

  // Calculate partial payout when date is selected
  const calculatePartialPayout = (partnerId, selectedDate) => {
    const partnerData = pending.find(p => p.partnerId === partnerId);
    if (!partnerData || !selectedDate || !partnerData.ledgerEntries) {
      return null;
    }
    
    const cutoffDate = new Date(selectedDate);
    const partialAmount = partnerData.ledgerEntries
      .filter(entry => new Date(entry.createdAt) <= cutoffDate)
      .reduce((sum, entry) => sum + (Number(entry.hotelEarnings) || 0), 0);
    
    return partialAmount;
  };

  const handleDateChange = (partnerId, date) => {
    setPayoutDates(prev => ({ ...prev, [partnerId]: date }));
    const partial = calculatePartialPayout(partnerId, date);
    if (partial !== null) {
      setCalculatedPayouts(prev => ({ ...prev, [partnerId]: partial }));
    }
  };

  useEffect(() => {
    Promise.all([paymentService.getAllPayments(), payoutService.getAdminLedger(), payoutService.getPendingPayouts(), payoutService.getAllPayouts(), payoutService.getMonthlyReport()])
      .then(([p, l, pend, ap, mr]) => {
        const ld = l.ledger || []; const s = l.stats || {};
        const active = ld.filter(i => i.paymentStatus !== 'refunded');
        
        // Calculate from frontend if backend stats are not available
        const frontendTotalOriginal = active.reduce((a, i) => a + (Number(i.originalPrice) || 0), 0);
        const frontendTotalDiscount = active.reduce((a, i) => a + (Number(i.discountAmount) || 0), 0);
        const frontendTotalCommission = active.reduce((a, i) => a + (Number(i.commissionAmount) || 0), 0);
        const frontendTotalPlatformRev = active.reduce((a, i) => a + (Number(i.platformRevenue) || 0), 0);
        const frontendPendingPayout = active.filter(i => i.paymentStatus === 'pending').reduce((a, i) => a + (Number(i.hotelEarnings) || 0), 0);
        
        setLedgerStats({ 
          totalOriginal: (s.totalOriginal !== undefined && s.totalOriginal > 0) ? s.totalOriginal : frontendTotalOriginal, 
          totalDiscount: (s.totalDiscount !== undefined && s.totalDiscount > 0) ? s.totalDiscount : frontendTotalDiscount, 
          totalCommission: (s.totalCommission !== undefined && s.totalCommission > 0) ? s.totalCommission : frontendTotalCommission, 
          totalPlatformRev: (s.totalPlatformRev !== undefined) ? s.totalPlatformRev : frontendTotalPlatformRev, 
          pendingPayout: (s.pendingPayout !== undefined && s.pendingPayout > 0) ? s.pendingPayout : frontendPendingPayout 
        });
        setPayments(p.payments || []); setLedger(ld); setPending(pend.pending || []); setAllPayouts(ap.payouts || []); setMonthlyReport(mr.report || []);
      }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleProcessPayout = async (partnerId) => {
    setProcessing(partnerId);
    try {
      await payoutService.processPayout(partnerId, payoutDates[partnerId] || null);
      const [pend, ap, l] = await Promise.all([payoutService.getPendingPayouts(), payoutService.getAllPayouts(), payoutService.getAdminLedger()]);
      setPending(pend.pending || []); setAllPayouts(ap.payouts || []); setLedger(l.ledger || []);
    } catch (e) { alert(e?.response?.data?.message || 'Failed'); }
    setProcessing(null);
  };

  const ledgerMap = ledger.reduce((acc, l) => { if (l.bookingId?._id) acc[l.bookingId._id] = l; return acc; }, {});
  const isRefunded = (s) => s === 'refunded' || s === 'partial_refund';
  const filtered = payments.filter(p => filter === 'all' || (filter === 'refunded' ? isRefunded(p.status) : p.status === filter)).filter(p => !search || p.userId?.name?.toLowerCase().includes(search.toLowerCase()) || p.hotelId?.name?.toLowerCase().includes(search.toLowerCase()) || p.paymentId?.toLowerCase().includes(search.toLowerCase()));

  const exportCSV = () => {
    const rows = [['Payment ID','User','Hotel','Original','Discount','Amount','Method','Status','Refund Amount','Date'], ...filtered.map(p => [p.paymentId||'', p.userId?.name||'', p.hotelId?.name||'', p.bookingId?.originalPrice||p.amount, p.bookingId?.discountApplied||0, p.amount, p.method, p.status, p.refundAmount||0, new Date(p.createdAt).toLocaleDateString('en-IN')])];
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'payments.csv'; a.click();
  };

  const platformRev = ledgerStats.totalPlatformRev || 0;
  const financeCards = [
    { label: 'Gross Revenue',              value: ledgerStats.totalOriginal,   border: 'border-l-blue-500',   ic: 'text-blue-600' },
    { label: 'Discounts (Admin Cost)',     value: ledgerStats.totalDiscount,   border: 'border-l-red-400',    ic: 'text-red-500' },
    { label: 'Commission (15% of Gross)', value: ledgerStats.totalCommission, border: 'border-l-amber-500',  ic: 'text-amber-600' },
    { label: platformRev >= 0 ? 'Platform Net Revenue' : 'Platform Net Loss', value: Math.abs(platformRev), loss: platformRev < 0, border: platformRev >= 0 ? 'border-l-violet-500' : 'border-l-red-500', ic: platformRev >= 0 ? 'text-violet-600' : 'text-red-600' },
    { label: 'Pending Payout',            value: ledgerStats.pendingPayout,   border: 'border-l-emerald-500',ic: 'text-emerald-600' },
  ];

  const tabs = [['transactions','Transactions'],['ledger','Ledger'],['payouts',`Pending (${pending.length})`],['history','Payout History'],['report','Monthly Report']];

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">Payments</h2><p className="page-subtitle">Financial overview and payout management</p></div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {financeCards.map((c, i) => (
          <div key={i} className={`stat-card border-l-4 ${c.border}`}>
            <p className={`text-lg font-black ${c.ic}`}>{c.loss ? '−' : ''}₹{(c.value || 0).toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-500 font-medium">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap gap-2 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)} className={`btn btn-sm ${tab === key ? 'btn-primary' : 'btn-secondary'}`}>{label}</button>
            ))}
          </div>
          {tab === 'transactions' && <button className="btn btn-secondary btn-sm gap-1" onClick={exportCSV}><FiDownload size={13} /> Export CSV</button>}
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-10 shimmer rounded-xl" />)}</div>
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
                    <thead><tr><th>Payment ID</th><th>User</th><th>Hotel</th><th>Original</th><th>Discount</th><th>Paid</th><th>Commission</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      {filtered.map(p => { const l = ledgerMap[p.bookingId?._id]; return (
                        <tr key={p._id}>
                          <td className="font-mono text-xs">{(p.paymentId||'—').slice(0,14)}</td>
                          <td>{p.userId?.name||'—'}</td><td>{p.hotelId?.name||'—'}</td>
                          <td>{p.bookingId?.originalPrice > 0 ? `₹${p.bookingId.originalPrice.toLocaleString('en-IN')}` : `₹${p.amount?.toLocaleString('en-IN')}`}</td>
                          <td className="text-red-500">{p.bookingId?.discountApplied > 0 ? `-₹${p.bookingId.discountApplied.toLocaleString('en-IN')}` : '—'}</td>
                          <td className="font-semibold">₹{p.amount?.toLocaleString('en-IN')}</td>
                          <td>{l ? `₹${l.commissionAmount?.toLocaleString('en-IN')}` : '—'}</td>
                          <td className="capitalize">{p.method}</td>
                          <td><span className={`badge ${statusBadge(p.status)}`}>
                            {p.status === 'partial_refund' ? `Partial Refund (₹${p.refundAmount?.toLocaleString('en-IN')})` : p.status === 'refunded' ? `Refunded${p.refundAmount > 0 ? ` (₹${p.refundAmount?.toLocaleString('en-IN')})` : ''}` : p.status}
                          </span></td>
                          <td>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      );
                      })}
                    </tbody>
                  </table>
                )}
              </>
            )}

            {tab === 'ledger' && (
              ledger.length === 0 ? <p className="p-5 text-slate-400 text-sm">No ledger entries.</p> : (
                <table className="table-auto w-full">
                  <thead><tr><th>Hotel</th><th>Partner</th><th>User</th><th>Original</th><th>Discount</th><th>Final</th><th>Commission</th><th>Hotel Earnings</th><th>Status</th></tr></thead>
                  <tbody>
                    {ledger.map(l => (
                      <tr key={l._id}>
                        <td>{l.hotelId?.name||'—'}</td><td>{l.partnerId?.name||'—'}</td><td>{l.userId?.name||'—'}</td>
                        <td>₹{(l.originalPrice||l.totalAmount)?.toLocaleString('en-IN')}</td>
                        <td className="text-red-600">{l.discountAmount > 0 ? `-₹${l.discountAmount?.toLocaleString('en-IN')}` : '—'}</td>
                        <td className="font-semibold">₹{(l.finalPaidAmount||l.totalAmount)?.toLocaleString('en-IN')}</td>
                        <td>₹{l.commissionAmount?.toLocaleString('en-IN')}</td>
                        <td className="text-emerald-600 font-semibold">₹{l.hotelEarnings?.toLocaleString('en-IN')}</td>
                        <td><span className={`badge capitalize ${statusBadge(l.paymentStatus)}`}>{l.paymentStatus}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}

            {tab === 'payouts' && (
              pending.length === 0 ? <p className="p-5 text-slate-400 text-sm">No pending payouts.</p> : (
                <div className="p-5 space-y-4">
                  {pending.map(p => {
                    const selectedDate = payoutDates[p.partnerId];
                    const partialAmount = calculatedPayouts[p.partnerId];
                    const overallTotal = p.totalEarnings || 0;
                    
                    return (
                    <div key={p.partnerId} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div>
                        <p className="font-semibold text-slate-800">{p.partnerName}</p>
                        <p className="text-xs text-slate-400">{p.partnerEmail} · {p.bookingCount} bookings</p>
                        <div className="mt-2 flex items-center gap-4">
                          {selectedDate && partialAmount !== undefined ? (
                            <>
                              <div>
                                <p className="text-xs text-slate-500">Till {new Date(selectedDate).toLocaleDateString('en-IN')}</p>
                                <p className="text-lg font-bold text-blue-600">₹{partialAmount.toLocaleString('en-IN')}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-500">Overall Total</p>
                                <p className="text-lg font-bold text-emerald-600">₹{overallTotal.toLocaleString('en-IN')}</p>
                              </div>
                            </>
                          ) : (
                            <div>
                              <p className="text-xs text-slate-500">Total Pending</p>
                              <p className="text-lg font-bold text-emerald-600">₹{overallTotal.toLocaleString('en-IN')}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <input type="date" className="input py-1.5 text-sm w-40" value={payoutDates[p.partnerId] || ''} onChange={e => handleDateChange(p.partnerId, e.target.value)} />
                        <button className="btn btn-primary" disabled={processing === p.partnerId} onClick={() => handleProcessPayout(p.partnerId)}>{processing === p.partnerId ? 'Processing...' : 'Process Payout'}</button>
                      </div>
                    </div>
                  )})}
                </div>
              )
            )}

            {tab === 'history' && (
              allPayouts.length === 0 ? <p className="p-5 text-slate-400 text-sm">No payout history.</p> : (
                <table className="table-auto w-full">
                  <thead><tr><th>Partner</th><th>Month</th><th>Amount</th><th>Bank</th><th>Date</th></tr></thead>
                  <tbody>
                    {allPayouts.map(p => (
                      <tr key={p._id}>
                        <td>{p.partnerId?.name||'—'}</td>
                        <td>{MONTHS[p.month]} {p.year}</td>
                        <td className="font-semibold">₹{p.totalEarnings?.toLocaleString('en-IN')}</td>
                        <td>{p.bankDetails?.bankName||'—'}</td>
                        <td>{p.paidAt ? new Date(p.paidAt).toLocaleDateString('en-IN') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}

            {tab === 'report' && (
              monthlyReport.length === 0 ? <p className="p-5 text-slate-400 text-sm">No report data.</p> : (
                <table className="table-auto w-full">
                  <thead><tr><th>Month</th><th>Bookings</th><th>Gross</th><th>Discount</th><th>Net</th><th>Commission</th><th>Hotel Share</th><th>Platform Profit</th></tr></thead>
                  <tbody>
                    {monthlyReport.map(r => (
                      <tr key={`${r._id.year}-${r._id.month}`}>
                        <td className="font-medium">{MONTHS[r._id.month]} {r._id.year}</td>
                        <td>{r.bookingCount||0}</td>
                        <td>₹{(r.totalOriginal||r.totalRevenue||0).toLocaleString('en-IN')}</td>
                        <td className="text-red-600">₹{(r.totalDiscount||0).toLocaleString('en-IN')}</td>
                        <td className="font-semibold">₹{(r.totalFinalPaid||r.totalRevenue||0).toLocaleString('en-IN')}</td>
                        <td>₹{r.totalCommission?.toLocaleString('en-IN')}</td>
                        <td>₹{r.totalHotelEarnings?.toLocaleString('en-IN')}</td>
                        <td className={r.totalPlatformRev < 0 ? 'text-red-600 font-semibold' : 'text-emerald-600 font-semibold'}>{r.totalPlatformRev < 0 ? '−' : ''}₹{Math.abs(r.totalPlatformRev||0).toLocaleString('en-IN')}</td>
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
export default AdminPayments;
