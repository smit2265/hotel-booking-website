import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiMessageSquare, FiCheckCircle, FiClock, FiTrash2, FiInbox, FiUser, FiMail } from 'react-icons/fi';
import { feedbackService } from '../../services/feedbackService';

const AdminFeedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const data = await feedbackService.getAllFeedback();
      setFeedbackList(data.feedback || []);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await feedbackService.markAsRead(id);
      fetchFeedback();
    } catch (error) {
      alert('Failed to mark as read');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return;
    
    try {
      await feedbackService.deleteFeedback(id);
      setSelectedFeedback(null);
      fetchFeedback();
      alert('Feedback deleted successfully');
    } catch (error) {
      alert('Failed to delete feedback');
    }
  };

  const unreadCount = feedbackList.filter(f => !f.isRead).length;

  return (
    <div className="p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-gray-800">Partner Feedback</h1>
          <p className="text-gray-600">View and manage feedback from hotel partners</p>
        </motion.div>

        {unreadCount > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded-lg"
          >
            <div className="flex items-center gap-2 text-blue-700">
              <FiInbox className="text-xl" />
              <span className="font-semibold">{unreadCount} unread feedback</span>
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl h-32 animate-pulse shadow"></div>
              ))}
            </div>
            <div className="bg-white rounded-xl h-64 animate-pulse shadow"></div>
          </div>
        ) : feedbackList.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Feedback List */}
            <div className="space-y-4">
              {feedbackList.map((feedback) => (
                <motion.div
                  key={feedback._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setSelectedFeedback(feedback)}
                  className={`bg-white rounded-xl shadow-lg p-5 cursor-pointer transition-all hover:shadow-xl ${
                    selectedFeedback && selectedFeedback._id === feedback._id
                      ? 'ring-2 ring-primary-500'
                      : ''
                  } ${!feedback.isRead ? 'border-l-4 border-l-blue-500' : ''}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        feedback.isRead ? 'bg-gray-100' : 'bg-blue-100'
                      }`}>
                        <FiMail className={feedback.isRead ? 'text-gray-400' : 'text-blue-600'} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{feedback.subject}</h3>
                        <p className="text-sm text-gray-500">{feedback.senderId?.name || 'Unknown Partner'}</p>
                      </div>
                    </div>
                    {feedback.isRead ? (
                      <span className="flex items-center gap-1 text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                        <FiCheckCircle /> Read
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                        <FiClock /> New
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-2">{feedback.message}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(feedback.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Feedback Details */}
            <div className="bg-white rounded-xl shadow-lg p-6 h-fit sticky top-6">
              {selectedFeedback ? (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <FiUser className="text-primary-600 text-xl" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">{selectedFeedback.subject}</h2>
                      <p className="text-sm text-gray-500">{selectedFeedback.senderId?.name}</p>
                    </div>
                  </div>

                  <div className="border-t pt-4 mt-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase">From</label>
                        <p className="text-sm text-gray-800">{selectedFeedback.senderId?.email}</p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-500 uppercase">Date</label>
                        <p className="text-sm text-gray-800">
                          {new Date(selectedFeedback.createdAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="text-xs font-medium text-gray-500 uppercase">Status</label>
                      <div className="mt-1">
                        {selectedFeedback.isRead ? (
                          <span className="inline-flex items-center gap-1 text-green-600 bg-green-100 px-3 py-1 rounded-full text-sm">
                            <FiCheckCircle /> Read
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-blue-600 bg-blue-100 px-3 py-1 rounded-full text-sm">
                            <FiClock /> Unread
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="text-xs font-medium text-gray-500 uppercase">Message</label>
                      <div className="mt-2 p-4 bg-gray-50 rounded-lg border">
                        <p className="text-gray-800 whitespace-pre-wrap">{selectedFeedback.message}</p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t">
                      {!selectedFeedback.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(selectedFeedback._id)}
                          className="flex-1 btn btn-primary flex items-center justify-center gap-2"
                        >
                          <FiCheckCircle /> Mark as Read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(selectedFeedback._id)}
                        className="flex-1 btn btn-danger flex items-center justify-center gap-2"
                      >
                        <FiTrash2 /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiMessageSquare className="text-3xl text-gray-300" />
                  </div>
                  <p className="text-gray-500">Select a feedback to view details</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-12 text-center"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiInbox className="text-3xl text-gray-300" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Feedback Yet</h3>
            <p className="text-gray-500">Partner feedback will appear here</p>
          </motion.div>
        )}
    </div>
  );
};

export default AdminFeedback;
