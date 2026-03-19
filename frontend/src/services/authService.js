import axios from 'axios';

const API_URL = '/api/auth';

export const authService = {
  login: async (email, password) => {
    const response = await axios.post(`${API_URL}/login`, { email, password });
    return response.data;
  },

  signup: async (userData) => {
    const response = await axios.post(`${API_URL}/signup`, userData);
    return response.data;
  },

  getMe: async () => {
    const response = await axios.get(`${API_URL}/me`);
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await axios.put(`${API_URL}/profile`, userData);
    return response.data;
  },

  updatePassword: async (currentPassword, newPassword) => {
    const response = await axios.put(`${API_URL}/password`, { currentPassword, newPassword });
    return response.data;
  },

  registerUser: async (userData) => {
    const response = await axios.post(`${API_URL}/register-user`, userData);
    return response.data;
  },

  registerPartner: async (userData) => {
    const response = await axios.post(`${API_URL}/register-partner`, userData);
    return response.data;
  },
};

