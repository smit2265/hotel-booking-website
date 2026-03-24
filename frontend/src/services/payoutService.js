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
};
