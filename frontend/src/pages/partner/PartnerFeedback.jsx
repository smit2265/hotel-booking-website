import { useState, useEffect } from 'react';
import { FiSend, FiMessageSquare, FiClock, FiCheckCircle, FiInbox, FiTrash2 } from 'react-icons/fi';
import { feedbackService } from '../../services/feedbackService';
import { useAuth } from '../../context/AuthContext';

const PartnerFeedback = () => {
  const { user } = useAuth();
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    message: ''
  });
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const data = await feedbackService.getMyFeedback();
      setFeedbackList(data.feedback || []);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.message.trim()) {
      alert('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      await feedbackService.createFeedback(formData);
      setFormData({ subject: '', message: '' });
      setShowForm(false);
      setSuccess('Feedback sent to admin successfully!');
      fetchFeedback();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Feedback to Admin</h1>
          <p className="text-gray-600">Send messages and get support from admin</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary flex items-center gap-2"
        >
          <FiSend /> Send Feedback
        </button>
      </div>

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      {/* Feedback Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Send Feedback to Admin</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subject
              </label>
              <input
                type="text"
                className="input"
                placeholder="Enter subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                maxLength={100}
              />
              <p className="text-xs text-gray-500 mt-1">{formData.subject.length}/100 characters</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                className="input"
                rows="5"
                placeholder="Describe your issue or feedback..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                maxLength={1000}
              />
              <p className="text-xs text-gray-500 mt-1">{formData.message.length}/1000 characters</p>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary flex items-center gap-2"
              >
                <FiSend /> {submitting ? 'Sending...' : 'Send to Admin'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Feedback History */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FiInbox /> Your Feedback History
        </h2>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">Loading feedback...</p>
          </div>
        ) : feedbackList.length > 0 ? (
          <div className="space-y-4">
            {feedbackList.map((feedback) => (
              <div
                key={feedback._id}
                className={`border rounded-lg p-4 ${feedback.isRead ? 'bg-gray-50' : 'bg-white border-primary-200'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800">{feedback.subject}</h3>
                    {feedback.isRead ? (
                      <span className="flex items-center gap-1 text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                        <FiCheckCircle /> Read
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                        <FiClock /> Pending
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(feedback.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mt-2">{feedback.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <FiMessageSquare className="text-4xl mx-auto mb-2 text-gray-300" />
            <p>No feedback sent yet</p>
            <p className="text-sm">Click "Send Feedback" to contact admin</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerFeedback;
