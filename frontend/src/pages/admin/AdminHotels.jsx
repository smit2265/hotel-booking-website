import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiStar, FiCheck, FiX, FiTrash2, FiEye, FiDollarSign, FiUser, FiImage, FiList, FiAlertTriangle, FiEdit } from 'react-icons/fi';
import adminService from '../../services/adminService';
import useKeyboard from '../../hooks/useKeyboard';

const resolveImg = (img) => {
  const def = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500';
  if (!img) return def;
  if (img.startsWith('http') || img.startsWith('blob:')) return img;
  return img.startsWith('/') ? img : '/' + img;
};

const AdminHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [actionModal, setActionModal] = useState({ show: false, type: '', hotelId: null });
  const [detailsModal, setDetailsModal] = useState({ show: false, hotel: null });
  const [warningModal, setWarningModal] = useState({ show: false, hotel: null, reasons: [], deadline: '3 days' });
  const navigate = useNavigate();

  const closeActionModal = () => setActionModal({ show: false, type: '', hotelId: null });
  const closeDetailsModal = () => setDetailsModal({ show: false, hotel: null });
  const closeWarningModal = () => setWarningModal({ show: false, hotel: null, reasons: [], deadline: '3 days' });

  useKeyboard({
    Escape: () => { closeActionModal(); closeDetailsModal(); closeWarningModal(); },
    Enter: () => {
      if (!actionModal.show) return;
      if (actionModal.type === 'approve') handleApprove();
      else if (actionModal.type === 'delete') handleDelete();
    }
  }, actionModal.show || detailsModal.show || warningModal.show);

  useEffect(() => { fetchHotels(); }, []);

  const fetchHotels = async () => {
    try {
      const response = await adminService.getAllHotels();
      setHotels(response.hotels || []);
    } catch (error) {
      console.error('Error fetching hotels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await adminService.approveHotel(actionModal.hotelId);
      setHotels(hotels.map(h => h._id === actionModal.hotelId ? { ...h, isApproved: true } : h));
      closeActionModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to approve hotel');
    }
  };

  const handleDelete = async () => {
    try {
      await adminService.deleteHotel(actionModal.hotelId);
      setHotels(hotels.filter(h => h._id !== actionModal.hotelId));
      closeActionModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete hotel');
    }
  };

  const handleSendWarning = async () => {
    if (warningModal.reasons.length === 0) { alert('Please select at least one reason'); return; }
    try {
      await adminService.sendWarning(warningModal.hotel._id, warningModal.reasons, warningModal.deadline);
      closeWarningModal();
      alert('Warning email sent successfully');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send warning');
    }
  };

  const warningReasons = [
    { id: 'incorrect-information', label: 'Incorrect or misleading hotel information' },
    { id: 'poor-service', label: 'Poor customer service reported by guests' },
    { id: 'pricing-issues', label: 'Pricing discrepancies or unexpected charges' },
    { id: 'no-show', label: 'Failure to honor confirmed bookings' },
    { id: 'fake-reviews', label: 'Suspicious or fake reviews detected' },
    { id: 'violation-of-terms', label: 'Violation of platform terms and conditions' },
    { id: 'inappropriate-content', label: 'Inappropriate content in hotel listing' },
    { id: 'unresponsive', label: 'Unresponsive to guest inquiries or complaints' }
  ];

  const filteredHotels = hotels.filter(hotel => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !hotel.isApproved;
    if (filter === 'approved') return hotel.isApproved;
    return true;
  });

  const stats = {
    total: hotels.length,
    approved: hotels.filter(h => h.isApproved).length,
    pending: hotels.filter(h => !h.isApproved).length,
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Manage Hotels</h1>
        <p className="text-gray-600">Approve and manage hotel listings</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[{ label: 'Total Hotels', value: stats.total }, { label: 'Approved', value: stats.approved }, { label: 'Pending', value: stats.pending }].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl shadow-lg p-4 text-center">
            <p className="text-2xl font-bold text-primary-600">{stat.value}</p>
            <p className="text-gray-500 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['all', 'approved', 'pending'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg capitalize transition-colors ${filter === f ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-primary-50'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Hotels Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="bg-white rounded-xl h-80 animate-pulse" />)}
        </div>
      ) : filteredHotels.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel, index) => (
            <motion.div key={hotel._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }} className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="h-48 relative">
                <img src={resolveImg(hotel.images?.[0])} alt={hotel.name} className="w-full h-full object-cover" />
                {!hotel.isApproved && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 text-xs rounded">Pending Approval</div>
                )}
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-lg">{hotel.name}</h3>
                  <div className="flex items-center bg-primary-50 px-2 py-1 rounded">
                    <FiStar className="text-yellow-500 mr-1" size={14} />
                    <span className="text-sm">{hotel.rating?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
                <div className="flex items-center text-gray-500 text-sm mb-1">
                  <FiMapPin className="mr-1" />
                  {hotel.city && hotel.state ? `${hotel.city}, ${hotel.state}` : hotel.location}
                </div>
                <div className="text-xs text-gray-400 mb-2 line-clamp-2">{hotel.address || 'No address provided'}</div>
                <div className="flex justify-between items-center pt-3 border-t">
                  <span className="text-xl font-bold text-primary-600">₹{hotel.pricePerNight}/night</span>
                  <div className="flex gap-2">
                    <button onClick={() => setDetailsModal({ show: true, hotel })} className="p-2 bg-blue-50 rounded-lg hover:bg-blue-100" title="View">
                      <FiEye className="text-blue-600" />
                    </button>
                    {hotel.isApproved ? (
                      <button onClick={() => navigate(`/admin/edit-hotel/${hotel._id}`)} className="p-2 bg-blue-50 rounded-lg hover:bg-blue-100" title="Edit">
                        <FiEdit className="text-blue-600" />
                      </button>
                    ) : (
                      <button onClick={() => setActionModal({ show: true, type: 'approve', hotelId: hotel._id })} className="p-2 bg-green-50 rounded-lg hover:bg-green-100" title="Approve">
                        <FiCheck className="text-green-600" />
                      </button>
                    )}
                    <button onClick={() => setActionModal({ show: true, type: 'delete', hotelId: hotel._id })} className="p-2 bg-red-50 rounded-lg hover:bg-red-100" title="Delete">
                      <FiTrash2 className="text-red-600" />
                    </button>
                    <button onClick={() => navigate(`/admin/rooms/${hotel._id}`)} className="p-2 bg-blue-50 rounded-lg hover:bg-blue-100" title="Manage Rooms">
                      <FiList className="text-blue-600" />
                    </button>
                    <button onClick={() => setWarningModal({ show: true, hotel, reasons: [], deadline: '3 days' })} className="p-2 bg-yellow-50 rounded-lg hover:bg-yellow-100" title="Send Warning">
                      <FiAlertTriangle className="text-yellow-600" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <FiMapPin className="mx-auto text-4xl text-gray-300 mb-4" />
          <p className="text-gray-500">No hotels found</p>
        </div>
      )}

      {/* Action Modal */}
      {actionModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">
              {actionModal.type === 'approve' ? 'Approve Hotel?' : 'Delete Hotel?'}
            </h3>
            <p className="text-gray-600 mb-6">
              {actionModal.type === 'approve' ? 'This hotel will be visible to all users.' : 'Are you sure? This action cannot be undone.'}
            </p>
            <div className="flex gap-4">
              <button onClick={() => actionModal.type === 'approve' ? handleApprove() : handleDelete()}
                className={`btn flex-1 ${actionModal.type === 'delete' ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-green-500 text-white hover:bg-green-600'}`}>
                Yes, {actionModal.type === 'approve' ? 'Approve' : 'Delete'}
              </button>
              <button onClick={closeActionModal} className="btn btn-outline flex-1">Cancel</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Hotel Details Modal */}
      <AnimatePresence>
        {detailsModal.show && detailsModal.hotel && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={closeDetailsModal}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}>
              <div className="h-64 relative">
                <img src={resolveImg(detailsModal.hotel.images?.[0])} alt={detailsModal.hotel.name} className="w-full h-full object-cover" />
                <button onClick={closeDetailsModal} className="absolute top-4 right-4 bg-white/90 p-2 rounded-full hover:bg-white">
                  <FiX className="text-gray-600" />
                </button>
                {!detailsModal.hotel.isApproved && (
                  <div className="absolute top-4 left-4 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-medium">Pending Approval</div>
                )}
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">{detailsModal.hotel.name}</h2>
                    <div className="flex items-center text-gray-500 mt-1"><FiMapPin className="mr-1" />{detailsModal.hotel.location}</div>
                    {detailsModal.hotel.address && <div className="text-sm text-gray-400 mt-1">{detailsModal.hotel.address}</div>}
                  </div>
                  <div className="flex items-center bg-primary-50 px-3 py-1 rounded-lg">
                    <FiStar className="text-yellow-500 mr-1" />
                    <span className="font-semibold">{detailsModal.hotel.rating?.toFixed(1) || '0.0'}</span>
                    <span className="text-gray-500 text-sm ml-1">({detailsModal.hotel.reviewCount || 0} reviews)</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-green-50 p-4 rounded-xl">
                    <div className="flex items-center text-green-600 mb-1"><FiDollarSign className="mr-1" /><span className="font-medium">Price per Night</span></div>
                    <p className="text-2xl font-bold text-green-700">₹{detailsModal.hotel.pricePerNight}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-xl">
                    <div className="flex items-center text-blue-600 mb-1"><FiUser className="mr-1" /><span className="font-medium">Hotel Owner</span></div>
                    <p className="text-lg font-semibold text-blue-700">{detailsModal.hotel.ownerId?.name || 'N/A'}</p>
                    <p className="text-sm text-blue-600">{detailsModal.hotel.ownerId?.email || ''}</p>
                  </div>
                </div>
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center"><FiList className="mr-2" />Description</h3>
                  <p className="text-gray-600">{detailsModal.hotel.description}</p>
                </div>
                {detailsModal.hotel.amenities?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-800 mb-2 flex items-center"><FiList className="mr-2" />Amenities</h3>
                    <div className="flex flex-wrap gap-2">
                      {detailsModal.hotel.amenities.map((a, i) => <span key={i} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">{a}</span>)}
                    </div>
                  </div>
                )}
                {detailsModal.hotel.images?.length > 1 && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-800 mb-2 flex items-center"><FiImage className="mr-2" />More Images</h3>
                    <div className="flex gap-2 overflow-x-auto">
                      {detailsModal.hotel.images.slice(1, 5).map((img, i) => (
                        <img key={i} src={resolveImg(img)} alt={`Hotel ${i+2}`} className="w-24 h-24 object-cover rounded-lg flex-shrink-0" />
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex gap-4 pt-4 border-t">
                  {!detailsModal.hotel.isApproved && (
                    <button onClick={() => { closeDetailsModal(); setActionModal({ show: true, type: 'approve', hotelId: detailsModal.hotel._id }); }}
                      className="flex-1 bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                      <FiCheck /> Approve Hotel
                    </button>
                  )}
                  <button onClick={closeDetailsModal} className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 transition-colors">Close</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warning Modal */}
      {warningModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 w-full max-w-md m-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                <FiAlertTriangle className="text-yellow-600 text-xl" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Send Warning to Partner</h3>
                <p className="text-sm text-gray-500">{warningModal.hotel?.name}</p>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Select Issues</label>
              <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                {warningReasons.map(reason => (
                  <label key={reason.id} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={warningModal.reasons.includes(reason.id)}
                      onChange={e => setWarningModal({ ...warningModal, reasons: e.target.checked ? [...warningModal.reasons, reason.id] : warningModal.reasons.filter(r => r !== reason.id) })}
                      className="w-4 h-4 text-yellow-600 rounded" />
                    <span className="text-sm">{reason.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Deadline to Resolve</label>
              <select value={warningModal.deadline} onChange={e => setWarningModal({ ...warningModal, deadline: e.target.value })} className="input">
                <option value="24 hours">24 hours</option>
                <option value="48 hours">48 hours</option>
                <option value="3 days">3 days</option>
                <option value="7 days">7 days</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={handleSendWarning} className="flex-1 btn bg-yellow-500 text-white hover:bg-yellow-600">Send Warning</button>
              <button onClick={closeWarningModal} className="btn btn-secondary flex-1">Cancel</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminHotels;
