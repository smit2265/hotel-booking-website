import { useState, useEffect } from 'react';
import couponService from '../../services/couponService';
import { FiPlus, FiEdit2, FiTrash2, FiTag } from 'react-icons/fi/index.js';

const empty = { code:'', description:'', discountType:'percentage', discountValue:'', minBookingAmount:'', validFrom:'', validUntil:'', usageLimit:'', perUserLimit:'1', isActive:true };

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState(empty);

  useEffect(() => { fetchCoupons(); }, []);

  const fetchCoupons = async () => {
    try { const r = await couponService.getAllCoupons(); setCoupons(r.coupons); }
    catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData, discountValue: parseFloat(formData.discountValue), minBookingAmount: formData.minBookingAmount ? parseFloat(formData.minBookingAmount) : 0, validFrom: formData.validFrom || new Date(), validUntil: new Date(formData.validUntil), usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null, perUserLimit: formData.perUserLimit ? parseInt(formData.perUserLimit) : null };
      if (editingCoupon) await couponService.updateCoupon(editingCoupon._id, data);
      else await couponService.createCoupon(data);
      fetchCoupons(); closeModal();
    } catch (err) { alert(err.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try { await couponService.deleteCoupon(id); fetchCoupons(); }
    catch (err) { alert(err.message || 'Failed'); }
  };

  const openEdit = (c) => {
    setEditingCoupon(c);
    setFormData({ code: c.code, description: c.description, discountType: c.discountType, discountValue: c.discountValue.toString(), minBookingAmount: c.minBookingAmount?.toString() || '', validFrom: new Date(c.validFrom).toISOString().split('T')[0], validUntil: new Date(c.validUntil).toISOString().split('T')[0], usageLimit: c.usageLimit?.toString() || '', perUserLimit: c.perUserLimit?.toString() || '1', isActive: c.isActive });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingCoupon(null); setFormData(empty); };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h2 className="page-title">Coupons</h2><p className="page-subtitle">Create and manage discount coupons</p></div>
        <button className="btn btn-primary gap-2" onClick={() => setShowModal(true)}><FiPlus size={16} /> Add Coupon</button>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3].map(i => <div key={i} className="h-10 shimmer rounded-xl" />)}</div>
        ) : coupons.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3"><FiTag className="text-slate-400 text-xl" /></div>
            <p className="text-slate-500 mb-4">No coupons yet.</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create First Coupon</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-auto w-full">
              <thead><tr><th>Code</th><th>Description</th><th>Discount</th><th>Min Amount</th><th>Valid Until</th><th>Usage</th><th>Per User</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {coupons.map(c => (
                  <tr key={c._id}>
                    <td><span className="badge badge-blue font-bold">{c.code}</span></td>
                    <td className="text-slate-600">{c.description}</td>
                    <td className="font-semibold text-emerald-600">{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                    <td>₹{c.minBookingAmount || 0}</td>
                    <td>{new Date(c.validUntil).toLocaleDateString('en-IN')}</td>
                    <td>{c.usageCount || 0}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</td>
                    <td>{c.perUserLimit ? `${c.perUserLimit}x` : '∞'}</td>
                    <td><span className={`badge ${c.isActive ? 'badge-green' : 'badge-gray'}`}>{c.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-sm btn-secondary gap-1" onClick={() => openEdit(c)}><FiEdit2 size={12} /> Edit</button>
                        <button className="btn btn-sm border border-red-200 text-red-600 hover:bg-red-50 gap-1" onClick={() => handleDelete(c._id)}><FiTrash2 size={12} /> Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 500 }}>
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">{editingCoupon ? 'Edit Coupon' : 'Add Coupon'}</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="label">Code</label><input className="input" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} required disabled={!!editingCoupon} /></div>
              <div><label className="label">Description</label><input className="input" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Discount Type</label>
                  <select className="input" value={formData.discountType} onChange={e => setFormData({ ...formData, discountType: e.target.value })}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (₹)</option>
                  </select>
                </div>
                <div><label className="label">Discount Value</label><input className="input" type="number" min="1" max={formData.discountType === 'percentage' ? 100 : undefined} value={formData.discountValue} onChange={e => setFormData({ ...formData, discountValue: formData.discountType === 'percentage' ? Math.min(100, e.target.value) : e.target.value })} required /></div>
              </div>
              <div><label className="label">Min Booking Amount (₹)</label><input className="input" type="number" value={formData.minBookingAmount} onChange={e => setFormData({ ...formData, minBookingAmount: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Valid From</label><input className="input" type="date" value={formData.validFrom} onChange={e => setFormData({ ...formData, validFrom: e.target.value })} required /></div>
                <div><label className="label">Valid Until</label><input className="input" type="date" value={formData.validUntil} onChange={e => setFormData({ ...formData, validUntil: e.target.value })} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Total Usage Limit</label><input className="input" type="number" min="1" placeholder="Unlimited" value={formData.usageLimit} onChange={e => setFormData({ ...formData, usageLimit: e.target.value })} /></div>
                <div><label className="label">Per User Limit</label><input className="input" type="number" min="1" placeholder="Unlimited" value={formData.perUserLimit} onChange={e => setFormData({ ...formData, perUserLimit: e.target.value })} /></div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} className="w-4 h-4" /> Active
              </label>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn btn-primary">{editingCoupon ? 'Update' : 'Create'}</button>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminCoupons;
