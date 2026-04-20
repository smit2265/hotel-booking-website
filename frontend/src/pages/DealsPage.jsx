import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { FiTag, FiPercent, FiCalendar, FiDollarSign, FiCopy, FiCheck, FiAlertCircle, FiMail, FiPhone } from 'react-icons/fi/index.js';
import { getActiveCoupons } from '../services/couponService';
import { Link } from 'react-router-dom';
import defaultAdminDetails from '../data/adminDetails';

const DealsPage = () => {
  const adminDetails = defaultAdminDetails;
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => { fetchCoupons(); }, []);

  const fetchCoupons = async () => {
    try {
      const response = await getActiveCoupons();
      setCoupons(response.coupons || response.data?.coupons || []);
    } catch { setCoupons([]); }
    finally { setLoading(false); }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Backend already filters active coupons; all returned coupons are valid
  const isCouponActive = () => true;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero */}
      <div className="py-14 bg-gradient-to-r from-primary-700 to-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-primary-200 font-semibold text-sm mb-2 uppercase tracking-wide">Exclusive Offers</p>
          <h1 className="text-4xl font-bold text-white mb-3">Available Deals & Coupons</h1>
          <p className="text-primary-200 text-lg max-w-xl mx-auto">Save big on your hotel bookings with these exclusive offers</p>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6 mb-10">
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: FiTag,     label: 'Active Coupons',  value: coupons.length },
            { icon: FiPercent, label: 'Max Discount',    value: `${Math.max(...coupons.map(c => c.discountType === 'percentage' ? c.discountValue : 20), 0)}%` },
            { icon: FiDollarSign, label: 'Fixed Deals',  value: coupons.filter(c => c.discountType === 'fixed').length },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="card p-5 text-center">
                <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Icon size={20} />
                </div>
                <p className="text-2xl font-bold text-slate-800">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-56 shimmer rounded-2xl" />)}
          </div>
        ) : coupons.length === 0 ? (
          <div className="text-center py-20 card max-w-lg mx-auto">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FiAlertCircle className="text-slate-400 text-2xl" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">No Active Deals</h3>
            <p className="text-slate-500 mb-6">Check back soon for new offers!</p>
            <Link to="/hotels" className="btn btn-primary">Browse Hotels</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coupons.map((coupon) => {
              const isActive = isCouponActive(coupon);
              const discountDisplay = coupon.discountType === 'percentage' ? `${coupon.discountValue}% Off` : `₹${coupon.discountValue} Off`;
              return (
                <div key={coupon._id} className={`card p-6 transition-all duration-300 ${isActive ? 'hover:shadow-card-hover hover:-translate-y-0.5' : 'opacity-60 grayscale'}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="badge badge-blue text-sm font-bold mb-2 block w-fit">{coupon.code}</span>
                      <p className="text-slate-600 text-sm">{coupon.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <p className="text-2xl font-bold text-emerald-600">{discountDisplay}</p>
                    </div>
                  </div>

                  {coupon.usageLimit && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Used</span>
                        <span>{coupon.usageCount || 0} / {coupon.usageLimit}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full">
                        <div className="h-full bg-primary-500 rounded-full transition-all"
                          style={{ width: `${((coupon.usageCount || 0) / coupon.usageLimit) * 100}%` }} />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-slate-400 mb-4 pt-3 border-t border-slate-100">
                    <span className="flex items-center gap-1"><FiCalendar size={11} /> Valid till {new Date(coupon.validUntil).toLocaleDateString('en-IN')}</span>
                    {coupon.minBookingAmount > 0 && <span>Min ₹{coupon.minBookingAmount}</span>}
                  </div>

                  <button onClick={() => handleCopyCode(coupon.code)} disabled={!isActive}
                    className={`w-full btn ${isActive ? 'btn-outline' : 'btn-secondary'} gap-2`}>
                    {copiedCode === coupon.code ? <><FiCheck size={14} /> Copied!</> : <><FiCopy size={14} /> Copy Code</>}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* How to use */}
        <div className="card p-8 mt-12 max-w-4xl mx-auto">
          <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">How to Use Coupons</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Copy Code', desc: 'Click "Copy Code" on any active coupon above.' },
              { step: '02', title: 'Apply at Checkout', desc: 'Paste the code in the coupon field during booking.' },
              { step: '03', title: 'Save Money', desc: 'Discount is applied automatically to your total.' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold mx-auto mb-3">{item.step}</div>
                <h4 className="font-semibold text-slate-700 mb-1">{item.title}</h4>
                <p className="text-slate-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div className="card p-6 mt-6 max-w-4xl mx-auto bg-primary-50 border-primary-100">
          <h4 className="font-semibold text-slate-800 mb-3 text-center">Questions About These Offers?</h4>
          <div className="flex flex-col sm:flex-row justify-center gap-6 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <FiMail className="text-primary-600" />
              <a href={`mailto:${adminDetails.contact.email}`} className="text-primary-600 hover:underline">{adminDetails.contact.email}</a>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <FiPhone className="text-primary-600" />
              <a href={`tel:${adminDetails.contact.phone}`} className="text-primary-600 hover:underline">{adminDetails.contact.phone}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealsPage;
