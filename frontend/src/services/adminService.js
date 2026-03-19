import axios from 'axios';

const API_URL = '/api';

const adminService = {
  getDashboardStats: async () => {
    const response = await axios.get(`${API_URL}/admin/dashboard`);
    return response.data;
  },

  getUsers: async () => {
    const response = await axios.get(`${API_URL}/admin/users`);
    return response.data;
  },

  getPartners: async () => {
    const response = await axios.get(`${API_URL}/admin/partners`);
    return response.data;
  },

  blockUser: async (userId) => {
    const response = await axios.put(`${API_URL}/admin/users/${userId}/block`);
    return response.data;
  },

  unblockUser: async (userId) => {
    const response = await axios.put(`${API_URL}/admin/users/${userId}/unblock`);
    return response.data;
  },

  blockPartner: async (partnerId) => {
    const response = await axios.put(`${API_URL}/admin/partners/${partnerId}/block`);
    return response.data;
  },

  // Block/unblock partner
  blockPartner: async (partnerId) => {
    const response = await axios.put(`${API_URL}/admin/partners/${partnerId}/block`);
    return response.data;
  },

  unblockPartner: async (partnerId) => {
    const response = await axios.put(`${API_URL}/admin/partners/${partnerId}/unblock`);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await axios.delete(`${API_URL}/admin/users/${userId}`);
    return response.data;
  },

  getAllHotels: async () => {
    const response = await axios.get(`${API_URL}/admin/hotels`);
    return response.data;
  },

  approveHotel: async (hotelId) => {
    const response = await axios.put(`${API_URL}/admin/hotels/${hotelId}/approve`);
    return response.data;
  },

  rejectHotel: async (hotelId) => {
    const response = await axios.put(`${API_URL}/admin/hotels/${hotelId}/reject`);
    return response.data;
  },

  deleteHotel: async (hotelId) => {
    const response = await axios.delete(`${API_URL}/admin/hotels/${hotelId}`);
    return response.data;
  },

  getAllBookings: async () => {
    const response = await axios.get(`${API_URL}/admin/bookings`);
    return response.data;
  },

  cancelBooking: async (bookingId) => {
    const response = await axios.put(`${API_URL}/admin/bookings/${bookingId}/cancel`);
    return response.data;
  },

  // Email notifications for admin panel
  sendBookingNotification: async (bookingId) => {
    const response = await axios.post(`${API_URL}/bookings/${bookingId}/notify/booking`);
    return response.data;
  },
  sendCancellationNotification: async (bookingId) => {
    const response = await axios.post(`${API_URL}/bookings/${bookingId}/notify/cancellation`);
    return response.data;
  },

  getAllReviews: async () => {
    const response = await axios.get(`${API_URL}/admin/reviews`);
    return response.data;
  },

  deleteReview: async (reviewId) => {
    const response = await axios.delete(`${API_URL}/admin/reviews/${reviewId}`);
    return response.data;
  },

  sendWarning: async (hotelId, reasons, deadline) => {
    const response = await axios.post(`${API_URL}/admin/hotels/${hotelId}/warning`, { reasons, deadline });
    return response.data;
  },

  getRecentActivities: async () => {
    const response = await axios.get(`${API_URL}/admin/activities`);
    return response.data;
  },

  // Report download methods
  downloadBookingsReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await axios.get(`${API_URL}/admin/reports/bookings?${queryString}`, {
      responseType: 'blob'
    });
    return response;
  },

  downloadHotelsReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await axios.get(`${API_URL}/admin/reports/hotels?${queryString}`, {
      responseType: 'blob'
    });
    return response;
  },

  downloadUsersReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await axios.get(`${API_URL}/admin/reports/users?${queryString}`, {
      responseType: 'blob'
    });
    return response;
  },

  downloadRevenueReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await axios.get(`${API_URL}/admin/reports/revenue?${queryString}`, {
      responseType: 'blob'
    });
    return response;
  }
};

export default adminService;

