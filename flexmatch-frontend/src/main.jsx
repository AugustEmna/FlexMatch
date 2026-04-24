import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";
import { Landing } from "./pages/Landing.jsx";
import { Login } from "./pages/Login.jsx";
import { OTPVerification } from "./pages/OTPVerification.jsx";
import { ProfileSetup } from "./pages/ProfileSetup.jsx";
import { Register } from "./pages/Register.jsx";
import { RoleSelection } from "./pages/RoleSelection.jsx";
import { CalendarBooking } from "./pages/CalendarBooking.jsx";
import { ClientDashboard } from "./pages/ClientDashboard.jsx";
import { ClientLocation } from "./pages/ClientLocation.jsx";
import { ClientProfile } from "./pages/ClientProfile.jsx";
import { ClientNotifications } from "./pages/ClientNotifications.jsx";
import { OwnerProfile } from "./pages/OwnerProfile.jsx";
import { GymDetail } from "./pages/GymDetail.jsx";
import { GymLocation } from "./pages/GymLocation.jsx";
import { Notifications } from "./pages/Notifications.jsx";
import { OwnerDashboard } from "./pages/OwnerDashboard.jsx";
import { Payments } from "./pages/Payments";
import { Reports } from "./pages/Reports";
import { Reservations } from "./pages/Reservations";
import { Services } from "./pages/Services";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminLogin } from "./pages/AdminLogin";
import { AdminProfile } from "./pages/AdminProfile.jsx";
import { ForgotPassword } from "./pages/ForgotPassword.jsx";
import { ResetPassword } from "./pages/ResetPassword.jsx";
import { PrivacyPolicy } from "./pages/PrivacyPolicy.jsx";
import { TermsOfService } from "./pages/TermsOfService.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Landing */}
          <Route path="/" element={<Landing />} />

          {/* Auth flow */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<OTPVerification />} />
          <Route path="/select-role" element={<RoleSelection />} />
          <Route path="/setup-profile" element={<ProfileSetup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Client */}
          <Route path="/client/dashboard" element={<ClientDashboard />} />
          <Route path="/client/location" element={<ClientLocation />} />
          <Route path="/client/profile" element={<ClientProfile />} />
          <Route path="/client/notifications" element={<ClientNotifications />} />
          <Route path="/client/gym/:id" element={<GymDetail />} />
          <Route path="/client/booking/:id" element={<CalendarBooking />} />
          <Route path="/client/bookings" element={<Payments role="client" mode="bookings" />} />
          <Route path="/client/payments" element={<Payments role="client" mode="payments" />} />

          {/* Owner */}
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
          <Route path="/owner/profile" element={<OwnerProfile />} />
          <Route path="/owner/reservations" element={<Reservations />} />
          <Route path="/owner/reports" element={<Reports />} />
          <Route path="/owner/services" element={<Services />} />
          <Route path="/owner/location" element={<GymLocation />} />
          <Route path="/owner/notifications" element={<Notifications />} />
          <Route path="/owner/payments" element={<Payments role="owner" />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/profile" element={<AdminProfile />} />

          {/* Legal Pages */}
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>
);