import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, User, Mail, AlertCircle, Loader, Sun, Moon } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { authAPI } from "../services/api.js";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

const getStyles = (isDark) => `
  .reg-root {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    padding-top: 40px;
    padding-bottom: 40px;
    position: relative;
    overflow: hidden;
    background: ${isDark ? "#0A0A0A" : "#F4F6FA"};
  }

  .reg-bg {
    position: absolute;
    inset: 0;
  }

  .reg-bg img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: ${isDark ? "blur(10px) brightness(0.25)" : "blur(10px) brightness(0.6) saturate(0.85)"};
    transform: scale(1.05);
  }

  .reg-bg-overlay {
    position: absolute;
    inset: 0;
    background: ${isDark ? "rgba(10,10,10,0.7)" : "rgba(244,246,250,0.78)"};
  }

  .reg-glow {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 384px;
    height: 384px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 0;
    background: radial-gradient(circle, rgba(227,0,15,0.08) 0%, transparent 70%);
  }

  .reg-container {
    width: 100%;
    max-width: 440px;
    position: relative;
    z-index: 10;
  }

  .reg-header {
    text-align: center;
    margin-bottom: 24px;
  }

  .reg-logo {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
  }

  .reg-logo img {
    width: 44px;
    height: 44px;
    object-fit: contain;
    filter: drop-shadow(0 0 12px rgba(227,0,15,0.4));
  }

  .reg-logo span {
    color: ${isDark ? "white" : "#121826"};
    font-size: 22px;
    font-weight: 700;
  }

  .reg-title {
    color: ${isDark ? "white" : "#0F172A"};
    font-size: 22px;
    font-weight: 700;
    margin-top: 20px;
    margin-bottom: 4px;
  }

  .reg-subtitle {
    color: ${isDark ? "#A0A0A0" : "#64748B"};
    font-size: 13px;
  }

  .reg-card {
    border-radius: 20px;
    padding: 28px;
    background: ${isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)"};
    border: 1px solid ${isDark ? "#2E2E2E" : "#DCE3EE"};
    backdrop-filter: blur(12px);
  }

  /* Steps */
  .reg-steps {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 24px;
  }

  .reg-step {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: 1;
  }

  .reg-step-circle {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;
  }

  .reg-step-circle.active {
    background: #E3000F;
    color: white;
  }

  .reg-step-circle.inactive {
    background: ${isDark ? "#2E2E2E" : "#E6ECF3"};
    color: ${isDark ? "#666" : "#94A3B8"};
  }

  .reg-step-line {
    height: 1px;
    flex: 1;
  }

  .reg-step-line.active { background: #E3000F; }
  .reg-step-line.inactive { background: ${isDark ? "#2E2E2E" : "#DCE3EE"}; }

  /* Error */
  .reg-error {
    margin-bottom: 18px;
    padding: 12px;
    border-radius: 10px;
    display: flex;
    gap: 8px;
    align-items: flex-start;
    background: rgba(227,0,15,0.1);
    border: 1px solid #E3000F;
  }

  .reg-error p {
    color: #E3000F;
    font-size: 13px;
  }

  /* Form */
  .reg-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .reg-name-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .reg-label {
    display: block;
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 8px;
    color: ${isDark ? "white" : "#0F172A"};
  }

  .reg-input-wrap {
    position: relative;
  }

  .reg-input-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${isDark ? "#A0A0A0" : "#64748B"};
    pointer-events: none;
  }

  .reg-input {
    width: 100%;
    border-radius: 12px;
    padding: 12px 16px 12px 38px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s;
    background: ${isDark ? "#111111" : "#F8FAFC"};
    border: 1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"};
    color: ${isDark ? "#FFFFFF" : "#0F172A"};
    -webkit-appearance: none;
  }

  .reg-input:focus { border-color: #E3000F; }

  .reg-input-plain {
    padding-left: 16px;
    padding-right: 40px;
  }

  .reg-input-no-icon {
    padding-left: 16px;
  }

  .reg-eye-btn {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${isDark ? "#A0A0A0" : "#64748B"};
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
  }

  .reg-checkbox-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 13px;
    color: ${isDark ? "#A0A0A0" : "#64748B"};
    cursor: pointer;
  }

  .reg-checkbox-row input {
    margin-top: 2px;
    flex-shrink: 0;
    width: 16px;
    height: 16px;
    cursor: pointer;
  }

  .reg-link { color: #E3000F; }

  .reg-submit {
    width: 100%;
    padding: 13px;
    border-radius: 12px;
    color: white;
    font-size: 15px;
    font-weight: 600;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: #E3000F;
    box-shadow: 0 0 20px rgba(227,0,15,0.3);
    margin-top: 4px;
  }

  .reg-submit:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 0 30px rgba(227,0,15,0.5);
  }

  .reg-submit:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  .reg-login-link {
    text-align: center;
    font-size: 13px;
    margin-top: 20px;
    color: ${isDark ? "#A0A0A0" : "#64748B"};
  }

  .reg-login-link button {
    color: #E3000F;
    font-weight: 600;
    background: none;
    border: none;
    cursor: pointer;
  }

  /* MOBILE */
  @media (max-width: 480px) {
    .reg-root {
      padding: 12px;
      padding-top: 32px;
      padding-bottom: 32px;
      align-items: flex-start;
    }

    .reg-container {
      max-width: 100%;
    }

    .reg-logo img {
      width: 38px;
      height: 38px;
    }

    .reg-logo span {
      font-size: 20px;
    }

    .reg-title {
      font-size: 20px;
    }

    .reg-card {
      padding: 20px 16px;
      border-radius: 16px;
    }

    .reg-name-row {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .reg-step-circle {
      width: 22px;
      height: 22px;
      font-size: 10px;
    }

    .reg-submit {
      padding: 14px;
    }

    .reg-glow {
      width: 250px;
      height: 250px;
    }
  }
`;

