import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Lock, Eye, EyeOff, Loader, AlertCircle, CheckCircle } from "lucide-react";
import { authAPI } from "../services/api.js";

const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

export function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromState = location.state?.email || "";

  const [email, setEmail] = useState(emailFromState);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (code.length !== 6) {
      setError("Please enter the 6-digit code");
      return;
    }

    setLoading(true);
    try {
      await authAPI.resetPassword({ email, code, newPassword });
      setDone(true);
    } catch (err) {
      setError(err?.message || err?.error || "Reset failed. Check your code and try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: "#0A0A0A",
    border: "1px solid #2E2E2E",
    color: "#FFFFFF",
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: "#0A0A0A" }}>
      <div className="absolute inset-0">
        <img src={AUTH_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: "blur(10px) brightness(0.25)", transform: "scale(1.05)" }} />
        <div className="absolute inset-0" style={{ background: "rgba(10,10,10,0.7)" }} />
      </div>

      <div className="w-full max-w-sm relative z-10">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="FlexMatch" className="w-12 h-12 object-contain mx-auto mb-4"
            style={{ filter: "drop-shadow(0 0 12px rgba(227,0,15,0.4))" }} />
          <h2 className="text-white text-2xl font-bold mb-2">Reset Password</h2>
          <p className="text-sm" style={{ color: "#A0A0A0" }}>Enter the code from your email</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: "rgba(26,26,26,0.95)", border: "1px solid #2E2E2E", backdropFilter: "blur(12px)" }}>
          {done ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ background: "rgba(34,197,94,0.1)", border: "2px solid #22C55E" }}>
                <CheckCircle size={32} style={{ color: "#22C55E" }} />
              </div>
              <h3 className="text-white font-bold text-lg">Password Reset!</h3>
              <p className="text-sm" style={{ color: "#A0A0A0" }}>
                Your password has been updated successfully.
              </p>
              <button onClick={() => navigate("/login")}
                className="w-full py-3 rounded-xl text-white font-semibold"
                style={{ background: "#E3000F" }}>
                Back to Login
              </button>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-5 p-3 rounded-lg flex gap-2 items-start"
                  style={{ background: "rgba(227,0,15,0.1)", border: "1px solid #E3000F" }}>
                  <AlertCircle size={16} style={{ color: "#E3000F", marginTop: 2, flexShrink: 0 }} />
                  <p className="text-sm" style={{ color: "#E3000F" }}>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email (pre-filled or manual) */}
                {!emailFromState && (
                  <div>
                    <label className="block text-sm font-medium mb-2 text-white">Email</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                      placeholder="your@email.com" required
                      className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                      style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
                  </div>
                )}

                {/* OTP Code */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-white">Reset Code</label>
                  <input type="text" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="6-digit code" required maxLength={6}
                    className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all text-center tracking-widest font-bold"
                    style={{ ...inputStyle, fontSize: "20px", letterSpacing: "8px" }}
                    onFocus={e => (e.target.style.borderColor = "#E3000F")}
                    onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-white">New Password</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: "#A0A0A0" }} />
                    <input type={showPassword ? "text" : "password"} value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Min. 6 characters" required
                      className="w-full rounded-xl pl-10 pr-10 py-3 text-sm outline-none transition-all"
                      style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: "#A0A0A0" }}>
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-white">Confirm Password</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: "#A0A0A0" }} />
                    <input type={showPassword ? "text" : "password"} value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password" required
                      className="w-full rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all"
                      style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl text-white font-semibold transition-all flex items-center justify-center gap-2"
                  style={{ background: "#E3000F", opacity: loading ? 0.7 : 1 }}>
                  {loading ? <><Loader size={16} className="animate-spin" />Resetting...</> : "Reset Password"}
                </button>
              </form>

              <button onClick={() => navigate("/forgot-password")}
                className="w-full text-center mt-4 text-sm transition-all"
                style={{ color: "#A0A0A0" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#FFFFFF")}
                onMouseLeave={e => (e.currentTarget.style.color = "#A0A0A0")}>
                Didn't receive a code? Go back
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}