import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext.jsx";
import {
  LayoutDashboard, MapPin, Calendar, BarChart3,
  Settings, LogOut, Bell, Users, Building2, DollarSign, Shield,
} from "lucide-react";

const logoImg = "/logo.png";

const ownerLinks = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard",     path: "/owner/dashboard" },
  { icon: <MapPin size={18} />,          label: "Location",      path: "/owner/location" },
  { icon: <Calendar size={18} />,        label: "Bookings",      path: "/owner/reservations" },
  { icon: <BarChart3 size={18} />,       label: "Analytics",     path: "/owner/reports" },
  { icon: <Settings size={18} />,        label: "Services",      path: "/owner/services" },
  { icon: <Bell size={18} />,            label: "Notifications", path: "/owner/notifications" },
];

const adminLinks = [
  { icon: <LayoutDashboard size={18} />, label: "Overview",  path: "/admin/dashboard" },
  { icon: <Building2 size={18} />,       label: "Gyms",      path: "/admin/dashboard?section=gyms" },
  { icon: <Users size={18} />,           label: "Clients",   path: "/admin/dashboard?section=clients" },
  { icon: <DollarSign size={18} />,      label: "Revenue",   path: "/admin/dashboard?section=revenue" },
  { icon: <Shield size={18} />,          label: "Settings",  path: "/admin/dashboard?section=settings" },
];

export function Sidebar({ role }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors, isDark } = useTheme();

  const links = role === "owner" ? ownerLinks : role === "admin" ? adminLinks : [];

  const isActive = (path) => {
    const [pathname, search] = path.split("?");
    if (search) {
      return location.pathname === pathname && location.search === `?${search}`;
    }
    return location.pathname === path && !location.search;
  };

  return (
    <div className="w-16 md:w-56 flex-shrink-0 flex flex-col border-r relative z-10"
      style={{ background: isDark ? "rgba(10,10,10,0.92)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(14px)", minHeight: "100vh" }}>

      {/* Logo */}
      <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: colors.border }}>
        <img src={logoImg} alt="FlexMatch" className="w-8 h-8 object-contain flex-shrink-0"
          style={{ filter: "drop-shadow(0 0 6px rgba(227,0,15,0.35))" }} />
        <span className="font-bold hidden md:block" style={{ color: colors.text }}>FlexMatch</span>
      </div>

      {/* Admin badge */}
      {role === "admin" && (
        <div className="px-4 py-3 border-b" style={{ borderColor: colors.border }}>
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
            style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.2)" }}>
            <Shield size={13} style={{ color: "#E3000F", flexShrink: 0 }} />
            <span className="text-xs font-medium hidden md:block" style={{ color: "#E3000F" }}>Admin Panel</span>
          </div>
        </div>
      )}

      {/* Nav links */}
      <nav className="flex-1 p-3 space-y-1">
        {links.map(link => {
          const active = isActive(link.path);
          return (
            <button key={link.path} onClick={() => navigate(link.path)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium"
              style={{
                background: active ? "rgba(227,0,15,0.1)" : "transparent",
                color: active ? "#E3000F" : colors.textMuted,
                border: active ? "1px solid rgba(227,0,15,0.2)" : "1px solid transparent",
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}>
              {link.icon}
              <span className="hidden md:block">{link.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t" style={{ borderColor: colors.border }}>
        <button onClick={() => {
          localStorage.removeItem("flexmatch_token");
          localStorage.removeItem("flexmatch_user");
          navigate("/");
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