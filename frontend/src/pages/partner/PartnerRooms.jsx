
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEdit, FiTrash2, FiPlus, FiX, FiHome } from 'react-icons/fi';
import { hotelService } from '../../services/hotelService';
import { roomService } from '../../services/roomService';
import useKeyboard from '../../hooks/useKeyboard';

const PartnerRooms = () => {
  const { hotelId } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomType: 'standard',
    price: '',
    capacity: 2,
    totalRooms: 1,
    amenities: [],
    availability: true,
    images: ['']
  });

  useKeyboard({
    Escape: () => { setShowModal(false); setEditRoom(null); }
  }, showModal);

  useEffect(() => {
    fetchHotelAndRooms();
  }, [hotelId]);

  const fetchHotelAndRooms = async () => {
    try {
      const hotelRes = await hotelService.getHotel(hotelId);
      setHotel(hotelRes.hotel);
      setRooms(hotelRes.rooms || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Redirect to partner hotels list if hotel not found
      if (error.response?.status === 404) {
        alert('Hotel not found. Redirecting to hotels list.');
        navigate('/partner/hotels');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const roomData = {
        ...formData,
        price: Number(formData.price),
        capacity: Number(formData.capacity),
        totalRooms: Number(formData.totalRooms)
      };

      if (editRoom) {
        await roomService.updateRoom(editRoom._id, roomData);
      } else {
        await roomService.createRoom({ ...roomData, hotelId });
      }

      setShowModal(false);
      setEditRoom(null);
      setFormData({
        roomType: 'standard',
        price: '',
        capacity: 2,
        totalRooms: 1,
        amenities: [],
        availability: true,
        images: ['']
      });
      fetchHotelAndRooms();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save room');
    }
  };

  const handleDelete = async (roomId) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    try {
      await roomService.deleteRoom(roomId);
      setRooms(rooms.filter(r => r._id !== roomId));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete room');
    }
  };

  const openEditModal = (room) => {
    setEditRoom(room);
    setFormData({
      roomType: room.roomType,
      price: room.price.toString(),
      capacity: room.capacity,
      totalRooms: room.totalRooms || 1,
      amenities: room.amenities || [],
      availability: room.availability
    });
    setShowModal(true);
  };

  const roomTypes = ['standard', 'deluxe', 'suite', 'presidential'];
  const roomAmenities = ['WiFi', 'AC', 'TV', 'Mini Bar', 'Balcony', 'Ocean View', 'King Bed', 'Twin Beds'];

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Manage Rooms</h1>
        <p className="text-gray-600">{hotel?.name || 'Loading...'}</p>
      </motion.div>

      {/* Add Room Button */}
      <div className="flex justify-end mb-6">
        <button
          onClick={() => {
            setEditRoom(null);
            setFormData({
              roomType: 'standard',
              price: '',
              capacity: 2,
              totalRooms: 1,
              amenities: [],
              availability: true,
              images: ['']
            });
            setShowModal(true);
          }}
          className="btn btn-primary flex items-center gap-2"
        >
          <FiPlus /> Add Room
        </button>
      </div>

      {/* Rooms List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl h-32 animate-pulse"></div>
          ))}
        </div>
      ) : rooms.length > 0 ? (
        <div className="space-y-4">
          {rooms.map((room, index) => (
            <motion.div
              key={room._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold capitalize">{room.roomType}</h3>
                    <span className={`px-2 py-1 rounded text-xs ${
                      room.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {room.availability ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-gray-600">
                    <span>Price: <strong>₹{room.price.toLocaleString('en-IN')}/night</strong></span>
                    <span>Capacity: <strong>{room.capacity} guests</strong></span>
                    <span className="flex items-center gap-1"><FiHome className="text-primary-600" /> <strong>{room.totalRooms || 1}</strong> rooms available</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {room.amenities?.map((amenity, idx) => (
                      <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(room)}
                    className="p-2 bg-primary-50 rounded-lg hover:bg-primary-100"
                  >
                    <FiEdit className="text-primary-600" />
                  </button>
                  <button
                    onClick={() => handleDelete(room._id)}
                    className="p-2 bg-red-50 rounded-lg hover:bg-red-100"
                  >
                    <FiTrash2 className="text-red-600" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <p className="text-gray-500 mb-4">No rooms added yet</p>
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-primary"
          >
            Add First Room
          </button>
        </div>
      )}

      {/* Room Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">
                {editRoom ? 'Edit Room' : 'Add New Room'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Room Type *</label>
                <select
                  className="input"
                  value={formData.roomType}
                  onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                  required
                >
                  {roomTypes.map(type => (
                    <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Price per Night (₹) *</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="label">Capacity (Guests) *</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    required
                    min="1"
                    max="10"
                  />
                </div>
              </div>

              <div>
                <label className="label">Number of Rooms *</label>
                <input
                  type="number"
                  className="input"
                  value={formData.totalRooms}
                  onChange={(e) => setFormData({ ...formData, totalRooms: e.target.value })}
                  required
                  min="1"
                  max="50"
                />
                <p className="text-xs text-gray-500 mt-1">Total number of rooms of this type available for booking</p>
              </div>

              <div>
                <label className="label">Amenities</label>
                <div className="grid grid-cols-2 gap-2">
                  {roomAmenities.map(amenity => (
                    <label key={amenity} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({ ...formData, amenities: [...formData.amenities, amenity] });
                          } else {
                            setFormData({ ...formData, amenities: formData.amenities.filter(a => a !== amenity) });
                          }
                        }}
                        className="rounded text-primary-600"
                      />
                      <span className="text-sm">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.availability}
                    onChange={(e) => setFormData({ ...formData, availability: e.target.checked })}
                    className="rounded text-primary-600"
                  />
                  <span className="font-medium">Available for booking</span>
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="submit" className="btn btn-primary flex-1">
                  {editRoom ? 'Update Room' : 'Add Room'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default PartnerRooms;

