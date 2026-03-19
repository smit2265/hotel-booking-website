import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import UserLayout from '../layouts/UserLayout';
import PartnerLayout from '../layouts/PartnerLayout';
import AdminLayout from '../layouts/AdminLayout';

// Public Pages
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';
import HotelsPage from '../pages/HotelsPage';
import HotelDetailsPage from '../pages/HotelDetailsPage';
import BookingPage from '../pages/BookingPage';

// User Pages
import UserDashboard from '../pages/user/UserDashboard';
import UserBookings from '../pages/user/UserBookings';
import UserProfile from '../pages/user/UserProfile';
import UserFavorites from '../pages/user/UserFavorites';
import UserFeedback from '../pages/user/UserFeedback';

// Partner Pages
import PartnerDashboard from '../pages/partner/PartnerDashboard';
import AddHotel from '../pages/partner/AddHotel';
import PartnerHotels from '../pages/partner/PartnerHotels';
import PartnerRooms from '../pages/partner/PartnerRooms';
import PartnerBookings from '../pages/partner/PartnerBookings';
import PartnerFeedback from '../pages/partner/PartnerFeedback';
import PartnerUsers from '../pages/partner/PartnerUsers';
import PartnerReports from '../pages/partner/PartnerReports';
import PartnerPayments from '../pages/partner/PartnerPayments';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminPartners from '../pages/admin/AdminPartners';
import AdminHotels from '../pages/admin/AdminHotels';
import AdminBookings from '../pages/admin/AdminBookings';
import AdminReviews from '../pages/admin/AdminReviews';
import AdminFeedback from '../pages/admin/AdminFeedback';
import AdminCoupons from '../pages/admin/AdminCoupons';
import AdminReports from '../pages/admin/AdminReports';
import AdminPayments from '../pages/admin/AdminPayments';
import UserPayments from '../pages/user/UserPayments';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/hotels" element={<HotelsPage />} />

      <Route path="/hotels/:id" element={<HotelDetailsPage />} />
      <Route path="/booking/:id" element={<BookingPage />} />

      {/* User Routes */}
      <Route
        path="/user"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="bookings" element={<UserBookings />} />
        <Route path="favorites" element={<UserFavorites />} />
        <Route path="profile" element={<UserProfile />} />
        <Route path="feedback" element={<UserFeedback />} />
        <Route path="payments" element={<UserPayments />} />
        <Route path="" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Partner Routes */}
      <Route
        path="/partner"
        element={
          <ProtectedRoute allowedRoles={['partner', 'admin']}>
            <PartnerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<PartnerDashboard />} />
        <Route path="hotels" element={<PartnerHotels />} />
        <Route path="add-hotel" element={<AddHotel />} />
        <Route path="edit-hotel/:hotelId" element={<AddHotel />} />
        <Route path="rooms/:hotelId" element={<PartnerRooms />} />
        <Route path="bookings" element={<PartnerBookings />} />
        <Route path="my-bookings" element={<UserBookings />} />
        <Route path="feedback" element={<PartnerFeedback />} />
        <Route path="reports" element={<PartnerReports />} />
        <Route path="payments" element={<PartnerPayments />} />
        <Route path="" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Admin Routes */
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="partners" element={<AdminPartners />} />
        <Route path="hotels" element={<AdminHotels />} />
        <Route path="add-hotel" element={<AddHotel />} />
        <Route path="edit-hotel/:hotelId" element={<AddHotel />} />
        <Route path="rooms/:hotelId" element={<PartnerRooms />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="my-bookings" element={<UserBookings />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="feedback" element={<AdminFeedback />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="add-user" element={<PartnerUsers />} />
        <Route path="" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;

