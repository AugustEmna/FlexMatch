import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, Phone, MapPin, Calendar, FileText, LogOut, Edit2, ArrowLeft } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";

export function ClientProfile() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([
    { id: "1", gym: "EliteSport Center", class: "CrossFit", date: "2025-07-15", time: "18:00", status: "confirmed", price: "45 DT" },
    { id: "2", gym: "FitZone Tunis", class: "HIIT", date: "2025-07-12", time: "07:00", status: "completed", price: "60 DT" },
    { id: "3", gym: "PowerGym Ariana", class: "Yoga", date: "2025-07-10", time: "09:00", status: "completed", price: "50 DT" },
  ]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      navigate("/login");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)",
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
  };

  const statusStyle = {
    confirmed: { bg: "rgba(34,197,94,0.1)", color: "#22C55E" },
    completed: { bg: "rgba(59,130,246,0.1)", color: "#3B82F6" },
    cancelled: { bg: "rgba(227,0,15,0.08)", color: "#E3000F" },
  };

  if (!user) return null;

  return (
    <div className="min-h-screen" style={{ background: colors.bg }}>
      <nav className="sticky top-0 z-40 px-6 py-4 border-b"
        style={{ background: isDark ? "rgba(10,10,10,0.88)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate("/client/dashboard")} className="p-2 rounded-lg transition-all"
            style={{ background: colors.card, border: `1px solid ${colors.border}` }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(227,0,15,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = colors.card; }}>
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-xl font-bold" style={{ color: colors.text }}>My Profile</h1>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Profile Card */}
        <div className="p-8 rounded-2xl" style={cardStyle}>
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold" style={{ background: "#E3000F" }}>
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: colors.text }}>{user.firstName} {user.lastName}</h2>
                <p style={{ color: colors.textMuted }}>Member since 2024</p>
              </div>
            </div>
            <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
              style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.3)", color: "#E3000F" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(227,0,15,0.15)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(227,0,15,0.08)"; }}>
              <LogOut size={16} /> Logout
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t" style={{ borderColor: colors.border }}>
            <div className="space-y-2">
              <p style={{ color: colors.textMuted }}>Email</p>
              <div className="flex items-center gap-2" style={{ color: colors.text }}>
                <Mail size={16} /> {user.email}
              </div>
            </div>
            <div className="space-y-2">
              <p style={{ color: colors.textMuted }}>Role</p>
              <p style={{ color: colors.text }} className="font-medium">{user.role}</p>
            </div>
            <div className="space-y-2">
              <p style={{ color: colors.textMuted }}>Account Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: "#22C55E" }} />
                <p style={{ color: "#22C55E" }}>Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Membership Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl" style={cardStyle}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>Current Membership</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <p style={{ color: colors.textMuted }}>Plan</p>
                <p style={{ color: colors.text }} className="font-medium">Silver</p>
              </div>
              <div className="flex justify-between">
                <p style={{ color: colors.textMuted }}>Price</p>
                <p style={{ color: colors.text }} className="font-medium">45 DT/month</p>
              </div>
              <div className="flex justify-between">
                <p style={{ color: colors.textMuted }}>Gyms Access</p>
                <p style={{ color: colors.text }} className="font-medium">15+ partners</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl" style={cardStyle}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <p style={{ color: colors.textMuted }}>Total Classes</p>
                <p style={{ color: colors.text }} className="font-medium">24</p>
              </div>
              <div className="flex justify-between">
                <p style={{ color: colors.textMuted }}>This Month</p>
                <p style={{ color: colors.text }} className="font-medium">8</p>
              </div>
              <div className="flex justify-between">
                <p style={{ color: colors.textMuted }}>Favorite Gym</p>
                <p style={{ color: colors.text }} className="font-medium">EliteSport</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="p-6 rounded-xl" style={cardStyle}>
          <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>Recent Bookings</h3>
          <div className="space-y-3">
            {bookings.map(booking => (
              <div key={booking.id} className="p-4 rounded-lg flex items-center justify-between" style={{ background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)" }}>
                <div className="flex-1">
                  <p style={{ color: colors.text }} className="font-medium">{booking.class} at {booking.gym}</p>
                  <p style={{ color: colors.textMuted }} className="text-sm">{booking.date} at {booking.time}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span style={{ ...statusStyle[booking.status], padding: "4px 12px", borderRadius: "999px", fontSize: "12px", fontWeight: "_500" }}>
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                  <p style={{ color: colors.text }} className="font-medium">{booking.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
