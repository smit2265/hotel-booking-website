import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const AdminContext = createContext();

export const useAdmin = () => useContext(AdminContext);

export const AdminProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [adminProfile, setAdminProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminProfile();
  }, [user, token]); // Refetch when user or token changes

  const fetchAdminProfile = async () => {
    try {
      // Check if token exists before making request
      const currentToken = token || localStorage.getItem('token');
      
      if (!currentToken || !user) {
        setAdminProfile(null);
        setLoading(false);
        return;
      }

      // If we already have user data from AuthContext, use it directly
      if (user.role === 'admin') {
        setAdminProfile(user);
        setLoading(false);
        return;
      }

      // Otherwise fetch full profile
      const response = await axios.get('/api/auth/profile');
      setAdminProfile(response.data.user);
    } catch (error) {
      // Silently handle error - don't log if unauthorized (expected when not logged in)
      if (error.response?.status !== 401) {
        console.error('Error fetching admin profile:', error.message);
      }
      setAdminProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const updateAdminProfile = async (profileData) => {
    try {
      const response = await axios.put('/api/auth/profile', profileData);
      setAdminProfile(response.data.user);
      return response.data;
    } catch (error) {
      console.error('Error updating admin profile:', error);
      throw error;
    }
  };

  return (
    <AdminContext.Provider value={{ adminProfile, loading, updateAdminProfile }}>
      {children}
    </AdminContext.Provider>
  );
};
