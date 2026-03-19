import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiPhone, FiAlertTriangle, FiCheck, FiTrash2, FiHome, FiX } from 'react-icons/fi';
import adminService from '../../services/adminService';

const AdminPartners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [actionModal, setActionModal] = useState({ show: false, type: '', partnerId: null, partnerName: '' });
  const [hotelsModal, setHotelsModal] = useState({ show: false, partnerId: null, partnerName: '', hotels: [], loading: false });

  useEffect(() => {
    fetchPartners();
  }, []);

  const fetchPartners = async () => {
    try {
      const response = await adminService.getPartners();
      // Partners now include hotels from backend
      setPartners(response.partners || []);
    } catch (error) {
      console.error('Error fetching partners:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPartnerHotels = async (partnerId, partnerName) => {
    const partner = partners.find(p => p._id === partnerId);
    setHotelsModal({ 
      show: true, 
      partnerId, 
      partnerName, 
      hotels: partner?.hotels || [], 
      loading: false 
    });
  };

  const handleBlockPartner = async () => {
    try {
      await adminService.blockPartner(actionModal.partnerId);
      setPartners(partners.map(p => 
        p._id === actionModal.partnerId ? { ...p, isBlocked: true } : p
      ));
      setActionModal({ show: false, type: '', partnerId: null, partnerName: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to block partner');
    }
  };

  const handleUnblockPartner = async () => {
    try {
      await adminService.unblockPartner(actionModal.partnerId);
      setPartners(partners.map(p => 
        p._id === actionModal.partnerId ? { ...p, isBlocked: false } : p
      ));
      setActionModal({ show: false, type: '', partnerId: null, partnerName: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to unblock partner');
    }
  };

  const handleDeletePartner = async () => {
    try {
      await adminService.deleteUser(actionModal.partnerId);
      setPartners(partners.filter(p => p._id !== actionModal.partnerId));
      setActionModal({ show: false, type: '', partnerId: null, partnerName: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete partner');
    }
  };

  const filteredPartners = partners.filter(partner => {
    if (filter === 'all') return true;
    if (filter === 'blocked') return partner.isBlocked;
    if (filter === 'active') return !partner.isBlocked;
    return true;
  });

  return (
    <div className="p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
          <h1 className="text-3xl font-bold mb-2">Partner Management</h1>
          <p className="text-purple-100">Manage hotel partners and their properties</p>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-4 mb-6"
      >
        {['all', 'active', 'blocked'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === f
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 shadow-md'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <div className="ml-auto bg-white px-4 py-2 rounded-lg shadow-md">
          <span className="text-gray-600">Total Partners: </span>
          <span className="font-bold text-purple-600">{partners.length}</span>
        </div>
      </motion.div>

      {/* Partners Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl h-64 animate-pulse shadow-lg"></div>
          ))}
        </div>
      ) : filteredPartners.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPartners.map((partner, index) => (
            <motion.div
              key={partner._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden ${
                partner.isBlocked ? 'opacity-75' : ''
              }`}
            >
              {/* Header */}
              <div className={`h-2 ${partner.isBlocked ? 'bg-red-500' : 'bg-gradient-to-r from-purple-500 to-indigo-500'}`}></div>
              
              <div className="p-6">
                {/* Avatar & Name */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center">
                    <FiUser className="text-2xl text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{partner.name}</h3>
                    <p className="text-sm text-gray-500 capitalize">{partner.role}</p>
                  </div>
                  {partner.isBlocked && (
                    <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs font-medium">
                      Blocked
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiMail className="text-gray-400" />
                    <span className="text-sm truncate">{partner.email}</span>
                  </div>
                  {partner.phone && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <FiPhone className="text-gray-400" />
                      <span className="text-sm">{partner.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiHome className="text-gray-400" />
                    <span className="text-sm">
                      {partner.hotels?.length || 0} Hotels
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  <button
                    onClick={() => fetchPartnerHotels(partner._id, partner.name)}
                    className="flex-1 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors"
                  >
                    View Hotels
                  </button>
                  {partner.isBlocked ? (
                    <button
                      onClick={() => setActionModal({ show: true, type: 'unblock', partnerId: partner._id, partnerName: partner.name })}
                      className="px-3 py-2 bg-green-50 text-green-600 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
                    >
                      <FiCheck />
                    </button>
                  ) : (
                    <button
                      onClick={() => setActionModal({ show: true, type: 'block', partnerId: partner._id, partnerName: partner.name })}
                      className="px-3 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                    >
                      <FiAlertTriangle />
                    </button>
                  )}
                  <button
                    onClick={() => setActionModal({ show: true, type: 'delete', partnerId: partner._id, partnerName: partner.name })}
                    className="px-3 py-2 bg-gray-50 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
          <FiUser className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600">No partners found</h3>
          <p className="text-gray-400">Try changing the filter</p>
        </div>
      )}

      {/* Action Modal */}
      <AnimatePresence>
        {actionModal.show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setActionModal({ show: false, type: '', partnerId: null, partnerName: '' })}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold mb-4">
                {actionModal.type === 'block' && 'Block Partner'}
                {actionModal.type === 'unblock' && 'Unblock Partner'}
                {actionModal.type === 'delete' && 'Delete Partner'}
              </h3>
              <p className="text-gray-600 mb-6">
                {actionModal.type === 'block' && `Are you sure you want to block ${actionModal.partnerName}? They won't be able to access their account.`}
                {actionModal.type === 'unblock' && `Are you sure you want to unblock ${actionModal.partnerName}? They will regain access to their account.`}
                {actionModal.type === 'delete' && `Are you sure you want to delete ${actionModal.partnerName}? This action cannot be undone.`}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setActionModal({ show: false, type: '', partnerId: null, partnerName: '' })}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (actionModal.type === 'block') handleBlockPartner();
                    else if (actionModal.type === 'unblock') handleUnblockPartner();
                    else if (actionModal.type === 'delete') handleDeletePartner();
                  }}
                  className={`flex-1 px-4 py-2 text-white rounded-lg font-medium ${
                    actionModal.type === 'block' ? 'bg-red-500 hover:bg-red-600' :
                    actionModal.type === 'unblock' ? 'bg-green-500 hover:bg-green-600' :
                    'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {actionModal.type === 'block' && 'Block'}
                  {actionModal.type === 'unblock' && 'Unblock'}
                  {actionModal.type === 'delete' && 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hotels Modal */}
      <AnimatePresence>
        {hotelsModal.show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setHotelsModal({ show: false, partnerId: null, partnerName: '', hotels: [], loading: false })}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Hotels by {hotelsModal.partnerName}</h3>
                <button
                  onClick={() => setHotelsModal({ show: false, partnerId: null, partnerName: '', hotels: [], loading: false })}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <FiX />
                </button>
              </div>
              
              {hotelsModal.loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ) : hotelsModal.hotels.length > 0 ? (
                <div className="space-y-3">
                  {hotelsModal.hotels.map((hotel) => (
                    <div key={hotel._id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                        {hotel.images?.[0] && (
                          <img src={hotel.images[0]} alt={hotel.name} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800">{hotel.name}</h4>
                        <p className="text-sm text-gray-500">{hotel.location}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${hotel.isApproved ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                          {hotel.isApproved ? 'Approved' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No hotels found for this partner</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPartners;
