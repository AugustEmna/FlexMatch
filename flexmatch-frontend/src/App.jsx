import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";
import ToastContainer from "./components/ToastContainer.jsx";

import { Login } from "./pages/Login.jsx";
import { Register } from "./pages/Register.jsx";
import { OTPVerification } from "./pages/OTPVerification.jsx";
import { RoleSelection } from "./pages/RoleSelection.jsx";
import { ProfileSetup } from "./pages/ProfileSetup.jsx";
import { ClientDashboard } from "./pages/ClientDashboard.jsx";
import { GymDetail } from "./pages/GymDetail.jsx";
import { CalendarBooking } from "./pages/CalendarBooking.jsx";
import { PaymentSuccess } from "./pages/PaymentSuccess.jsx";
import { PaymentFailure } from "./pages/PaymentFailure.jsx";
import { Payments } from "./pages/Payments.jsx";
import { ClientNotifications } from "./pages/ClientNotifications.jsx";
import { ClientProfile } from "./pages/ClientProfile.jsx";
import { OwnerDashboard } from "./pages/OwnerDashboard.jsx";
import { Services } from "./pages/Services.jsx";
import { GymLocation } from "./pages/GymLocation.jsx";
import { Reservations } from "./pages/Reservations.jsx";
import { Reports } from "./pages/Reports.jsx";
import { Notifications } from "./pages/Notifications.jsx";
import { OwnerProfile } from "./pages/OwnerProfile.jsx";
import { AdminLogin } from "./pages/AdminLogin.jsx";
import { AdminDashboard } from "./pages/AdminDashboard.jsx";
import { LegalPrivacy } from "./pages/LegalPrivacy.jsx";
import { TermsOfService } from "./pages/TermsOfService.jsx";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ToastContainer />
        <Routes>
          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Public pages */}
          <Route path="/privacy-policy" element={<LegalPrivacy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />

          {/* Auth flow */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<OTPVerification />} />
          <Route path="/select-role" element={<RoleSelection />} />
          <Route path="/setup-profile" element={<ProfileSetup />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />

          {/* Client */}
          <Route path="/client/dashboard" element={<ClientDashboard />} />
          <Route path="/client/gym/:id" element={<GymDetail />} />
          <Route path="/client/booking/:id" element={<CalendarBooking />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/failure" element={<PaymentFailure />} />
          <Route path="/client/bookings" element={<Payments role="client" />} />
          <Route path="/client/payments" element={<Payments role="client" mode="payments" />} />
          <Route path="/client/notifications" element={<ClientNotifications />} />
          <Route path="/client/profile" element={<ClientProfile />} />

          {/* Owner */}
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
          <Route path="/owner/services" element={<Services />} />
          <Route path="/owner/location" element={<GymLocation />} />
          <Route path="/owner/reservations" element={<Reservations />} />
          <Route path="/owner/payments" element={<Payments role="owner" />} />
          <Route path="/owner/reports" element={<Reports />} />
          <Route path="/owner/notifications" element={<Notifications />} />
          <Route path="/owner/profile" element={<OwnerProfile />} />

          {/* 404 fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;