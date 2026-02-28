import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';

// Pages
import LandingPage from './pages/Landing/LandingPage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import OTPPage from './pages/Auth/OTPPage';
import RoleSelectionPage from './pages/Auth/RoleSelectionPage';
import ProfileSetupPage from './pages/Auth/ProfileSetupPage';

// Gym Owner
import GymOwnerDashboard from './pages/GymOwner/Dashboard';
import GymOwnerServices from './pages/GymOwner/Services';
import GymOwnerLocation from './pages/GymOwner/Location';
import GymOwnerReservations from './pages/GymOwner/Reservations';
import GymOwnerPayments from './pages/GymOwner/Payments';
import GymOwnerReports from './pages/GymOwner/Reports';
import GymOwnerNotifications from './pages/GymOwner/Notifications';

// Client
import ClientDashboard from './pages/Client/Dashboard';
import ClientSearch from './pages/Client/Search';
import GymDetail from './pages/Client/GymDetail';
import BookingPage from './pages/Client/Booking';
import PaymentHistory from './pages/Client/PaymentHistory';
import ClientNotifications from './pages/Client/Notifications';

// Admin
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/Dashboard';
import AdminGyms from './pages/Admin/Gyms';
import AdminClients from './pages/Admin/Clients';
import AdminReports from './pages/Admin/Reports';
import AdminNotifications from './pages/Admin/Notifications';
import AdminResetAccounts from './pages/Admin/ResetAccounts';

import './index.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/otp" element={<OTPPage />} />
          <Route path="/role-selection" element={<RoleSelectionPage />} />
          <Route path="/profile-setup" element={<ProfileSetupPage />} />

          {/* Gym Owner */}
          <Route path="/gym-owner/dashboard" element={<GymOwnerDashboard />} />
          <Route path="/gym-owner/services" element={<GymOwnerServices />} />
          <Route path="/gym-owner/location" element={<GymOwnerLocation />} />
          <Route path="/gym-owner/reservations" element={<GymOwnerReservations />} />
          <Route path="/gym-owner/payments" element={<GymOwnerPayments />} />
          <Route path="/gym-owner/reports" element={<GymOwnerReports />} />
          <Route path="/gym-owner/notifications" element={<GymOwnerNotifications />} />

          {/* Client */}
          <Route path="/client/dashboard" element={<ClientDashboard />} />
          <Route path="/client/search" element={<ClientSearch />} />
          <Route path="/client/gym/:id" element={<GymDetail />} />
          <Route path="/client/booking/:id" element={<BookingPage />} />
          <Route path="/client/payments" element={<PaymentHistory />} />
          <Route path="/client/notifications" element={<ClientNotifications />} />

          {/* Admin — separate portal */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/gyms" element={<AdminGyms />} />
          <Route path="/admin/clients" element={<AdminClients />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/notifications" element={<AdminNotifications />} />
          <Route path="/admin/reset-accounts" element={<AdminResetAccounts />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
