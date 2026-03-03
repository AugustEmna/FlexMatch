import { useState } from "react";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { Search, ChevronDown, Bell, Sparkles, Settings } from "lucide-react";
import { Switch } from "../components/ui/Switch.jsx";
import { AIChat } from "../components/AIChat.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";

const NOTIFICATIONS_BG = "https://images.unsplash.com/photo-1683758507025-6e74ad3ca1e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjBpbnRlcmlvciUyMGRhcmslMjBjaW5lbWF0aWMlMjBkcmFtYXRpYyUyMHdlaWdodHN8ZW58MXx8fHwxNzcxNTM3NjUwfDA&ixlib=rb-4.1.0&q=80&w=1080";

const notifications = [
  { id: "1", type: "booking", icon: "📅", iconColor: "#E3000F", title: "New Booking Received", message: "Sara Trabelsi booked Yoga Class for 18 Feb 2026 at 10:00 AM", time: "5 minutes ago", action: "View Booking", action2: "Dismiss", unread: true },
  { id: "2", type: "payment", icon: "💳", iconColor: "#22C55E", title: "Payment Confirmed", message: "Ahmed Ben Ali paid 45 DT for CrossFit Session", time: "1 hour ago", action: "View Receipt", unread: false },
  { id: "3", type: "ai", icon: "✦", iconColor: "#E3000F", title: "AI Capacity Alert", message: "Peak capacity predicted for tomorrow 6PM-8PM. Current bookings: 28/30 slots", time: "2 hours ago", action: "View Details", action2: "Adjust Capacity", unread: true },
  { id: "4", type: "payment", icon: "🔔", iconColor: "#EAB308", title: "Reminder Sent", message: "Payment reminder sent to Mohamed Jemaa for overdue 120 DT", time: "3 hours ago", action: "View Payment", unread: false },
  { id: "5", type: "cancellation", icon: "❌", iconColor: "#E3000F", title: "Booking Cancelled", message: "Client Amira Khalil cancelled Personal Training session for 17 Feb", time: "5 hours ago", action: "View Details", unread: false },
  { id: "6", type: "ai", icon: "✦", iconColor: "#E3000F", title: "AI Weekly Forecast", message: "Revenue forecast updated: Expected 2,800 DT this week (+15% vs last week)", time: "Yesterday", action: "View Forecast Report", unread: false },
  { id: "7", type: "system", icon: "⚙️", iconColor: "#A0A0A0", title: "System Maintenance Scheduled", message: "Platform maintenance on 20 Feb 2026, 2:00 AM - 4:00 AM. No downtime expected.", time: "2 days ago", action: "Learn More", unread: false },
  { id: "8", type: "review", icon: "⭐", iconColor: "#EAB308", title: "New Review Received", message: "Ahmed Ben Ali left a 5-star review for CrossFit Class", time: "3 days ago", action: "View Review", unread: false },
];

