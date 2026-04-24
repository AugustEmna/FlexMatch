import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Mail, RotateCcw, AlertCircle, Loader, Sun, Moon } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { authAPI } from "../services/api.js";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

const RESEND_COOLDOWN = 30;

export function OTPVerification() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const email = location.state?.email || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  // Redirect if no email passed
  useEffect(() => {
    if (!email) navigate("/register");
  }, [email, navigate]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await authAPI.verifyOTP(email, code);
      // Save token so selectRole protected route works
      if (res.token) localStorage.setItem("flexmatch_token", res.token);
      if (res.user) localStorage.setItem("flexmatch_user", JSON.stringify(res.user));
      navigate("/select-role", { state: { email } });
    } catch (err) {
      setError(err?.message || err?.error || "Invalid OTP. Please try again.");
      // Clear OTP inputs on error
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    setResendLoading(true);
    setError("");
    try {
      await authAPI.resendOTP(email);
      setCountdown(RESEND_COOLDOWN);
      setCanResend(false);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err?.message || "Failed to resend OTP. Try again.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: isDark ? "#0A0A0A" : "#F4F6FA" }}>
      <div className="absolute inset-0">
        <ImageWithFallback src={AUTH_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "blur(10px) brightness(0.25)" : "blur(10px) brightness(0.6) saturate(0.85)", transform: "scale(1.05)" }} />
        <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.7)" : "rgba(244,246,250,0.78)" }} />
      </div>
      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 z-20 w-9 h-9 rounded-lg flex items-center justify-center transition-all"
        style={{ background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.95)", border: `1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"}`, color: isDark ? "#A0A0A0" : "#64748B", backdropFilter: "blur(8px)" }}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(227,0,15,0.08) 0%, transparent 70%)" }} />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <img src={logoImg} alt="FlexMatch" className="w-12 h-12 object-contain mx-auto mb-4"
            style={{ filter: "drop-shadow(0 0 12px rgba(227,0,15,0.4))" }} />
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: "rgba(227,0,15,0.1)", border: "1px solid rgba(227,0,15,0.3)" }}>
            <Mail size={28} style={{ color: "#E3000F" }} />
          </div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>Verify your email</h2>
          <p className="text-sm" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>
            We sent a 6-digit code to <span style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>{email}</span>
          </p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)", border: `1px solid ${isDark ? "#2E2E2E" : "#DCE3EE"}`, backdropFilter: "blur(12px)" }}>
          {/* Steps */}
          <div className="flex items-center gap-2 mb-8">
            {["Account Info", "OTP Verify", "Role", "Profile"].map((step, i) => (
              <div key={step} className="flex items-center gap-2 flex-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i <= 1 ? "text-white" : "text-gray-500"}`}
                  style={{ background: i <= 1 ? "#E3000F" : "#2E2E2E" }}>
                  {i < 1 ? "✓" : i + 1}
                </div>
                {i < 3 && <div className="h-px flex-1" style={{ background: i < 1 ? "#E3000F" : "#2E2E2E" }} />}
              </div>
            ))}
          </div>

          {/* OTP inputs */}
          <div className="flex gap-3 justify-center mb-6">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
                disabled={loading}
                className="w-12 h-14 text-center text-xl font-bold rounded-xl outline-none transition-all duration-200"
                style={{
                  background: isDark ? "#0A0A0A" : "#F8FAFC",
                  border: `2px solid ${digit ? "#E3000F" : (isDark ? "#2E2E2E" : "#D5DEE9")}`,
                  color: isDark ? "#FFFFFF" : "#0F172A",
                  boxShadow: digit ? "0 0 10px rgba(227,0,15,0.2)" : "none",
                  opacity: loading ? 0.6 : 1,
                }}
                onFocus={e => (e.target.style.borderColor = "#E3000F")}
                onBlur={e => (e.target.style.borderColor = digit ? "#E3000F" : (isDark ? "#2E2E2E" : "#D5DEE9"))}
              />
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg flex gap-2 items-start" style={{ background: "rgba(227,0,15,0.1)", border: "1px solid #E3000F" }}>
              <AlertCircle size={16} style={{ color: "#E3000F", marginTop: "2px", flexShrink: 0 }} />
              <p style={{ color: "#E3000F", fontSize: "0.875rem" }}>{error}</p>
            </div>
          )}

          <button onClick={handleVerify} disabled={loading}
            className="w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 mb-4 flex items-center justify-center gap-2"
            style={{ background: "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.3)", opacity: loading ? 0.7 : 1 }}
            onMouseEnter={e => !loading && (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseLeave={e => !loading && (e.currentTarget.style.transform = "translateY(0)")}>
            {loading ? <><Loader size={16} className="animate-spin" />Verifying...</> : "Verify Code"}
          </button>

          <div className="flex items-center justify-center gap-2 text-sm" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>
            <span>Didn't receive it?</span>
            <button onClick={handleResend} disabled={!canResend || resendLoading}
              className="flex items-center gap-1 transition-colors disabled:opacity-50"
              style={{ color: canResend ? "#E3000F" : (isDark ? "#A0A0A0" : "#64748B") }}>
              {resendLoading ? <Loader size={13} className="animate-spin" /> : <RotateCcw size={13} />}
              {canResend ? "Resend code" : `Resend in ${countdown}s`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
