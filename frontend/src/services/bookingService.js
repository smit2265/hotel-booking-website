import axios from 'axios';

const API_URL = '/api/bookings';

export const bookingService = {
  createBooking: async (bookingData) => {
    const response = await axios.post(API_URL, bookingData);
    return response.data;
  },

  getMyBookings: async () => {
    const response = await axios.get(`${API_URL}/my-bookings`);
    return response.data;
  },

  getBooking: async (id) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  },

  cancelBooking: async (id, reason) => {
    const response = await axios.put(`${API_URL}/${id}/cancel`, { reason });
    return response.data;
  },

  getPartnerBookings: async () => {
    const response = await axios.get(`${API_URL}/partner/bookings`);
    return response.data;
  },

  getAllBookings: async () => {
    const response = await axios.get(API_URL);
    return response.data;
  },

  // Admin/Partner: Get user's booking history
  getUserBookings: async (userId) => {
    const response = await axios.get(`${API_URL}/user/${userId}`);
    return response.data;
  },

  // Partner report downloads
  downloadPartnerBookingsReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await axios.get(`${API_URL}/partner/report/bookings?${queryString}`, {
      responseType: 'blob'
    });
    return response;
  },

  downloadPartnerRevenueReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await axios.get(`${API_URL}/partner/report/revenue?${queryString}`, {
      responseType: 'blob'
    });
    return response;
  },

  // Download booking bill
  downloadBookingBill: async (bookingId) => {
    const response = await axios.get(`${API_URL}/${bookingId}/bill`, {
      responseType: 'blob'
    });
    return response;
  },

  // Partner/Admin: Update booking status (confirm/complete)
  updateBookingStatus: async (bookingId, status) => {
    const response = await axios.put(`${API_URL}/${bookingId}/status`, { status });
    return response.data;
  },

  getUpcomingBookings: async () => {
    const response = await axios.get(`${API_URL}/upcoming`);
    return response.data;
  },
};

