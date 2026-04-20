import { useState } from 'react';
import { FiCalendar, FiMapPin, FiMoon, FiStar, FiTag, FiDownload, FiTrash2 } from 'react-icons/fi/index.js';
import { useNavigate } from 'react-router-dom';
import { bookingService } from '../services/bookingService';

const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=400',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=400',
  'https://images.unsplash.com/photo-1496417263034-38ec4f0b665a?w=400',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=400',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400',
  'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?w=400',
  'https://images.unsplash.com/photo-1455587734955-081b22074882?w=400',
];
const getFallback = (id) => HOTEL_IMAGES[id ? parseInt(id.slice(-2), 16) % HOTEL_IMAGES.length : 0];

const statusBadge = (s) => {
  if (s === 'confirmed') return 'badge-green';
  if (s === 'completed') return 'badge-blue';
  if (s === 'cancelled') return 'badge-red';
  return 'badge-gray';
};

const BookingCard = ({ booking, onCancel, onReview, onDeleteReview, reviewedHotelIds = new Set() }) => {
  const navigate = useNavigate();
  const [downloading, setDownloading] = useState(false);

  const isCompleted = booking.bookingStatus === 'completed';
  const isConfirmed = booking.bookingStatus === 'confirmed';
  const isCancelled = booking.bookingStatus === 'cancelled';

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));
  const hotelImage = booking.hotelId?.images?.[0] || getFallback(booking.hotelId?._id);

  const hasDiscount = booking.originalPrice > 0 && booking.originalPrice > booking.totalPrice;
  const discountAmt = hasDiscount ? booking.originalPrice - booking.totalPrice : booking.discountApplied;
  const showDiscount = hasDiscount || booking.discountApplied > 0;

  const handleDownloadBill = async () => {
    setDownloading(true);
    try {
      const response = await bookingService.downloadBookingBill(booking._id);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `Hotel_Booking_Invoice_${booking._id.toString().slice(-8).toUpperCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      alert(err.response?.data?.message || 'Failed to download bill. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className={`card mb-4 overflow-hidden transition-all duration-300 hover:shadow-card-hover ${isCancelled ? 'opacity-60' : ''}`}>
      <div className="flex flex-col sm:flex-row">
        {/* Image */}
        <div className="relative w-full sm:w-48 h-48 sm:h-auto flex-shrink-0 overflow-hidden">
          <img src={hotelImage} alt={booking.hotelId?.name || 'Hotel'}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            onError={e => { e.target.src = getFallback(booking.hotelId?._id); }} />
        </div>

        {/* Content */}
        <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="min-w-0">
              <h3 className="font-semibold text-slate-800 text-base truncate">{booking.hotelId?.name || 'Hotel'}</h3>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                <FiMapPin size={11} />
                <span className="truncate">{booking.hotelId?.address || booking.hotelId?.city || 'Location'}</span>
              </p>
              <p className="text-xs text-primary-600 font-medium mt-1">
                Room: {booking.roomId?.roomType ? booking.roomId.roomType.charAt(0).toUpperCase() + booking.roomId.roomType.slice(1) : 'Standard'}
              </p>
            </div>
            <span className={`badge flex-shrink-0 ${statusBadge(booking.bookingStatus)}`}>{booking.bookingStatus}</span>
          </div>

          <div className="flex flex-wrap gap-5 mb-4 text-sm">
            <div className="flex items-center gap-1.5 text-slate-600">
              <FiCalendar size={13} className="text-primary-500" />
              <div>
                <p className="text-xs text-slate-400">Check-in</p>
                <p className="font-medium text-slate-700">{formatDate(booking.checkIn)}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <FiCalendar size={13} className="text-primary-500" />
              <div>
                <p className="text-xs text-slate-400">Check-out</p>
                <p className="font-medium text-slate-700">{formatDate(booking.checkOut)}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <FiMoon size={13} className="text-primary-500" />
              <div>
                <p className="text-xs text-slate-400">Duration</p>
                <p className="font-medium text-slate-700">{nights} Night{nights > 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between pt-3 border-t border-slate-100 gap-3 flex-wrap">
            <div>
              <p className="text-xs text-slate-400 mb-1">{booking.numberOfRooms || 1} Room{(booking.numberOfRooms || 1) > 1 ? 's' : ''}</p>
              {showDiscount ? (
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-xl font-bold text-slate-800">₹{(booking.totalPrice ?? booking.totalAmount)?.toLocaleString('en-IN')}</span>
                  <span className="text-sm text-slate-400 line-through">₹{booking.originalPrice?.toLocaleString('en-IN')}</span>
                  <span className="badge badge-green text-xs">
                    <FiTag size={10} /> {booking.couponCode || `₹${discountAmt?.toLocaleString('en-IN')} Off`}
                  </span>
                </div>
              ) : (
                <p className="text-xl font-bold text-slate-800">₹{(booking.totalPrice ?? booking.totalAmount)?.toLocaleString('en-IN')}</p>
              )}
              {isCancelled && booking.refundAmount > 0 && (
                <p className="text-xs text-emerald-600 font-medium mt-1">Refund: ₹{booking.refundAmount?.toLocaleString('en-IN')}</p>
              )}
              {isCancelled && booking.cancelledBy && booking.cancelledBy !== 'user' && (
                <p className="text-xs text-red-500 mt-1">Cancelled by {booking.cancelledBy}</p>
              )}
            </div>

            <div className="flex gap-2 flex-wrap">
              <button onClick={() => navigate(`/hotels/${booking.hotelId?._id || booking.hotelId}`)}
                className="btn btn-outline btn-sm">View Hotel</button>
              {!isCancelled && (
                <button onClick={handleDownloadBill} disabled={downloading}
                  className="btn btn-sm border border-slate-200 text-slate-600 hover:bg-slate-50 gap-1">
                  <FiDownload size={12} />
                  {downloading ? 'Downloading...' : 'Download Invoice'}
                </button>
              )}
              {isConfirmed && (
                <button onClick={() => onCancel(booking._id)} className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50">Cancel</button>
              )}
              {isCompleted && onReview && (
                <button onClick={() => onReview(booking._id, booking.hotelId?._id)}
                  className="btn btn-sm border border-primary-200 text-primary-600 hover:bg-primary-50 gap-1">
                  <FiStar size={12} />
                  {reviewedHotelIds.has(booking.hotelId?._id) ? 'Edit Review' : 'Write Review'}
                </button>
              )}
              {isCompleted && reviewedHotelIds.has(booking.hotelId?._id) && onDeleteReview && (
                <button onClick={() => onDeleteReview(booking.hotelId?._id)}
                  className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50 gap-1">
                  <FiTrash2 size={12} /> Delete Review
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCard;
