import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMapPin, FiStar, FiWifi, FiCoffee, FiPhone, FiCalendar, FiHeart, FiShare2, FiCheck, FiUser, FiSend, FiTrash2, FiEdit, FiX, FiChevronLeft, FiChevronRight, FiMaximize2 } from 'react-icons/fi';
import { hotelService } from '../services/hotelService';
import { reviewService } from '../services/reviewService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import favoritesService from '../services/favoritesService';
import Navbar from '../components/Navbar';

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
  const [showGallery, setShowGallery] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    rooms: 1
  });

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [userReview, setUserReview] = useState(null);
  const [hasCompletedBooking, setHasCompletedBooking] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  useEffect(() => {
    fetchHotelDetails();
  }, [id]);

  useEffect(() => {
    if (user && user.role === 'user') {
      checkFavoriteStatus();
      checkCompletedBooking();
    }
  }, [user, id]);

  useEffect(() => {
    if (id) {
      fetchReviews();
    }
  }, [id]);

  useEffect(() => {
    if (user && user.role === 'user' && id) {
      fetchMyReview();
    }
  }, [user, id]);

  const fetchMyReview = async () => {
    try {
      const data = await reviewService.getMyReview(id);
      setUserReview(data.review || null);
      if (data.review) {
        setNewReview({ rating: data.review.rating, comment: data.review.comment });
      }
    } catch {
      setUserReview(null);
    }
  };

  const checkCompletedBooking = async () => {
    if (!user || user.role !== 'user') return;
    
    try {
      const response = await bookingService.getMyBookings();
      const bookings = response.bookings || [];
      const completedBooking = bookings.find(
        booking => booking.hotelId?._id === id && booking.status === 'completed'
      );
      setHasCompletedBooking(!!completedBooking);
    } catch (error) {
      console.error('Error checking booking status:', error);
    }
  };

  const fetchHotelDetails = async () => {
    setLoading(true);
    try {
      const hotelData = await hotelService.getHotel(id);
      setHotel(hotelData.hotel);
      
      const roomsData = await hotelService.getRoomsByHotel(id);
      setRooms(roomsData.rooms || []);
      
      if (roomsData.rooms && roomsData.rooms.length > 0) {
        setSelectedRoom(roomsData[0]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load hotel details');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    setReviewsLoading(true);
    try {
      const data = await reviewService.getHotelReviews(id);
      setReviews(data.reviews || []);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.comment.trim()) {
      alert('Please write a review');
      return;
    }
    setSubmittingReview(true);
    try {
      if (editingReview) {
        await reviewService.updateReview(editingReview._id, {
          rating: newReview.rating,
          comment: newReview.comment
        });
        setEditingReview(null);
        alert('Review updated successfully!');
      } else {
        await reviewService.createReview({
          hotelId: id,
          rating: newReview.rating,
          comment: newReview.comment
        });
        alert('Review submitted successfully!');
      }
      setShowReviewForm(false);
      fetchReviews();
      fetchMyReview();
      fetchHotelDetails();
    } catch (err) {
      alert(err.response?.data?.message || (editingReview ? 'Failed to update review' : 'Failed to submit review'));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await reviewService.deleteReview(reviewId);
      setUserReview(null);
      setNewReview({ rating: 5, comment: '' });
      fetchReviews();
      fetchHotelDetails();
      alert('Review deleted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete review');
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setNewReview({ rating: review.rating, comment: review.comment });
    setShowReviewForm(true);
    setTimeout(() => document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const checkFavoriteStatus = async () => {
    try {
      const response = await favoritesService.checkFavorite(id);
      setIsFavorite(response.isFavorite);
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const handleFavoriteToggle = async () => {
    if (!user) {
      alert('Please login to add favorites');
      return;
    }

    if (user.role !== 'user') {
      alert('Only users can add favorites');
      return;
    }

    try {
      if (isFavorite) {
        await favoritesService.removeFavorite(id);
        setIsFavorite(false);
      } else {
        await favoritesService.addFavorite(id);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleBooking = () => {
    if (!user) {
      navigate('/login', { state: { from: `/hotels/${id}` } });
      return;
    }

    // Allow user, partner, and admin roles to book
    if (!['user', 'partner', 'admin'].includes(user.role)) {
      alert('You must be logged in as a user to book hotels');
      return;
    }

    if (!bookingData.checkIn || !bookingData.checkOut) {
      alert('Please select check-in and check-out dates');
      return;
    }

    if (new Date(bookingData.checkIn) > new Date(bookingData.checkOut)) {
      alert('Check-out date must be after check-in date');
      return;
    }

    navigate(`/booking/${id}`, {
      state: {
        hotel,
        rooms,
        bookingData: {
          ...bookingData,
          roomId: selectedRoom._id
        }
      }
    });
  };

  const calculateTotal = () => {
    if (!selectedRoom || !bookingData.checkIn || !bookingData.checkOut) return 0;
    const nights = Math.ceil(
      (new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24)
    );
    return nights * selectedRoom.price * bookingData.rooms;
  };

  const getAmenityIcon = (amenity) => {
    const lowerAmenity = amenity.toLowerCase();
    if (lowerAmenity.includes('wifi')) return <FiWifi />;
    if (lowerAmenity.includes('coffee') || lowerAmenity.includes('breakfast')) return <FiCoffee />;
    return <FiCheck />;
  };

  const defaultImage = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500';
  const resolveImg = (img) => {
    if (!img) return defaultImage;
    if (img.startsWith('http') || img.startsWith('blob:')) return img;
    return img.startsWith('/') ? img : '/' + img;
  };
  const images = hotel?.images?.length > 0 ? hotel.images.map(resolveImg) : [defaultImage];

  const prevImage = useCallback(() => setCurrentImageIndex(i => (i - 1 + images.length) % images.length), [images.length]);
  const nextImage = useCallback(() => setCurrentImageIndex(i => (i + 1) % images.length), [images.length]);

  useEffect(() => {
    if (!showGallery) return;
    const handler = (e) => {
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'Escape') setShowGallery(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showGallery, prevImage, nextImage]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-300 rounded-xl mb-8"></div>
            <div className="h-8 bg-gray-300 rounded w-1/2 mb-4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 h-96 bg-gray-300 rounded-xl"></div>
              <div className="h-96 bg-gray-300 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Hotel Not Found</h2>
            <p className="text-gray-600 mb-8">{error || 'The hotel you are looking for does not exist.'}</p>
            <button onClick={() => navigate('/hotels')} className="btn btn-primary">
              Browse Hotels
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Image Gallery */}
      <div className="relative bg-black">
        {/* Main image */}
        <div className="relative h-[480px] overflow-hidden cursor-pointer" onClick={() => setShowGallery(true)}>
          <AnimatePresence mode="wait">
            <motion.img
              key={currentImageIndex}
              src={images[currentImageIndex]}
              alt={hotel.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = defaultImage; }}
            />
          </AnimatePresence>
          {/* Dark gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          {/* Expand hint */}
          <div className="absolute bottom-4 right-4 bg-black/50 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 backdrop-blur-sm">
            <FiMaximize2 size={12} /> Click to expand
          </div>

          {/* Dot indicators */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={e => { e.stopPropagation(); setCurrentImageIndex(idx); }}
                  className={`rounded-full transition-all duration-200 ${
                    idx === currentImageIndex ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Prev/Next arrows on main image */}
          {images.length > 1 && (
            <>
              <button onClick={e => { e.stopPropagation(); prevImage(); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-all">
                <FiChevronLeft size={20} />
              </button>
              <button onClick={e => { e.stopPropagation(); nextImage(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/40 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-all">
                <FiChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="flex gap-2 px-4 py-3 bg-black/80 overflow-x-auto scrollbar-hide">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImageIndex(idx)}
                className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === currentImageIndex ? 'border-white opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
                }`}
              >
                <img src={img} alt={`thumb-${idx}`} className="w-full h-full object-cover"
                  onError={e => { e.target.src = defaultImage; }} />
              </button>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button onClick={handleFavoriteToggle}
            className="bg-white/90 backdrop-blur-sm p-2.5 rounded-full shadow-lg hover:bg-white transition-colors">
            <FiHeart className={`text-lg ${isFavorite ? 'text-red-500 fill-red-500' : 'text-gray-700'}`} />
          </button>
          <button className="bg-white/90 backdrop-blur-sm p-2.5 rounded-full shadow-lg hover:bg-white transition-colors">
            <FiShare2 className="text-lg text-gray-700" />
          </button>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {showGallery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex flex-col"
          >
            {/* Top bar */}
            <div className="flex items-center justify-between px-6 py-4 flex-shrink-0">
              <span className="text-white/70 text-sm">{currentImageIndex + 1} / {images.length}</span>
              <h3 className="text-white font-semibold">{hotel.name}</h3>
              <button onClick={() => setShowGallery(false)}
                className="text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors">
                <FiX size={22} />
              </button>
            </div>

            {/* Main lightbox image */}
            <div className="flex-1 flex items-center justify-center relative px-16 min-h-0">
              <button onClick={prevImage}
                className="absolute left-4 w-12 h-12 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-all">
                <FiChevronLeft size={24} />
              </button>

              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImageIndex}
                  src={images[currentImageIndex]}
                  alt={`${hotel.name} - ${currentImageIndex + 1}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="max-h-full max-w-full object-contain rounded-lg select-none"
                  onError={e => { e.target.src = defaultImage; }}
                  draggable={false}
                />
              </AnimatePresence>

              <button onClick={nextImage}
                className="absolute right-4 w-12 h-12 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-all">
                <FiChevronRight size={24} />
              </button>
            </div>

            {/* Thumbnail strip in lightbox */}
            <div className="flex gap-2 px-6 py-4 overflow-x-auto flex-shrink-0 justify-center">
              {images.map((img, idx) => (
                <button key={idx} onClick={() => setCurrentImageIndex(idx)}
                  className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                    idx === currentImageIndex ? 'border-white scale-105' : 'border-transparent opacity-40 hover:opacity-70'
                  }`}>
                  <img src={img} alt={`thumb-${idx}`} className="w-full h-full object-cover"
                    onError={e => { e.target.src = defaultImage; }} />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hotel Info Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-start flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{hotel.name}</h1>

              <div className="flex items-center text-gray-600 gap-4">
                <div className="flex items-center">
                  <FiMapPin className="mr-1" />
                  {hotel.location}
                </div>
                <div className="flex items-center bg-primary-50 px-2 py-1 rounded">
                  <FiStar className="text-yellow-500 mr-1" />
                  <span className="font-semibold">{hotel.rating?.toFixed(1) || '0.0'}</span>
                  <span className="text-gray-500 ml-1">({hotel.reviewCount || 0} reviews)</span>
                </div>
              </div>
              {hotel.address && (
                <div className="mt-2">
                  <p className="text-sm text-gray-500 font-medium">📍 Full Address:</p>
                  <a 

href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.name + ' ' + hotel.address)}`}

                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-800 font-medium inline-flex items-center gap-1"
                  >
                    {hotel.address}
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.083 9h1.946c.089-1.546.383-2.97.837-4.118A6.004 6.004 0 004.083 9zM10 2a8 8 0 100 16 8 8 0 000-16zm0 2c-.076 0-.232.032-.465.262-.238.234-.497.623-.737 1.182-.389.907-.673 2.142-.766 3.556h3.936c-.093-1.414-.377-2.649-.766-3.556-.24-.559-.499-.948-.737-1.182C10.232 4.032 10.076 4 10 4zm0 5c-.535 0-1.002.465-1.094 1.026h2.188C11.002 9.465 10.535 9 10 9zm0 4a2 2 0 100 4 2 2 0 000-4z" clipRule="evenodd"/>
                    </svg>
                  </a>
                </div>
              )}

            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary-600">
                ₹{hotel.pricePerNight?.toLocaleString('en-IN')}
              </div>
              <span className="text-gray-500">per night</span>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h2 className="text-xl font-semibold mb-4">About this hotel</h2>
              <p className="text-gray-600 leading-relaxed">
                {hotel.description || 'Welcome to our beautiful hotel. We offer comfortable accommodations with excellent amenities and service. Enjoy your stay with us!'}
              </p>
            </motion.div>

            {/* Amenities */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h2 className="text-xl font-semibold mb-4">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {hotel.amenities?.map((amenity, idx) => (
                  <div key={idx} className="flex items-center text-gray-600">
                    <span className="text-primary-600 mr-2">{getAmenityIcon(amenity)}</span>
                    {amenity}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Rooms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h2 className="text-xl font-semibold mb-4">Available Rooms</h2>
              {rooms.length > 0 ? (
                <div className="space-y-4">
                  {rooms.map((room) => (
                    <div
                      key={room._id}
                      onClick={() => setSelectedRoom(room)}
                      className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        selectedRoom?._id === room._id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg capitalize">{room.roomType}</h3>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {room.amenities?.slice(0, 4).map((amenity, idx) => (
                              <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                {amenity}
                              </span>
                            ))}
                          </div>
                          <div className="mt-2 text-sm text-gray-500">
                            Max {room.maxGuests} guests • {room.totalRooms} rooms available
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary-600">
                            ₹{room.price?.toLocaleString('en-IN')}
                          </div>
                          <span className="text-gray-500 text-sm">per night</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No rooms available at the moment
                </div>
              )}
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h2 className="text-xl font-semibold mb-4">Contact</h2>
              <div className="space-y-2 text-gray-600">
{hotel.ownerId && hotel.ownerId.phone && (
                  <div className="flex items-center">
                    <FiPhone className="mr-2" />
                    {hotel.ownerId.phone}
                  </div>
                )}
                {hotel.ownerId && hotel.ownerId.email && (
                  <div className="flex items-center">
                    <span className="mr-2">✉</span>
                    {hotel.ownerId.email}
                  </div>
                )}
                {hotel.address && (
                  <div className="flex items-center">
                    <FiMapPin className="mr-2" />
                    {hotel.address}
                  </div>
                )}
                {hotel.ownerId && hotel.ownerId.name && (
                  <div className="flex items-center">
                    <span className="mr-2">👤</span>
                    Partner: {hotel.ownerId.name}
                  </div>
                )}

              </div>
            </motion.div>

            {/* Reviews Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Reviews</h2>
                {user && user.role === 'user' && userReview && (
                  <button
                    onClick={() => handleEditReview(userReview)}
                    className="btn btn-primary text-sm py-2 flex items-center gap-1"
                  >
                    <FiEdit /> Edit Review
                  </button>
                )}
                {user && user.role === 'user' && !userReview && hasCompletedBooking && (
                  <button
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="btn btn-primary text-sm py-2 flex items-center gap-1"
                  >
                    Write a Review
                  </button>
                )}
                {user && user.role === 'user' && !userReview && !hasCompletedBooking && (
                  <div className="text-sm text-gray-500 bg-gray-100 px-3 py-2 rounded-lg">
                    Complete a booking to write a review
                  </div>
                )}
              </div>

              {/* Review Form */}
              {showReviewForm && (
                <form id="review-form" onSubmit={handleSubmitReview} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-3">{editingReview ? 'Edit your review' : 'Share your experience'}</h3>
                  
                  <div className="mb-3">
                    <label className="block text-sm font-medium mb-1">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReview({ ...newReview, rating: star })}
                          className="text-2xl focus:outline-none"
                        >
                          <FiStar 
                            className={star <= newReview.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="block text-sm font-medium mb-1">Your Review</label>
                    <textarea
                      className="input"
                      rows="3"
                      placeholder="Share your experience at this hotel..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      maxLength={500}
                    />
                    <p className="text-xs text-gray-500 mt-1">{newReview.comment.length}/500 characters</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="btn btn-primary flex items-center gap-2"
                    >
                      <FiSend />
                      {submittingReview ? (editingReview ? 'Updating...' : 'Submitting...') : (editingReview ? 'Update Review' : 'Submit Review')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowReviewForm(false); setEditingReview(null); setNewReview({ rating: 5, comment: '' }); }}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Reviews List */}
              {reviewsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                  <p className="text-gray-500 mt-2">Loading reviews...</p>
                </div>
              ) : reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review._id} className="border-b pb-4 last:border-b-0">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                            <FiUser className="text-primary-600" />
                          </div>
                          <div>
                            <p className="font-medium">{review.userId?.name || 'Anonymous'}</p>
                            <div className="flex items-center">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FiStar
                                  key={star}
                                  className={`text-sm ${star <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <p className="mt-2 text-gray-600">{review.comment}</p>
                      {(userReview && userReview._id === review._id) || (user && (user.role === 'admin' || (user.role === 'partner' && hotel?.ownerId?._id === user._id))) ? (
                        <div className="flex gap-2 mt-2">
                          {userReview && userReview._id === review._id && (
                            <button
                              onClick={() => handleEditReview(review)}
                              className="text-blue-500 text-sm flex items-center gap-1 hover:underline"
                            >
                              <FiEdit /> Edit
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteReview(review._id)}
                            className="text-red-500 text-sm flex items-center gap-1 hover:underline"
                          >
                            <FiTrash2 /> {userReview && userReview._id === review._id ? 'Delete my review' : 'Delete'}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FiStar className="text-4xl mx-auto mb-2 text-gray-300" />
                  <p>No reviews yet. Be the first to share your experience!</p>
                </div>
              )}
            </motion.div>
          </div>

          {/* Booking Sidebar */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-lg p-6 sticky top-24"
            >
              <h2 className="text-xl font-semibold mb-4">Book Your Stay</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="label">Check-in</label>
                  <div className="relative">
                    <FiCalendar className="absolute top-3 left-3 text-gray-400" />
                    <input
                      type="date"
                      className="input pl-10"
                      value={bookingData.checkIn}
                      onChange={(e) => setBookingData({ ...bookingData, checkIn: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Check-out</label>
                  <div className="relative">
                    <FiCalendar className="absolute top-3 left-3 text-gray-400" />
                    <input
                      type="date"
                      className="input pl-10"
                      value={bookingData.checkOut}
                      onChange={(e) => setBookingData({ ...bookingData, checkOut: e.target.value })}
                      min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="label">Rooms</label>
                      <select
                      className="input"
                      value={bookingData.rooms}
                      onChange={(e) => setBookingData({ ...bookingData, rooms: parseInt(e.target.value) })}
                    >
                      {Array.from({length: Math.min(5, selectedRoom?.totalRooms || 1)}, (_, i) => i + 1).map(num => (
                        <option key={num} value={num}>{num} {num === 1 ? 'Room' : 'Rooms'}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedRoom && bookingData.checkIn && bookingData.checkOut && (
                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600">
                        ₹{selectedRoom.price?.toLocaleString('en-IN')} x{' '}
                        {Math.ceil(
                          (new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) /
                            (1000 * 60 * 60 * 24)
                        )}{' '}
                        nights x {bookingData.rooms} rooms
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold text-2xl text-primary-600">
                        ₹{calculateTotal().toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                )}

                {user ? (
                  <button
                    onClick={handleBooking}
                    className="btn btn-primary w-full py-3"
                  >
                    Book Now - ₹{calculateTotal().toLocaleString('en-IN')}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      console.log('LOGIN BUTTON CLICKED');
                      navigate('/login', { state: { from: `/hotels/${id}` } });
                    }}
                    className="btn btn-primary w-full py-3"
                  >
                    Login to Book
                  </button>
                )}
                
                {/* Debug info - remove in production */}
                {process.env.NODE_ENV === 'development' && (
                  <div className="text-xs text-gray-400 mt-2 text-center">
                    User: {user ? `${user.name} (${user.role})` : 'Not logged in'}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetailsPage;

