import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ArrowLeft, Check, Loader, Menu, X, Sun, Moon } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { notificationsAPI } from "../services/api.js";

const ICON_MAP = {
  booking: "Booking", reminder: "Reminder", offer: "Offer", review: "Review",
  cancellation: "Cancellation", payment: "Payment", system: "System",
};

export function ClientNotifications() {
  const navigate = useNavigate();
  const { colors, toggleTheme, isDark } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await notificationsAPI.getNotifications();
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
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: window.innerWidth >= 768 ? (sidebarOpen ? "240px" : "64px") : "0" }}>
        <nav
          className="sticky top-0 z-40 flex items-center justify-between px-5 border-b"
          style={{ height: 56, background: isDark ? "rgba(8,8,8,0.95)" : "rgba(255,255,255,0.97)", borderColor: colors.border, backdropFilter: "blur(20px)" }}
        >
          <div className="flex items-center gap-2">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden flex items-center justify-center text-lg" style={{ color: colors.textMuted }}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="text-sm sm:text-base font-bold" style={{ color: colors.text }}>
              Notifications
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={toggleTheme} className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ color: colors.textMuted }} title="Toggle theme">{isDark ? <Sun size={15} /> : <Moon size={15} />}</button>
          </div>
        </nav>

        <div className="max-w-2xl mx-auto px-6 py-8 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="ds-overline" style={{ color: "var(--color-accent)" }}>Notifications</p>
              <h1 className="text-2xl font-black" style={{ color: colors.text }}>Stay updated</h1>
              <p className="mt-1 text-sm" style={{ color: colors.textMuted }}>
                Your latest updates and booking notifications
              </p>
            </div>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} disabled={markingAll}
                className="ds-btn-md text-xs flex items-center gap-1 transition-all"
                style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                {markingAll ? <Loader size={12} className="animate-spin" /> : <Check size={12} />}
                Mark all read
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader size={28} className="animate-spin" style={{ color: "#E3000F" }} />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell size={48} style={{ color: colors.textMuted, margin: "0 auto 16px" }} />
              <p style={{ color: colors.textMuted }}>No notifications yet</p>
              <p className="text-sm mt-2" style={{ color: colors.textMuted }}>We'll notify you when you have updates</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map(notification => (
                <div key={notification._id} className={`rounded-2xl p-4 transition-all ${!notification.isRead ? 'border-l-4' : ''}`}
                  style={{ 
                    background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)", 
                    border: `1px solid ${colors.border}`,
                    borderLeftColor: !notification.isRead ? "#E3000F" : colors.border
                  }}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)" }}>
                          {ICON_MAP[notification.type] || "Update"}
                        </span>
                        {!notification.isRead && (
                          <div className="w-2 h-2 rounded-full" style={{ background: "var(--color-accent)" }} />
                        )}
                      </div>
                      <h3 className="font-semibold text-sm" style={{ color: colors.text }}>{notification.title}</h3>
                      <p className="text-xs mt-1" style={{ color: colors.textMuted }}>{notification.message}</p>
                      <p className="text-xs mt-2" style={{ color: colors.textMuted }}>
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <button onClick={() => handleMarkAsRead(notification._id)}
                        className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
                        style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)" }}>
                        <Check size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}