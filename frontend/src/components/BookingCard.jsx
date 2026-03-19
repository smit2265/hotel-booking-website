import { FiCalendar, FiMapPin, FiMoon, FiStar, FiTag } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const STATUS_STYLES = {
  confirmed: { dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  completed:  { dot: 'bg-blue-500',   badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  cancelled:  { dot: 'bg-red-500',    badge: 'bg-red-50 text-red-700 border-red-200' },
  pending:    { dot: 'bg-amber-500',  badge: 'bg-amber-50 text-amber-700 border-amber-200' },
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400';

const BookingCard = ({ booking, onCancel, onReview, reviewedHotelIds = new Set() }) => {
  const navigate = useNavigate();

  const isCompleted = booking.bookingStatus === 'completed';
  const isPending   = booking.bookingStatus === 'pending';
  const isConfirmed = booking.bookingStatus === 'confirmed';
  const isCancelled = booking.bookingStatus === 'cancelled';

  const status = STATUS_STYLES[booking.bookingStatus] || STATUS_STYLES.pending;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));

  const hotelImage = booking.hotelId?.images?.[0] || DEFAULT_IMAGE;

  // Discount logic: originalPrice > totalPrice means discount was applied
  const hasDiscount = booking.originalPrice > 0 && booking.originalPrice > booking.totalPrice;
  const discountAmt = hasDiscount ? booking.originalPrice - booking.totalPrice : booking.discountApplied;
  const showDiscount = hasDiscount || (booking.discountApplied > 0);

  return (
    <div className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-shadow hover:shadow-md ${isCancelled ? 'opacity-70' : ''}`}>
      <div className="flex flex-col sm:flex-row">

        {/* Hotel Image */}
        <div className="relative w-full sm:w-44 h-44 sm:h-auto flex-shrink-0">
          <img
            src={hotelImage}
            alt={booking.hotelId?.name || 'Hotel'}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = DEFAULT_IMAGE; }}
          />
          {/* Status dot overlay on mobile */}
          <span className={`absolute top-2 left-2 sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${status.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
            {booking.bookingStatus}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 p-5 flex flex-col justify-between min-w-0">

          {/* Top row */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="min-w-0">
              <h3 className="text-base font-bold text-gray-900 truncate">
                {booking.hotelId?.name || 'Hotel'}
              </h3>
              <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                <FiMapPin className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{booking.hotelId?.address || booking.hotelId?.city || 'Location'}</span>
              </p>
            </div>
            {/* Status badge — hidden on mobile (shown on image) */}
            <span className={`hidden sm:inline-flex flex-shrink-0 items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${status.badge}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
              {booking.bookingStatus}
            </span>
          </div>

          {/* Info row */}
          <div className="flex flex-wrap gap-4 mb-4">
            <InfoItem icon={<FiCalendar className="w-3.5 h-3.5" />} label="Check-in"  value={formatDate(booking.checkIn)} />
            <InfoItem icon={<FiCalendar className="w-3.5 h-3.5" />} label="Check-out" value={formatDate(booking.checkOut)} />
            <InfoItem icon={<FiMoon className="w-3.5 h-3.5" />}     label="Duration"  value={`${nights} night${nights > 1 ? 's' : ''}`} />
          </div>

          {/* Bottom row: price + actions */}
          <div className="flex items-end justify-between pt-3 border-t border-gray-100 gap-3 flex-wrap">

            {/* Price block */}
            <div>
              <p className="text-xs text-gray-400 mb-0.5">
                {booking.rooms} room{booking.rooms > 1 ? 's' : ''} · {nights} night{nights > 1 ? 's' : ''}
              </p>

              {showDiscount ? (
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-xl font-bold text-gray-900">
                    ₹{booking.totalPrice?.toLocaleString('en-IN') ?? booking.totalAmount?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    ₹{booking.originalPrice?.toLocaleString('en-IN')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <FiTag className="w-3 h-3" />
                    {booking.couponCode ? booking.couponCode : `₹${discountAmt?.toLocaleString('en-IN')} off`}
                  </span>
                </div>
              ) : (
                <p className="text-xl font-bold text-gray-900">
                  ₹{(booking.totalPrice ?? booking.totalAmount)?.toLocaleString('en-IN')}
                </p>
              )}

              {isCancelled && booking.refundAmount > 0 && (
                <p className="text-xs text-emerald-600 font-medium mt-0.5">
                  Refund: ₹{booking.refundAmount?.toLocaleString('en-IN')}
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => navigate(`/hotels/${booking.hotelId?._id || booking.hotelId}`)}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                View Hotel
              </button>
              {(isPending || isConfirmed) && (
                <button
                  onClick={() => onCancel(booking._id)}
                  className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors border border-red-100"
                >
                  Cancel
                </button>
              )}
              {isCompleted && onReview && (
                <button
                  onClick={() => onReview(booking._id, booking.hotelId?._id)}
                  className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors border border-indigo-100 flex items-center gap-1"
                >
                  <FiStar className="w-3.5 h-3.5" />
                  {reviewedHotelIds.has(booking.hotelId?._id) ? 'Edit Review' : 'Write Review'}
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-1.5">
    <span className="text-gray-400 mt-0.5">{icon}</span>
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-700">{value}</p>
    </div>
  </div>
);

export default BookingCard;
