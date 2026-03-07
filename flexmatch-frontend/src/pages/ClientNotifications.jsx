import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ArrowLeft, Check, Loader } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { notificationsAPI } from "../services/api.js";

const ICON_MAP = {
  booking: "✅", reminder: "🏋️", offer: "🎁", review: "⭐",
  cancellation: "❌", payment: "💳", system: "🔔",
};

export function ClientNotifications() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await notificationsAPI.getMyNotifications();
        const data = Array.isArray(res) ? res : res.notifications || [];
        setNotifications(data);
      } catch (err) {
        console.error("Failed to load notifications:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      // Optimistically update anyway
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)",
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
  };

  return (
    <div className="min-h-screen" style={{ background: colors.bg }}>
      <nav className="sticky top-0 z-40 px-6 py-4 border-b"
        style={{ background: isDark ? "rgba(10,10,10,0.88)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/client/dashboard")} className="p-2 rounded-lg transition-all"
              style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
              <ArrowLeft size={18} style={{ color: colors.text }} />
            </button>
            <div>
              <h1 className="text-xl font-bold" style={{ color: colors.text }}>Notifications</h1>
              {unreadCount > 0 && (
                <p className="text-xs" style={{ color: "#E3000F" }}>{unreadCount} unread</p>
              )}
            </div>
          </div>
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} disabled={markingAll}
              className="text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
              style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.3)" }}>
              {markingAll ? <Loader size={12} className="animate-spin" /> : <Check size={12} />}
              Mark all read
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8 space-y-3">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader size={28} className="animate-spin" style={{ color: "#E3000F" }} />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell size={48} style={{ color: colors.textMuted, margin: "0 auto 16px" }} />
            <p style={{ color: colors.textMuted }}>No notifications yet</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div key={notif._id}
              className="p-4 rounded-xl flex items-start gap-4 cursor-pointer transition-all"
              style={{
                ...cardStyle,
                background: notif.isRead ? cardStyle.background : "rgba(227,0,15,0.05)",
                borderColor: notif.isRead ? colors.border : "rgba(227,0,15,0.3)",
              }}
              onClick={() => !notif.isRead && handleMarkAsRead(notif._id)}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}>

              <span className="text-2xl flex-shrink-0">
                {ICON_MAP[notif.type] || "🔔"}
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold truncate" style={{ color: colors.text }}>{notif.title}</h3>
                  {!notif.isRead && <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: "#E3000F" }} />}
                </div>
                <p className="text-sm mt-1" style={{ color: colors.textMuted }}>{notif.message}</p>
                <p className="text-xs mt-2" style={{ color: colors.textMuted }}>
                  {new Date(notif.createdAt).toLocaleString()}
                </p>
              </div>

              {!notif.isRead && (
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