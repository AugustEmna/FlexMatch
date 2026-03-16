import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext.jsx";
import { LayoutDashboard, MapPin, Calendar, BarChart3, Settings, LogOut, Bell } from "lucide-react";

const logoImg = "/logo.png";

const ownerLinks = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard", path: "/owner/dashboard" },
  { icon: <MapPin size={18} />, label: "Location", path: "/owner/location" },
  { icon: <Calendar size={18} />, label: "Bookings", path: "/owner/reservations" },
  { icon: <BarChart3 size={18} />, label: "Analytics", path: "/owner/reports" },
  { icon: <Settings size={18} />, label: "Services", path: "/owner/services" },
  { icon: <Bell size={18} />, label: "Notifications", path: "/owner/notifications" },
];

export function Sidebar({ role }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors, isDark } = useTheme();

  const links = role === "owner" ? ownerLinks : [];

  return (
    <div className="w-16 md:w-56 flex-shrink-0 flex flex-col border-r relative z-10"
      style={{ background: isDark ? "rgba(10,10,10,0.92)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(14px)", minHeight: "100vh" }}>
      <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: colors.border }}>
        <img src={logoImg} alt="FlexMatch" className="w-8 h-8 object-contain flex-shrink-0"
          style={{ filter: "drop-shadow(0 0 6px rgba(227,0,15,0.35))" }} />
        <span className="font-bold hidden md:block" style={{ color: colors.text }}>FlexMatch</span>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {links.map(link => {
          const isActive = location.pathname === link.path;
          return (
            <button key={link.path} onClick={() => navigate(link.path)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium"
              style={{
                background: isActive ? "rgba(227,0,15,0.1)" : "transparent",
                color: isActive ? "#E3000F" : colors.textMuted,
                border: isActive ? "1px solid rgba(227,0,15,0.2)" : "1px solid transparent",
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}>
              {link.icon}
              <span className="hidden md:block">{link.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t" style={{ borderColor: colors.border }}>
        <button onClick={() => {
          localStorage.removeItem('flexmatch_token');
          localStorage.removeItem('flexmatch_user');
          navigate('/login');
        }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium"
          style={{ color: colors.textMuted }}
          onMouseEnter={e => { e.currentTarget.style.color = "#E3000F"; e.currentTarget.style.background = "rgba(227,0,15,0.08)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = colors.textMuted; e.currentTarget.style.background = "transparent"; }}>
          <LogOut size={18} />
          <span className="hidden md:block">Logout</span>
        </button>
      </div>
    </div>
  );
}