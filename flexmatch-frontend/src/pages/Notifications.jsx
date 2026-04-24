import { useState, useEffect } from "react";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { Search, Bell, Sparkles, Settings, Loader } from "lucide-react";
import { Switch } from "../components/ui/Switch.jsx";
import { AssistChat } from "../components/AssistChat.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { notificationsAPI } from "../services/api";

const NOTIFICATIONS_BG = "https://images.unsplash.com/photo-1683758507025-6e74ad3ca1e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjBpbnRlcmlvciUyMGRhcmslMjBjaW5lbWF0aWMlMjBkcmFtYXRpYyUyMHdlaWdodHN8ZW58MXx8fHwxNzcxNTM3NjUwfDA&ixlib=rb-4.1.0&q=80&w=1080";

const TYPE_COLORS = {
  BOOKING_CONFIRMED: "#22C55E",
  PAYMENT_RECEIVED:  "#22C55E",
  BOOKING_CANCELLED: "var(--color-accent)",
  SYSTEM:            "#A0A0A0",
  PERFORMANCE_ALERT: "var(--color-accent)",
};

export function Notifications() {
  const { colors, isDark } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [newBookings, setNewBookings] = useState(true);
  const [paymentConfirm, setPaymentConfirm] = useState(true);
  const [performanceAlerts, setPerformanceAlerts] = useState(true);
  const [cancellations, setCancellations] = useState(true);
  const [systemUpdates, setSystemUpdates] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationsAPI.getMyNotifications();
      setNotifications(Array.isArray(res) ? res : res.notifications || []);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationsAPI.deleteNotification(id);
      setNotifications(notifications.filter(n => n._id !== id));
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifs = notifications.filter(n => {
    if (filterType === "unread" && n.isRead) return false;
    if (filterType !== "all" && filterType !== "unread" && n.type !== filterType) return false;
    if (searchQuery && !n.title?.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !n.message?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const weekStats = {
    bookings: notifications.filter(n => n.type === "BOOKING_CONFIRMED").length,
    payments: notifications.filter(n => n.type === "PAYMENT_RECEIVED").length,
    insights: notifications.filter(n => n.type === "PERFORMANCE_ALERT").length,
    cancellations: notifications.filter(n => n.type === "BOOKING_CANCELLED").length,
  };

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.88)" : "rgba(255,255,255,0.92)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(8px)",
  };

  const getIconColor = (type) => TYPE_COLORS[type] || "#A0A0A0";

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: colors.bg }}>
      <Loader size={32} className="animate-spin" style={{ color: "var(--color-accent)" }} />
    </div>
  );

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={NOTIFICATIONS_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.17) saturate(0.6)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0"
          style={{ background: isDark ? "rgba(10,10,10,0.6)" : "rgba(240,242,245,0.55)" }} />
      </div>

      <Sidebar role="owner" isOpen={true} />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10" style={{ marginLeft: window.innerWidth >= 768 ? "240px" : "0" }}>
        <header className="flex items-center justify-between px-5 border-b flex-shrink-0"
          style={{ height: 56, background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-xl" style={{ color: colors.text }}>Notifications</h1>
              {unreadCount > 0 && (
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: "var(--color-accent)" }}>{unreadCount}</div>
              )}
            </div>
            <p className="text-sm mt-0.5" style={{ color: colors.textMuted }}>
              {unreadCount} unread notifications
            </p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {/* Search + Filter */}
              <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
                <div className="relative w-full md:w-96">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
                  <input placeholder="Search notifications..." value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-lg text-sm outline-none"
                    style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }} />
                </div>
                <div className="flex items-center gap-2">
                  <select value={filterType} onChange={e => setFilterType(e.target.value)}
                    className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
                    style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}`, color: colors.text }}>
                    <option value="all">All</option>
                    <option value="unread">Unread</option>
                    <option value="BOOKING_CONFIRMED">Bookings</option>
                    <option value="PAYMENT_RECEIVED">Payments</option>
                    <option value="BOOKING_CANCELLED">Cancellations</option>
                    <option value="SYSTEM">System</option>
                    <option value="PERFORMANCE_ALERT">Performance Alerts</option>
                  </select>
                  <button onClick={handleMarkAllAsRead}
                    className="px-4 py-2 rounded-lg text-sm font-medium border transition-all"
                    style={{ color: colors.text, borderColor: colors.border, background: "transparent" }}>
                    Mark All as Read
                  </button>
                </div>
              </div>

              {/* Notifications List */}
              <div className="space-y-3">
                {filteredNotifs.length === 0 ? (
                  <div className="p-8 rounded-xl text-center" style={cardStyle}>
                    <Bell size={48} className="mx-auto mb-3" style={{ color: colors.border }} />
                    <p className="font-medium" style={{ color: colors.text }}>No notifications found</p>
                    <p className="text-xs mt-1" style={{ color: colors.textMuted }}>Try adjusting your filters</p>
                  </div>
                ) : filteredNotifs.map(notif => (
                  <div key={notif._id}
                    className="p-4 rounded-xl relative cursor-pointer transition-all"
                    style={{ ...cardStyle, borderLeft: !notif.isRead ? `4px solid ${getIconColor(notif.type)}` : `1px solid ${colors.border}` }}
                    onClick={() => !notif.isRead && handleMarkAsRead(notif._id)}>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: getIconColor(notif.type) + "22", color: getIconColor(notif.type) }}>
                        {notif.type === "PERFORMANCE_ALERT" ? <Sparkles size={18} /> : <Bell size={18} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="font-semibold text-sm" style={{ color: colors.text }}>{notif.title}</h4>
                          {!notif.isRead && <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: "var(--color-accent)" }} />}
                        </div>
                        <p className="text-sm mb-2" style={{ color: colors.textMuted }}>{notif.message}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs" style={{ color: isDark ? "#666666" : "#9CA3AF" }}>
                            {new Date(notif.createdAt).toLocaleString()}
                          </span>
                          <button onClick={(e) => { e.stopPropagation(); handleDelete(notif._id); }}
                            className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                            style={{ color: colors.textMuted }}>
                            Dismiss
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar Panel */}
            <div className="space-y-4">
              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-4">
                  <Settings size={18} style={{ color: "var(--color-accent)" }} />
                  <h3 className="font-semibold" style={{ color: colors.text }}>Notification Preferences</h3>
                </div>
                <div className="space-y-4">
                  {[
                    { label: "New Bookings", desc: "Get notified of new reservations", val: newBookings, set: setNewBookings },
                    { label: "Payment Confirmations", desc: "Payment received alerts", val: paymentConfirm, set: setPaymentConfirm },
                    { label: "Performance Alerts", desc: "Operational insights and service updates", val: performanceAlerts, set: setPerformanceAlerts },
                    { label: "Cancellations", desc: "Booking cancellation notices", val: cancellations, set: setCancellations },
                    { label: "System Updates", desc: "Maintenance & feature releases", val: systemUpdates, set: setSystemUpdates },
                  ].map(pref => (
                    <div key={pref.label} className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium" style={{ color: colors.text }}>{pref.label}</div>
                        <div className="text-xs" style={{ color: colors.textMuted }}>{pref.desc}</div>
                      </div>
                      <Switch checked={pref.val} onCheckedChange={pref.set} />
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-4 border-t" style={{ borderColor: colors.border }}>
                  <div className="text-sm font-medium mb-2" style={{ color: colors.text }}>Delivery Method</div>
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                    style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#22C55E" }} />
                    <span className="text-sm font-medium" style={{ color: colors.text }}>Email Notifications</span>
                    <span className="text-xs ml-auto px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E" }}>Active</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Summary</h3>
                <div className="space-y-3">
                  {[
                    { label: "New Bookings", value: weekStats.bookings, color: colors.text },
                    { label: "Payments", value: weekStats.payments, color: "#22C55E" },
                    { label: "Performance Alerts", value: weekStats.insights, color: "var(--color-accent)" },
                    { label: "Cancellations", value: weekStats.cancellations, color: "#EAB308" },
                  ].map(s => (
                    <div key={s.label} className="flex items-center justify-between">
                      <span className="text-sm" style={{ color: colors.textMuted }}>{s.label}</span>
                      <span className="text-sm font-semibold" style={{ color: s.color }}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}