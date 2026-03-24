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
export const validateCoupon = async (code, totalAmount) => {
  try {
    const response = await axios.post(`${API_URL}/coupons/validate`, {
      code,
      totalAmount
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
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to record coupon usage' };
  }
};

// Admin functions
export const getAllCoupons = async () => {
  try {
    const response = await axios.get(`${API_URL}/admin/coupons`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch coupons' };
  }
};

export const createCoupon = async (couponData) => {
  try {
    const response = await axios.post(`${API_URL}/admin/coupons`, couponData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create coupon' };
  }
};

export const updateCoupon = async (id, couponData) => {
  try {
    const response = await axios.put(`${API_URL}/admin/coupons/${id}`, couponData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to update coupon' };
  }
};

export const deleteCoupon = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/admin/coupons/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to delete coupon' };
  }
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
