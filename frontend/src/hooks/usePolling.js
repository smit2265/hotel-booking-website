import { useEffect, useRef } from 'react';

/**
 * Custom hook for polling data at intervals
 * @param {Function} fetchFn - Async function to fetch data
 * @param {number} interval - Polling interval in milliseconds
 * @param {boolean} shouldPoll - Whether polling should be active
 * @param {Array} dependencies - Dependencies array for effect
 */
export const usePolling = (fetchFn, interval = 5000, shouldPoll = true, dependencies = []) => {
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!shouldPoll || !fetchFn) return;

    // Fetch immediately on mount
    fetchFn().catch(err => console.error('Poll error:', err));

    // Setup polling interval
    intervalRef.current = setInterval(() => {
      fetchFn().catch(err => console.error('Poll error:', err));
    }, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchFn, interval, shouldPoll, ...dependencies]);

  const stop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const restart = (newInterval) => {
    stop();
    if (newInterval) {
      intervalRef.current = setInterval(() => {
        fetchFn().catch(err => console.error('Poll error:', err));
      }, newInterval);
    }
  };

  return { stop, restart };
};