export function Notifications() {
  const { colors, isDark } = useTheme();
  const [filterType, setFilterType] = useState("all");
  const [notifList, setNotifList] = useState(notifications);
  const [searchQuery, setSearchQuery] = useState("");
  const [newBookings, setNewBookings] = useState(true);
  const [paymentConfirm, setPaymentConfirm] = useState(true);
  const [aiAlerts, setAiAlerts] = useState(true);
  const [cancellations, setCancellations] = useState(true);
  const [systemUpdates, setSystemUpdates] = useState(false);

  const unreadCount = notifList.filter(n => n.unread).length;

  const filteredNotifs = notifList.filter(n => {
    if (filterType !== "all" && filterType !== "unread" && n.type !== filterType) return false;
    if (filterType === "unread" && !n.unread) return false;
    if (searchQuery && !n.title.toLowerCase().includes(searchQuery.toLowerCase()) && !n.message.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const markAllAsRead = () => setNotifList(notifList.map(n => ({ ...n, unread: false })));
  const markAsRead = (id) => setNotifList(notifList.map(n => n.id === id ? { ...n, unread: false } : n));

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.88)" : "rgba(255,255,255,0.92)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(8px)",
  };

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={NOTIFICATIONS_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.17) saturate(0.6)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.6)" : "rgba(240,242,245,0.55)" }} />
      </div>

      <Sidebar role="owner" />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <header className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-xl" style={{ color: colors.text }}>Notifications</h1>
              {unreadCount > 0 && (
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: "#E3000F" }}>
                  {unreadCount}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm mt-0.5" style={{ color: colors.textMuted }}>
              <span>Dashboard</span>
              <ChevronDown size={12} className="rotate-[-90deg]" />
              <span style={{ color: "#E3000F" }}>Notifications</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
              <Bell size={16} style={{ color: colors.textMuted }} />
              {unreadCount > 0 && <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: "#E3000F" }} />}
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>K</div>
              <span className="text-sm hidden md:block" style={{ color: colors.text }}>Karim B.</span>
              <ChevronDown size={14} style={{ color: colors.textMuted }} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
                <div className="relative w-full md:w-96">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
                  <input placeholder="Search notifications..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-lg text-sm outline-none"
                    style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }} />
                </div>
                <div className="flex items-center gap-2">
                  <select value={filterType} onChange={e => setFilterType(e.target.value)}
                    className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
                    style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}`, color: colors.text }}>
                    <option value="all">All</option>
                    <option value="unread">Unread</option>
                    <option value="booking">Bookings</option>
                    <option value="payment">Payments</option>
                    <option value="system">System</option>
                    <option value="ai">AI Alerts</option>
                  </select>
                  <button onClick={markAllAsRead}
                    className="px-4 py-2 rounded-lg text-sm font-medium border transition-all"
                    style={{ color: colors.text, borderColor: colors.border, background: "transparent" }}>
                    Mark All as Read
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {filteredNotifs.length === 0 ? (
                  <div className="p-8 rounded-xl text-center" style={cardStyle}>
                    <Bell size={48} className="mx-auto mb-3" style={{ color: colors.border }} />
                    <p className="font-medium" style={{ color: colors.text }}>No notifications found</p>
                    <p className="text-xs mt-1" style={{ color: colors.textMuted }}>Try adjusting your filters</p>
                  </div>
                ) : (
                  filteredNotifs.map(notif => (
                    <div key={notif.id}
                      className="p-4 rounded-xl relative cursor-pointer transition-all"
                      style={{ ...cardStyle, borderLeft: notif.unread ? `4px solid ${notif.iconColor}` : `1px solid ${colors.border}` }}
                      onClick={() => notif.unread && markAsRead(notif.id)}>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                          style={{ background: notif.iconColor + "22", color: notif.iconColor }}>
                          {notif.type === "ai" ? <Sparkles size={18} /> : notif.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h4 className="font-semibold text-sm" style={{ color: colors.text }}>{notif.title}</h4>
                            {notif.unread && <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: "#E3000F" }} />}
                          </div>
                          <p className="text-sm mb-2" style={{ color: colors.textMuted }}>{notif.message}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs" style={{ color: isDark ? "#666666" : "#9CA3AF" }}>{notif.time}</span>
                            <div className="flex items-center gap-2">
                              {notif.action && (
                                <button className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                                  style={{ background: "#E3000F", color: "#FFFFFF" }}>
                                  {notif.action}
                                </button>
                              )}
                              {notif.action2 && (
                                <button className="text-xs px-3 py-1.5 rounded-lg font-medium"
                                  style={{ color: colors.textMuted }}>
                                  {notif.action2}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-4">
                  <Settings size={18} style={{ color: "#E3000F" }} />
                  <h3 className="font-semibold" style={{ color: colors.text }}>Notification Preferences</h3>
                </div>
                <div className="space-y-4">
                  {[
                    { label: "New Bookings", desc: "Get notified of new reservations", val: newBookings, set: setNewBookings },
                    { label: "Payment Confirmations", desc: "Payment received alerts", val: paymentConfirm, set: setPaymentConfirm },
                    { label: "AI Alerts ✦", desc: "Smart AI insights", val: aiAlerts, set: setAiAlerts },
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
                  <div className="text-sm font-medium mb-3" style={{ color: colors.text }}>Delivery Method</div>
                  <div className="flex items-center gap-2">
                    {["Push", "Email", "SMS"].map(method => (
                      <button key={method} className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
                        style={{ background: method === "Push" ? "#E3000F" : "transparent", color: method === "Push" ? "#FFFFFF" : colors.textMuted, border: method === "Push" ? "none" : `1px solid ${colors.border}` }}>
                        {method}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: colors.text }}>This Week</h3>
                <div className="space-y-3">
                  {[
                    { label: "New Bookings", value: "24", color: colors.text },
                    { label: "Payments", value: "18", color: "#22C55E" },
                    { label: "✦ AI Alerts", value: "5", color: "#E3000F" },
                    { label: "Cancellations", value: "3", color: "#EAB308" },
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
      <AIChat />
    </div>
  );
}