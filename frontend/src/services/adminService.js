import axios from 'axios';

const API_URL = '/api';

export const adminService = {
  // Dashboard statistics
  getDashboardStats: async () => {
    const response = await axios.get(`${API_URL}/admin/dashboard`);
    return response.data;
  },

  // Get admin profile information
  getAdminProfile: async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/profile`);
      return response.data;
    } catch (error) {
      console.error('Error fetching admin profile:', error);
      throw error;
    }
  },

  // Update admin profile
  updateAdminProfile: async (profileData) => {
    try {
      const response = await axios.put(`${API_URL}/auth/profile`, profileData);
      return response.data;
    } catch (error) {
      console.error('Error updating admin profile:', error);
      throw error;
    }
  },

  // User management
  getUsers: async () => {
    const response = await axios.get(`${API_URL}/admin/users`);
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

  deleteUser: async (userId) => {
    const response = await axios.delete(`${API_URL}/admin/users/${userId}`);
    return response.data;
  },

  // Create new user (by admin)
  createUser: async (userData) => {
    const response = await axios.post(`${API_URL}/auth/register-user`, userData);
    return response.data;
  },

  // Partner management
  getPartners: async () => {
    const response = await axios.get(`${API_URL}/admin/partners`);
    return response.data;
  },

  blockPartner: async (partnerId) => {
    const response = await axios.put(`${API_URL}/admin/partners/${partnerId}/block`);
    return response.data;
  },

  unblockPartner: async (partnerId) => {
    const response = await axios.put(`${API_URL}/admin/partners/${partnerId}/unblock`);
    return response.data;
  },

  approvePartner: async (partnerId) => {
    const response = await axios.put(`${API_URL}/admin/partners/${partnerId}/approve`);
    return response.data;
  },

  rejectPartner: async (partnerId) => {
    const response = await axios.put(`${API_URL}/admin/partners/${partnerId}/reject`);
    return response.data;
  },

  // Hotel management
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

  // Booking management
  getAllBookings: async () => {
    const response = await axios.get(`${API_URL}/admin/bookings`);
    return response.data;
  },

  cancelBooking: async (bookingId, reason) => {
    const response = await axios.put(`${API_URL}/admin/bookings/${bookingId}/cancel`, { reason });
    return response.data;
  },

  // Reviews management
  getAllReviews: async () => {
    const response = await axios.get(`${API_URL}/admin/reviews`);
    return response.data;
  },

  deleteReview: async (reviewId) => {
    const response = await axios.delete(`${API_URL}/admin/reviews/${reviewId}`);
    return response.data;
  },

  // Recent activities
  getRecentActivities: async () => {
    const response = await axios.get(`${API_URL}/admin/activities`);
    return response.data;
  },

  // Email notifications
  sendBookingNotification: async (bookingId) => {
    const response = await axios.post(`${API_URL}/bookings/${bookingId}/notify/booking`);
    return response.data;
  },

  sendCancellationNotification: async (bookingId) => {
    const response = await axios.post(`${API_URL}/bookings/${bookingId}/notify/cancellation`);
    return response.data;
  },

  // Warning email
  sendWarning: async (hotelId, reasons, deadline) => {
    const response = await axios.post(`${API_URL}/admin/hotels/${hotelId}/warning`, { 
      reasons, 
      deadline 
    });
    return response.data;
  },

  // Warning email for users
  sendUserWarning: async (userId, reasons, deadline) => {
    const response = await axios.post(`${API_URL}/admin/users/${userId}/warning`, { 
      reasons, 
      deadline 
    });
    return response.data;
  },

  // Warning email for partners
  sendPartnerWarning: async (partnerId, reasons, deadline) => {
    const response = await axios.post(`${API_URL}/admin/partners/${partnerId}/warning`, { 
      reasons, 
      deadline 
    });
    return response.data;
  },

  // Reports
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

// Default export for backward compatibility
export default adminService;
