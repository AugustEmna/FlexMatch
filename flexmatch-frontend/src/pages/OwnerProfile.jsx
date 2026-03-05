import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, Mail, MapPin, Phone, Calendar } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";

export function OwnerProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const { colors, isDark } = useTheme();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const gymInfo = {
    name: "EliteSport Center",
    location: "Tunis, Tunisia",
    phone: "+216 71 123 456",
    email: user?.email || "info@elitegsport.tn",
    established: "2020",
    memberCount: 342,
    totalClasses: 48,
    facilities: ["Weight Lifting", "Cardio", "Yoga", "Boxing", "Swimming"],
  };

  return (
    <div className="min-h-screen" style={{ background: colors.bg }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: colors.border }}>
        <button
          onClick={() => navigate("/owner/dashboard")}
          className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
          style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(227,0,15,0.08)"; e.currentTarget.style.color = "#E3000F"; }}
          onMouseLeave={e => { e.currentTarget.style.background = isDark ? "#1A1A1A" : "#FFFFFF"; e.currentTarget.style.color = colors.textMuted; }}>
          <ArrowLeft size={16} style={{ color: colors.textMuted }} />
        </button>
        <h1 className="text-xl font-bold" style={{ color: colors.text }}>Gym Profile</h1>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-6 py-6 space-y-4">
        {/* Gym Info Card */}
        <div className="p-6 rounded-lg" style={{ background: isDark ? "rgba(26,26,26,0.5)" : "rgba(255,255,255,0.9)", border: `1px solid ${colors.border}` }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: colors.text }}>{gymInfo.name}</h2>
              <p className="text-sm mt-1" style={{ color: colors.textMuted }}>Gym Operator</p>
            </div>
            <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-lg font-bold" style={{ background: "#E3000F" }}>
              {gymInfo.name.charAt(0)}
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 mb-4">
            <div className="flex items-center gap-3">
              <MapPin size={16} style={{ color: "#E3000F" }} />
              <span style={{ color: colors.text }}>{gymInfo.location}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={16} style={{ color: "#E3000F" }} />
              <span style={{ color: colors.text }}>{gymInfo.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={16} style={{ color: "#E3000F" }} />
              <span style={{ color: colors.text }}>{gymInfo.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar size={16} style={{ color: "#E3000F" }} />
              <span style={{ color: colors.text }}>Established {gymInfo.established}</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Members", value: gymInfo.memberCount },
            { label: "Classes", value: gymInfo.totalClasses },
            { label: "Facilities", value: gymInfo.facilities.length },
          ].map(stat => (
            <div key={stat.label} className="p-4 rounded-lg text-center" style={{ background: isDark ? "rgba(26,26,26,0.5)" : "rgba(255,255,255,0.9)", border: `1px solid ${colors.border}` }}>
              <div className="text-2xl font-bold" style={{ color: colors.text }}>{stat.value}</div>
              <div className="text-xs mt-1" style={{ color: colors.textMuted }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Facilities */}
        <div className="p-6 rounded-lg" style={{ background: isDark ? "rgba(26,26,26,0.5)" : "rgba(255,255,255,0.9)", border: `1px solid ${colors.border}` }}>
          <h3 className="font-semibold mb-3" style={{ color: colors.text }}>Our Facilities</h3>
          <div className="flex flex-wrap gap-2">
            {gymInfo.facilities.map(facility => (
              <span
                key={facility}
                className="px-3 py-1.5 rounded-full text-sm"
                style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                {facility}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={() => navigate("/owner/settings")}
            className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all"
            style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
            Edit Settings
          </button>
          <button
            onClick={handleLogout}
            className="flex-1 px-4 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-all"
            style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
