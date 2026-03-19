import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiHeart, FiMapPin, FiStar, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import favoritesService from '../../services/favoritesService';
import HotelCard from '../../components/HotelCard';

const UserFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await favoritesService.getFavorites();
      setFavorites(response.favorites || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (hotelId) => {
    try {
      await favoritesService.removeFavorite(hotelId);
      setFavorites(favorites.filter(h => h._id !== hotelId));
    } catch (error) {
      console.error('Error removing favorite:', error);
      alert('Failed to remove from favorites');
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Favorites</h1>
        <p className="text-gray-600">Hotels you've saved for later</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-4 text-center">
          <div className="flex items-center justify-center text-primary-600 mb-2">
            <FiHeart className="mr-2" size={24} />
            <span className="text-2xl font-bold">{favorites.length}</span>
          </div>
          <p className="text-gray-500 text-sm">Saved Hotels</p>
        </div>
      </div>

      {/* Favorites Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white rounded-xl h-80 animate-pulse"></div>
          ))}
        </div>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((hotel, index) => (
            <motion.div
              key={hotel._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-lg overflow-hidden relative"
            >
              {/* Remove Button */}
              <button
                onClick={() => handleRemoveFavorite(hotel._id)}
                className="absolute top-2 right-2 z-10 bg-white/90 p-2 rounded-full shadow-md hover:bg-red-50 transition-colors"
                title="Remove from favorites"
              >
                <FiTrash2 className="text-red-500" />
              </button>

              {/* Hotel Image */}
              <div className="h-48 relative">
                <img
                  src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500'}
                  alt={hotel.name}
                  className="w-full h-full object-cover"
                />
                {!hotel.isApproved && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 text-xs rounded">
                    Pending Approval
                  </div>
                )}
              </div>

              {/* Hotel Details */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-lg">{hotel.name}</h3>
                  <div className="flex items-center bg-primary-50 px-2 py-1 rounded">
                    <FiStar className="text-yellow-500 mr-1" size={14} />
                    <span className="text-sm">{hotel.rating?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
                <div className="flex items-center text-gray-500 text-sm mb-3">
                  <FiMapPin className="mr-1" />
                  {hotel.location}
                </div>
                <div className="flex justify-between items-center pt-3 border-t">
                  <span className="text-xl font-bold text-primary-600">₹{hotel.pricePerNight}/night</span>
                  <Link
                    to={`/hotels/${hotel._id}`}
                    className="btn btn-primary text-sm"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <FiHeart className="mx-auto text-4xl text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No favorites yet</h3>
          <p className="text-gray-500 mb-4">Start exploring hotels and save your favorites!</p>
          <Link to="/hotels" className="btn btn-primary">
            Browse Hotels
          </Link>
        </div>
      )}
    </div>
  );
};

export default UserFavorites;

