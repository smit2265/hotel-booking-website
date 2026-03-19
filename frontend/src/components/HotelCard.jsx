import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMapPin, FiStar, FiHeart } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import favoritesService from '../services/favoritesService';

const HotelCard = ({ hotel, index = 0 }) => {
  const defaultImage = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600';
  const getImageSrc = (img) => {
    if (!img) return defaultImage;
    if (img.startsWith('http') || img.startsWith('blob:')) return img;
    return img.startsWith('/') ? img : '/' + img;
  };
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (user?.role === 'user') {
      favoritesService.checkFavorite(hotel._id)
        .then(r => setIsFavorite(r.isFavorite))
        .catch(() => {});
    }
  }, [user, hotel._id]);

  const handleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { alert('Please login to add favorites'); return; }
    if (user.role !== 'user') return;
    setFavLoading(true);
    try {
      if (isFavorite) {
        await favoritesService.removeFavorite(hotel._id);
        setIsFavorite(false);
      } else {
        await favoritesService.addFavorite(hotel._id);
        setIsFavorite(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update favorites');
    } finally {
      setFavLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <Link to={`/hotels/${hotel._id}`}>
        <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-gray-200 transition-all duration-300">
          {/* Image */}
          <div className="relative h-52 overflow-hidden bg-gray-100">
            {!imgLoaded && <div className="absolute inset-0 shimmer" />}
            <img
              src={getImageSrc(hotel.images?.[0])}
              alt={hotel.name}
              className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImgLoaded(true)}
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Favorite */}
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={handleFav}
              disabled={favLoading}
              className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${
                isFavorite ? 'bg-red-500' : 'bg-white/90 hover:bg-white'
              }`}
            >
              <FiHeart className={`text-sm ${isFavorite ? 'text-white fill-white' : 'text-gray-500'}`} />
            </motion.button>

            {/* Rating badge */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm">
              <FiStar className="text-amber-400 fill-amber-400 text-xs" />
              <span className="text-xs font-bold text-gray-800">{hotel.rating?.toFixed(1) || '0.0'}</span>
            </div>

            {!hotel.isApproved && (
              <div className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                Pending
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            <h3 className="font-bold text-gray-900 text-base leading-tight line-clamp-1 group-hover:text-indigo-600 transition-colors mb-1">
              {hotel.name}
            </h3>
            <div className="flex items-center gap-1 text-gray-400 text-sm mb-3">
              <FiMapPin size={12} className="flex-shrink-0" />
              <span className="line-clamp-1">{hotel.city && hotel.state ? `${hotel.city}, ${hotel.state}` : hotel.location}</span>
            </div>

            {/* Amenities */}
            {hotel.amenities?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {hotel.amenities.slice(0, 3).map((a, i) => (
                  <span key={i} className="text-xs bg-slate-50 text-gray-500 border border-gray-100 px-2 py-0.5 rounded-lg">{a}</span>
                ))}
                {hotel.amenities.length > 3 && (
                  <span className="text-xs text-gray-400">+{hotel.amenities.length - 3}</span>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
              <div>
                <span className="text-xl font-black text-indigo-600">₹{(hotel.pricePerNight || 0).toLocaleString('en-IN')}</span>
                <span className="text-gray-400 text-xs ml-1">/night</span>
              </div>
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all duration-200">
                View →
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default HotelCard;
