import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, Loader, AlertCircle, CheckCircle, Sun, Moon } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { authAPI } from "../services/api.js";

const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

export function ForgotPassword() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      setError(err?.message || err?.error || "Failed to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: isDark ? "#0A0A0A" : "#F4F6FA" }}>
      <div className="absolute inset-0">
        <img src={AUTH_BG} alt="" className="w-full h-full object-cover"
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

      <div className="w-full max-w-sm relative z-10">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="FlexMatch" className="w-12 h-12 object-contain mx-auto mb-4"
            style={{ filter: "drop-shadow(0 0 12px rgba(227,0,15,0.4))" }} />
          <h2 className="text-2xl font-bold mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>Forgot Password</h2>
          <p className="text-sm" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>
            Enter your email and we'll send you a reset code
          </p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)", border: `1px solid ${isDark ? "#2E2E2E" : "#DCE3EE"}`, backdropFilter: "blur(12px)" }}>
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ background: "rgba(34,197,94,0.1)", border: "2px solid #22C55E" }}>
                <CheckCircle size={32} style={{ color: "#22C55E" }} />
              </div>
              <h3 className="font-bold text-lg" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>Check your email!</h3>
              <p className="text-sm" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>
                We sent a 6-digit reset code to <span style={{ color: isDark ? "#FFFFFF" : "#0F172A", fontWeight: 500 }}>{email}</span>
              </p>
              <button onClick={() => navigate("/reset-password", { state: { email } })}
                className="w-full py-3 rounded-xl text-white font-semibold mt-2"
                style={{ background: "#E3000F" }}>
                Enter Reset Code
              </button>
              <button onClick={() => setSent(false)}
                className="w-full py-2 rounded-xl text-sm"
                style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>
                Resend code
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
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>Email Address</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: isDark ? "#A0A0A0" : "#64748B" }} />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                      placeholder="your@email.com" required disabled={loading}
                      className="w-full rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all"
                      style={{ background: isDark ? "#0A0A0A" : "#F8FAFC", border: `1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"}`, color: isDark ? "#FFFFFF" : "#0F172A" }}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = isDark ? "#2E2E2E" : "#D5DEE9")} />
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl text-white font-semibold transition-all flex items-center justify-center gap-2"
                  style={{ background: "#E3000F", opacity: loading ? 0.7 : 1 }}>
                  {loading ? <><Loader size={16} className="animate-spin" />Sending...</> : "Send Reset Code"}
                </button>
              </form>

              <button onClick={() => navigate("/login")}
                className="w-full flex items-center justify-center gap-2 mt-4 text-sm transition-all"
                style={{ color: isDark ? "#A0A0A0" : "#64748B" }}
                onMouseEnter={e => (e.currentTarget.style.color = isDark ? "#FFFFFF" : "#0F172A")}
                onMouseLeave={e => (e.currentTarget.style.color = isDark ? "#A0A0A0" : "#64748B")}>
                <ArrowLeft size={14} />Back to Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}