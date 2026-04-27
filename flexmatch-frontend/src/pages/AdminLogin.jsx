import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, Shield, Sun, Moon, AlertCircle } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { authAPI } from "../services/api.js";

const BG_IMG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

export function AdminLogin() {
  const navigate = useNavigate();
  const { colors, toggleTheme, isDark } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authAPI.login({ email, password });
      if (res.user?.role !== "ADMIN") {
        setError("Access denied. Admin accounts only.");
        setLoading(false);
        return;
      }
      localStorage.setItem("flexmatch_token", res.token);
      localStorage.setItem("flexmatch_user", JSON.stringify(res.user));
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err?.message || err?.error || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: isDark ? "#0A0A0A" : "#F0F2F5" }}>
      <div className="absolute inset-0">
        <img src={BG_IMG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "blur(8px) brightness(0.3)" : "blur(8px) brightness(0.15)", transform: "scale(1.05)" }} />
        <div className="absolute inset-0"
          style={{ background: isDark ? "rgba(10,10,10,0.75)" : "rgba(240,242,245,0.82)" }} />
      </div>

      <button onClick={toggleTheme}
        className="absolute top-5 right-5 z-20 w-9 h-9 rounded-lg flex items-center justify-center transition-all"
        style={{ background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.9)", border: `1px solid ${colors.border}`, color: colors.textMuted, backdropFilter: "blur(8px)" }}>
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(227,0,15,0.07) 0%, transparent 70%)" }} />

      <div className="w-full max-w-sm relative z-10">
        <div className="text-center mb-10">
          <img src="/logo.png" alt="FlexMatch" className="w-12 h-12 object-contain mx-auto mb-3" />
          <div className="text-xl font-bold tracking-wide mb-1" style={{ color: colors.text }}>FlexMatch</div>
          <div className="flex items-center justify-center gap-1.5 text-xs" style={{ color: colors.textMuted }}>
            <Shield size={11} style={{ color: "#E3000F" }} />
            <span>Admin Portal Access</span>
          </div>
        </div>

        <div className="rounded-2xl p-8"
          style={{ background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.96)", border: `1px solid ${colors.border}`, backdropFilter: "blur(12px)" }}>
          <div className="mb-6">
            <h2 className="font-bold text-lg mb-1" style={{ color: colors.text }}>Administrator Sign In</h2>
            <p className="text-xs" style={{ color: colors.textMuted }}>Restricted access — authorized personnel only</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg flex gap-2 items-start"
              style={{ background: "rgba(227,0,15,0.1)", border: "1px solid #E3000F" }}>
              <AlertCircle size={15} style={{ color: "#E3000F", flexShrink: 0, marginTop: 1 }} />
              <p className="text-xs" style={{ color: "#E3000F" }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.text }}>Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="admin@flexmatch.tn" required
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all"
                  style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = colors.border)} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.text }}>Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
                <input type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Enter admin password" required
                  className="w-full rounded-xl pl-10 pr-10 py-3 text-sm outline-none transition-all"
                  style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = colors.border)} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl text-white font-semibold transition-all mt-2"
              style={{ background: loading ? "#8B0009" : "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.3)", cursor: loading ? "not-allowed" : "pointer" }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}>
              {loading ? "Authenticating..." : "Sign In to Admin"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: colors.textMuted }}>
          FlexMatch Platform Administration · Tunisia
        </p>
      </div>
    </div>
  );
}