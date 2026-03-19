import axios from 'axios';

const API_URL = '/api/reviews';

export const reviewService = {
  getMyReview: async (hotelId) => {
    const response = await axios.get(`${API_URL}/my-review/${hotelId}`);
    return response.data;
  },

  getHotelReviews: async (hotelId) => {
    const response = await axios.get(`${API_URL}/hotel/${hotelId}`);
    return response.data;
  },

  createReview: async (reviewData) => {
    const response = await axios.post(API_URL, reviewData);
    return response.data;
  },

  updateReview: async (id, reviewData) => {
    const response = await axios.put(`${API_URL}/${id}`, reviewData);
    return response.data;
  },

  deleteReview: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  },

  getAllReviews: async () => {
    const response = await axios.get(API_URL);
    return response.data;
  },

  approveReview: async (id, isApproved) => {
    const response = await axios.put(`${API_URL}/${id}/approve`, { isApproved });
    return response.data;
  },
};

