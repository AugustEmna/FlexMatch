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
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>
);