export function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Prefill data if coming from Google Login
  const prefill = location.state?.prefill || {};
  const [form, setForm] = useState({ 
    firstName: prefill.firstName || "", 
    lastName: prefill.lastName || "", 
    email: prefill.email || "", 
    password: "" 
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      setError("Please fill in all fields");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      await authAPI.register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
      });
      navigate("/verify-otp", { state: { email: form.email } });
    } catch (err) {
      setError(err?.message || err?.error || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const steps = ["Account Info", "OTP Verify", "Role", "Profile"];

  return (
    <div className="reg-root">
      <style>{getStyles(isDark)}</style>

      <div className="reg-bg">
        <ImageWithFallback src={AUTH_BG} alt="" />
        <div className="reg-bg-overlay" />
      </div>

      <div className="reg-glow" />
      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 z-20 w-9 h-9 rounded-lg flex items-center justify-center transition-all"
        style={{ background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.95)", border: `1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"}`, color: isDark ? "#A0A0A0" : "#64748B", backdropFilter: "blur(8px)" }}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="reg-container">
        {/* Header */}
        <div className="reg-header">
          <div className="reg-logo" onClick={() => navigate("/")}>
            <img src={logoImg} alt="FlexMatch" />
            <span>FlexMatch</span>
          </div>
          <h2 className="reg-title">Create your account</h2>
          <p className="reg-subtitle">Join thousands of fitness enthusiasts in Tunisia</p>
        </div>

        {/* Card */}
        <div className="reg-card">
          {/* Steps */}
          <div className="reg-steps">
            {steps.map((step, i) => (
              <div key={step} className="reg-step">
                <div className={`reg-step-circle ${i === 0 ? "active" : "inactive"}`}>{i + 1}</div>
                {i < steps.length - 1 && <div className={`reg-step-line ${i === 0 ? "active" : "inactive"}`} />}
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="reg-error">
              <AlertCircle size={16} style={{ color: "#E3000F", marginTop: "2px", flexShrink: 0 }} />
              <p>{error}</p>
            </div>
          )}

          {/* Form */}
          <form className="reg-form" onSubmit={handleSubmit}>
            {/* Name row */}
            <div className="reg-name-row">
              <div>
                <label className="reg-label">First Name</label>
                <div className="reg-input-wrap">
                  <User size={16} className="reg-input-icon" />
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={e => setForm({ ...form, firstName: e.target.value })}
                    placeholder="John"
                    disabled={loading}
                    className="reg-input"
                  />
                </div>
              </div>
              <div>
                <label className="reg-label">Last Name</label>
                <div className="reg-input-wrap">
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={e => setForm({ ...form, lastName: e.target.value })}
                    placeholder="Doe"
                    disabled={loading}
                    className="reg-input reg-input-no-icon"
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="reg-label">Email Address</label>
              <div className="reg-input-wrap">
                <Mail size={16} className="reg-input-icon" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="your@email.com"
                  disabled={loading}
                  className="reg-input"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="reg-label">Password</label>
              <div className="reg-input-wrap">
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 8 characters"
                  disabled={loading}
                  className="reg-input reg-input-plain"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} disabled={loading} className="reg-eye-btn">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Checkbox */}
            <label className="reg-checkbox-row">
              <input type="checkbox" required />
              <span>
                I agree to the{" "}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    navigate("/terms-of-service");
                  }}
                  style={{ background: "none", border: "none", color: "#E3000F", cursor: "pointer", padding: 0, textDecoration: "underline", font: "inherit" }}
                >
                  Terms of Service
                </button>
                {" "}and{" "}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    navigate("/privacy-policy");
                  }}
                  style={{ background: "none", border: "none", color: "#E3000F", cursor: "pointer", padding: 0, textDecoration: "underline", font: "inherit" }}
                >
                  Privacy Policy
                </button>
              </span>
            </label>

            {/* Submit */}
            <button type="submit" disabled={loading} className="reg-submit">
              {loading ? <><Loader size={16} className="animate-spin" /> Creating Account...</> : "Continue to Verification"}
            </button>
          </form>

          <p className="reg-login-link">
            Already have an account?{" "}
            <button onClick={() => navigate("/login")} disabled={loading}>Login</button>
          </p>
        </div>
      </div>
    </div>
  );
}