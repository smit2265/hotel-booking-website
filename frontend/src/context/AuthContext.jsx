import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [blockedMessage, setBlockedMessage] = useState(localStorage.getItem('blockedMessage') || null);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        await fetchUser();
      } else {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  // Setup axios request interceptor to always include Authorization header
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      config => {
        // Always include the token in Authorization header if it exists
        const token = localStorage.getItem('token');
        if (token && !config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => Promise.reject(error)
    );

    return () => axios.interceptors.request.eject(requestInterceptor);
  }, []);

  // Setup axios interceptor for 401 errors
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          const message = error.response?.data?.message;
          
          // Check if it's a blocked account
          if (message && message.includes('blocked')) {
            setBlockedMessage(message);
            setUser(null);
            // KEEP token and Authorization header so polling can continue checking
          } else {
            // For other 401 errors, clear everything
            localStorage.removeItem('token');
            setToken(null);
            setUser(null);
            delete axios.defaults.headers.common['Authorization'];
          }
        }
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  // Persist blocked message to localStorage
  useEffect(() => {
    if (blockedMessage) {
      localStorage.setItem('blockedMessage', blockedMessage);
    } else {
      localStorage.removeItem('blockedMessage');
    }
  }, [blockedMessage]);

  // Poll for unblock status when user is blocked
  useEffect(() => {
    if (!blockedMessage) return; // No polling if not blocked

    const pollInterval = setInterval(async () => {
      try {
        const response = await axios.get('/api/auth/me');
        
        // User is no longer blocked - update state
        if (response.data && response.data.user) {
          setUser(response.data.user);
          setBlockedMessage(null);
        }
      } catch (err) {
        // Still blocked or other error, continue polling
        if (err.response?.status === 401) {
          const message = err.response?.data?.message;
          if (message && message.includes('blocked')) {
            setBlockedMessage(message); // Update message if different
          }
        }
      }
    }, 2000); // Poll every 2 seconds for real-time unblock detection

    return () => clearInterval(pollInterval);
  }, [blockedMessage]);

  // Poll for status updates when user is logged in
  useEffect(() => {
    if (!user || !token) return; // No polling if not logged in

    const statusPollInterval = setInterval(async () => {
      try {
        const response = await axios.get('/api/auth/me');
        
        if (response.data.success && response.data.user) {
          // Update user if any status changed (approval, blocking, etc.)
          setUser(response.data.user);
        }
      } catch (err) {
        // Ignore errors during polling
        if (err.response?.status === 401) {
          const message = err.response?.data?.message;
          if (message && message.includes('blocked')) {
            setBlockedMessage(message);
            setUser(null);
          }
        }
      }
    }, 5000); // Poll every 5 seconds for real-time status updates

    return () => clearInterval(statusPollInterval);
  }, [user, token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      
      // Check if response indicates user is blocked
      if (!response.data.success && response.data.message && response.data.message.includes('blocked')) {
        setBlockedMessage(response.data.message);
        setUser(null);
        // KEEP token for polling to work!
        return null;
      }
      
      // User is not blocked - clear any previous blocked message
      setUser(response.data.user);
      setBlockedMessage(null);
      return response.data.user;
    } catch (err) {
      // If we get a 401 (unauthorized), it could mean the user is blocked
      if (err.response?.status === 401) {
        const message = err.response?.data?.message;
        if (message && message.includes('blocked')) {
          setBlockedMessage(message);
          setUser(null);
          // KEEP token for polling to work!
          return null;
        }
        // For other 401 errors, clear everything
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        delete axios.defaults.headers.common['Authorization'];
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await axios.post('/api/auth/login', { email, password });
    const { token: newToken } = response.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    
    try {
      // Fetch latest user info to ensure approval status is up-to-date
      const userRes = await axios.get('/api/auth/me');
      setUser(userRes.data.user);
      setBlockedMessage(null); // Clear any previous blocked message
      return userRes.data.user;
    } catch (err) {
      // Check if user is blocked
      if (err.response?.status === 401 && err.response?.data?.message?.includes('blocked')) {
        setBlockedMessage(err.response.data.message);
        setUser(null);
        // KEEP the token so polling can check for unblock!
        // Don't clear token: localStorage.removeItem('token');
        // Don't clear axios header
        throw err;
      }
      // For other errors, clear token
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      delete axios.defaults.headers.common['Authorization'];
      throw err;
    }
  };

  const signup = async (userData) => {
    const response = await axios.post('/api/auth/signup', userData);
    const { token: newToken, user: newUser } = response.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setUser(newUser);
    setBlockedMessage(null); // Clear any previous blocked message
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    setBlockedMessage(null);
  };

  const clearBlockedMessage = () => {
    setBlockedMessage(null);
  };

  const updateUser = (userData) => {
    setUser({ ...user, ...userData });
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateUser, blockedMessage, clearBlockedMessage }}>
      {children}
    </AuthContext.Provider>
  );
};

