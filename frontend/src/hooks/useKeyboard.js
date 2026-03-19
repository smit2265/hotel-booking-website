import { useEffect } from 'react';

// useKeyboard({ Escape: fn, Enter: fn, ArrowLeft: fn }, isActive)
const useKeyboard = (handlers, active = true) => {
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      const fn = handlers[e.key];
      if (fn) fn(e);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlers, active]);
};

export default useKeyboard;
