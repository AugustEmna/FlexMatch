import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Phone } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

export function Login() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    navigate("/select-role");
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
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-white">E-mail</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }} />
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+216 XX XXX XXX"
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all duration-200"
                  style={{ background: "#111111", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white">Password</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
                  className="w-full rounded-xl pl-4 pr-10 py-3 text-sm outline-none transition-all duration-200"
                  style={{ background: "#111111", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer" style={{ color: "#A0A0A0" }}>
                <input type="checkbox" className="rounded" />
                Remember me
              </label>
              <button type="button" className="transition-colors" style={{ color: "#E3000F" }}>Forgot password?</button>
            </div>

            <button type="submit" className="w-full py-3 rounded-xl text-white font-semibold transition-all duration-200"
              style={{ background: "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.3)" }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
              Sign In
            </button>
          </form>

          {/* Google Sign In */}
          <button
            onClick={() => {}}
            className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-3 transition-all duration-200 mt-4"
            style={{ background: "transparent", border: "1px solid #2E2E2E", color: "#FFFFFF", cursor: "pointer" }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = "#E3000F";
              e.currentTarget.style.background = "rgba(227,0,15,0.08)";
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 0 15px rgba(227,0,15,0.2)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = "#2E2E2E";
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <svg width="18" height="18" viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Continue with Google
          </button>

          <div className="text-center text-xs mt-4" style={{ color: "#A0A0A0" }}>or continue with OTP</div>

          <button onClick={() => navigate("/verify-otp")} className="w-full py-3 rounded-xl font-medium text-sm transition-all duration-200 mt-3"
            style={{ border: "1px solid #2E2E2E", color: "#FFFFFF", background: "transparent" }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "#E3000F")}
            onMouseLeave={e => (e.currentTarget.style.borderColor = "#2E2E2E")}>
            Send OTP to E-mail
          </button>

          <p className="text-center text-sm mt-6" style={{ color: "#A0A0A0" }}>
            Don't have an account?{" "}
            <button onClick={() => navigate("/register")} className="font-medium transition-colors" style={{ color: "#E3000F" }}>Register now</button>
          </p>
        </div>

        <div className="mt-6 rounded-xl p-4" style={{ background: "rgba(17,17,17,0.95)", border: "1px solid #2E2E2E", backdropFilter: "blur(8px)" }}>
          <p className="text-xs text-center mb-3" style={{ color: "#A0A0A0" }}>Demo access — select a portal:</p>
          <div className="grid grid-cols-2 gap-2">
            {[{ label: "Gym Owner", path: "/owner/dashboard" }, { label: "Client", path: "/client/dashboard" }].map(p => (
              <button key={p.label} onClick={() => navigate(p.path)} className="py-2 rounded-lg text-xs font-medium transition-all"
                style={{ border: "1px solid #2E2E2E", color: "#A0A0A0", background: "transparent" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#E3000F"; e.currentTarget.style.color = "#E3000F"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#2E2E2E"; e.currentTarget.style.color = "#A0A0A0"; }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}