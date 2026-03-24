import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { hotelService } from '../services/hotelService';
import { reviewService } from '../services/reviewService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import favoritesService from '../services/favoritesService';
import Navbar from '../components/Navbar';
import { hotelImg, resolveImg } from '../data/hotelImages';
import useKeyboard from '../hooks/useKeyboard';
import { FiMapPin, FiStar, FiHeart, FiWifi, FiCalendar, FiUsers, FiPhone, FiMail, FiEdit2, FiTrash2, FiChevronLeft, FiChevronRight, FiX, FiMaximize2 } from 'react-icons/fi';

const HotelDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [bookingData, setBookingData] = useState({ checkIn: '', checkOut: '', rooms: 1 });
  const [reviews, setReviews] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [userReview, setUserReview] = useState(null);
  const [hasCompletedBooking, setHasCompletedBooking] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [lightbox, setLightbox] = useState(false);
  const [roomAvailability, setRoomAvailability] = useState({});

  const totalImages = hotel?.images?.length || 1;
  const prevImage = useCallback(() => setCurrentImageIndex(i => (i - 1 + totalImages) % totalImages), [totalImages]);
  const nextImage = useCallback(() => setCurrentImageIndex(i => (i + 1) % totalImages), [totalImages]);

  useKeyboard({
    ArrowLeft:  () => prevImage(),
    ArrowRight: () => nextImage(),
    Escape:     () => setLightbox(false),
  }, !!hotel);

  useEffect(() => { fetchHotelDetails(); }, [id]);
  useEffect(() => { if (id) fetchReviews(); }, [id]);
  useEffect(() => {
    if (bookingData.checkIn && bookingData.checkOut) {
      fetchRoomAvailability(bookingData.checkIn, bookingData.checkOut);
    } else {
      setRoomAvailability({});
    }
  }, [bookingData.checkIn, bookingData.checkOut, id]);
  useEffect(() => {
    if (user?.role === 'user') { checkFavoriteStatus(); checkCompletedBooking(); fetchMyReview(); }
  }, [user, id]);

  const fetchHotelDetails = async () => {
    setLoading(true);
    try {
      const data = await hotelService.getHotel(id);
      setHotel(data.hotel);
      const r = data.rooms || [];
      setRooms(r);
      if (r.length > 0) setSelectedRoom(r[0]);
    } catch (err) { setError(err.response?.data?.message || 'Failed to load hotel'); }
    finally { setLoading(false); }
  };

  const fetchRoomAvailability = async (checkIn, checkOut) => {
    if (!checkIn || !checkOut || !id) return;
    try {
      const response = await axios.get(`/api/rooms/hotel/${id}/availability`, {
        params: { checkIn, checkOut }
      });
      // The API returns { success: true, rooms: [{ _id, availableRooms, ... }] }
      if (response.data.rooms && Array.isArray(response.data.rooms)) {
        const availability = {};
        response.data.rooms.forEach(room => {
          availability[room._id] = room.availableRooms;
        });
        setRoomAvailability(availability);
      }
    } catch (err) {
      console.error('Failed to fetch room availability:', err);
    }
  };

  const fetchReviews = async () => {
    try { const data = await reviewService.getHotelReviews(id); setReviews(data.reviews || []); } catch { }
  };

  const fetchMyReview = async () => {
    try { const data = await reviewService.getMyReview(id); setUserReview(data.review || null); if (data.review) setNewReview({ rating: data.review.rating, comment: data.review.comment }); } catch { setUserReview(null); }
  };

  const checkCompletedBooking = async () => {
    try {
      const res = await bookingService.getMyBookings();
      setHasCompletedBooking(!!(res.bookings || []).find(b => b.hotelId?._id === id && b.bookingStatus === 'completed'));
    } catch { }
  };

  const checkFavoriteStatus = async () => {
    try { const res = await favoritesService.checkFavorite(id); setIsFavorite(res.isFavorite); } catch { }
  };

  const handleFavoriteToggle = async () => {
    if (!user) { navigate('/login', { state: { from: `/hotels/${id}` } }); return; }
    if (user.role !== 'user') return;
    try {
      if (isFavorite) { await favoritesService.removeFavorite(id); setIsFavorite(false); }
      else { await favoritesService.addFavorite(id); setIsFavorite(true); }
    } catch { }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.comment.trim()) { alert('Please write a review'); return; }
    setSubmittingReview(true);
    try {
      if (editingReview) {
        await reviewService.updateReview(editingReview._id, { rating: newReview.rating, comment: newReview.comment });
        setEditingReview(null);
      } else {
        await reviewService.createReview({ hotelId: id, rating: newReview.rating, comment: newReview.comment });
      }
      setShowReviewForm(false);
      fetchReviews(); fetchMyReview(); fetchHotelDetails();
    } catch (err) { alert(err.response?.data?.message || 'Failed to submit review'); }
    finally { setSubmittingReview(false); }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await reviewService.deleteReview(reviewId);
      setUserReview(null); setNewReview({ rating: 5, comment: '' });
      fetchReviews(); fetchHotelDetails();
    } catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
  };

  const handleBooking = () => {
    if (!user) { navigate('/login', { state: { from: `/hotels/${id}` } }); return; }
    if (!bookingData.checkIn || !bookingData.checkOut) { alert('Please select check-in and check-out dates'); return; }
    if (new Date(bookingData.checkIn) >= new Date(bookingData.checkOut)) { alert('Check-out must be after check-in'); return; }
    if (!selectedRoom) { alert('Please select a room'); return; }
    navigate(`/booking/${id}`, { state: { hotel, rooms, bookingData: { ...bookingData, roomId: selectedRoom._id } } });
  };

  const calculateTotal = () => {
    if (!selectedRoom || !bookingData.checkIn || !bookingData.checkOut) return 0;
    const nights = Math.ceil((new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24));
    return nights * selectedRoom.price * bookingData.rooms;
  };

  const nights = bookingData.checkIn && bookingData.checkOut
    ? Math.ceil((new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24)) : 0;

  if (loading) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-80 shimmer rounded-2xl mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">{[1,2,3].map(i => <div key={i} className="h-32 shimmer rounded-2xl" />)}</div>
          <div className="h-80 shimmer rounded-2xl" />
        </div>
      </div>
    </div>
  );

  if (error || !hotel) return (
    <div className="min-h-screen bg-slate-50"><Navbar />
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-slate-500 text-lg">{error || 'Hotel not found'}</p>
      </div>
    </div>
  );

  const fallback = hotelImg(hotel._id);
  const images = hotel.images?.length > 0 ? hotel.images.map(img => resolveImg(img, hotel._id)) : [fallback];
  const imgCount = images.length;

  const roomTypeColor = { standard: 'badge-gray', deluxe: 'badge-blue', suite: 'badge-purple', presidential: 'badge-yellow' };
  const stars = (n) => Array.from({ length: 5 }, (_, i) => (
    <FiStar key={i} size={14} className={i < n ? 'text-amber-400 fill-current' : 'text-slate-200'} />
  ));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setLightbox(false)}>
          <button onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-all z-10">
            <FiX size={20} />
          </button>
          {imgCount > 1 && (
            <>
              <button onClick={e => { e.stopPropagation(); prevImage(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-all z-10">
                <FiChevronLeft size={26} />
              </button>
              <button onClick={e => { e.stopPropagation(); nextImage(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-all z-10">
                <FiChevronRight size={26} />
              </button>
            </>
          )}
          <img src={images[currentImageIndex]} alt={hotel.name}
            className="max-h-[88vh] max-w-[88vw] object-contain rounded-xl shadow-2xl"
            onClick={e => e.stopPropagation()}
            onError={e => { e.target.src = fallback; }} />
          {imgCount > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {images.map((_, i) => (
                <button key={i} onClick={e => { e.stopPropagation(); setCurrentImageIndex(i); }}
                  className={`rounded-full transition-all ${i === currentImageIndex ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/70'}`} />
              ))}
            </div>
          )}
          <p className="absolute bottom-14 left-1/2 -translate-x-1/2 text-white/50 text-xs">
            {currentImageIndex + 1} / {imgCount} &nbsp;·&nbsp; ← → to navigate &nbsp;·&nbsp; Esc to close
          </p>
        </div>
      )}

      {/* Image Gallery */}
      <div className="bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="relative h-80 md:h-[420px] rounded-2xl overflow-hidden cursor-pointer group/gal"
            onClick={() => setLightbox(true)}>
            <img src={images[currentImageIndex]} alt={hotel.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover/gal:scale-[1.02]"
              onError={e => { e.target.src = fallback; }} />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

            {/* Expand hint */}
            <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/40 text-white text-xs px-2.5 py-1.5 rounded-lg opacity-0 group-hover/gal:opacity-100 transition-opacity">
              <FiMaximize2 size={12} /> Click to expand
            </div>

            {/* Prev / Next arrows */}
            {imgCount > 1 && (
              <>
                <button onClick={e => { e.stopPropagation(); prevImage(); }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-black/65 text-white rounded-full flex items-center justify-center transition-all opacity-0 group-hover/gal:opacity-100">
                  <FiChevronLeft size={20} />
                </button>
                <button onClick={e => { e.stopPropagation(); nextImage(); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-black/65 text-white rounded-full flex items-center justify-center transition-all opacity-0 group-hover/gal:opacity-100">
                  <FiChevronRight size={20} />
                </button>
              </>
            )}

            {/* Dot indicators */}
            {imgCount > 1 && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <button key={i} onClick={e => { e.stopPropagation(); setCurrentImageIndex(i); }}
                    className={`rounded-full transition-all ${i === currentImageIndex ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/80'}`} />
                ))}
              </div>
            )}

            {/* Favorite */}
            <button onClick={e => { e.stopPropagation(); handleFavoriteToggle(); }}
              className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 ${isFavorite ? 'bg-red-500 text-white' : 'bg-white/90 text-slate-600 hover:text-red-500'}`}>
              <FiHeart size={18} className={isFavorite ? 'fill-current' : ''} />
            </button>

            {/* Rating + count */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-xl shadow">
                <FiStar size={14} className="text-amber-500 fill-current" />
                <span className="font-bold text-slate-800 text-sm">{hotel.rating?.toFixed(1) || '0.0'}</span>
                <span className="text-slate-500 text-xs">({hotel.reviewCount || 0} reviews)</span>
              </div>
              {imgCount > 1 && (
                <div className="flex items-center gap-1 bg-black/50 text-white text-xs px-2.5 py-1.5 rounded-xl">
                  📷 {currentImageIndex + 1}/{imgCount}
                </div>
              )}
            </div>
          </div>

          {/* Thumbnails */}
          {imgCount > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={i} onClick={() => setCurrentImageIndex(i)}
                  className={`flex-shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all ${i === currentImageIndex ? 'border-primary-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" onError={e => { e.target.src = fallback; }} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Hotel Info */}
            <div className="card p-6">
              <h1 className="text-2xl font-bold text-slate-800 mb-2">{hotel.name}</h1>
              <p className="text-slate-500 flex items-center gap-1.5 mb-4">
                <FiMapPin size={15} />
                {[hotel.city, hotel.state, hotel.country || 'India'].filter(Boolean).join(', ') || hotel.location}
              </p>
              {hotel.description && <p className="text-slate-600 leading-relaxed">{hotel.description}</p>}
            </div>

            {/* Amenities */}
            {hotel.amenities?.length > 0 && (
              <div className="card p-6">
                <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><FiWifi size={16} className="text-primary-600" /> Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {hotel.amenities.map((a, i) => <span key={i} className="badge badge-blue">{a}</span>)}
                </div>
              </div>
            )}

            {/* Rooms */}
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <h2 className="font-semibold text-slate-800">Available Rooms</h2>
              </div>
              {rooms.length === 0 ? (
                <p className="p-6 text-slate-400 text-sm">No rooms available.</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {rooms.map(room => (
                    <div key={room._id}
                      className={`px-6 py-4 cursor-pointer transition-colors ${selectedRoom?._id === room._id ? 'bg-primary-50 border-l-4 border-l-primary-500' : 'hover:bg-slate-50 border-l-4 border-l-transparent'}`}
                      onClick={() => setSelectedRoom(room)}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-1 ${selectedRoom?._id === room._id ? 'border-primary-600 bg-primary-600' : 'border-slate-300'}`} />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className={`badge capitalize ${roomTypeColor[room.roomType] || 'badge-gray'}`}>{room.roomType}</span>
                              {roomAvailability[room._id] !== undefined ? (
                                <span className={`text-xs ${roomAvailability[room._id] > 0 ? 'text-green-600' : 'text-red-600'} font-medium`}>
                                  {roomAvailability[room._id]} room{roomAvailability[room._id] !== 1 ? 's' : ''} available
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400">{room.totalRooms} room{room.totalRooms > 1 ? 's' : ''} available</span>
                              )}
                              <span className="text-xs text-slate-400 flex items-center gap-1"><FiUsers size={11} /> {room.capacity} guests</span>
                            </div>
                            {room.amenities?.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {room.amenities.map((a, i) => (
                                  <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{a}</span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-400 mt-1">No amenities listed</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-bold text-slate-800">₹{room.price?.toLocaleString('en-IN')}</p>
                          <p className="text-xs text-slate-400">per night</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Contact */}
            <div className="card p-6">
              <h2 className="font-semibold text-slate-800 mb-4">Contact Information</h2>
              <div className="space-y-2 text-sm text-slate-600">
                {hotel.ownerId?.phone && <p className="flex items-center gap-2"><FiPhone size={14} className="text-primary-500" />{hotel.ownerId.phone}</p>}
                {hotel.ownerId?.email && <p className="flex items-center gap-2"><FiMail size={14} className="text-primary-500" />{hotel.ownerId.email}</p>}
                {(hotel.address || hotel.location) && <p className="flex items-center gap-2"><FiMapPin size={14} className="text-primary-500" />{hotel.address || hotel.location}</p>}
              </div>
            </div>

            {/* Map */}
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800 flex items-center gap-2"><FiMapPin size={15} className="text-primary-600" /> Location</h2>
                {hotel.mapLink ? (
                  <a href={hotel.mapLink} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-primary-600 hover:underline font-medium">Open in Google Maps ↗</a>
                ) : (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([hotel.name, hotel.address, hotel.city, hotel.state, 'India'].filter(Boolean).join(', '))}`}
                    target="_blank" rel="noopener noreferrer"
                    className="text-xs text-primary-600 hover:underline font-medium">Open in Google Maps ↗</a>
                )}
              </div>
              <iframe
                key={hotel._id}
                title="map"
                width="100%"
                height="300"
                loading="lazy"
                className="block"
                src={`https://www.google.com/maps?q=${encodeURIComponent([hotel.name, hotel.address, hotel.city, hotel.state, 'India'].filter(Boolean).join(', '))}&output=embed&z=16`}
              />
              <div className="px-6 py-3 bg-slate-50 border-t border-slate-100">
                <p className="text-sm text-slate-600 flex items-center gap-1.5">
                  <FiMapPin size={13} className="text-primary-500 flex-shrink-0" />
                  {[hotel.address, hotel.city, hotel.state, hotel.country || 'India'].filter(Boolean).join(', ')}
                </p>
              </div>
            </div>

            {/* Reviews */}
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">Reviews ({reviews.length})</h2>
                {user?.role === 'user' && !userReview && hasCompletedBooking && (
                  <button className="btn btn-primary btn-sm" onClick={() => setShowReviewForm(!showReviewForm)}>
                    {showReviewForm ? 'Cancel' : 'Write Review'}
                  </button>
                )}
              </div>

              {user?.role === 'user' && !userReview && !hasCompletedBooking && (
                <div className="px-6 py-3 bg-amber-50 border-b border-amber-100">
                  <p className="text-amber-700 text-sm">Complete a stay to write a review.</p>
                </div>
              )}

              {showReviewForm && (
                <div className="px-6 py-5 border-b border-slate-100 bg-slate-50">
                  <h3 className="font-semibold text-slate-800 mb-4">{editingReview ? 'Edit Review' : 'Write a Review'}</h3>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="label">Rating</label>
                      <select className="input w-32" value={newReview.rating} onChange={e => setNewReview({ ...newReview, rating: Number(e.target.value) })}>
                        {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Comment</label>
                      <textarea rows={3} className="input resize-none" maxLength={500}
                        value={newReview.comment} onChange={e => setNewReview({ ...newReview, comment: e.target.value })} required />
                      <p className="text-xs text-slate-400 mt-1">{newReview.comment.length}/500</p>
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                        {submittingReview ? 'Submitting...' : editingReview ? 'Update Review' : 'Submit Review'}
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={() => { setShowReviewForm(false); setEditingReview(null); }}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {reviews.length === 0 ? (
                <p className="p-6 text-slate-400 text-sm">No reviews yet. Be the first to review!</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {reviews.map(review => (
                    <div key={review._id} className="px-6 py-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm">
                            {review.userId?.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">{review.userId?.name || 'Anonymous'}</p>
                            <div className="flex items-center gap-1 mt-0.5">{stars(review.rating)}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString('en-IN')}</p>
                          {(userReview?._id === review._id || user?.role === 'admin') && (
                            <div className="flex gap-1">
                              {userReview?._id === review._id && (
                                <button className="btn btn-sm btn-secondary gap-1" onClick={() => { setEditingReview(review); setNewReview({ rating: review.rating, comment: review.comment }); setShowReviewForm(true); }}>
                                  <FiEdit2 size={11} />
                                </button>
                              )}
                              <button className="btn btn-sm border border-red-200 text-red-500 hover:bg-red-50 gap-1" onClick={() => handleDeleteReview(review._id)}>
                                <FiTrash2 size={11} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-slate-600 text-sm ml-11">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column — Booking */}
          <div>
            <div className="card p-6 sticky top-20">
              <div className="mb-5">
                <p className="text-xs text-slate-400 mb-1">Starting from</p>
                <p className="text-3xl font-bold text-slate-800">
                  ₹{(selectedRoom?.price || hotel.pricePerNight || 0).toLocaleString('en-IN')}
                  <span className="text-sm font-normal text-slate-400 ml-1">/ night</span>
                </p>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <label className="label flex items-center gap-1.5"><FiCalendar size={13} /> Check-in</label>
                  <input type="date" className="input"
                    value={bookingData.checkIn} onChange={e => setBookingData({ ...bookingData, checkIn: e.target.value })}
                    min={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <label className="label flex items-center gap-1.5"><FiCalendar size={13} /> Check-out</label>
                  <input type="date" className="input"
                    value={bookingData.checkOut} onChange={e => setBookingData({ ...bookingData, checkOut: e.target.value })}
                    min={bookingData.checkIn || new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <label className="label">Number of Rooms</label>
                  <select className="input" value={bookingData.rooms} onChange={e => setBookingData({ ...bookingData, rooms: parseInt(e.target.value) })}>
                    {(() => {
                      const available = roomAvailability[selectedRoom?._id] !== undefined 
                        ? roomAvailability[selectedRoom._id] 
                        : selectedRoom?.totalRooms || 1;
                      const maxRooms = Math.min(5, available);
                      if (maxRooms <= 0) {
                        return <option value={0}>No rooms available</option>;
                      }
                      return Array.from({ length: maxRooms }, (_, i) => i + 1).map(n => (
                        <option key={n} value={n}>{n} Room{n > 1 ? 's' : ''}</option>
                      ));
                    })()}
                  </select>
                </div>
              </div>

              {selectedRoom && nights > 0 && (
                <div className="bg-slate-50 rounded-xl p-4 mb-4 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>₹{selectedRoom.price?.toLocaleString('en-IN')} × {nights} night{nights > 1 ? 's' : ''} × {bookingData.rooms} room{bookingData.rooms > 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-800 pt-2 border-t border-slate-200">
                    <span>Total</span>
                    <span>₹{calculateTotal().toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}

              <button className="btn btn-primary w-full py-3 text-base" onClick={handleBooking}>
                {user ? 'Book Now' : 'Login to Book'}
              </button>

              {!user && <p className="text-xs text-slate-400 text-center mt-2">You need to be logged in to book</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetailsPage;
