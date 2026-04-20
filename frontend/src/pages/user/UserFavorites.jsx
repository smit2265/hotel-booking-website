import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import favoritesService from '../../services/favoritesService';
import { resolveImg, hotelImg } from '../../data/hotelImages';
import { FiHeart, FiMapPin, FiStar, FiArrowRight, FiTrash2 } from 'react-icons/fi/index.js';

const UserFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchFavorites(); }, []);

  const fetchFavorites = async () => {
    try { const r = await favoritesService.getFavorites(); setFavorites(r.favorites || []); }
    catch { } finally { setLoading(false); }
  };

  const handleRemove = async (hotelId) => {
    try { await favoritesService.removeFavorite(hotelId); setFavorites(favorites.filter(h => h._id !== hotelId)); }
    catch { alert('Failed to remove from favorites'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div><h2 className="page-title">My Favorites</h2><p className="page-subtitle">{favorites.length} saved hotel{favorites.length !== 1 ? 's' : ''}</p></div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3].map(i => <div key={i} className="h-64 shimmer rounded-2xl" />)}
        </div>
      ) : favorites.length === 0 ? (
        <div className="card py-16 text-center">
          <div className="w-14 h-14 bg-red-50 text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-3"><FiHeart size={24} /></div>
          <p className="text-slate-500 mb-4">No saved hotels yet.</p>
          <Link to="/hotels" className="btn btn-primary">Browse Hotels</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {favorites.map(h => (
            <div key={h._id} className="card overflow-hidden group hover:-translate-y-0.5 transition-all duration-300">
              <div className="relative h-44 overflow-hidden">
                <img src={resolveImg(h.images?.[0], h._id)} alt={h.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={e => { e.target.src = hotelImg(h._id); }} />
                <button onClick={() => handleRemove(h._id)}
                  className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-red-500 hover:text-white text-red-500 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm">
                  <FiTrash2 size={14} />
                </button>
                <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm">
                  <FiStar size={11} className="text-amber-500 fill-current" />
                  <span className="text-xs font-semibold text-slate-700">{h.rating?.toFixed(1) || '0.0'}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-800 mb-1 line-clamp-1">{h.name}</h3>
                <p className="text-slate-500 text-sm flex items-center gap-1 mb-3"><FiMapPin size={12} />{h.location}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800">₹{h.pricePerNight?.toLocaleString('en-IN')}</span>
                    <span className="text-xs text-slate-400 ml-1">/night</span>
                  </div>
                  <Link to={`/hotels/${h._id}`} className="btn btn-primary btn-sm gap-1">Book <FiArrowRight size={12} /></Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default UserFavorites;
