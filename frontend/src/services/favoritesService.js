import axios from 'axios';

const API_URL = '/api';

const favoritesService = {
  getFavorites: async () => {
    const response = await axios.get(`${API_URL}/favorites`);
    return response.data;
  },

  addFavorite: async (hotelId) => {
    const response = await axios.post(`${API_URL}/favorites/${hotelId}`);
    return response.data;
  },

  removeFavorite: async (hotelId) => {
    const response = await axios.delete(`${API_URL}/favorites/${hotelId}`);
    return response.data;
  },

  checkFavorite: async (hotelId) => {
    const response = await axios.get(`${API_URL}/favorites/${hotelId}/check`);
    return response.data;
  },
};

export default favoritesService;

