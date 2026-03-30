import axios from 'axios';

const API = '/api/payouts';

export const payoutService = {
  // Admin
  getAdminLedger:      () => axios.get(`${API}/admin/ledger`).then(r => r.data),
  getPendingPayouts:   () => axios.get(`${API}/admin/pending-payouts`).then(r => r.data),
  processPayout:       (partnerId, cutoffDate) => axios.post(`${API}/admin/process/${partnerId}`, { cutoffDate }).then(r => r.data),
  getAllPayouts:        () => axios.get(`${API}/admin/all-payouts`).then(r => r.data),
  getMonthlyReport:    () => axios.get(`${API}/admin/monthly-report`).then(r => r.data),
  // Partner
  getPartnerEarnings:  () => axios.get(`${API}/partner/earnings`).then(r => r.data),
  getPayoutHistory:    () => axios.get(`${API}/partner/payout-history`).then(r => r.data),
  createPayoutRequest: (data) => axios.post(`${API}/partner/request`, data).then(r => r.data),
  getMyPayoutRequests: () => axios.get(`${API}/partner/requests`).then(r => r.data),
  // Admin
  getAllPayoutRequests: () => axios.get(`${API}/admin/requests`).then(r => r.data),
  resolvePayoutRequest:(id, data) => axios.put(`${API}/admin/requests/${id}`, data).then(r => r.data),
};
