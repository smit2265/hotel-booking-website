import axios from 'axios';

const API_URL = '/api';

// Get active coupons for home page
export const getActiveCoupons = async () => {
  try {
    const response = await axios.get(`${API_URL}/coupons`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch coupons' };
  }
};

// Validate coupon code
export const validateCoupon = async (code, totalAmount, userId = null) => {
  try {
    const response = await axios.post(`${API_URL}/coupons/validate`, {
      code,
      totalAmount,
      userId
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to validate coupon' };
  }
};

// Record coupon usage
export const useCoupon = async (couponId, userId, bookingId, discountApplied) => {
  try {
    const response = await axios.post(`${API_URL}/coupons/use`, {
      couponId,
      userId,
      bookingId,
      discountApplied
    }, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to record coupon usage' };
  }
};

// Admin functions
export const getAllCoupons = async () => {
  try {
    const response = await axios.get(`${API_URL}/admin/coupons`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch coupons' };
  }
};

export const createCoupon = async (couponData) => {
  try {
    const response = await axios.post(`${API_URL}/admin/coupons`, couponData, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create coupon' };
  }
};

export const updateCoupon = async (id, couponData) => {
  try {
    const response = await axios.put(`${API_URL}/admin/coupons/${id}`, couponData, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to update coupon' };
  }
};

export const deleteCoupon = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/admin/coupons/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to delete coupon' };
  }
};

// Helper to get auth header
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default {
  getActiveCoupons,
  validateCoupon,
  useCoupon,
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
};
