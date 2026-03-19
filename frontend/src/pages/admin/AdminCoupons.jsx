import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiTag, FiCalendar, FiPercent } from 'react-icons/fi';
import couponService from '../../services/couponService';
import useKeyboard from '../../hooks/useKeyboard';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    minBookingAmount: '',
    maxDiscountAmount: '',
    validFrom: '',
    validUntil: '',
    usageLimit: '',
    isActive: true
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const response = await couponService.getAllCoupons();
      setCoupons(response.coupons);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const couponData = {
        ...formData,
        discountValue: parseFloat(formData.discountValue),
        minBookingAmount: formData.minBookingAmount ? parseFloat(formData.minBookingAmount) : 0,
        maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : null,
        validFrom: formData.validFrom || new Date(),
        validUntil: new Date(formData.validUntil),
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null
      };

      if (editingCoupon) {
        await couponService.updateCoupon(editingCoupon._id, couponData);
      } else {
        await couponService.createCoupon(couponData);
      }

      fetchCoupons();
      closeModal();
    } catch (error) {
      alert(error.message || 'Failed to save coupon');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await couponService.deleteCoupon(id);
      fetchCoupons();
    } catch (error) {
      alert(error.message || 'Failed to delete coupon');
    }
  };

  const openEditModal = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      minBookingAmount: coupon.minBookingAmount?.toString() || '',
      maxDiscountAmount: coupon.maxDiscountAmount?.toString() || '',
      validFrom: new Date(coupon.validFrom).toISOString().split('T')[0],
      validUntil: new Date(coupon.validUntil).toISOString().split('T')[0],
      usageLimit: coupon.usageLimit?.toString() || '',
      isActive: coupon.isActive
    });
    setShowModal(true);
  };

  useKeyboard({ Escape: () => closeModal() }, showModal);

  const closeModal = () => {
    setShowModal(false);
    setEditingCoupon(null);
    setFormData({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: '',
      minBookingAmount: '',
      maxDiscountAmount: '',
      validFrom: '',
      validUntil: '',
      usageLimit: '',
      isActive: true
    });
  };

  const activeCoupons = coupons.filter(c => c.isActive && (!c.usageLimit || (c.usageCount || 0) < c.usageLimit));
  const exhaustedCoupons = coupons.filter(c => c.isActive && c.usageLimit && c.usageCount >= c.usageLimit);
  const inactiveCoupons = coupons.filter(c => !c.isActive);

  return (
      <div className="p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Coupons</h1>
              <p className="text-gray-600">Manage discount coupons</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="btn btn-primary flex items-center gap-2"
            >
              <FiPlus /> Add Coupon
            </button>
          </div>
        </motion.div>

        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : (
          <>
            {/* Active Coupons */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Active Coupons ({activeCoupons.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeCoupons.map((coupon) => (
                  <motion.div
                    key={coupon._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-white rounded-xl shadow-lg p-6 border border-green-200"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2">
                        <FiTag className="text-green-600" />
                        <span className="font-bold text-lg">{coupon.code}</span>
                      </div>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Active</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">{coupon.description}</p>
                    <div className="flex items-center gap-4 mb-4">
                      {coupon.discountType === 'percentage' ? (
                        <div className="flex items-center gap-1 text-primary-600 font-bold">
                          <FiPercent size={16} />
                          <span>{coupon.discountValue}% OFF</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-primary-600 font-bold">
                          <span className="text-lg">₹</span>
                          <span>{coupon.discountValue} OFF</span>
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-gray-500 mb-4">
                      <p>Min Booking: ₹{coupon.minBookingAmount || 0}</p>
                      <p>Valid Until: {new Date(coupon.validUntil).toLocaleDateString()}</p>
                      {coupon.usageLimit && (
                        <p>Usage: {coupon.usageCount || 0} / {coupon.usageLimit}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(coupon)}
                        className="btn bg-blue-500 text-white hover:bg-blue-600 flex-1 flex items-center justify-center gap-1"
                      >
                        <FiEdit2 size={14} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(coupon._id)}
                        className="btn bg-red-500 text-white hover:bg-red-600 flex items-center justify-center"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                ))}
                {activeCoupons.length === 0 && (
                  <p className="text-gray-500 col-span-full text-center py-8">No active coupons</p>
                )}
              </div>
            </div>

            {/* Exhausted Coupons */}
            {exhaustedCoupons.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4 text-orange-600">Exhausted Coupons ({exhaustedCoupons.length}) - Not visible to users</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {exhaustedCoupons.map((coupon) => (
                    <motion.div
                      key={coupon._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="bg-white rounded-xl shadow-lg p-6 border border-orange-200 opacity-75"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <FiTag className="text-orange-500" />
                          <span className="font-bold text-lg">{coupon.code}</span>
                        </div>
                        <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full">Exhausted</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">{coupon.description}</p>
                      <div className="flex items-center gap-4 mb-4">
                        {coupon.discountType === 'percentage' ? (
                          <div className="flex items-center gap-1 text-gray-600 font-bold">
                            <FiPercent size={16} />
                            <span>{coupon.discountValue}% OFF</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-gray-600 font-bold">
                            <span className="text-lg">?</span>
                            <span>₹{coupon.discountValue} OFF</span>
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-gray-500 mb-4">
                        <p>Min Booking: ₹{coupon.minBookingAmount || 0}</p>
                        <p className="text-orange-600 font-bold">Usage: {coupon.usageCount || 0} / {coupon.usageLimit} (Limit Reached)</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(coupon)}
                          className="btn bg-blue-500 text-white hover:bg-blue-600 flex-1 flex items-center justify-center gap-1"
                        >
                          <FiEdit2 size={14} /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(coupon._id)}
                          className="btn bg-red-500 text-white hover:bg-red-600 flex items-center justify-center"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Inactive Coupons */}
            {inactiveCoupons.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4 text-gray-500">Inactive Coupons ({inactiveCoupons.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {inactiveCoupons.map((coupon) => (
                    <motion.div
                      key={coupon._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 opacity-70"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <FiTag className="text-gray-400" />
                          <span className="font-bold text-lg">{coupon.code}</span>
                        </div>
                        <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-full">Inactive</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">{coupon.description}</p>
                      <div className="flex items-center gap-4 mb-4">
                        {coupon.discountType === 'percentage' ? (
                          <div className="flex items-center gap-1 text-gray-600 font-bold">
                            <FiPercent size={16} />
                            <span>{coupon.discountValue}% OFF</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-gray-600 font-bold">
                            <span className="text-lg">?</span>
                            <span>₹{coupon.discountValue} OFF</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(coupon)}
                          className="btn bg-blue-500 text-white hover:bg-blue-600 flex-1 flex items-center justify-center gap-1"
                        >
                          <FiEdit2 size={14} /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(coupon._id)}
                          className="btn bg-red-500 text-white hover:bg-red-600 flex items-center justify-center"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <h2 className="text-2xl font-bold mb-6">
                {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Coupon Code</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g., SUMMER20"
                    required
                    disabled={editingCoupon}
                  />
                </div>
                <div>
                  <label className="label">Description</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="e.g., 20% off on summer bookings"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Discount Type</label>
                    <select
                      className="input"
                      value={formData.discountType}
                      onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    >
                      <option value="percentage">Percentage</option>
                      <option value="fixed">Fixed Amount</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Discount Value</label>
                    <input
                      type="number"
                      className="input"
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                      placeholder={formData.discountType === 'percentage' ? '20' : '500'}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Min Booking Amount (₹)</label>
                    <input
                      type="number"
                      className="input"
                      value={formData.minBookingAmount}
                      onChange={(e) => setFormData({ ...formData, minBookingAmount: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  {formData.discountType === 'percentage' && (
                    <div>
                      <label className="label">Max Discount (₹)</label>
                      <input
                        type="number"
                        className="input"
                        value={formData.maxDiscountAmount}
                        onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })}
                        placeholder="Optional"
                      />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Valid From</label>
                    <input
                      type="date"
                      className="input"
                      value={formData.validFrom}
                      onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Valid Until</label>
                    <input
                      type="date"
                      className="input"
                      value={formData.validUntil}
                      onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Usage Limit</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    placeholder="Unlimited"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="isActive" className="text-sm text-gray-700">Active</label>
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="submit" className="btn btn-primary flex-1">
                    {editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                  </button>
                  <button type="button" onClick={closeModal} className="btn btn-outline flex-1">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
  );
};

export default AdminCoupons;
