import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEdit, FiTrash2, FiPlus, FiEye, FiMapPin, FiStar } from 'react-icons/fi';
import { hotelService } from '../../services/hotelService';
import useKeyboard from '../../hooks/useKeyboard';

const resolveImg = (img) => {
  const def = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400';
  if (!img) return def;
  if (img.startsWith('http') || img.startsWith('blob:')) return img;
  return img.startsWith('/') ? img : '/' + img;
};

const PartnerHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, hotelId: null });

  useEffect(() => {
    fetchHotels();
  }, []);

  useKeyboard({
    Escape: () => setDeleteModal({ show: false, hotelId: null }),
    Enter: () => { if (deleteModal.show) handleDelete(); }
  }, deleteModal.show);

  const fetchHotels = async () => {
    try {
      const response = await hotelService.getPartnerHotels();
      console.log('API Response:', response);
      setHotels(response.hotels || []);
    } catch (error) {
      console.error('Error fetching hotels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await hotelService.deleteHotel(deleteModal.hotelId);
      setHotels(hotels.filter(h => h._id !== deleteModal.hotelId));
      setDeleteModal({ show: false, hotelId: null });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete hotel');
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 text-white shadow-xl">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">My Hotels</h1>
              <p className="text-primary-100">Manage your hotel listings</p>
            </div>
            <Link to="/partner/add-hotel" className="bg-white text-primary-600 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all">
              <FiPlus className="inline mr-2" /> Add Hotel
            </Link>
          </div>
        </div>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl h-80 animate-pulse"></div>
          ))}
        </div>
      ) : hotels.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotels.map((hotel, index) => (
            <motion.div
              key={hotel._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-lg overflow-hidden group"
            >
              <div className="h-48 overflow-hidden">
                <img
                  src={resolveImg(hotel.images?.[0])}
                  alt={hotel.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg text-gray-800 mb-1">{hotel.name}</h3>
                <p className="text-gray-500 text-sm flex items-center gap-1 mb-2">
                  <FiMapPin className="text-xs" />
                  {hotel.mapLink ? (
                    <a 
                      href={hotel.mapLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      View on Map
                    </a>
                  ) : (
                    hotel.city && hotel.state ? `${hotel.city}, ${hotel.state}` : hotel.location
                  )}
                </p>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg font-bold text-primary-600">
                    {hotel.pricePerNight > 0 
                      ? `Starting from ₹${hotel.pricePerNight.toLocaleString('en-IN')}/night` 
                      : 'Add rooms to set price'}
                  </span>
                  <div className="flex items-center gap-1">
                    <FiStar className="text-yellow-500 fill-current" />
                    <span className="text-sm font-medium">{hotel.rating?.toFixed(1) || '0.0'}</span>
                  </div>
                  <span className="text-gray-300">|</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${hotel.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {hotel.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/hotels/${hotel._id}`}
                    className="flex-1 text-center py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                  >
                    <FiEye className="inline mr-1" /> View
                  </Link>
                  <Link
                    to={`/partner/rooms/${hotel._id}`}
                    className="flex-1 text-center py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    title="Manage Rooms"
                  >
                    Rooms
                  </Link>
                  <Link
                    to={`/partner/edit-hotel/${hotel._id}`}
                    className="flex-1 text-center py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
                  >
                    <FiEdit className="inline mr-1" /> Edit
                  </Link>
                  <button
                    onClick={() => setDeleteModal({ show: true, hotelId: hotel._id })}
                    className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors text-sm"
                    title="Delete Hotel"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <FiPlus className="mx-auto text-4xl text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">No Hotels Yet</h3>
          <p className="text-gray-500 mb-4">Start by adding your first hotel</p>
          <Link to="/partner/add-hotel" className="btn btn-primary">Add Hotel</Link>
        </div>
      )}

      {deleteModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Delete Hotel</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to delete this hotel? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button
                onClick={() => setDeleteModal({ show: false, hotelId: null })}
                className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerHotels;
