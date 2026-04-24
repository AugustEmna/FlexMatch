import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext.jsx";
import {
  LayoutDashboard, MapPin, Calendar, BarChart3,
  Settings, LogOut, Bell, Users, Building2, DollarSign, Shield, ChevronLeft,
} from "lucide-react";

const logoImg = "/logo.png";

const ownerLinks = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard",     path: "/owner/dashboard" },
  { icon: <MapPin size={18} />,          label: "Location",      path: "/owner/location" },
  { icon: <Calendar size={18} />,        label: "Bookings",      path: "/owner/reservations" },
  { icon: <BarChart3 size={18} />,       label: "Analytics",     path: "/owner/reports" },
  { icon: <Settings size={18} />,        label: "Services",      path: "/owner/services" },
];

const clientLinks = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard",    path: "/client/dashboard" },
  { icon: <MapPin size={18} />,          label: "Find Gyms",     path: "/client/location" },
  { icon: <Calendar size={18} />,        label: "My Bookings",   path: "/client/bookings" },
  { icon: <DollarSign size={18} />,      label: "Payments",      path: "/client/payments" },
];

const adminLinks = [
  { icon: <LayoutDashboard size={18} />, label: "Overview",  path: "/admin/dashboard" },
  { icon: <Building2 size={18} />,       label: "Gyms",      path: "/admin/dashboard?section=gyms" },
  { icon: <Users size={18} />,           label: "Athletes",  path: "/admin/dashboard?section=clients" },
  { icon: <DollarSign size={18} />,      label: "Revenue",   path: "/admin/dashboard?section=revenue" },
  { icon: <Shield size={18} />,          label: "Settings",  path: "/admin/dashboard?section=settings" },
];

export function Sidebar({ role, isOpen, onToggle, user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors, isDark } = useTheme();

  const links = role === "owner" ? ownerLinks : role === "client" ? clientLinks : role === "admin" ? adminLinks : [];

  const isActive = (path) => {
    const [pathname, search] = path.split("?");
    if (search) {
      return location.pathname === pathname && location.search === `?${search}`;
    }
    return location.pathname === path && !location.search;
  };

  const getUserInitials = () => {
    if (!user) return "?";
    return `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();
  };

  const getUserName = () => {
    if (!user) return "User";
    return `${user.firstName || ""} ${user.lastName || ""}`.trim();
  };

  return (
    <>
      {/* Sidebar */}
      <div className={`fixed left-0 top-0 flex flex-col border-r transition-all duration-300 z-10 ${isOpen ? "w-60" : "w-16"}`}
        style={{ 
          background: isDark ? "rgba(10,10,10,0.92)" : "rgba(255,255,255,0.92)", 
          borderColor: colors.border, 
          backdropFilter: "blur(14px)", 
          height: "100vh",
          overflow: "hidden"
        }}>

        {/* Logo */}
        <div
          className="px-4 border-b flex items-center gap-3 flex-shrink-0"
          style={{ borderColor: colors.border, height: 56 }}
        >
          <img
            src={logoImg}
            alt="FlexMatch"
            className="w-8 h-8 object-contain flex-shrink-0"
            style={{ filter: "drop-shadow(0 0 6px rgba(220,38,38,0.35))" }} />
          {isOpen && <span className="font-bold whitespace-nowrap" style={{ color: colors.text }}>FlexMatch</span>}
        </div>

        {/* Admin badge */}
        {role === "admin" && (
          <div className="px-4 py-3 border-b flex-shrink-0" style={{ borderColor: colors.border }}>
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg justify-center"
              style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent-muted)" }}>
              <Shield size={13} style={{ color: "var(--color-accent)", flexShrink: 0 }} />
              {isOpen && <span className="text-xs font-medium whitespace-nowrap" style={{ color: "var(--color-accent)" }}>Admin Panel</span>}
            </div>
          </div>
        )}

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {links.map(link => {
            const active = isActive(link.path);
            return (
              <button 
                key={link.path} 
                onClick={() => navigate(link.path)}
                title={isOpen ? "" : link.label}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium whitespace-nowrap"
                style={{
                  background: active ? "var(--color-accent-subtle)" : "transparent",
                  color: active ? "var(--color-accent)" : colors.textMuted,
                  border: active ? "1px solid var(--color-accent-muted)" : "1px solid transparent",
                  justifyContent: isOpen ? "flex-start" : "center",
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}>
                {link.icon}
                {isOpen && <span className="flex-1 text-left">{link.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User Info */}
        {user && (
          <div className="px-3 py-3 border-t flex-shrink-0" style={{ borderColor: colors.border }}>
            <button 
              onClick={() => navigate(role === "owner" ? "/owner/profile" : role === "client" ? "/client/profile" : "/admin/profile")}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-all"
              style={{ 
                background: "var(--color-accent-subtle)", 
                border: `1px solid ${colors.border}`,
                justifyContent: isOpen ? "flex-start" : "center"
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--color-accent-muted)"; e.currentTarget.style.borderColor = "var(--color-accent)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--color-accent-subtle)"; e.currentTarget.style.borderColor = colors.border; }}>
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ background: "var(--color-accent)" }}>
                {getUserInitials()}
              </div>
              {isOpen && (
                <div className="flex-1 text-left min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: colors.text }}>{getUserName()}</p>
                  <p className="text-xs truncate" style={{ color: colors.textMuted }}>{user.email}</p>
                </div>
              )}
            </button>
          </div>
        )}

        {/* Logout */}
        <div className="p-3 border-t flex-shrink-0" style={{ borderColor: colors.border }}>
          <button 
            onClick={() => {
              localStorage.removeItem("flexmatch_token");
              localStorage.removeItem("flexmatch_user");
              navigate("/");
            }}
            title={isOpen ? "" : "Logout"}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium"
            style={{ color: colors.textMuted, justifyContent: isOpen ? "flex-start" : "center" }}
            onMouseEnter={e => { e.currentTarget.style.color = "var(--color-accent)"; e.currentTarget.style.background = "var(--color-accent-subtle)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = colors.textMuted; e.currentTarget.style.background = "transparent"; }}>
            <LogOut size={18} />
            {isOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Toggle Button */}
      {onToggle && (
        <button
          onClick={onToggle}
          className="fixed left-0 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full flex items-center justify-center transition-all hidden md:flex"
          style={{
            marginLeft: isOpen ? "240px" : "64px",
            background: isDark ? "rgba(10,10,10,0.92)" : "rgba(255,255,255,0.92)",
            border: `1px solid ${colors.border}`,
            color: "var(--color-accent)",
            transform: "translateX(-50%)",
          }}
          title={isOpen ? "Collapse sidebar" : "Expand sidebar"}>
          <ChevronLeft size={14} style={{ transform: isOpen ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.3s" }} />
        </button>
      )}
    </>
  );
}