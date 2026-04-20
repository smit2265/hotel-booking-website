import { useState } from 'react';
import adminService from '../../services/adminService';
import { FiDownload, FiFileText } from 'react-icons/fi/index.js';

const AdminReports = () => {
  const [loading, setLoading] = useState(null);
  const [filters, setFilters] = useState({ startDate:'', endDate:'', status:'all', role:'all', isApproved:'' });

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
      let response;
      if (reportType === 'bookings') {
        if (filters.status !== 'all') params.status = filters.status;
        response = await adminService.downloadBookingsReport(params);
      } else if (reportType === 'hotels') {
        const p = {};
        if (filters.isApproved !== '') p.isApproved = filters.isApproved;
        response = await adminService.downloadHotelsReport(p);
      } else if (reportType === 'users') {
        const p = {};
        if (filters.role !== 'all') p.role = filters.role;
        response = await adminService.downloadUsersReport(p);
      } else if (reportType === 'revenue') {
        if (filters.status !== 'all') params.status = filters.status;
        response = await adminService.downloadRevenueReport(params);
      }
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a'); a.href = url; a.download = `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`; document.body.appendChild(a); a.click(); a.remove(); window.URL.revokeObjectURL(url);
    } catch (err) { alert(err.response?.data?.message || 'Failed to download'); }
    finally { setLoading(null); }
  };

  const reports = [
    { id: 'bookings', title: 'Bookings Report', desc: 'All booking records with hotel and guest details', color: 'bg-blue-50 text-blue-600' },
    { id: 'hotels',   title: 'Hotels Report',   desc: 'All hotel listings with owner and approval status', color: 'bg-emerald-50 text-emerald-600' },
    { id: 'users',    title: 'Users Report',     desc: 'All registered users and partners', color: 'bg-violet-50 text-violet-600' },
    { id: 'revenue',  title: 'Revenue Report',   desc: 'Monthly revenue, commission and payout breakdown', color: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">Reports</h2><p className="page-subtitle">Download CSV reports for analysis</p></div>

      {/* Filters */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-semibold text-slate-700">Filters <span className="text-xs font-normal text-slate-400">(optional — defaults to current month)</span></p>
          {(filters.startDate || filters.endDate || filters.status !== 'all' || filters.role !== 'all' || filters.isApproved !== '') && (
            <button className="text-xs text-red-500 hover:underline" onClick={() => setFilters({ startDate:'', endDate:'', status:'all', role:'all', isApproved:'' })}>Clear filters</button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div><label className="label">Start Date</label><input type="date" className="input" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} /></div>
          <div><label className="label">End Date</label><input type="date" className="input" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} /></div>
          <div><label className="label">Booking Status</label>
            <select className="input" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
              <option value="all">All</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="completed">Completed</option>
            </select>
          </div>
          <div><label className="label">User Role</label>
            <select className="input" value={filters.role} onChange={e => setFilters({ ...filters, role: e.target.value })}>
              <option value="all">All</option><option value="user">User</option><option value="partner">Partner</option>
            </select>
          </div>
          <div><label className="label">Hotel Status</label>
            <select className="input" value={filters.isApproved} onChange={e => setFilters({ ...filters, isApproved: e.target.value })}>
              <option value="">All</option><option value="true">Approved</option><option value="false">Pending</option>
            </select>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-3">💡 Tip: Leave dates empty to download ALL records. Select a date to filter by that specific date.</p>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reports.map(r => (
          <div key={r.id} className="card p-6 hover:-translate-y-0.5 transition-all duration-200">
            <div className={`w-12 h-12 ${r.color} rounded-2xl flex items-center justify-center mb-4`}>
              <FiFileText size={22} />
            </div>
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
export default AdminReports;
