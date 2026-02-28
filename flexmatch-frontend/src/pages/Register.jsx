import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, Eye, EyeOff, User, Mail } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

export function Register() {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/verify-otp");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden" style={{ background: "#0A0A0A" }}>
      <div className="absolute inset-0">
        <ImageWithFallback src={AUTH_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: "blur(10px) brightness(0.25)", transform: "scale(1.05)" }} />
        <div className="absolute inset-0" style={{ background: "rgba(10,10,10,0.7)" }} />
      </div>

      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(227,0,15,0.08) 0%, transparent 70%)" }} />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
            <img src={logoImg} alt="FlexMatch" className="w-12 h-12 object-contain"
              style={{ filter: "drop-shadow(0 0 12px rgba(227,0,15,0.4))" }} />
            <span className="text-white text-2xl font-bold">FlexMatch</span>
          </div>
          <h2 className="text-white text-2xl font-bold mt-6 mb-1">Create your account</h2>
          <p className="text-sm" style={{ color: "#A0A0A0" }}>Join thousands of fitness enthusiasts in Tunisia</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: "rgba(26,26,26,0.95)", border: "1px solid #2E2E2E", backdropFilter: "blur(12px)" }}>
          <div className="flex items-center gap-2 mb-6">
            {["Account Info", "OTP Verify", "Role", "Profile"].map((step, i) => (
              <div key={step} className="flex items-center gap-2 flex-1">
                <div className="flex-shrink-0">
                  <div className={"w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold " + (i === 0 ? "text-white" : "text-gray-500")}
                    style={{ background: i === 0 ? "#E3000F" : "#2E2E2E" }}>
                    {i + 1}
                  </div>
                </div>
                {i < 3 && <div className="h-px flex-1" style={{ background: i === 0 ? "#E3000F" : "#2E2E2E" }} />}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-white">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }} />
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all"
                  style={{ background: "#111111", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }} />
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all"
                  style={{ background: "#111111", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white">Phone Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }} />
                <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="+216 XX XXX XXX"
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all"
                  style={{ background: "#111111", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white">Password</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a strong password"
                  className="w-full rounded-xl pl-4 pr-10 py-3 text-sm outline-none transition-all"
                  style={{ background: "#111111", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2 text-sm cursor-pointer" style={{ color: "#A0A0A0" }}>
              <input type="checkbox" className="mt-0.5" required />
              <span>
                I agree to the{" "}
                <span style={{ color: "#E3000F" }}>Terms of Service</span>
                {" "}and{" "}
                <span style={{ color: "#E3000F" }}>Privacy Policy</span>
              </span>
            </label>

            <button type="submit"
              className="w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 mt-2"
              style={{ background: "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.3)" }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
              Continue to Verification
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: "#A0A0A0" }}>
            Already have an account?{" "}
            <button onClick={() => navigate("/login")} className="font-medium" style={{ color: "#E3000F" }}>Sign in</button>
          </p>
        </div>
      </div>
    </div>
  );
}