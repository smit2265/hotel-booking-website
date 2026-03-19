import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiPhone, FiAlertTriangle, FiCheck, FiTrash2, FiFileText, FiX } from 'react-icons/fi';
import adminService from '../../services/adminService';
import { bookingService } from '../../services/bookingService';
import useKeyboard from '../../hooks/useKeyboard';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [actionModal, setActionModal] = useState({ show: false, type: '', userId: null });
  const [bookingsModal, setBookingsModal] = useState({ show: false, userId: null, userName: '', bookings: [], loading: false });

  useEffect(() => {
    fetchUsers();
  }, []);

  const closeActionModal = () => setActionModal({ show: false, type: '', userId: null });
  const closeBookingsModal = () => setBookingsModal({ show: false, userId: null, userName: '', bookings: [], loading: false });

  useKeyboard({
    Escape: () => { closeActionModal(); closeBookingsModal(); },
    Enter: () => {
      if (!actionModal.show) return;
      if (actionModal.type === 'block') handleBlockUser();
      else if (actionModal.type === 'unblock') handleUnblockUser();
      else if (actionModal.type === 'delete') handleDeleteUser();
    }
  }, actionModal.show || bookingsModal.show);

  const fetchUsers = async () => {
    try {
      const response = await adminService.getUsers();
      setUsers(response.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async (userId, userName) => {
    setBookingsModal({ show: true, userId, userName, bookings: [], loading: true });
    try {
      const response = await bookingService.getUserBookings(userId);
      setBookingsModal(prev => ({ ...prev, bookings: response.bookings || [], loading: false }));
    } catch (error) {
      console.error('Error fetching user bookings:', error);
      setBookingsModal(prev => ({ ...prev, loading: false }));
    }
  };

  const handleBlockUser = async () => {
    try {
      await adminService.blockUser(actionModal.userId);
      setUsers(users.map(u => 
        u._id === actionModal.userId ? { ...u, isBlocked: true } : u
      ));
      setActionModal({ show: false, type: '', userId: null });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to block user');
    }
  };

  const handleUnblockUser = async () => {
    try {
      await adminService.unblockUser(actionModal.userId);
      setUsers(users.map(u => 
        u._id === actionModal.userId ? { ...u, isBlocked: false } : u
      ));
      setActionModal({ show: false, type: '', userId: null });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to unblock user');
    }
  };

  const handleDeleteUser = async () => {
    try {
      await adminService.deleteUser(actionModal.userId);
      setUsers(users.filter(u => u._id !== actionModal.userId));
      setActionModal({ show: false, type: '', userId: null });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter(user => {
    if (filter === 'all') return true;
    if (filter === 'blocked') return user.isBlocked;
    if (filter === 'partners') return user.role === 'partner';
    return user.role === filter;
  });

  const stats = {
    total: users.length,
    users: users.filter(u => u.role === 'user').length,
    partners: users.filter(u => u.role === 'partner').length,
    blocked: users.filter(u => u.isBlocked).length,
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Manage Users</h1>
        <p className="text-gray-600">View and manage user accounts</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Users', value: stats.total },
          { label: 'Regular Users', value: stats.users },
          { label: 'Partners', value: stats.partners },
          { label: 'Blocked', value: stats.blocked },
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-lg p-4 text-center">
            <p className="text-2xl font-bold text-primary-600">{stat.value}</p>
            <p className="text-gray-500 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['all', 'user', 'partner', 'admin', 'blocked'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg capitalize transition-colors ${
              filter === f
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-600 hover:bg-primary-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-white rounded-xl h-20 animate-pulse"></div>
          ))}
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bookings</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user, index) => (
                  <motion.tr
                    key={user._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-primary-600 font-semibold">
                            {user.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="ml-4">
                          <p className="font-medium text-gray-900">{user.name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs ${
                        user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'partner' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {user.isBlocked ? (
                        <span className="text-red-600 text-sm flex items-center gap-1">
                          <FiAlertTriangle /> Blocked
                        </span>
                      ) : (
                        <span className="text-green-600 text-sm flex items-center gap-1">
                          <FiCheck /> Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => fetchUserBookings(user._id, user.name)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm"
                      >
                        <FiFileText /> View
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {user.isBlocked ? (
                          <button
                            onClick={() => setActionModal({ show: true, type: 'unblock', userId: user._id })}
                            className="p-2 bg-green-50 rounded-lg hover:bg-green-100"
                            title="Unblock"
                          >
                            <FiCheck className="text-green-600" />
                          </button>
                        ) : (
                          <button
                            onClick={() => setActionModal({ show: true, type: 'block', userId: user._id })}
                            className="p-2 bg-yellow-50 rounded-lg hover:bg-yellow-100"
                            title="Block"
                          >
                            <FiAlertTriangle className="text-yellow-600" />
                          </button>
                        )}
                        <button
                          onClick={() => setActionModal({ show: true, type: 'delete', userId: user._id })}
                          className="p-2 bg-red-50 rounded-lg hover:bg-red-100"
                          title="Delete"
                        >
                          <FiTrash2 className="text-red-600" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <FiUser className="mx-auto text-4xl text-gray-300 mb-4" />
          <p className="text-gray-500">No users found</p>
        </div>
      )}

      {/* Action Modal */}
      {actionModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-xl font-semibold mb-4">
              {actionModal.type === 'block' && 'Block User?'}
              {actionModal.type === 'unblock' && 'Unblock User?'}
              {actionModal.type === 'delete' && 'Delete User?'}
            </h3>
            <p className="text-gray-600 mb-6">
              {actionModal.type === 'block' && 'Are you sure you want to block this user? They will not be able to login.'}
              {actionModal.type === 'unblock' && 'Are you sure you want to unblock this user?'}
              {actionModal.type === 'delete' && 'Are you sure you want to delete this user? This action cannot be undone.'}
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  if (actionModal.type === 'block') handleBlockUser();
                  else if (actionModal.type === 'unblock') handleUnblockUser();
                  else handleDeleteUser();
                }}
                className={`btn flex-1 ${
                  actionModal.type === 'delete' ? 'bg-red-500 text-white hover:bg-red-600' :
                  actionModal.type === 'block' ? 'bg-yellow-500 text-white hover:bg-yellow-600' :
                  'bg-green-500 text-white hover:bg-green-600'
                }`}
              >
                Yes, {actionModal.type === 'block' ? 'Block' : actionModal.type === 'unblock' ? 'Unblock' : 'Delete'}
              </button>
              <button
                onClick={() => closeActionModal()}
                className="btn btn-outline flex-1"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* User Bookings Modal */}
      <AnimatePresence>
        {bookingsModal.show && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">
                  Bookings - {bookingsModal.userName}
                </h3>
                <button
                  onClick={closeBookingsModal}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <FiX className="text-xl" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                {bookingsModal.loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  </div>
                ) : bookingsModal.bookings.length > 0 ? (
                  <div className="space-y-3">
                    {bookingsModal.bookings.map((booking) => (
                      <div key={booking._id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold">{booking.hotelId?.name || 'Hotel'}</p>
                            <p className="text-sm text-gray-500">{booking.hotelId?.location}</p>
                            <p className="text-sm mt-1">
                              <span className="font-medium">Room:</span> {booking.roomId?.roomType}
                            </p>
                            <p className="text-sm">
                              <span className="font-medium">Check-in:</span> {new Date(booking.checkIn).toLocaleDateString()}
                              {' | '}
                              <span className="font-medium">Check-out:</span> {new Date(booking.checkOut).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">₹{booking.totalPrice}</p>
                            <span className={`px-2 py-1 rounded text-xs ${
                              booking.bookingStatus === 'confirmed' ? 'bg-green-100 text-green-800' :
                              booking.bookingStatus === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {booking.bookingStatus}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FiFileText className="mx-auto text-4xl mb-2 opacity-30" />
                    <p>No bookings found for this user</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUsers;

