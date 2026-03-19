import axios from 'axios';

const API_URL = '/api';

export const roomService = {
  createRoom: async (roomData) => {
    const response = await axios.post(`${API_URL}/rooms`, roomData);
    return response.data;
  },

  updateRoom: async (roomId, roomData) => {
    const response = await axios.put(`${API_URL}/rooms/${roomId}`, roomData);
    return response.data;
  },

  deleteRoom: async (roomId) => {
    const response = await axios.delete(`${API_URL}/rooms/${roomId}`);
    return response.data;
  },

  getRoom: async (roomId) => {
    const response = await axios.get(`${API_URL}/rooms/${roomId}`);
    return response.data;
  },

  getRoomsByHotel: async (hotelId) => {
    const response = await axios.get(`${API_URL}/rooms/hotel/${hotelId}`);
    return response.data;
  },
};

