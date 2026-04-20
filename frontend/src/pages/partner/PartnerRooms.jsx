import { useState, useEffect } from 'react';
import { hotelService } from '../../services/hotelService';
import { roomService } from '../../services/roomService';
import { FiEdit2, FiTrash2, FiSearch, FiFilter, FiPlus, FiX } from 'react-icons/fi/index.js';

const roomTypeColor = { standard: 'badge-gray', deluxe: 'badge-blue', suite: 'badge-purple', presidential: 'badge-yellow' };

const PartnerRooms = () => {
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [hotelFilter, setHotelFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [editModal, setEditModal] = useState({ show: false, room: null });
  const [addModal, setAddModal] = useState({ show: false, hotelId: '' });
  const [formData, setFormData] = useState({ roomType: 'standard', price: '', capacity: 2, totalRooms: 1, amenities: [], availability: true });
  const [submitting, setSubmitting] = useState(false);
  const [customAmenity, setCustomAmenity] = useState('');

  const roomAmenities = {
    standard:      ['WiFi', 'AC', 'TV', 'Hot Water', 'Clean Towels', 'Wardrobe', 'Fan', 'Mirror', 'Power Outlets', 'Daily Housekeeping'],
    deluxe:        ['WiFi', 'AC', 'TV', 'Mini Bar', 'King Bed', 'Room Service', 'Safe', 'Hair Dryer', 'Bathrobe', 'Work Desk', 'City View', 'Premium Toiletries'],
    suite:         ['WiFi', 'AC', 'Smart TV', 'Mini Bar', 'King Bed', 'Jacuzzi', 'Bathtub', 'Balcony', 'Living Area', 'Room Service', 'Safe', 'Ocean View', 'Butler Service', 'Kitchenette'],
    presidential:  ['WiFi', 'AC', 'Smart TV', 'Full Bar', 'King Bed', 'Private Pool', 'Jacuzzi', 'Bathtub', 'Private Balcony', '24/7 Butler', 'Dining Area', 'Kitchen', 'Ocean View', 'Private Gym', 'Concierge'],
  };

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const h = await hotelService.getPartnerHotels();
      setHotels(h.hotels || []);
      
      // Fetch rooms for partner's hotels
      const allRooms = [];
      for (const hotel of h.hotels || []) {
        try {
          const r = await roomService.getRoomsByHotel(hotel._id);
          if (r.rooms && r.rooms.length > 0) {
            allRooms.push(...r.rooms.map(room => ({
              ...room,
              hotelName: hotel.name,
              hotelCity: hotel.city
            })));
          }
        } catch (err) {
          console.error(`Error fetching rooms for hotel ${hotel._id}:`, err);
        }
      }
      setRooms(allRooms);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (roomId) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await roomService.deleteRoom(roomId);
      setRooms(rooms.filter(r => r._id !== roomId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete room');
    }
  };

  const openEdit = (room) => {
    setEditModal({ show: true, room });
    setFormData({
      roomType: room.roomType,
      price: room.price.toString(),
      capacity: room.capacity,
      totalRooms: room.totalRooms || 1,
      amenities: room.amenities || [],
      availability: room.availability
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        capacity: Number(formData.capacity),
        totalRooms: Number(formData.totalRooms)
      };
      await roomService.updateRoom(editModal.room._id, data);
      setEditModal({ show: false, room: null });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update room');
    }
  };

  const addCustomAmenity = () => {
    const amenity = customAmenity.trim();
    if (amenity && !formData.amenities.includes(amenity)) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity]
      }));
      setCustomAmenity('');
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!addModal.hotelId) {
      alert('Please select a hotel');
      return;
    }
    setSubmitting(true);
    try {
      await roomService.createRoom({
        ...formData,
        hotelId: addModal.hotelId,
        price: Number(formData.price),
        capacity: Number(formData.capacity),
        totalRooms: Number(formData.totalRooms)
      });
      setAddModal({ show: false, hotelId: '' });
      setFormData({ roomType: 'standard', price: '', capacity: 2, totalRooms: 1, amenities: [], availability: true });
      fetchData();
      alert('Room added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add room');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = rooms.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !q || 
      r.roomType?.toLowerCase().includes(q) ||
      r.hotelName?.toLowerCase().includes(q) ||
      r.hotelCity?.toLowerCase().includes(q);
    const matchHotel = hotelFilter === 'all' || r.hotelId === hotelFilter;
    const matchAvailability = availabilityFilter === 'all' || 
      (availabilityFilter === 'available' ? (r.availableRooms ?? r.totalRooms) > 0 : (r.availableRooms ?? r.totalRooms) <= 0);
    return matchSearch && matchHotel && matchAvailability;
  });

  const totalInventory = rooms.reduce((sum, r) => sum + (r.totalRooms || 1), 0);
  const totalAvailable = rooms.reduce((sum, r) => sum + (r.availableRooms ?? r.totalRooms), 0);
  const stats = [
    { label: 'Total Inventory', value: totalInventory, color: 'border-l-blue-500' },
    { label: 'Available', value: totalAvailable, color: 'border-l-emerald-500' },
    { label: 'Room Types', value: 4, color: 'border-l-violet-500' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Rooms</h2>
          <p className="page-subtitle">Manage rooms across your hotels</p>
        </div>
        <button className="btn btn-primary gap-2" onClick={() => setAddModal({ show: true, hotelId: '' })}>
          <FiPlus size={16} /> Add Room
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <div key={i} className={`stat-card border-l-4 ${s.color}`}>
            <p className="text-2xl font-black text-slate-800">{loading ? '—' : s.value}</p>
            <p className="text-xs text-slate-500 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
              placeholder="Search by room type, hotel, city..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <FiFilter size={14} className="text-slate-400" />
            <select className="input py-1.5 text-sm" value={hotelFilter} onChange={e => setHotelFilter(e.target.value)}>
              <option value="all">All Hotels</option>
              {hotels.map(h => <option key={h._id} value={h._id}>{h.name}</option>)}
            </select>
            <select className="input py-1.5 text-sm" value={availabilityFilter} onChange={e => setAvailabilityFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-12 shimmer rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No rooms found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-auto w-full">
              <thead><tr><th>Room Type</th><th>Hotel</th><th>Location</th><th>Price/Night</th><th>Capacity</th><th>Total</th><th>Available</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r._id}>
                    <td><span className={`badge capitalize ${roomTypeColor[r.roomType] || 'badge-gray'}`}>{r.roomType}</span></td>
                    <td className="font-medium text-slate-800">{r.hotelName}</td>
                    <td className="text-slate-500">{r.hotelCity}</td>
                    <td className="font-semibold">₹{r.price?.toLocaleString('en-IN')}</td>
                    <td>{r.capacity} guests</td>
                    <td>{r.totalRooms || 1}</td>
                    <td><span className={`badge ${(r.availableRooms ?? r.totalRooms) > 0 ? 'badge-green' : 'badge-red'}`}>{r.availableRooms ?? r.totalRooms}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-sm btn-secondary gap-1" onClick={() => openEdit(r)}><FiEdit2 size={12} /> Edit</button>
                        <button className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50 gap-1" onClick={() => handleDelete(r._id)}><FiTrash2 size={12} /> Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 500 }}>
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">Edit Room - {editModal.room.hotelName}</h3>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div><label className="label">Room Type</label>
                <select className="input" value={formData.roomType} onChange={e => setFormData({ ...formData, roomType: e.target.value, amenities: [] })}>
                  {['standard','deluxe','suite','presidential'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="label">Price (₹/night)</label><input type="number" className="input" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required min="0" /></div>
                <div><label className="label">Capacity</label><input type="number" className="input" value={formData.capacity} onChange={e => setFormData({ ...formData, capacity: e.target.value })} required min="1" max="10" /></div>
                <div><label className="label">Total Rooms</label><input type="number" className="input" value={formData.totalRooms} onChange={e => setFormData({ ...formData, totalRooms: e.target.value })} required min="1" max="50" /></div>
              </div>
              <div>
                <label className="label">Amenities <span className="text-xs text-slate-400 font-normal ml-1">({formData.roomType} suggestions)</span></label>
                <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                  {roomAmenities[formData.roomType].map(a => (
                    <label key={a} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                      <input type="checkbox" className="w-3.5 h-3.5" checked={formData.amenities.includes(a)} onChange={e => setFormData({ ...formData, amenities: e.target.checked ? [...formData.amenities, a] : formData.amenities.filter(x => x !== a) })} /> {a}
                    </label>
                  ))}
                </div>
              </div>
              
              {/* Custom Amenity Input */}
              <div className="mt-3 pt-3 border-t border-slate-200">
                <label className="label">Add Custom Amenity</label>
                <div className="flex gap-2">
                  <input type="text" className="input flex-1" placeholder="Enter custom amenity"
                    value={customAmenity} onChange={e => setCustomAmenity(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addCustomAmenity())} />
                  <button type="button" onClick={addCustomAmenity} className="btn btn-secondary">Add</button>
                </div>
                {formData.amenities.filter(a => !roomAmenities[formData.roomType].includes(a)).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {formData.amenities.filter(a => !roomAmenities[formData.roomType].includes(a)).map((a, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full">
                        {a}
                        <button type="button" onClick={() => setFormData({ ...formData, amenities: formData.amenities.filter(x => x !== a) })} className="hover:text-amber-900">
                          <FiX size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn btn-primary">Update Room</button>
                <button type="button" className="btn btn-secondary" onClick={() => setEditModal({ show: false, room: null })}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      {addModal.show && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 500 }}>
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">Add New Room</h3>
            </div>
            <form onSubmit={handleAddRoom} className="p-6 space-y-4">
              <div>
                <label className="label">Select Hotel</label>
                <select className="input" value={addModal.hotelId} onChange={e => setAddModal({ ...addModal, hotelId: e.target.value })} required>
                  <option value="">-- Select Hotel --</option>
                  {hotels.filter(h => h.isApproved).map(h => (
                    <option key={h._id} value={h._id}>{h.name} ({h.city})</option>
                  ))}
                </select>
              </div>
              <div><label className="label">Room Type</label>
                <select className="input" value={formData.roomType} onChange={e => setFormData({ ...formData, roomType: e.target.value, amenities: [] })}>
                  {['standard','deluxe','suite','presidential'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="label">Price (₹/night)</label><input type="number" className="input" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required min="0" /></div>
                <div><label className="label">Capacity</label><input type="number" className="input" value={formData.capacity} onChange={e => setFormData({ ...formData, capacity: e.target.value })} required min="1" max="10" /></div>
                <div><label className="label">Total Rooms</label><input type="number" className="input" value={formData.totalRooms} onChange={e => setFormData({ ...formData, totalRooms: e.target.value })} required min="1" max="50" /></div>
              </div>
              <div>
                <label className="label">Amenities <span className="text-xs text-slate-400 font-normal ml-1">({formData.roomType} suggestions)</span></label>
                <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                  {roomAmenities[formData.roomType].map(a => (
                    <label key={a} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                      <input type="checkbox" className="w-3.5 h-3.5" checked={formData.amenities.includes(a)} onChange={e => setFormData({ ...formData, amenities: e.target.checked ? [...formData.amenities, a] : formData.amenities.filter(x => x !== a) })} /> {a}
                    </label>
                  ))}
                </div>
              </div>
              
              {/* Custom Amenity Input */}
              <div className="mt-3 pt-3 border-t border-slate-200">
                <label className="label">Add Custom Amenity</label>
                <div className="flex gap-2">
                  <input type="text" className="input flex-1" placeholder="Enter custom amenity"
                    value={customAmenity} onChange={e => setCustomAmenity(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addCustomAmenity())} />
                  <button type="button" onClick={addCustomAmenity} className="btn btn-secondary">Add</button>
                </div>
                {formData.amenities.filter(a => !roomAmenities[formData.roomType].includes(a)).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {formData.amenities.filter(a => !roomAmenities[formData.roomType].includes(a)).map((a, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full">
                        {a}
                        <button type="button" onClick={() => setFormData({ ...formData, amenities: formData.amenities.filter(x => x !== a) })} className="hover:text-amber-900">
                          <FiX size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Adding...' : 'Add Room'}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setAddModal({ show: false, hotelId: '' })}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default PartnerRooms;
