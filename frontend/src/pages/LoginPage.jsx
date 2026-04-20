import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiShield, FiStar, FiZap } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';
import { useAuth } from '../context/AuthContext';
import defaultAdminDetails from '../data/adminDetails';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const adminDetails = defaultAdminDetails;

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      const redirectTo = location.state?.from;
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'partner') navigate('/partner/dashboard');
      else navigate(redirectTo && redirectTo !== '/' ? redirectTo : '/user/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  const perks = [
    { icon: FiShield, text: '100% Secure Payments' },
    { icon: FiStar,   text: 'Best Price Guarantee' },
    { icon: FiZap,    text: 'Instant Confirmation' },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col items-center justify-center p-16"
        style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #3b82f6 100%)' }}>
        {/* Background image overlay */}
        <div className="absolute inset-0 opacity-10">
          <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200" alt="" className="w-full h-full object-cover" />
        </div>
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(40%, -40%)' }} />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(-40%, 40%)' }} />

        <div className="relative z-10 text-center animate-fade-in w-full max-w-sm">
          {/* Logo */}
          <div className="w-20 h-20 glass rounded-3xl flex items-center justify-center mx-auto mb-8 animate-float">
            <MdHotel className="text-white text-4xl" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3 tracking-tight">HotelHub</h1>
          <p className="text-blue-200 text-sm leading-relaxed mb-10">
            India's most trusted hotel booking platform. Find and book the best hotels at unbeatable prices.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-10">
            {[['500+', 'Hotels'], ['50K+', 'Guests'], ['4.8★', 'Rating']].map(([val, label]) => (
              <div key={label} className="glass rounded-2xl py-3 px-2">
                <p className="text-xl font-black text-white">{val}</p>
                <p className="text-blue-300 text-xs mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Perks */}
          <div className="space-y-2.5">
            {perks.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 glass rounded-xl px-4 py-2.5">
                <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon size={14} className="text-white" />
                </div>
                <span className="text-blue-100 text-sm font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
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
            {/* Header */}
            <div className="mb-8">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: 'linear-gradient(135deg, #eff6ff, #dbeafe)' }}>
                <FiLock className="text-primary-600" size={20} />
              </div>
              <h2 className="text-2xl font-black text-slate-800 mb-1">Welcome back</h2>
              <p className="text-slate-500 text-sm">Sign in to your HotelHub account</p>
            </div>

            {error && !error.includes('blocked') && (
              <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2 animate-slide-down">
                <span className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">!</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="email" className="input pl-11" placeholder="you@example.com"
                    value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                <label className="label">Password</label>
                <Link to="/forgot-password" className="text-xs text-primary-600 hover:text-primary-700 font-medium">Forgot password?</Link>
              </div>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type={showPassword ? 'text' : 'password'} className="input pl-11 pr-12" placeholder="Enter your password"
                    value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 text-base">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">Sign In <FiArrowRight size={16} /></span>
                )}
              </button>
            </form>

            <p className="text-center text-slate-500 text-sm mt-6">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary-600 font-bold hover:text-primary-700">Create Account</Link>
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

export default LoginPage;
