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
    // If there are files to upload, use FormData
    if (files.length > 0) {
      const formData = new FormData();
      // Append all hotel data fields
      Object.keys(hotelData).forEach(key => {
        if (Array.isArray(hotelData[key])) {
          formData.append(key, JSON.stringify(hotelData[key]));
        } else {
          formData.append(key, hotelData[key]);
        }
      });
      // Append each file
      files.forEach(file => {
        formData.append('images', file);
      });
      const response = await axios.post(API_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    }
    // Otherwise send as regular JSON
    const response = await axios.post(API_URL, hotelData);
    return response.data;
  },

  updateHotel: async (id, hotelData, files = []) => {
    // If there are files to upload, use FormData
    if (files.length > 0) {
      const formData = new FormData();
      // Append all hotel data fields
      Object.keys(hotelData).forEach(key => {
        if (Array.isArray(hotelData[key])) {
          formData.append(key, JSON.stringify(hotelData[key]));
        } else {
          formData.append(key, hotelData[key]);
        }
      });
      // Append each file
      files.forEach(file => {
        formData.append('images', file);
      });
      const response = await axios.put(`${API_URL}/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    }
    // Otherwise send as regular JSON
    const response = await axios.put(`${API_URL}/${id}`, hotelData);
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

  getRoomsByHotel: async (hotelId) => {
    const response = await axios.get(`/api/rooms/hotel/${hotelId}`);
    return response.data;
  },
};

