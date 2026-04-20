import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMail, FiLock, FiUser, FiPhone, FiEye, FiEyeOff, FiArrowRight, FiCheck } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';
import { useAuth } from '../context/AuthContext';
import defaultAdminDetails from '../data/adminDetails';
import PasswordRules, { validatePassword } from '../components/PasswordRules';

const SignupPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signup } = useAuth();
  const adminDetails = defaultAdminDetails;

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    role: new URLSearchParams(location.search).get('role') || 'user'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!formData.phone || formData.phone.length !== 10) { setError('Mobile number must be exactly 10 digits'); return; }
    if (formData.password !== formData.confirmPassword) { setError('Passwords do not match'); return; }
    if (!validatePassword(formData.password)) { setError('Password does not meet all requirements'); return; }
    setLoading(true);
    try {
      const user = await signup({ name: formData.name, email: formData.email, phone: '+91' + formData.phone, password: formData.password, role: formData.role });
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'partner') navigate('/partner/dashboard');
      else navigate('/user/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally { setLoading(false); }
  };

  const benefits = [
    'Free account — no hidden charges',
    'Best price guarantee on all hotels',
    'Instant booking confirmation',
    '24/7 customer support',
    'Exclusive deals & coupons',
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col items-center justify-center p-16"
        style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #3b82f6 100%)' }}>
        <div className="absolute inset-0 opacity-10">
          <img src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(40%, -40%)' }} />

        <div className="relative z-10 text-center animate-fade-in w-full max-w-sm">
          <div className="w-20 h-20 glass rounded-3xl flex items-center justify-center mx-auto mb-8 animate-float">
            <MdHotel className="text-white text-4xl" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3 tracking-tight">Join HotelHub</h1>
          <p className="text-blue-200 text-sm leading-relaxed mb-10">
            Create your free account and start booking hotels across India at the best prices.
          </p>
          <div className="space-y-3 text-left">
            {benefits.map((b, i) => (
              <div key={i} className="flex items-center gap-3 glass rounded-xl px-4 py-2.5">
                <div className="w-6 h-6 bg-emerald-400/30 rounded-full flex items-center justify-center flex-shrink-0">
                  <FiCheck size={12} className="text-emerald-300" />
                </div>
                <span className="text-blue-100 text-sm">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md py-4 animate-slide-up">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
                <MdHotel className="text-white text-xl" />
              </div>
              <span className="text-2xl font-black text-slate-800">HotelHub</span>
            </Link>
          </div>

          <div className="card p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-slate-800 mb-1">Create Account</h2>
              <p className="text-slate-500 text-sm">Fill in your details to get started</p>
            </div>

            {/* Role toggle */}
            <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
              {[{ val: 'user', label: "I'm a Guest" }, { val: 'partner', label: "I'm a Hotel Owner" }].map(({ val, label }) => (
                <button key={val} type="button" onClick={() => setFormData({ ...formData, role: val })}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${formData.role === val ? 'bg-white text-primary-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                  {label}
                </button>
              ))}
            </div>

            {error && (
              <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2 animate-slide-down">
                <span className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">!</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="text" className="input pl-11" placeholder="Your full name"
                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                </div>
              </div>

              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="email" className="input pl-11" placeholder="you@example.com"
                    value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                </div>
              </div>

              <div>
                <label className="label">Mobile Number</label>
                <div className="relative flex">
                  <span className="inline-flex items-center px-3 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-slate-600 text-sm font-medium">+91</span>
                  <input type="tel" className="input rounded-l-none flex-1" placeholder="10-digit mobile number"
                    value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} maxLength={10} required />
                </div>
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type={showPassword ? 'text' : 'password'} className="input pl-11 pr-10" placeholder="Create password"
                    autoComplete="new-password"
                    value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                  </button>
                </div>
                <PasswordRules password={formData.password} />
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type={showPassword ? 'text' : 'password'} className="input pl-11" placeholder="Re-enter password"
                    autoComplete="new-password"
                    value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} required />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 text-base mt-2">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating Account...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">Create Account <FiArrowRight size={16} /></span>
                )}
              </button>
            </form>

            <p className="text-center text-slate-500 text-sm mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 font-bold hover:text-primary-700">Sign In</Link>
            </p>

            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-400">
              <a href={`tel:${adminDetails.contact.phone}`} className="hover:text-primary-600 transition-colors">{adminDetails.contact.phone}</a>
              <span>·</span>
              <a href={`mailto:${adminDetails.contact.email}`} className="hover:text-primary-600 transition-colors">Email Support</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
