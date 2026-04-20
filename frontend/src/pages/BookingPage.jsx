import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import couponService from '../services/couponService';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PaymentModal from '../components/PaymentModal';
import { FiTag, FiCheck, FiX, FiCalendar, FiUser, FiMail, FiPhone, FiMapPin } from 'react-icons/fi/index.js';

const BookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [bookingPayload, setBookingPayload] = useState(null);
  const [bookingData, setBookingData] = useState({
    hotel: null, room: null, checkIn: '', checkOut: '', rooms: 1,
    guestDetails: { name: '', email: '', phone: '' }
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login', { state: { from: `/hotels/${id}` } }); return; }
    
    // Try to get booking data from location state first, then from localStorage
    const stateData = location.state || JSON.parse(localStorage.getItem('bookingState'));
    
    if (stateData) {
      setBookingData(prev => ({
        ...prev,
        hotel: stateData.hotel,
        room: stateData.rooms?.find(r => r._id === stateData.bookingData.roomId),
        checkIn: stateData.bookingData.checkIn,
        checkOut: stateData.bookingData.checkOut,
        rooms: stateData.bookingData.rooms,
        guests: stateData.bookingData.guests || '',
        guestDetails: { name: user?.name || '', email: user?.email || '', phone: user?.phone || '' }
      }));
      
      // If data came from location.state (not localStorage), save it to localStorage
      if (location.state) {
        localStorage.setItem('bookingState', JSON.stringify(location.state));
      }
    } else { 
      navigate('/hotels'); 
    }
  }, [id, user, navigate, location.state]);

  const calculateTotal = () => {
    if (!bookingData.checkIn || !bookingData.checkOut || !bookingData.room) return 0;
    const nights = Math.ceil((new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24));
    return nights * bookingData.room.price * bookingData.rooms;
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    const total = calculateTotal();
    return appliedCoupon.discountType === 'percentage' ? (total * appliedCoupon.discountValue) / 100 : appliedCoupon.discountValue;
  };

  const calculateFinalTotal = () => calculateTotal() - calculateDiscount();

  const applyCoupon = async () => {
    setCouponError(''); setApplyingCoupon(true);
    try {
      const res = await couponService.validateCoupon(couponCode, calculateTotal());
      if (res.success) setAppliedCoupon(res.coupon);
      else setCouponError(res.message);
    } catch (err) { setCouponError(err.message || 'Failed to apply coupon'); }
    finally { setApplyingCoupon(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!bookingData.checkIn || !bookingData.checkOut) { setError('Please select check-in and check-out dates'); return; }
    if (new Date(bookingData.checkOut) <= new Date(bookingData.checkIn)) { setError('Check-out must be after check-in'); return; }
    if (!bookingData.room) { setError('Please select a room'); return; }
    const maxGuests = bookingData.rooms * (bookingData.room.maxGuests || bookingData.room.capacity || 1);
    if (bookingData.guests < 1 || bookingData.guests > maxGuests) {
      setError(`Number of guests must be between 1 and ${maxGuests} for the selected rooms.`);
      return;
    }
    const payload = {
      hotelId: id, roomId: bookingData.room._id,
      checkIn: bookingData.checkIn, checkOut: bookingData.checkOut,
      numberOfRooms: bookingData.rooms,
      numberOfGuests: bookingData.guests,
      totalPrice: calculateFinalTotal(), originalPrice: calculateTotal(),
      guestDetails: { name: bookingData.guestDetails.name.trim(), email: bookingData.guestDetails.email.trim(), phone: bookingData.guestDetails.phone.trim() }
    };
    if (appliedCoupon) { payload.couponCode = appliedCoupon.code; payload.discount = calculateDiscount(); }
    setBookingPayload(payload);
    setShowPaymentModal(true);
  };

  const nights = bookingData.checkIn && bookingData.checkOut
    ? Math.ceil((new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24)) : 0;

  if (!bookingData.hotel) return (
    <div className="min-h-screen bg-slate-50"><Navbar />
      <div className="flex items-center justify-center min-h-64">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    </div>
  );

  if (success) return (
    <div className="min-h-screen bg-slate-50"><Navbar />
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="card p-10">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5">
            <FiCheck size={28} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">Booking Confirmed!</h2>
          <p className="text-slate-500 mb-8">Your booking has been confirmed. Details have been sent to your email.</p>
          <div className="flex gap-3 justify-center">
            <button className="btn btn-primary" onClick={() => navigate('/user/bookings')}>View My Bookings</button>
            <button className="btn btn-secondary" onClick={() => navigate('/')}>Go to Home</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="page-title mb-6">Complete Your Booking</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-6">
              <h2 className="section-header">Guest Details</h2>
              {error && (
                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm mb-4">
                  <FiX size={15} /> {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label flex items-center gap-1.5"><FiUser size={13} /> Full Name</label>
                  <input type="text" className="input" required value={bookingData.guestDetails.name}
                    onChange={e => setBookingData({ ...bookingData, guestDetails: { ...bookingData.guestDetails, name: e.target.value } })} />
                </div>
                <div>
                  <label className="label flex items-center gap-1.5"><FiMail size={13} /> Email</label>
                  <input type="email" className="input" required value={bookingData.guestDetails.email}
                    onChange={e => setBookingData({ ...bookingData, guestDetails: { ...bookingData.guestDetails, email: e.target.value } })} />
                </div>
                <div>
                  <label className="label flex items-center gap-1.5"><FiPhone size={13} /> Phone Number</label>
                  <input type="tel" className="input" required value={bookingData.guestDetails.phone}
                    onChange={e => setBookingData({ ...bookingData, guestDetails: { ...bookingData.guestDetails, phone: e.target.value } })} />
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 space-y-1">
                  <p className="font-semibold mb-2">Cancellation Policy</p>
                  <p>• Free cancellation if cancelled 48+ hours before check-in</p>
                  <p>• 50% charge for cancellation between 24–48 hours</p>
                  <p>• No refund for cancellation within 24 hours</p>
                </div>

                <button type="submit" className="btn btn-primary btn-lg w-full">
                  Proceed to Payment — ₹{calculateFinalTotal().toLocaleString('en-IN')}
                </button>
              </form>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <div className="card overflow-hidden">
              <div className="h-36 overflow-hidden">
                <img src={bookingData.hotel.images?.[0] || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400'}
                  alt={bookingData.hotel.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-5">
                <h3 className="font-bold text-slate-800 mb-1">{bookingData.hotel.name}</h3>
                <p className="text-slate-500 text-sm flex items-center gap-1 mb-4"><FiMapPin size={12} />{bookingData.hotel.location}</p>

                <div className="space-y-2 text-sm">
                  {[
                    ['Room Type', <span className="capitalize">{bookingData.room?.roomType}</span>],
                    ['Check-in', bookingData.checkIn ? new Date(bookingData.checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'],
                    ['Check-out', bookingData.checkOut ? new Date(bookingData.checkOut).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'],
                    ['Nights', nights || '—'],
                    ['Rooms', bookingData.rooms],
                    ['Guests', bookingData.guests],
                    ['Room Capacity', bookingData.room ? (bookingData.room.maxGuests || bookingData.room.capacity || 1) : '—'],
                    ['Price/Night', `₹${bookingData.room?.price?.toLocaleString('en-IN')}`],
                  ].map(([label, val], i) => (
                    <div key={i} className="flex justify-between text-slate-600">
                      <span className="text-slate-400">{label}</span>
                      <span className="font-medium">{val}</span>
                    </div>
                  ))}
                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Discount</span>
                      <span>-₹{calculateDiscount().toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-slate-800 pt-3 border-t border-slate-100 text-base">
                    <span>Total</span>
                    <span>₹{calculateFinalTotal().toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Coupon */}
            <div className="card p-5">
              <h3 className="section-header"><FiTag size={14} /> Coupon Code</h3>
              <div className="flex gap-2">
                <input className="input" placeholder="Enter code"
                  value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  disabled={!!appliedCoupon} />
                {appliedCoupon
                  ? <button className="btn btn-secondary flex-shrink-0" onClick={() => { setAppliedCoupon(null); setCouponCode(''); }}><FiX size={14} /></button>
                  : <button className="btn btn-primary flex-shrink-0" onClick={applyCoupon} disabled={!couponCode || applyingCoupon}>{applyingCoupon ? '...' : 'Apply'}</button>
                }
              </div>
              {couponError && <p className="text-xs text-red-500 mt-2">{couponError}</p>}
              {appliedCoupon && (
                <div className="flex items-center gap-2 mt-2 text-xs text-emerald-600 font-medium">
                  <FiCheck size={13} /> Saving ₹{calculateDiscount().toLocaleString('en-IN')}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        booking={bookingPayload}
        totalAmount={calculateFinalTotal()}
        onPaymentSuccess={() => { setShowPaymentModal(false); localStorage.removeItem('bookingState'); setSuccess(true); }}
        onPaymentError={() => { setError('Payment failed. Please try again.'); setShowPaymentModal(false); }}
      />
    </div>
  );
};

export default BookingPage;
