import { useNavigate } from 'react-router-dom';
import { MdBlock } from 'react-icons/md/index.js';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';

const BlockedAccountPage = () => {
  const navigate = useNavigate();
  const { blockedMessage, user } = useAuth();
  const [displayMessage, setDisplayMessage] = useState('');
  const [isUnblocked, setIsUnblocked] = useState(false);

  useEffect(() => {
    // Get message from context first, then localStorage (for page refresh)
    const message = blockedMessage || localStorage.getItem('blockedMessage');
    
    // If user is logged in and not blocked, redirect to dashboard
    if (user && !blockedMessage) {
      const dashboard = user.role === 'partner' ? '/partner/dashboard' : '/user/dashboard';
      navigate(dashboard, { replace: true });
      return;
    }
    
    if (message) {
      setDisplayMessage(message);
    } else {
      // Only redirect to home if truly no blocked message
      navigate('/');
    }
  }, [navigate, user, blockedMessage]);

  // Redirect to dashboard when user is unblocked
  useEffect(() => {
    // If user exists and blockedMessage is cleared, they are unblocked
    if (user && !blockedMessage) {
      setIsUnblocked(true);
      const dashboard = user.role === 'partner' ? '/partner/dashboard' : '/user/dashboard';
      const timer = setTimeout(() => {
        navigate(dashboard, { replace: true });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [user, blockedMessage, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-slate-50 to-orange-50 flex items-center justify-center px-4 py-8">
      <div className="text-center max-w-lg animate-fade-in">
        {/* Blocked icon */}
        <div className="flex justify-center mb-8">
          <div className="w-24 h-24 rounded-3xl flex items-center justify-center animate-pulse shadow-lg"
            style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
            <MdBlock className="text-white text-5xl" />
          </div>
        </div>

        {/* Heading */}
        <div className="relative mb-6">
          <h1 className="text-4xl font-black text-red-600 mb-2">Account Blocked</h1>
          <div className="h-1 w-16 bg-gradient-to-r from-red-400 to-orange-400 mx-auto rounded-full"></div>
        </div>

        {/* Message */}
        <div className="bg-white rounded-2xl border-2 border-red-200 p-6 mb-8 shadow-sm">
          <p className="text-slate-700 text-lg font-semibold mb-3">Access Restricted</p>
          <p className="text-slate-600 leading-relaxed mb-4">
            {displayMessage || 'Your account has been blocked. This typically happens due to policy violations or suspicious activity.'}
          </p>
          <p className="text-sm text-slate-500">
            Your account access has been temporarily restricted. Please contact our support team for assistance.
          </p>
          {isUnblocked ? (
            <div className="mt-4 pt-4 border-t border-slate-200">
              <div className="flex items-center gap-2 justify-center">
                <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-sm text-green-600 font-semibold">Account Unblocked!</p>
              </div>
              <p className="text-xs text-slate-500 mt-2 text-center">Redirecting to dashboard...</p>
            </div>
          ) : null}
        </div>

        {/* Info boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-blue-900 mb-1">Why this happened</p>
            <p className="text-xs text-blue-700">Account blocked due to policy violations or suspicious activity</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-amber-900 mb-1">What to do</p>
            <p className="text-xs text-amber-700">Contact our support team to appeal or restore access</p>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-5 w-2 h-2 rounded-full bg-red-200 opacity-50"></div>
          <div className="absolute bottom-20 right-10 w-3 h-3 rounded-full bg-orange-200 opacity-50"></div>
          <div className="absolute top-1/2 right-5 w-1.5 h-1.5 rounded-full bg-red-100 opacity-50"></div>
        </div>
      </div>
    </div>
  );
};

export default BlockedAccountPage;
