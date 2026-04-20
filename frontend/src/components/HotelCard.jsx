import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import favoritesService from '../services/favoritesService';
import { FiMapPin, FiStar, FiHeart, FiArrowRight } from 'react-icons/fi/index.js';

import { hotelImg, resolveImg as resolveImgUtil } from '../data/hotelImages';

const HotelCard = ({ hotel }) => {
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const fallback = hotelImg(hotel._id);
  const getImageSrc = (img) => resolveImgUtil(img, hotel._id);

  useEffect(() => {
    if (user?.role === 'user') {
      favoritesService.checkFavorite(hotel._id).then(r => setIsFavorite(r.isFavorite)).catch(() => {});
    }
  }, [user, hotel._id]);

  const handleFav = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { alert('Please login to save favorites'); return; }
    if (user.role !== 'user') return;
    try {
      if (isFavorite) { await favoritesService.removeFavorite(hotel._id); setIsFavorite(false); }
      else { await favoritesService.addFavorite(hotel._id); setIsFavorite(true); }
    } catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  return (
    <Link to={`/hotels/${hotel._id}`} className="block group">
      <div className="card-hover h-full flex flex-col">
        {/* Image */}
        <div className="relative h-52 overflow-hidden rounded-t-2xl bg-slate-100">
          {!imgLoaded && <div className="absolute inset-0 shimmer" />}
          <img
            src={imgError ? fallback : getImageSrc(hotel.images?.[0])}
            alt={hotel.name}
            className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImgLoaded(true)}
            onError={() => { setImgError(true); setImgLoaded(true); }}
          />
          {/* Favorite */}
          <button onClick={handleFav}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm ${isFavorite ? 'bg-red-500 text-white' : 'bg-white/90 text-slate-600 hover:bg-white hover:text-red-500'}`}>
            <FiHeart size={16} className={isFavorite ? 'fill-current' : ''} />
          </button>
          {/* Rating badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm">
            <FiStar size={12} className="text-amber-500 fill-current" />
            <span className="text-xs font-semibold text-slate-700">{hotel.rating?.toFixed(1) || '0.0'}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-semibold text-slate-800 text-base leading-snug mb-1 group-hover:text-primary-600 transition-colors line-clamp-1">
            {hotel.name}
          </h3>
          <div className="flex items-center gap-1 text-slate-500 text-sm mb-3">
            <FiMapPin size={13} className="flex-shrink-0" />
            <span className="truncate">{[hotel.address, hotel.city, hotel.state].filter(Boolean).join(', ') || hotel.location}</span>
          </div>
          <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100">
            <div>
              <span className="text-lg font-bold text-slate-800">₹{(hotel.pricePerNight || 0).toLocaleString('en-IN')}</span>
              <span className="text-xs text-slate-400 ml-1">/ night</span>
            </div>
            <div className="flex items-center gap-1 text-primary-600 text-sm font-medium group-hover:gap-2 transition-all">
              View <FiArrowRight size={14} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HotelCard;
