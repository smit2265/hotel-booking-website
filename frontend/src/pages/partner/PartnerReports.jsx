import { useState } from 'react';
import { bookingService } from '../../services/bookingService';
import { FiDownload, FiFileText } from 'react-icons/fi/index.js';

const PartnerReports = () => {
  const [loading, setLoading] = useState(null);
  const [filters, setFilters] = useState({ startDate: '', endDate: '', status: 'all' });

  const defaultMonthRange = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { startDate: start.toISOString().split('T')[0], endDate: end.toISOString().split('T')[0] };
  };

  const handleDownload = async (reportType) => {
    setLoading(reportType);
    try {
      // Use date filters if at least one date is set
      const params = {};
      if (filters.startDate) {
        params.startDate = filters.startDate;
      }
      if (filters.endDate) {
        params.endDate = filters.endDate;
      }
      // If no dates set, no date filter - shows all records
      if (filters.status !== 'all') params.status = filters.status;
      const response = reportType === 'bookings'
        ? await bookingService.downloadPartnerBookingsReport(params)
        : await bookingService.downloadPartnerRevenueReport(params);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a'); a.href = url; a.download = `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`; document.body.appendChild(a); a.click(); a.remove(); window.URL.revokeObjectURL(url);
    } catch (err) { alert(err.response?.data?.message || 'Failed to download'); }
    finally { setLoading(null); }
  };

  const reports = [
    { id: 'bookings', title: 'Bookings Report',          desc: 'All your bookings with guest details and status', color: 'bg-blue-50 text-blue-600' },
    { id: 'revenue',  title: 'Revenue & Earnings Report', desc: 'Revenue, commission breakdown and your net earnings per booking', color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">Reports</h2><p className="page-subtitle">Download your business reports as CSV</p></div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-semibold text-slate-700">Filters <span className="text-xs font-normal text-slate-400">(optional — defaults to current month)</span></p>
          {(filters.startDate || filters.endDate || filters.status !== 'all') && (
            <button className="text-xs text-red-500 hover:underline" onClick={() => setFilters({ startDate: '', endDate: '', status: 'all' })}>Clear filters</button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className="label">Start Date</label><input type="date" className="input" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} /></div>
          <div><label className="label">End Date</label><input type="date" className="input" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} /></div>
          <div><label className="label">Booking Status</label>
            <select className="input" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
              <option value="all">All</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="completed">Completed</option>
            </select>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-3">💡 Tip: Leave dates empty to download ALL records. Select a date to filter by that specific date.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {reports.map(r => (
          <div key={r.id} className="card p-6 hover:-translate-y-0.5 transition-all duration-200">
            <div className={`w-12 h-12 ${r.color} rounded-2xl flex items-center justify-center mb-4`}><FiFileText size={22} /></div>
            <h3 className="font-semibold text-slate-800 mb-1">{r.title}</h3>
            <p className="text-slate-500 text-sm mb-5">{r.desc}</p>
            <button className="btn btn-primary w-full gap-2" disabled={loading === r.id} onClick={() => handleDownload(r.id)}>
              {loading === r.id ? 'Downloading...' : <><FiDownload size={14} /> Download CSV</>}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
export default PartnerReports;
