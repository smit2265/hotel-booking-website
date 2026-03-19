import axios from 'axios';

const API_URL = '/api/feedback';

export const feedbackService = {
  createFeedback: async (feedbackData) => {
    const response = await axios.post(API_URL, feedbackData);
    return response.data;
  },

  getMyFeedback: async () => {
    const response = await axios.get(`${API_URL}/my`);
    return response.data;
  },

  getAllFeedback: async () => {
    const response = await axios.get(API_URL);
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await axios.put(`${API_URL}/${id}/read`);
    return response.data;
  },

  deleteFeedback: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await axios.get(`${API_URL}/unread-count`);
    return response.data;
  },
};
