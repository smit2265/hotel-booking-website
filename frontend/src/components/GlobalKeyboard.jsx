import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Keyboard shortcut hint toast
const ShortcutToast = ({ label, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 1500); return () => clearTimeout(t); }, []);
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xl flex items-center gap-2 pointer-events-none"
      style={{ animation: 'scaleIn 0.2s ease-out' }}>
      <kbd className="bg-slate-600 px-1.5 py-0.5 rounded text-[11px]">⌨</kbd> {label}
    </div>
  );
};

const GlobalKeyboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [toast, setToast] = useState(null);

  const hint = (label) => setToast(label);

  useEffect(() => {
    const handler = (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || document.activeElement?.isContentEditable;

      // Escape — close any open modal/dropdown (dispatch custom event pages can listen to)
      if (e.key === 'Escape') {
        document.dispatchEvent(new CustomEvent('kb:escape'));
        return;
      }

      // Alt + key shortcuts (work even while typing)
      if (e.altKey) {
        switch (e.key.toLowerCase()) {
          case 'h': e.preventDefault(); navigate('/'); hint('Go to Home (Alt+H)'); return;
          case 'b': e.preventDefault(); navigate('/hotels'); hint('Browse Hotels (Alt+B)'); return;
          case 'd': e.preventDefault(); navigate('/deals'); hint('Deals & Offers (Alt+D)'); return;
          case 'a': e.preventDefault(); navigate('/about'); hint('About Us (Alt+A)'); return;
          case 'c': e.preventDefault(); navigate('/contact'); hint('Contact (Alt+C)'); return;
          case 'l':
            e.preventDefault();
            if (user) { logout(); navigate('/'); hint('Logged out (Alt+L)'); }
            else { navigate('/login'); hint('Login (Alt+L)'); }
            return;
          case 'p':
            e.preventDefault();
            if (user) {
              const profilePath = user.role === 'admin' ? '/admin/profile' : user.role === 'partner' ? '/partner/profile' : '/user/profile';
              navigate(profilePath); hint('My Profile (Alt+P)');
            }
            return;
          case 'k':
            e.preventDefault();
            if (user) {
              const dashPath = user.role === 'admin' ? '/admin/dashboard' : user.role === 'partner' ? '/partner/dashboard' : '/user/dashboard';
              navigate(dashPath); hint('Dashboard (Alt+K)');
            }
            return;
        }
      }

      // Non-typing shortcuts
      if (isTyping) return;

      // / — focus search input on hotels page
      if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"], input[placeholder*="earch"], input[placeholder*="otel"]');
        if (searchInput) { searchInput.focus(); searchInput.select(); hint('Search focused (/)'); }
        else { navigate('/hotels'); hint('Browse Hotels (/)'); }
        return;
      }

      // ? — show shortcuts help
      if (e.key === '?') {
        hint('Alt+H Home · Alt+B Hotels · Alt+D Deals · Alt+L Login · Alt+P Profile · Alt+K Dashboard · / Search');
        return;
      }

      // G then H = go home, G then B = go hotels (vim-style)
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [navigate, user, logout, location.pathname]);

  return toast ? <ShortcutToast label={toast} onDone={() => setToast(null)} /> : null;
};

export default GlobalKeyboard;
