import axios from 'axios';

const API_URL = '/api/payments';

export const paymentService = {
  getKey: async () => {
    const response = await axios.get(`${API_URL}/key`);
    return response.data;
  },

  createOrder: async (bookingId, amount, method = 'unknown') => {
    const response = await axios.post(`${API_URL}/create-order`, { bookingId, amount, method });
    return response.data;
  },

  verifyPayment: async (razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId) => {
    const response = await axios.post(`${API_URL}/verify`, {
      razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId
    });
    return response.data;
  },

  getMyPayments: async () => {
    const response = await axios.get(`${API_URL}/my-payments`);
    return response.data;
  },

  getPartnerPayments: async () => {
    const response = await axios.get(`${API_URL}/partner-payments`);
    return response.data;
  },

  getAllPayments: async () => {
    const response = await axios.get(`${API_URL}/all`);
    return response.data;
  }
};
