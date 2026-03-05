import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, AlertCircle, Loader } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { authAPI } from "../services/api.js";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

export function Login() {
  const navigate = useNavigate();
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
      if (!email || !password) {
        setError("Please fill in all fields");
        setLoading(false);
        return;
      }

      const response = await authAPI.login(email, password);

      // Store token and user with correct keys
      localStorage.setItem("flexmatch_token", response.token);
      localStorage.setItem("flexmatch_user", JSON.stringify(response.user));

      const role = response.user?.role;
      if (role === "GYM_OWNER") {
        navigate("/owner/dashboard");
      } else if (role === "ADMIN") {
        navigate("/admin/dashboard");
      } else {
        navigate("/client/dashboard");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err?.message || err?.error || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden" style={{ background: "#0A0A0A" }}>
      <div className="absolute inset-0">
        <ImageWithFallback src={AUTH_BG} alt="" className="w-full h-full object-cover" style={{ filter: "blur(10px) brightness(0.25)", transform: "scale(1.05)" }} />
        <div className="absolute inset-0" style={{ background: "rgba(10,10,10,0.7)" }} />
      </div>

      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(227,0,15,0.08) 0%, transparent 70%)" }} />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
            <img src={logoImg} alt="FlexMatch" className="w-12 h-12 object-contain" style={{ filter: "drop-shadow(0 0 12px rgba(227,0,15,0.4))" }} />
            <span className="text-white text-2xl font-bold">FlexMatch</span>
          </div>
          <p className="text-sm mt-3" style={{ color: "#A0A0A0" }}>Sign in to your FlexMatch account</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: "rgba(26,26,26,0.95)", border: "1px solid #2E2E2E", backdropFilter: "blur(12px)" }}>
          {error && (
            <div className="mb-5 p-3 rounded-lg flex gap-2 items-start" style={{ background: "rgba(227,0,15,0.1)", border: "1px solid #E3000F" }}>
              <AlertCircle size={16} style={{ color: "#E3000F", marginTop: "2px", flexShrink: 0 }} />
              <p style={{ color: "#E3000F", fontSize: "0.875rem" }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-white">E-mail</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  disabled={loading}
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all duration-200"
                  style={{ background: "#111111", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white">Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={loading}
                  className="w-full rounded-xl pl-4 pr-10 py-3 text-sm outline-none transition-all duration-200"
                  style={{ background: "#111111", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="text-right mt-1">
                <button type="button" onClick={() => navigate("/forgot-password")}
                  className="text-xs transition-colors" style={{ color: "#A0A0A0" }}
                  onMouseEnter={e => (e.target.style.color = "#E3000F")}
                  onMouseLeave={e => (e.target.style.color = "#A0A0A0")}>
                  Forgot password?
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 flex items-center justify-center gap-2"
              style={{ background: "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.3)", opacity: loading ? 0.7 : 1 }}
              onMouseEnter={e => !loading && (e.currentTarget.style.transform = "translateY(-1px)")}
              onMouseLeave={e => !loading && (e.currentTarget.style.transform = "translateY(0)")}>
              {loading ? <><Loader size={16} className="animate-spin" />Signing In...</> : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: "#A0A0A0" }}>
            Don't have an account?{" "}
            <button onClick={() => navigate("/register")} disabled={loading}
              className="font-medium transition-colors disabled:opacity-50" style={{ color: "#E3000F" }}>
              Register now
            </button>
          </p>
        </div>

        {/* Demo access */}
        <div className="mt-6 rounded-xl p-4" style={{ background: "rgba(17,17,17,0.95)", border: "1px solid #2E2E2E", backdropFilter: "blur(8px)" }}>
          <p className="text-xs text-center mb-3" style={{ color: "#A0A0A0" }}>Demo accounts:</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Client", email: "test3@gmail.com", password: "test123456" },
              { label: "Gym Owner", email: "gymowner@gmail.com", password: "gymowner123" },
              { label: "Admin", email: "admin@flexmatch.tn", password: "admin123456" },
            ].map(p => (
              <button key={p.label}
                onClick={() => { setEmail(p.email); setPassword(p.password); }}
                disabled={loading}
                className="py-2 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                style={{ border: "1px solid #2E2E2E", color: "#A0A0A0", background: "transparent" }}
                onMouseEnter={e => !loading && (e.currentTarget.style.borderColor = "#E3000F", e.currentTarget.style.color = "#E3000F")}
                onMouseLeave={e => !loading && (e.currentTarget.style.borderColor = "#2E2E2E", e.currentTarget.style.color = "#A0A0A0")}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
