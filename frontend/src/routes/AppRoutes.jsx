import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';

// Pages
import TurfListingPage from '../pages/TurfListingPage';
import AllTurfsPage from '../pages/AllTurfsPage';
import TurfDetailPage from '../pages/TurfDetailPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import BookingPage from '../pages/BookingPage';
import MyBookingsPage from '../pages/MyBookingsPage';
import DashboardPage from '../pages/DashboardPage';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<TurfListingPage />} />
      <Route path="/turfs" element={<AllTurfsPage />} />
      <Route path="/turfs/:id" element={<TurfDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Protected Routes */}
      <Route path="/booking/:bookingId" element={
        <ProtectedRoute>
          <BookingPage />
        </ProtectedRoute>
      } />
      
      <Route path="/my-bookings" element={
        <ProtectedRoute>
          <MyBookingsPage />
        </ProtectedRoute>
      } />

      {/* Role based generic dashboard which adapts to OWNER or ADMIN */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <RoleRoute allowedRoles={['OWNER', 'ADMIN']}>
            <DashboardPage />
          </RoleRoute>
        </ProtectedRoute>
      } />
    </Routes>
  );
};

export default AppRoutes;
