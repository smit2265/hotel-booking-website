import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { hotelService } from '../../services/hotelService';
import { resolveImg, hotelImg } from '../../data/hotelImages';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiMapPin, FiStar, FiGrid, FiSearch, FiHome, FiCheckCircle, FiClock } from 'react-icons/fi/index.js';

const PartnerHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchHotels = async () => {
    try { 
      const r = await hotelService.getPartnerHotels(); 
      setHotels(r.hotels || []); 
      setLoading(false);
    } catch (err) {
      console.error('Error fetching partner hotels:', err);
    }
  };

  // Initial load
  useEffect(() => { fetchHotels(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this hotel?')) return;
    try { await hotelService.deleteHotel(id); setHotels(hotels.filter(h => h._id !== id)); }
    catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const filtered = hotels.filter(h => {
    const matchFilter = filter === 'all' ? true : filter === 'approved' ? h.isApproved : !h.isApproved;
    const q = search.toLowerCase();
    const matchSearch = !q || h.name?.toLowerCase().includes(q) || h.city?.toLowerCase().includes(q) || h.state?.toLowerCase().includes(q) || h.location?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">My Hotels</h2>
          <p className="page-subtitle">
            {filter === 'approved' ? `${hotels.filter(h => h.isApproved).length} approved` : filter === 'pending' ? `${hotels.filter(h => !h.isApproved).length} pending` : `${hotels.length} total`} / {hotels.length} hotel{hotels.length !== 1 ? 's' : ''} listed
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['all','approved','pending'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`btn btn-sm capitalize ${filter === f ? 'btn-primary' : 'btn-secondary'}`}>{f}</button>
          ))}
          <div className="relative">
            <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300 w-52"
              placeholder="Search hotels..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Link to="/partner/add-hotel" className="btn btn-primary gap-2"><FiPlus size={16} /> Add Hotel</Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card border-l-4 border-l-blue-500 bg-blue-50">
          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-2">
            <FiHome size={18} />
          </div>
          <p className="text-2xl font-black text-blue-600">{loading ? '—' : hotels.length}</p>
          <p className="text-xs text-slate-500 font-medium">Total Hotels</p>
        </div>
        <div className="stat-card border-l-4 border-l-emerald-500 bg-emerald-50">
          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-2">
            <FiCheckCircle size={18} />
          </div>
          <p className="text-2xl font-black text-emerald-600">{loading ? '—' : hotels.filter(h => h.isApproved).length}</p>
          <p className="text-xs text-slate-500 font-medium">Approved</p>
        </div>
        <div className="stat-card border-l-4 border-l-amber-500 bg-amber-50">
          <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-2">
            <FiClock size={18} />
          </div>
          <p className="text-2xl font-black text-amber-600">{loading ? '—' : hotels.filter(h => !h.isApproved).length}</p>
          <p className="text-xs text-slate-500 font-medium">Pending</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 shimmer rounded-2xl" />)}
        </div>
      ) : hotels.length === 0 ? (
        <div className="card py-16 text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3"><FiGrid className="text-slate-400 text-xl" /></div>
          <p className="text-slate-500 mb-4">No hotels added yet.</p>
          <Link to="/partner/add-hotel" className="btn btn-primary">Add Your First Hotel</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(h => (
            <div key={h._id} className="card overflow-hidden hover:-translate-y-0.5 transition-all duration-300 group">
              <div className="relative h-44 overflow-hidden">
                <img src={resolveImg(h.images?.[0], h._id)} alt={h.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={e => { e.target.src = hotelImg(h._id); }} />
                <span className={`absolute top-3 right-3 badge ${h.isApproved ? 'badge-green' : 'badge-yellow'}`}>
                  {h.isApproved ? 'Approved' : 'Pending'}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-800 mb-1">{h.name}</h3>
                <p className="text-slate-500 text-sm flex items-center gap-1 mb-1"><FiMapPin size={12} />{h.city && h.state ? `${h.city}, ${h.state}` : h.location}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-bold text-slate-800">₹{h.pricePerNight?.toLocaleString('en-IN')}<span className="text-xs text-slate-400 font-normal">/night</span></span>
                  <span className="flex items-center gap-1 text-sm text-slate-500"><FiStar size={12} className="text-amber-500" />{h.rating?.toFixed(1) || '0.0'}</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Link to={`/hotels/${h._id}`} className="btn btn-secondary btn-sm gap-1"><FiEye size={12} /> View</Link>
                  <Link to={`/partner/edit-hotel/${h._id}`} className="btn btn-secondary btn-sm gap-1"><FiEdit2 size={12} /> Edit</Link>
                  <button className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50 gap-1" onClick={() => handleDelete(h._id)}><FiTrash2 size={12} /> Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default PartnerHotels;
