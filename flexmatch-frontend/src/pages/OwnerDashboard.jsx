import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, TrendingUp, Users, Calendar, DollarSign, Bell, Search, ChevronDown, LogOut, Loader, Menu, X } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { AssistChat } from "../components/AssistChat.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, bookingsAPI, notificationsAPI, assistAPI } from "../services/api.js";

const OWNER_BG = "https://images.unsplash.com/photo-1693214674451-2111f7690877?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXJrJTIwZ3ltJTIwaW50ZXJpb3IlMjBlcXVpcG1lbnQlMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTU4NzcxNHww&ixlib=rb-4.1.0&q=80&w=1080";

const statusStyle = {
  CONFIRMED: { bg: "rgba(34,197,94,0.1)",  color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  PENDING:   { bg: "rgba(250,204,21,0.1)", color: "#FACC15", border: "rgba(250,204,21,0.3)" },
  CANCELLED: { bg: "var(--color-accent-subtle)",  color: "var(--color-accent)", border: "var(--color-accent-muted)" },
  COMPLETED: { bg: "rgba(99,102,241,0.1)", color: "#6366F1", border: "rgba(99,102,241,0.3)" },
};

const mobileStyles = `
  .od-main { padding: 24px; }
  .od-content { max-width: 1280px; margin: 0 auto; width: 100%; display: flex; flex-direction: column; gap: 24px; }
  .od-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .od-charts-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .od-bottom-grid { display: grid; grid-template-columns: 1fr 2fr; gap: 16px; }
  .od-header-search { display: block; }
  .od-username { display: block; }
  .od-table-wrap { overflow-x: auto; }
  .od-sidebar { display: flex; }

  @media (max-width: 1024px) {
    .od-stats-grid { grid-template-columns: repeat(2, 1fr); }
    .od-charts-grid { grid-template-columns: 1fr; }
    .od-bottom-grid { grid-template-columns: 1fr; }
  }

  @media (max-width: 768px) {
    .od-main { padding: 16px; }
    .od-stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .od-header-search { display: none; }
    .od-username { display: none; }
  }

  @media (max-width: 480px) {
    .od-main { padding: 12px; }
    .od-stats-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .od-stat-value { font-size: 1.25rem; }
    .od-stat-pad { padding: 14px; }
  }
`;

export function OwnerDashboard() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();

  const [user, setUser]               = useState(null);
  const [gym, setGym]                 = useState(null);
  const [bookings, setBookings]       = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading]         = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const DEFAULT_PEAK_HOURS = [
    { hour: "6AM", clients: 0, predicted: 0 },
    { hour: "8AM", clients: 0, predicted: 0 },
    { hour: "10AM", clients: 0, predicted: 0 },
    { hour: "12PM", clients: 0, predicted: 0 },
    { hour: "2PM", clients: 0, predicted: 0 },
    { hour: "4PM", clients: 0, predicted: 0 },
    { hour: "6PM", clients: 0, predicted: 0 },
    { hour: "8PM", clients: 0, predicted: 0 },
    { hour: "10PM", clients: 0, predicted: 0 },
  ];
  const [peakHoursData, setPeakHoursData] = useState(DEFAULT_PEAK_HOURS);

  const [revenueData, setRevenueData] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem("flexmatch_user");
    if (!storedUser) { navigate("/login"); return; }
    setUser(JSON.parse(storedUser));

    const fetchData = async () => {
      try {
        const [gymRes, bookingsRes, notifRes] = await Promise.allSettled([
          gymsAPI.getMyGym(),
          bookingsAPI.getGymBookings(),
          notificationsAPI.getUnreadCount(),
        ]);

        let currentGym = null;
        if (gymRes.status === "fulfilled") {
          currentGym = gymRes.value.gym || gymRes.value;
          setGym(currentGym);
        }
        if (bookingsRes.status === "fulfilled") {
          const b = Array.isArray(bookingsRes.value) ? bookingsRes.value : bookingsRes.value.bookings || [];
          setBookings(b.slice(0, 6));
          const monthMap = {};
          b.forEach(booking => {
            if (booking.paymentStatus === "PAID" && booking.totalPrice) {
              const month = new Date(booking.createdAt).toLocaleString("default", { month: "short" });
              monthMap[month] = (monthMap[month] || 0) + booking.totalPrice;
            }
          });
          const chartData = Object.entries(monthMap).map(([month, actual]) => ({
            month, actual, forecast: Math.round(actual * 1.08),
          }));
          if (chartData.length > 0) setRevenueData(chartData);
        }
        if (notifRes.status === "fulfilled") setUnreadCount(notifRes.value.count || 0);

        // AI analytics — non-blocking, run after primary data loads
        if (currentGym?._id) {
          // Peak hours from AI
          try {
            const peakRes = await assistAPI.getPeakHours(currentGym._id);
            const hourly = (peakRes?.data ?? peakRes)?.hourly_data || [];
            if (hourly.length > 0) {
              const TARGET_HOURS = [6, 8, 10, 12, 14, 16, 18, 20, 22];
              const mapped = TARGET_HOURS.map(h => {
                const label = h === 12 ? "12PM" : h > 12 ? `${h - 12}PM` : `${h}AM`;
                const found = hourly.find(d => d.hour === h);
                const occupancy = found ? Math.round(found.avg_occupancy * 100) : 0;
                return { hour: label, clients: occupancy, predicted: Math.round(occupancy * 1.12) };
              });
              setPeakHoursData(mapped);
            }
          } catch { /* AI unavailable — keep zero defaults */ }

          // AI revenue forecast — append next-30-day prediction to the chart
          try {
            const forecastRes = await assistAPI.getRevenueForecast(currentGym._id, 30);
            const forecast = forecastRes?.data ?? forecastRes ?? {};
            if (forecast.total_predicted_revenue) {
              setRevenueData(prev => {
                const alreadyHas = prev.some(d => d.month === "Next 30d");
                if (alreadyHas) return prev;
                return [...prev, { month: "Next 30d", actual: null, forecast: Math.round(forecast.total_predicted_revenue) }];
              });
            }
          } catch { /* AI forecast unavailable */ }
        }
      } catch (err) {
        console.error("Owner dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const getUserInitials = () => {
    if (!user) return "?";
    return `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();
  };

  const getUserName = () => {
    if (!user) return "User";
    return `${user.firstName || ""} ${user.lastName || ""}`.trim();
  };

  const handleLogout = () => {
    localStorage.removeItem("flexmatch_token");
    localStorage.removeItem("flexmatch_user");
    navigate("/");
  };

  const totalBookings   = bookings.length;
  const monthlyRevenue  = bookings.filter(b => b.paymentStatus === "PAID").reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const uniqueClients   = new Set(bookings.map(b => b.clientId)).size;
  const capacityPct     = gym ? Math.round(((gym.currentOccupancy || 0) / (gym.capacity || 1)) * 100) : 0;

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-lg px-3 py-2" style={{ background: isDark ? "#222" : "#FFF", border: `1px solid ${colors.border}` }}>
        <p className="text-xs mb-1" style={{ color: colors.textMuted }}>{label}</p>
        {payload.map(p => (
          <p key={p.name} className="text-xs font-medium" style={{ color: p.color }}>
            {p.name}: {typeof p.value === "number" ? `${p.value} DT` : p.value}
          </p>
        ))}
      </div>
    );
  };

  const cardStyle = {
    background: isDark ? "rgba(23,23,23,0.9)" : "rgba(255,255,255,0.96)",
    border: `1px solid ${colors.border}`,
    borderRadius: "16px",
    backdropFilter: "blur(8px)",
    boxShadow: "var(--elevation-1)",
  };

  return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <style>{mobileStyles}</style>

      <Sidebar role="owner" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} user={user} />

      <div className="flex-1 flex flex-col overflow-hidden relative" style={{ marginLeft: window.innerWidth >= 768 ? (sidebarOpen ? "240px" : "64px") : "0" }}>
        {/* BG */}
        <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
          <img src={OWNER_BG} alt="" className="w-full h-full object-cover"
            style={{ filter: isDark ? "brightness(0.2) saturate(0.7)" : "brightness(0.72) saturate(0.75)" }} />
          <div className="absolute inset-0"
            style={{ background: isDark
              ? "linear-gradient(135deg, rgba(10,10,10,0.58) 0%, rgba(10,10,10,0.36) 100%)"
              : "linear-gradient(135deg, rgba(255,255,255,0.82) 0%, rgba(248,248,248,0.78) 100%)" }} />
        </div>

        {/* Header */}
        <header
          className="flex items-center justify-between px-5 border-b flex-shrink-0 relative z-10"
          style={{ height: 56, background: isDark ? "rgba(10,10,10,0.85)" : "rgba(255,255,255,0.9)", borderColor: colors.border, backdropFilter: "blur(12px)" }}
        >
          <div className="min-w-0 flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden flex items-center justify-center text-lg" style={{ color: colors.textMuted }}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h1 className="font-bold text-lg leading-tight" style={{ color: colors.text }}>Dashboard</h1>
              <p className="text-xs truncate" style={{ color: colors.textMuted, maxWidth: "200px" }}>
                {gym ? `${gym.name} — ${gym.address?.city || ""}` : "Loading gym..."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Search — hidden on mobile */}
            <div className="od-header-search relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
              <input placeholder="Search..." className="pl-9 pr-4 py-2 rounded-lg text-sm outline-none w-44"
                style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }} />
            </div>

            {/* Notifications */}
            <button onClick={() => navigate("/owner/notifications")}
              className="relative w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
              <Bell size={16} style={{ color: colors.textMuted }} />
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ background: "var(--color-accent)", fontSize: "9px" }}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </div>
              )}
            </button>

            {/* Logout */}
            <button onClick={handleLogout}
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}`, color: colors.textMuted }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--color-accent-subtle)"; e.currentTarget.style.color = "var(--color-accent)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = isDark ? "#1A1A1A" : "#FFFFFF"; e.currentTarget.style.color = colors.textMuted; }}>
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Main */}
        <main className="flex-1 overflow-y-auto od-main relative z-10">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader size={32} className="animate-spin" style={{ color: "var(--color-accent)" }} />
            </div>
          ) : (
            <div className="od-content">
              {/* Stats Grid */}
              <div className="od-stats-grid">
                {[
                  { label: "Total Bookings",   value: totalBookings.toLocaleString(),        icon: <Calendar size={18} />,    change: "From your gym" },
                  { label: "Monthly Revenue",  value: `${monthlyRevenue.toLocaleString()} DT`, icon: <DollarSign size={18} />, change: "Paid bookings" },
                  { label: "Unique Clients",   value: uniqueClients.toString(),               icon: <Users size={18} />,       change: "Recent bookings" },
                  { label: "Capacity Now",     value: `${capacityPct}%`,                     icon: <TrendingUp size={18} />,  change: `${gym?.currentOccupancy || 0} / ${gym?.capacity || "?"} slots` },
                ].map(stat => (
                  <div key={stat.label} className="od-stat-pad rounded-xl" style={{ ...cardStyle, padding: "16px" }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs" style={{ color: colors.textMuted }}>{stat.label}</span>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)" }}>
                        {stat.icon}
                      </div>
                    </div>
                    <div className="od-stat-value font-bold mb-1" style={{ color: colors.text, fontSize: "1.5rem" }}>{stat.value}</div>
                    <div className="text-xs" style={{ color: "var(--color-accent)" }}>{stat.change}</div>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="od-charts-grid">
                <div className="p-4 rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-sm" style={{ color: colors.text }}>Peak vs Low Hours</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                      style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                      <Sparkles size={10} />Predictive
                    </div>
                  </div>
                  <p className="text-xs mb-3" style={{ color: colors.textMuted }}>Today's client traffic</p>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={peakHoursData} barCategoryGap="30%">
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                      <XAxis dataKey="hour" tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="clients" name="Actual" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="predicted" name="Predicted" fill="rgba(220,38,38,0.35)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-4 rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-sm" style={{ color: colors.text }}>Revenue Forecast</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                      style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                      <Sparkles size={10} />Predictive
                    </div>
                  </div>
                  <p className="text-xs mb-3" style={{ color: colors.textMuted }}>Actual vs predicted (DT)</p>
                  {revenueData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={180}>
                      <LineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                        <XAxis dataKey="month" tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: colors.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Line type="monotone" dataKey="actual" name="Actual (DT)" stroke="var(--color-accent)" strokeWidth={2.5} dot={{ fill: "var(--color-accent)", r: 3 }} />
                        <Line type="monotone" dataKey="forecast" name="Forecast (DT)" stroke="rgba(220,38,38,0.45)" strokeWidth={2} strokeDasharray="6 4" dot={{ fill: "rgba(220,38,38,0.45)", r: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-40" style={{ color: colors.textMuted }}>
                      <p className="text-sm">No revenue data yet</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Capacity + Reservations */}
              <div className="od-bottom-grid">
                <div className="p-4 rounded-xl" style={cardStyle}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm" style={{ color: colors.text }}>Live Capacity</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                      style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                      <Sparkles size={10} />Live
                    </div>
                  </div>
                  <div className="text-center mb-3">
                    <div className="text-3xl font-black" style={{ color: colors.text }}>{capacityPct}%</div>
                    <div className="text-xs mt-1" style={{ color: colors.textMuted }}>
                      {gym?.currentOccupancy || 0} of {gym?.capacity || "?"} slots
                    </div>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden mb-3" style={{ background: colors.border }}>
                    <div className="h-full rounded-full transition-all"
                      style={{ width: `${capacityPct}%`, background: "linear-gradient(to right, var(--color-accent), var(--color-accent-hover))" }} />
                  </div>
                  {(() => {
                    const busiest = peakHoursData.reduce((a, b) => a.clients > b.clients ? a : b, peakHoursData[0]);
                    const quietest = peakHoursData.reduce((a, b) => a.clients < b.clients ? a : b, peakHoursData[0]);
                    const hasData = busiest?.clients > 0;
                    return (
                      <div className="p-3 rounded-lg text-xs space-y-1" style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent-muted)", color: "var(--color-accent)" }}>
                        <Sparkles size={11} className="inline mr-1" />
                        {hasData ? (
                          <>
                            <span className="font-semibold">Peak:</span> {busiest?.hour} ({busiest?.clients}% full)
                            {" · "}
                            <span className="font-semibold">Quiet:</span> {quietest?.hour} ({quietest?.clients}% full)
                          </>
                        ) : (
                          "AI peak hour insights will appear after bookings are made."
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="p-4 rounded-xl" style={cardStyle}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm" style={{ color: colors.text }}>Recent Reservations</h3>
                    <button onClick={() => navigate("/owner/reservations")}
                      className="ds-btn-md text-xs"
                      style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                      View All
                    </button>
                  </div>
                  {bookings.length === 0 ? (
                    <div className="text-center py-8" style={{ color: colors.textMuted }}>
                      <Calendar size={32} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No bookings yet</p>
                    </div>
                  ) : (
                    <div className="od-table-wrap">
                      <table className="w-full text-sm" style={{ minWidth: "400px" }}>
                        <thead>
                          <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                            {["Client", "Service", "Date", "Amount", "Status"].map(h => (
                              <th key={h} className="pb-2 text-left text-xs font-medium" style={{ color: colors.textMuted }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {bookings.map((b, i) => {
                            const st = statusStyle[b.status] || statusStyle.PENDING;
                            return (
                              <tr key={b._id} style={{ background: i % 2 === 0 ? "transparent" : (isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)") }}>
                                <td className="py-2 pr-3 text-xs font-medium" style={{ color: colors.text }}>
                                  {b.clientId?.firstName || "Client"} {b.clientId?.lastName || ""}
                                </td>
                                <td className="py-2 pr-3 text-xs" style={{ color: colors.textMuted }}>{b.serviceId?.name || "Service"}</td>
                                <td className="py-2 pr-3 text-xs" style={{ color: colors.textMuted }}>
                                  {b.slotId?.date ? new Date(b.slotId.date).toLocaleDateString() : (b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "—")}
                                </td>
                                <td className="py-2 pr-3 text-xs font-medium" style={{ color: colors.text }}>{b.totalPrice || 0} DT</td>
                                <td className="py-2">
                                  <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                                    style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                                    {b.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}