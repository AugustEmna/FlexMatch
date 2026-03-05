import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ArrowLeft, Check } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";

export function ClientNotifications() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Class Reminder", message: "Your CrossFit class starts in 30 minutes", time: "10 mins ago", read: false, icon: "🏋️" },
    { id: 2, title: "Booking Confirmed", message: "Your yoga class on July 15 is confirmed", time: "2 hours ago", read: false, icon: "✅" },
    { id: 3, title: "New Offer", message: "30% off on annual membership - Limited time!", time: "1 day ago", read: true, icon: "🎁" },
    { id: 4, title: "Grade Received", message: "You rated EliteSport Center - Thanks!", time: "2 days ago", read: true, icon: "⭐" },
  ]);

  const handleMarkAsRead = (id) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)",
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
  };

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
          <h1 className="text-xl font-bold" style={{ color: colors.text }}>Notifications</h1>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8 space-y-4">
        {notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell size={48} style={{ color: colors.textMuted, margin: "0 auto 16px" }} />
            <p style={{ color: colors.textMuted }}>No notifications yet</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div key={notif.id} className="p-4 rounded-xl flex items-start gap-4 cursor-pointer transition-all"
              style={{
                ...cardStyle,
                background: notif.read ? cardStyle.background : "rgba(227,0,15,0.05)",
                borderColor: notif.read ? colors.border : "rgba(227,0,15,0.3)"
              }}
              onClick={() => handleMarkAsRead(notif.id)}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>

              <span className="text-2xl">{notif.icon}</span>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 style={{ color: colors.text }} className="font-semibold">{notif.title}</h3>
                  {!notif.read && <div className="w-2 h-2 rounded-full" style={{ background: "#E3000F" }} />}
                </div>
                <p style={{ color: colors.textMuted }} className="text-sm mt-1">{notif.message}</p>
                <p style={{ color: colors.textMuted }} className="text-xs mt-2">{notif.time}</p>
              </div>

              {!notif.read && (
                <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(227,0,15,0.3)" }}>
                  <Check size={12} style={{ color: "#E3000F" }} />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
