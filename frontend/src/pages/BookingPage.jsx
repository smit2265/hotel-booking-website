import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCalendar, FiUser, FiMapPin, FiCreditCard, FiCheck, FiShield, FiAlertCircle, FiTag, FiX } from 'react-icons/fi';
import { bookingService } from '../services/bookingService';
import couponService from '../services/couponService';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PaymentModal from '../components/PaymentModal';
import useKeyboard from '../hooks/useKeyboard';

const BookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [bookingData, setBookingData] = useState({
    hotel: null,
    room: null,
    checkIn: '',
    checkOut: '',
    rooms: 1,
    guestDetails: {
      name: '',
      email: '',
      phone: ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useKeyboard({ Escape: () => setShowPaymentModal(false) }, showPaymentModal);

  useEffect(() => {
    if (location.state) {
      setBookingData(prev => ({
        ...prev,
        hotel: location.state.hotel,
        room: location.state.rooms?.find(r => r._id === location.state.bookingData.roomId),
        checkIn: location.state.bookingData.checkIn,
        checkOut: location.state.bookingData.checkOut,
        rooms: location.state.bookingData.rooms,
        guestDetails: {
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || ''
        }
      }));
    } else {
      navigate('/hotels');
    }
  }, [location.state, user, navigate]);

  const calculateTotal = () => {
    if (!bookingData.checkIn || !bookingData.checkOut || !bookingData.room) return 0;
    const nights = Math.ceil((new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24));
    return nights * bookingData.room.price * bookingData.rooms;
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    const total = calculateTotal();
    if (appliedCoupon.discountType === 'percentage') {
      return (total * appliedCoupon.discountValue) / 100;
    }
    return appliedCoupon.discountValue;
  };

  const calculateFinalTotal = () => {
    return calculateTotal() - calculateDiscount();
  };

  // Sample coupons for demo
  const availableCoupons = [
    { code: 'FIRST20', discountType: 'percentage', discountValue: 20, description: '20% Off on first booking' },
    { code: 'SAVE10', discountType: 'fixed', discountValue: 500, description: '₹500 Off on bookings above ₹3000' },
    { code: 'WEEKEND25', discountType: 'percentage', discountValue: 25, description: '25% Off on weekend bookings' },
    { code: 'HOTEL100', discountType: 'fixed', discountValue: 1000, description: '₹1000 Off on hotel bookings' }
  ];

  const applyCoupon = async () => {
    setCouponError('');
    setApplyingCoupon(true);
    
    try {
      const response = await couponService.validateCoupon(couponCode, calculateTotal(), user?._id);
      
      if (response.success) {
        setAppliedCoupon(response.coupon);
      } else {
        setCouponError(response.message);
      }
    } catch (err) {
      setCouponError(err.message || 'Failed to apply coupon');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const bookingPayload = {
        hotelId: id,
        roomId: bookingData.room._id,
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        numberOfRooms: bookingData.rooms,
        totalPrice: calculateFinalTotal(),
        originalPrice: calculateTotal(),
        guestDetails: bookingData.guestDetails
      };

      // Add coupon info if applied
      if (appliedCoupon) {
        bookingPayload.couponCode = appliedCoupon.code;
        bookingPayload.discount = appliedCoupon.discount;
      }

      // Create booking first (with pending payment status)
      const response = await bookingService.createBooking(bookingPayload);
      
      // Attach guestDetails for Razorpay prefill (not always populated in response)
      setPendingBooking({ ...response.booking, guestDetails: bookingPayload.guestDetails });
      setShowPaymentModal(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = (paymentDetails) => {
    setShowPaymentModal(false);
    setSuccess(true);
  };

  const handlePaymentError = (error) => {
    setError('Payment failed. Please try again.');
    setShowPaymentModal(false);
  };

  if (!bookingData.hotel) {
    return <div>Loading...</div>;
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-8 text-center"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCheck className="text-4xl text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Booking Confirmed!</h2>
            <p className="text-gray-600 mb-8">
              Your booking has been successfully placed. You will receive a confirmation email shortly.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/user/bookings')}
                className="btn btn-primary w-full"
              >
                View My Bookings
              </button>
              <button
                onClick={() => navigate('/')}
                className="btn btn-outline w-full"
              >
                Back to Home
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  const nights = bookingData.checkIn && bookingData.checkOut 
    ? Math.ceil((new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Complete Your Booking</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <h2 className="text-xl font-semibold mb-6">Guest Details</h2>
              
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Full Name</label>
                    <input
                      type="text"
                      className="input"
                      value={bookingData.guestDetails.name}
                      onChange={(e) => setBookingData({
                        ...bookingData,
                        guestDetails: { ...bookingData.guestDetails, name: e.target.value }
                      })}
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input
                      type="email"
                      className="input"
                      value={bookingData.guestDetails.email}
                      onChange={(e) => setBookingData({
                        ...bookingData,
                        guestDetails: { ...bookingData.guestDetails, email: e.target.value }
                      })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Phone Number</label>
                  <input
                    type="tel"
                    className="input"
                    value={bookingData.guestDetails.phone}
                    onChange={(e) => setBookingData({
                      ...bookingData,
                      guestDetails: { ...bookingData.guestDetails, phone: e.target.value }
                    })}
                    required
                  />
                </div>

                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <FiCreditCard className="mr-2" /> Payment Details
                  </h3>
                  <div className="p-4 bg-green-50 rounded-lg mb-4">
                    <p className="text-sm text-green-700 font-medium">
                      🔒 Secure payment powered by Razorpay
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      You will be able to select payment method after clicking Book Now
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center justify-center p-3 border rounded-lg bg-gray-50">
                      <span className="text-2xl mr-2">💳</span>
                      <span className="text-sm font-medium">Card</span>
                    </div>
                    <div className="flex items-center justify-center p-3 border rounded-lg bg-gray-50">
                      <span className="text-2xl mr-2">📱</span>
                      <span className="text-sm font-medium">UPI</span>
                    </div>
                    <div className="flex items-center justify-center p-3 border rounded-lg bg-gray-50">
                      <span className="text-2xl mr-2">🏦</span>
                      <span className="text-sm font-medium">Net Banking</span>
                    </div>
                    <div className="flex items-center justify-center p-3 border rounded-lg bg-gray-50">
                      <span className="text-2xl mr-2">👛</span>
                      <span className="text-sm font-medium">Wallet</span>
                    </div>
                  </div>
                </div>

                {/* Refund Policy Section */}
                <div className="border-t pt-6 mt-6">
                  <h3 className="text-lg font-semibold flex items-center mb-4">
                    <FiShield className="mr-2" /> Refund Policy
                  </h3>
                  
                  {/* Refund Policy - Always Visible */}
                  <motion.div 
                    initial={{ opacity: 1, height: 'auto' }}
                    className="mt-4 p-4 bg-blue-50 rounded-lg"
                  >
                      <div className="space-y-3 text-sm text-gray-700">
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="mt-1 text-blue-500 flex-shrink-0" />
                          <p><strong>Free Cancellation:</strong> Cancel up to 24 hours before check-in for a full refund.</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="mt-1 text-blue-500 flex-shrink-0" />
                          <p><strong>Partial Refund:</strong> Cancel between 24-48 hours before check-in for a 50% refund.</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="mt-1 text-blue-500 flex-shrink-0" />
                          <p><strong>No Refund:</strong> Cancellations made less than 24 hours before check-in are non-refundable.</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="mt-1 text-blue-500 flex-shrink-0" />
                          <p><strong>No-Show:</strong> If you don't check in, the full booking amount is non-refundable.</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="mt-1 text-blue-500 flex-shrink-0" />
                          <p><strong>Early Check-out:</strong> No refund for early departures once check-in is completed.</p>
                        </div>
                      </div>
                      <div className="mt-4 p-3 bg-white rounded-lg border border-blue-100">
                        <p className="text-xs text-gray-500">
                          <strong>Note:</strong> Refunds are processed within 5-7 business days to your original payment method.
                          In case of special circumstances, please contact our support team.
                        </p>
                      </div>
                    </motion.div>
                  </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-full py-3 mt-6"
                >
                  {loading ? 'Processing...' : `Confirm Booking - ₹${calculateFinalTotal().toLocaleString('en-IN')}`}
                </button>
              </form>
            </motion.div>
          </div>

          {/* Booking Summary */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-lg p-6 sticky top-24"
            >
              <h2 className="text-xl font-semibold mb-4">Booking Summary</h2>
              
              <div className="space-y-4">
                <div className="h-40 rounded-lg overflow-hidden">
                  <img
                    src={bookingData.hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500'}
                    alt={bookingData.hotel.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-lg">{bookingData.hotel.name}</h3>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <FiMapPin className="mr-1" />
                    {bookingData.hotel.location}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Check-in</span>
                    <span className="font-medium">{bookingData.checkIn}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Check-out</span>
                    <span className="font-medium">{bookingData.checkOut}</span>
                  </div>

                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Rooms</span>
                    <span className="font-medium">{bookingData.rooms}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Room Type</span>
                    <span className="font-medium capitalize">{bookingData.room?.roomType}</span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">
                      ₹{bookingData.room?.price.toLocaleString('en-IN')} x {nights} nights x {bookingData.rooms} rooms
                    </span>
                  </div>

                  {/* Coupon Section */}
                  {!appliedCoupon ? (
                    <div className="mb-4">
                      <label className="text-sm text-gray-600 mb-2 block">Have a coupon?</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="input flex-1"
                          placeholder="Enter coupon code"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          onKeyDown={(e) => e.key === 'Enter' && couponCode && (e.preventDefault(), applyCoupon())}
                        />
                        <button
                          type="button"
                          onClick={applyCoupon}
                          disabled={!couponCode}
                          className="btn bg-primary-600 text-white px-4"
                        >
                          Apply
                        </button>
                      </div>
                      {couponError && <p className="text-red-500 text-xs mt-1">{couponError}</p>}
                      
                      {/* Available Coupons */}
                      <div className="mt-3">
                        <p className="text-xs text-gray-500 mb-2">Available coupons:</p>
                        <div className="flex flex-wrap gap-2">
                          {availableCoupons.map((coupon) => (
                            <button
                              key={coupon.code}
                              type="button"
                              onClick={() => {
                                setCouponCode(coupon.code);
                                setCouponError('');
                              }}
                              className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded border border-gray-300"
                            >
                              {coupon.code}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FiTag className="text-green-600" />
                          <span className="text-sm font-medium text-green-700">
                            {appliedCoupon.code} applied!
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="text-red-500 hover:text-red-700"
                        >
                          <FiX />
                        </button>
                      </div>
                      <p className="text-xs text-green-600 mt-1">
                        {appliedCoupon.discountType === 'percentage' 
                          ? `${appliedCoupon.discountValue}% off` 
                          : `₹${appliedCoupon.discountValue} off`
                        } - You save ₹{calculateDiscount().toLocaleString('en-IN')}
                      </p>
                    </div>
                  )}

                  {appliedCoupon && (
                    <div className="flex justify-between items-center mb-2 text-green-600">
                      <span>Discount</span>
                      <span>-₹{calculateDiscount().toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="font-semibold text-lg">Total</span>
                    <div className="text-right">
                      {appliedCoupon && (
                        <span className="text-sm text-gray-400 line-through mr-2">
                          ₹{calculateTotal().toLocaleString('en-IN')}
                        </span>
                      )}
                      <span className="font-bold text-2xl text-primary-600">₹{calculateFinalTotal().toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        booking={pendingBooking}
        totalAmount={calculateFinalTotal()}
        onPaymentSuccess={handlePaymentSuccess}
        onPaymentError={handlePaymentError}
      />
    </div>
  );
};

export default BookingPage;

