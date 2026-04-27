import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Building2, Users, AlertCircle, Loader, Sun, Moon } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { authAPI } from "../services/api.js";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

export function RoleSelection() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const email = location.state?.email || "";

  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect if no email
  useEffect(() => {
    if (!email) navigate("/register");
  }, [email, navigate]);

  const handleContinue = async () => {
    if (!selected) return;

    setError("");
    setLoading(true);
    try {
      const role = selected === "client" ? "CLIENT" : "GYM_OWNER";
      // The backend resolves the user from the JWT — no email is sent.
      const res = await authAPI.selectRole(role);
      if (res?.token) localStorage.setItem("flexmatch_token", res.token);
      if (res?.user) localStorage.setItem("flexmatch_user", JSON.stringify(res.user));
      navigate("/setup-profile", { state: { email, role } });
    } catch (err) {
      setError(err?.message || err?.error || "Failed to set role. Please try again.");
    } finally {
      setLoading(false);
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

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8">
          <img src={logoImg} alt="FlexMatch" className="w-12 h-12 object-contain mx-auto mb-4"
            style={{ filter: "drop-shadow(0 0 12px rgba(227,0,15,0.4))" }} />
          <h2 className="text-2xl font-bold mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>How will you use FlexMatch?</h2>
          <p className="text-sm" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>Select your role to personalize your experience</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)", border: `1px solid ${isDark ? "#2E2E2E" : "#DCE3EE"}`, backdropFilter: "blur(12px)" }}>
          {/* Steps */}
          <div className="flex items-center gap-2 mb-8">
            {["Account Info", "OTP Verify", "Role", "Profile"].map((step, i) => (
              <div key={step} className="flex items-center gap-2 flex-1">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: i <= 2 ? "#E3000F" : "#2E2E2E" }}>
                  {i < 2 ? "✓" : i + 1}
                </div>
                {i < 3 && <div className="h-px flex-1" style={{ background: i < 2 ? "#E3000F" : "#2E2E2E" }} />}
              </div>
            ))}
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-lg flex gap-2 items-start" style={{ background: "rgba(227,0,15,0.1)", border: "1px solid #E3000F" }}>
              <AlertCircle size={16} style={{ color: "#E3000F", marginTop: "2px", flexShrink: 0 }} />
              <p style={{ color: "#E3000F", fontSize: "0.875rem" }}>{error}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              {
                role: "client",
                icon: <Users size={36} />,
                title: "I'm an Athlete",
                desc: "Browse and book gyms, track your fitness journey with personalized recommendations",
                perks: ["Discover gyms near you", "Book sessions instantly", "Smart support access", "Progress tracking"],
              },
              {
                role: "owner",
                icon: <Building2 size={36} />,
                title: "Gym Owner",
                desc: "List your gym, manage bookings, analyze revenue with advanced operational tools",
                perks: ["List your facility", "Manage reservations", "Revenue analytics", "Capacity insights"],
              },
            ].map((card) => (
              <button key={card.role} onClick={() => !loading && setSelected(card.role)}
                disabled={loading}
                className="p-5 rounded-xl text-left transition-all duration-200 flex flex-col gap-3 relative"
                style={{
                  background: selected === card.role ? "rgba(227,0,15,0.08)" : (isDark ? "#0A0A0A" : "#F8FAFC"),
                  border: `2px solid ${selected === card.role ? "#E3000F" : (isDark ? "#2E2E2E" : "#D5DEE9")}`,
                  boxShadow: selected === card.role ? "0 0 20px rgba(227,0,15,0.15)" : "none",
                  opacity: loading ? 0.7 : 1,
                }}>
                <div className="w-14 h-14 rounded-xl flex items-center justify-center"
                  style={{ background: selected === card.role ? "rgba(227,0,15,0.15)" : (isDark ? "#1A1A1A" : "#EEF2F7"), color: selected === card.role ? "#E3000F" : (isDark ? "#A0A0A0" : "#64748B") }}>
                  {card.icon}
                </div>
                <div>
                  <div className="font-semibold mb-1" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>{card.title}</div>
                  <p className="text-xs leading-relaxed" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>{card.desc}</p>
                </div>
                <ul className="space-y-1">
                  {card.perks.map(p => (
                    <li key={p} className="flex items-center gap-1.5 text-xs" style={{ color: selected === card.role ? (isDark ? "#FFFFFF" : "#0F172A") : (isDark ? "#A0A0A0" : "#64748B") }}>
                      <div className="w-1 h-1 rounded-full" style={{ background: "#E3000F" }} />
                      {p}
                    </li>
                  ))}
                </ul>
                {selected === card.role && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white"
                    style={{ background: "#E3000F" }}>✓</div>
                )}
              </button>
            ))}
          </div>

          <button onClick={handleContinue} disabled={!selected || loading}
            className="w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 flex items-center justify-center gap-2"
            style={{
              background: selected ? "#E3000F" : "#2E2E2E",
              cursor: selected && !loading ? "pointer" : "not-allowed",
              boxShadow: selected ? "0 0 20px rgba(227,0,15,0.3)" : "none",
              opacity: loading ? 0.7 : 1,
            }}>
            {loading ? <><Loader size={16} className="animate-spin" />Saving...</> : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}
