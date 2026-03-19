import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiStar, FiTrash2 } from 'react-icons/fi';
import adminService from '../../services/adminService';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await adminService.getAllReviews();
      setReviews(response.reviews || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    try {
      await adminService.deleteReview(reviewId);
      setReviews(reviews.filter(r => r._id !== reviewId));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete review');
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Manage Reviews</h1>
        <p className="text-gray-600">Moderate hotel reviews</p>
      </motion.div>

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-white rounded-xl h-32 animate-pulse"></div>
          ))}
        </div>
      ) : reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review, index) => (
            <motion.div
              key={review._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold">
                        {review.userId?.name?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold">{review.userId?.name || 'Unknown User'}</p>
                      <p className="text-sm text-gray-500">{review.hotelId?.name || 'Unknown Hotel'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center mb-2">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        className={`w-4 h-4 ${i < review.rating ? 'text-yellow-500' : 'text-gray-300'}`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-gray-500">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-gray-600">{review.comment}</p>
                </div>
                
                <button
                  onClick={() => handleDeleteReview(review._id)}
                  className="p-2 bg-red-50 rounded-lg hover:bg-red-100 ml-4"
                  title="Delete Review"
                >
                  <FiTrash2 className="text-red-600" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <FiStar className="mx-auto text-4xl text-gray-300 mb-4" />
          <p className="text-gray-500">No reviews found</p>
        </div>
      )}
    </div>
  );
};

export default AdminReviews;

