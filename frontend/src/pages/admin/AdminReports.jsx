import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiDownload, FiFileText, FiUsers, FiHome, FiCalendar, FiDollarSign } from 'react-icons/fi';
import adminService from '../../services/adminService';

const AdminReports = () => {
  const [loading, setLoading] = useState(null);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    status: 'all',
    role: 'all',
    isApproved: ''
  });

  const handleDownload = async (reportType) => {
    setLoading(reportType);
    try {
      let response;
      const params = {};

      // Add filters based on report type
      if (filters.startDate && filters.endDate) {
        params.startDate = filters.startDate;
        params.endDate = filters.endDate;
      }

      switch (reportType) {
        case 'bookings':
          if (filters.status !== 'all') params.status = filters.status;
          response = await adminService.downloadBookingsReport(params);
          break;
        case 'hotels':
          if (filters.isApproved !== '') params.isApproved = filters.isApproved;
          response = await adminService.downloadHotelsReport(params);
          break;
        case 'users':
          if (filters.role !== 'all') params.role = filters.role;
          response = await adminService.downloadUsersReport(params);
          break;
        case 'revenue':
          response = await adminService.downloadRevenueReport(params);
          break;
        default:
          return;
      }

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const fileName = `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      alert(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report downloaded successfully!`);
    } catch (error) {
      console.error('Error downloading report:', error);
      alert(error.response?.data?.message || 'Failed to download report');
    } finally {
      setLoading(null);
    }
  };

  const reports = [
    {
      id: 'bookings',
      title: 'Bookings Report',
      description: 'Download all bookings with details including hotel, guest info, dates, and status',
      icon: FiCalendar,
      color: 'bg-blue-500'
    },
    {
      id: 'hotels',
      title: 'Hotels Report',
      description: 'Download all hotels with owner info, location, ratings, and approval status',
      icon: FiHome,
      color: 'bg-green-500'
    },
    {
      id: 'users',
      title: 'Users Report',
      description: 'Download all users and partners with their account details and status',
      icon: FiUsers,
      color: 'bg-purple-500'
    },
    {
      id: 'revenue',
      title: 'Revenue Report',
      description: 'Download revenue statistics including total earnings and booking details',
      icon: FiDollarSign,
      color: 'bg-yellow-500'
    }
  ];

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Reports</h1>
        <p className="text-gray-600">Generate and download reports</p>
      </motion.div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Filters (Optional)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Booking Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">User Role</label>
            <select
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Roles</option>
              <option value="user">User</option>
              <option value="partner">Partner</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hotel Approval</label>
            <select
              value={filters.isApproved}
              onChange={(e) => setFilters({ ...filters, isApproved: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">All Hotels</option>
              <option value="true">Approved</option>
              <option value="false">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report, index) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className={`${report.color} p-3 rounded-lg`}>
                  <report.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{report.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{report.description}</p>
                </div>
              </div>
            </div>
            <button
              onClick={() => handleDownload(report.id)}
              disabled={loading === report.id}
              className={`mt-4 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-white font-medium transition-colors ${
                loading === report.id
                  ? 'bg-gray-400 cursor-not-allowed'
                  : `${report.color} hover:opacity-90`
              }`}
            >
              {loading === report.id ? (
                <>
                  <FiFileText className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FiDownload />
                  Download CSV
                </>
              )}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AdminReports;
