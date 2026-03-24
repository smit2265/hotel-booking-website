import axios from 'axios';

const API_URL = '/api/hotels';

export const hotelService = {
  getHotels: async (params = {}) => {
    const response = await axios.get(API_URL, { params });
    return response.data;
  },

  getHotel: async (id, checkIn, checkOut) => {
    let params = {};
    if (checkIn && checkOut) {
      params = { checkIn, checkOut };
    }
    const response = await axios.get(`${API_URL}/${id}`, { params });
    return response.data;
  },

  createHotel: async (hotelData, files = []) => {
    const formData = new FormData();
    Object.keys(hotelData).forEach(key => {
      if (key === 'ownerId' && !hotelData[key]) return;
      if (Array.isArray(hotelData[key])) {
        formData.append(key, JSON.stringify(hotelData[key]));
      } else if (hotelData[key] !== undefined && hotelData[key] !== null) {
        formData.append(key, hotelData[key]);
      }
    });
    files.forEach(file => formData.append('images', file));
    const response = await axios.post(API_URL, formData);
    return response.data;
  },

  updateHotel: async (id, hotelData, files = []) => {
    const formData = new FormData();
    Object.keys(hotelData).forEach(key => {
      if (key === 'ownerId' && !hotelData[key]) return;
      if (Array.isArray(hotelData[key])) {
        formData.append(key, JSON.stringify(hotelData[key]));
      } else if (hotelData[key] !== undefined && hotelData[key] !== null) {
        formData.append(key, hotelData[key]);
      }
    });
    files.forEach(file => formData.append('images', file));
    const response = await axios.put(`${API_URL}/${id}`, formData);
    return response.data;
  },

  deleteHotel: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  },

  getPartnerHotels: async () => {
    const response = await axios.get(`${API_URL}/partner/my-hotels`);
    return response.data;
  },

  getPopularHotels: async () => {
    const response = await axios.get(`${API_URL}/popular`);
    return response.data;
  },

  getCitiesByState: async (state) => {
    const response = await axios.get(`${API_URL}/cities/${encodeURIComponent(state)}`);
    return response.data;
  },

  getAllStates: async () => {
    const response = await axios.get(`${API_URL}/states`);
    return response.data;
  },

  getRoomsByHotel: async (hotelId) => {
    const response = await axios.get(`/api/rooms/hotel/${hotelId}`);
    return response.data;
  },
};

