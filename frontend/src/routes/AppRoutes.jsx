import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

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
import DealsPage from '../pages/DealsPage';
import AboutPage from '../pages/AboutPage';
import ContactPage from '../pages/ContactPage';
import PrivacyPage from '../pages/PrivacyPage';
import TermsPage from '../pages/TermsPage';
import CancellationPage from '../pages/CancellationPage';
import NotFoundPage from '../pages/NotFoundPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import BlockedAccountPage from '../pages/BlockedAccountPage';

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
import PartnerBookings from '../pages/partner/PartnerBookings';
import PartnerFeedback from '../pages/partner/PartnerFeedback';
import PartnerUsers from '../pages/partner/PartnerUsers';
import PartnerReports from '../pages/partner/PartnerReports';
import PartnerPayments from '../pages/partner/PartnerPayments';
import PartnerProfile from '../pages/partner/PartnerProfile';
import PartnerRooms from '../pages/partner/PartnerRooms';
import PartnerMyBookings from '../pages/partner/PartnerMyBookings';
import PartnerReviews from '../pages/partner/PartnerReviews';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsers from '../pages/admin/AdminUsers';
import AddUser from '../pages/admin/AddUser';
import AdminPartners from '../pages/admin/AdminPartners';
import AdminHotels from '../pages/admin/AdminHotels';
import AdminBookings from '../pages/admin/AdminBookings';
import AdminReviews from '../pages/admin/AdminReviews';
import AdminFeedback from '../pages/admin/AdminFeedback';
import AdminCoupons from '../pages/admin/AdminCoupons';
import AdminReports from '../pages/admin/AdminReports';
import AdminPayments from '../pages/admin/AdminPayments';
import AdminProfile from '../pages/admin/AdminProfile';
import AdminRooms from '../pages/admin/AdminRooms';
import AdminMyBookings from '../pages/admin/AdminMyBookings';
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

  // Check if partner is approved
  if (user.role === 'partner' && !user.isApproved) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Approval Pending</h2>
          <p className="text-slate-600 mb-4">
            Your partner account is pending approval. You will be able to access the partner panel once an admin approves your account.
          </p>
          <p className="text-sm text-slate-500">
            Please check your email for updates or contact support.
          </p>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Component to handle blocked user redirects
const BlockedUserGuard = ({ children }) => {
  const navigate = useNavigate();
  const { blockedMessage } = useAuth();

  useEffect(() => {
    if (blockedMessage) {
      navigate('/blocked', { replace: true });
    }
  }, [blockedMessage, navigate]);

  return children;
};

const AppRoutes = () => {
  return (
    <BlockedUserGuard>
      <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/blocked" element={<BlockedAccountPage />} />
      <Route path="/hotels" element={<HotelsPage />} />
      <Route path="/deals" element={<DealsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy-policy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/cancellation-policy" element={<CancellationPage />} />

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
        <Route path="rooms" element={<PartnerRooms />} />
        <Route path="add-hotel" element={<AddHotel />} />
        <Route path="edit-hotel/:hotelId" element={<AddHotel />} />
        <Route path="bookings" element={<PartnerBookings />} />
        <Route path="my-bookings" element={<PartnerMyBookings />} />
        <Route path="reviews" element={<PartnerReviews />} />
        <Route path="feedback" element={<PartnerFeedback />} />
        <Route path="reports" element={<PartnerReports />} />
        <Route path="payments" element={<PartnerPayments />} />
        <Route path="profile" element={<PartnerProfile />} />
        <Route path="" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Admin Routes */}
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
          <Route path="users/add" element={<AddUser />} />
        <Route path="partners" element={<AdminPartners />} />
        <Route path="hotels" element={<AdminHotels />} />
        <Route path="add-hotel" element={<AddHotel />} />
        <Route path="edit-hotel/:hotelId" element={<AddHotel />} />
        <Route path="rooms" element={<AdminRooms />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="my-bookings" element={<AdminMyBookings />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="feedback" element={<AdminFeedback />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="add-user" element={<PartnerUsers />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BlockedUserGuard>
  );
};

export default AppRoutes;

