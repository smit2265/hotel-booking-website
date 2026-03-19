import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCheck, FiX, FiCalendar, FiMapPin } from 'react-icons/fi';
import { bookingService } from '../../services/bookingService';

const PartnerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await bookingService.getPartnerBookings();
      setBookings(response.bookings || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingService.cancelBooking(bookingId);
      setBookings(bookings.map(b => 
        b._id === bookingId ? { ...b, bookingStatus: 'cancelled' } : b
      ));
      alert('Booking cancelled successfully');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.bookingStatus === filter;
  });

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.bookingStatus === 'confirmed').length,
    completed: bookings.filter(b => b.bookingStatus === 'completed').length,
    cancelled: bookings.filter(b => b.bookingStatus === 'cancelled').length,
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Bookings</h1>
        <p className="text-gray-600">Manage bookings for your hotels</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total', value: stats.total, color: 'bg-blue-500' },
          { label: 'Confirmed', value: stats.confirmed, color: 'bg-green-500' },
          { label: 'Completed', value: stats.completed, color: 'bg-purple-500' },
          { label: 'Cancelled', value: stats.cancelled, color: 'bg-red-500' },
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-lg p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color.replace('bg-', 'text-')}`}>{stat.value}</p>
            <p className="text-gray-500 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['all', 'confirmed', 'cancelled', 'completed'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg capitalize transition-colors ${
              filter === f
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-600 hover:bg-primary-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl h-40 animate-pulse"></div>
          ))}
        </div>
      ) : filteredBookings.length > 0 ? (
        <div className="space-y-4">
          {filteredBookings.map((booking, index) => (
            <motion.div
              key={booking._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-24 h-24 rounded-lg overflow-hidden">
                    <img
                      src={booking.hotelId?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200'}
                      alt={booking.hotelId?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{booking.hotelId?.name}</h3>
                    <div className="flex items-center text-gray-500 text-sm mt-1">
                      <FiMapPin className="mr-1" />
                      {booking.hotelId?.location}
                    </div>
                    <div className="flex items-center text-gray-500 text-sm mt-1">
                      <FiCalendar className="mr-1" />
                      {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Guest: {booking.guestDetails?.name || 'N/A'} | {booking.numberOfGuests} Guest(s), {booking.numberOfRooms} Room(s)
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600">₹{booking.totalPrice}</p>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      booking.bookingStatus === 'confirmed' ? 'bg-green-100 text-green-800' :
                      booking.bookingStatus === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {booking.bookingStatus}
                    </span>
                  </div>
                  
                  {/* Show cancel button for confirmed bookings */}
                  {booking.bookingStatus === 'confirmed' && (
                    <button
                      onClick={() => handleCancelBooking(booking._id)}
                      className="btn bg-red-500 text-white hover:bg-red-600 flex items-center gap-1"
                    >
                      <FiX /> Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <p className="text-gray-500">No bookings found</p>
        </div>
      )}
    </div>
  );
};

export default PartnerBookings;

