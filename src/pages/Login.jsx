import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Phone } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";

const logoImg = "/vite.svg";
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
          <h2 className="text-white text-2xl font-bold mt-6 mb-1">Welcome back</h2>
          <p className="text-sm" style={{ color: "#A0A0A0" }}>Sign in to your FlexMatch account</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: "rgba(26,26,26,0.95)", border: "1px solid #2E2E2E", backdropFilter: "blur(12px)" }}>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-white">Phone Number</label>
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

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" style={{ borderColor: "#2E2E2E" }} />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 text-xs" style={{ background: "rgba(26,26,26,0.95)", color: "#A0A0A0" }}>or continue with OTP</span>
            </div>
          </div>

          <button onClick={() => navigate("/verify-otp")} className="w-full py-3 rounded-xl font-medium text-sm transition-all duration-200"
            style={{ border: "1px solid #2E2E2E", color: "#FFFFFF", background: "transparent" }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "#E3000F")}
            onMouseLeave={e => (e.currentTarget.style.borderColor = "#2E2E2E")}>
            Send OTP to Phone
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