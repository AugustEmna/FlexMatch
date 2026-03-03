import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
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

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify-otp" element={<OTPVerification />} />
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/register" element={<Register />} />
          <Route path="/select-role" element={<RoleSelection />} />
          <Route path="/booking" element={<CalendarBooking />} />
          <Route path="/client/dashboard" element={<ClientDashboard />} />
          <Route path="/gym/:id" element={<GymDetail />} />
          <Route path="/owner/location" element={<GymLocation />} />
          <Route path="/owner/notifications" element={<Notifications />} />
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/reservations" element={<Reservations />} />
          <Route path="/services" element={<Services />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>
);