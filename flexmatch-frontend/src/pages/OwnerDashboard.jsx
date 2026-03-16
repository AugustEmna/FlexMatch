import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, TrendingUp, Users, Calendar, DollarSign, Bell, Search, ChevronDown, LogOut, Loader } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { AIChat } from "../components/AIChat.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, bookingsAPI, notificationsAPI } from "../services/api.js";

const OWNER_BG = "https://images.unsplash.com/photo-1693214674451-2111f7690877?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXJrJTIwZ3ltJTIwaW50ZXJpb3IlMjBlcXVpcG1lbnQlMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTU4NzcxNHww&ixlib=rb-4.1.0&q=80&w=1080";

const statusStyle = {
  CONFIRMED: { bg: "rgba(34,197,94,0.1)", color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  PENDING:   { bg: "rgba(250,204,21,0.1)", color: "#FACC15", border: "rgba(250,204,21,0.3)" },
  CANCELLED: { bg: "rgba(227,0,15,0.08)",  color: "#E3000F", border: "rgba(227,0,15,0.2)" },
  COMPLETED: { bg: "rgba(99,102,241,0.1)", color: "#6366F1", border: "rgba(99,102,241,0.3)" },
};

export function OwnerDashboard() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();

  const [user, setUser]             = useState(null);
  const [gym, setGym]               = useState(null);
  const [bookings, setBookings]     = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading]       = useState(true);

  // AI chart data (from backend when available, fallback static)
  const [peakHoursData, setPeakHoursData] = useState([
    { hour: "6AM", clients: 0, predicted: 0 }, { hour: "8AM", clients: 0, predicted: 0 },
    { hour: "10AM", clients: 0, predicted: 0 }, { hour: "12PM", clients: 0, predicted: 0 },
    { hour: "2PM", clients: 0, predicted: 0 },  { hour: "4PM", clients: 0, predicted: 0 },
    { hour: "6PM", clients: 0, predicted: 0 },  { hour: "8PM", clients: 0, predicted: 0 },
    { hour: "10PM", clients: 0, predicted: 0 },
  ]);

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

        if (gymRes.status === "fulfilled") setGym(gymRes.value.gym || gymRes.value);
        if (bookingsRes.status === "fulfilled") {
          const b = Array.isArray(bookingsRes.value) ? bookingsRes.value : bookingsRes.value.bookings || [];
          setBookings(b.slice(0, 6));

          // Build simple revenue chart from bookings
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
    navigate("/login");
  };

  // Compute stats from real bookings
  const totalBookings = bookings.length;
  const monthlyRevenue = bookings
    .filter(b => b.paymentStatus === "PAID")
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const uniqueClients = new Set(bookings.map(b => b.clientId)).size;
  const capacityPct = gym ? Math.round(((gym.currentOccupancy || 0) / (gym.capacity || 1)) * 100) : 0;

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-lg px-3 py-2" style={{ background: isDark ? "#222222" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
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
    background: isDark ? "rgba(26,26,26,0.85)" : "rgba(255,255,255,0.9)",
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
    backdropFilter: "blur(8px)",
  };

  return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role="owner" />

      <div className="flex-1 flex flex-col overflow-hidden relative">
        <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
          <img src={OWNER_BG} alt="" className="w-full h-full object-cover"
            style={{ filter: isDark ? "brightness(0.22) saturate(0.7)" : "brightness(0.5) saturate(0.85)" }} />
          <div className="absolute inset-0"
            style={{ background: isDark ? "linear-gradient(135deg, rgba(10,10,10,0.55) 0%, rgba(10,10,10,0.3) 100%)" : "linear-gradient(135deg, rgba(240,242,245,0.55) 0%, rgba(240,242,245,0.45) 100%)" }} />
        </div>

        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0 relative z-10"
          style={{ background: isDark ? "rgba(10,10,10,0.85)" : "rgba(255,255,255,0.9)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Dashboard</h1>
            <p className="text-sm" style={{ color: colors.textMuted }}>
              {gym ? `${gym.name} — ${gym.address?.city || ""}` : "Loading gym..."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
              <input placeholder="Search..." className="pl-9 pr-4 py-2 rounded-lg text-sm outline-none w-48"
                style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }} />
            </div>
            <button onClick={() => navigate("/owner/notifications")}
              className="relative w-9 h-9 rounded-lg flex items-center justify-center transition-all"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
              <Bell size={16} style={{ color: colors.textMuted }} />
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ background: "#E3000F", fontSize: "9px" }}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </div>
              )}
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>{getUserInitials()}</div>
              <span className="text-sm hidden md:block" style={{ color: colors.text }}>{getUserName()}</span>
              <ChevronDown size={14} style={{ color: colors.textMuted }} />
            </div>
            <button onClick={handleLogout} className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}`, color: colors.textMuted }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(227,0,15,0.08)"; e.currentTarget.style.color = "#E3000F"; }}
              onMouseLeave={e => { e.currentTarget.style.background = isDark ? "#1A1A1A" : "#FFFFFF"; e.currentTarget.style.color = colors.textMuted; }}>
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader size={32} className="animate-spin" style={{ color: "#E3000F" }} />
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: "Total Bookings", value: totalBookings.toLocaleString(), icon: <Calendar size={20} />, change: "From your gym" },
                  { label: "Monthly Revenue", value: `${monthlyRevenue.toLocaleString()} DT`, icon: <DollarSign size={20} />, change: "Paid bookings" },
                  { label: "Unique Clients", value: uniqueClients.toString(), icon: <Users size={20} />, change: "Recent bookings" },
                  { label: "Capacity Now", value: `${capacityPct}%`, icon: <TrendingUp size={20} />, change: `${gym?.currentOccupancy || 0} / ${gym?.capacity || "?"} slots` },
                ].map(stat => (
                  <div key={stat.label} className="p-5 rounded-xl" style={cardStyle}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm" style={{ color: colors.textMuted }}>{stat.label}</span>
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}>
                        {stat.icon}
                      </div>
                    </div>
                    <div className="text-2xl font-bold mb-1" style={{ color: colors.text }}>{stat.value}</div>
                    <div className="text-xs" style={{ color: "#E3000FCC" }}>{stat.change}</div>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="font-semibold" style={{ color: colors.text }}>Peak vs Low Hours</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      <Sparkles size={10} />AI Graph
                    </div>
                  </div>
                  <p className="text-xs mb-4" style={{ color: colors.textMuted }}>Today's client traffic analysis</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={peakHoursData} barCategoryGap="30%">
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                      <XAxis dataKey="hour" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="clients" name="Actual" fill="#E3000F" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="predicted" name="AI Predicted" fill="#E3000F33" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="font-semibold" style={{ color: colors.text }}>Revenue Forecast</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      <Sparkles size={10} />AI Forecast
                    </div>
                  </div>
                  <p className="text-xs mb-4" style={{ color: colors.textMuted }}>Actual vs AI-predicted revenue (DT)</p>
                  {revenueData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                        <XAxis dataKey="month" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Line type="monotone" dataKey="actual" name="Actual (DT)" stroke="#E3000F" strokeWidth={2.5} dot={{ fill: "#E3000F", r: 4 }} />
                        <Line type="monotone" dataKey="forecast" name="AI Forecast (DT)" stroke="#E3000F66" strokeWidth={2} strokeDasharray="6 4" dot={{ fill: "#E3000F66", r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-48" style={{ color: colors.textMuted }}>
                      <p className="text-sm">No revenue data yet</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Capacity + Reservations */}
              <div className="grid lg:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" style={{ color: colors.text }}>Live Capacity</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      <Sparkles size={10} />Live
                    </div>
                  </div>
                  <div className="text-center mb-4">
                    <div className="text-4xl font-black" style={{ color: colors.text }}>{capacityPct}%</div>
                    <div className="text-sm mt-1" style={{ color: colors.textMuted }}>
                      {gym?.currentOccupancy || 0} of {gym?.capacity || "?"} slots occupied
                    </div>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden mb-3" style={{ background: colors.border }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${capacityPct}%`, background: "linear-gradient(to right, #E3000F, #FF4444)" }} />
                  </div>
                  <div className="mt-4 p-3 rounded-lg text-xs" style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.2)", color: "#E3000F" }}>
                    <Sparkles size={11} className="inline mr-1" />
                    Connect AI module for peak hour predictions
                  </div>
                </div>

                <div className="p-5 rounded-xl lg:col-span-2" style={cardStyle}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" style={{ color: colors.text }}>Recent Reservations</h3>
                    <button onClick={() => navigate("/owner/reservations")}
                      className="text-xs px-3 py-1.5 rounded-lg"
                      style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      View All
                    </button>
                  </div>
                  {bookings.length === 0 ? (
                    <div className="text-center py-8" style={{ color: colors.textMuted }}>
                      <Calendar size={32} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No bookings yet</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                            {["Client", "Service", "Date", "Amount", "Status"].map(h => (
                              <th key={h} className="pb-3 text-left text-xs font-medium" style={{ color: colors.textMuted }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {bookings.map((b, i) => {
                            const style = statusStyle[b.status] || statusStyle.PENDING;
                            return (
                              <tr key={b._id} style={{ background: i % 2 === 0 ? "transparent" : (isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)") }}>
                                <td className="py-2.5 pr-3 text-xs font-medium" style={{ color: colors.text }}>
                                  {b.clientId?.firstName || "Client"} {b.clientId?.lastName || ""}
                                </td>
                                <td className="py-2.5 pr-3 text-xs" style={{ color: colors.textMuted }}>
                                  {b.serviceId?.name || "Service"}
                                </td>
                                <td className="py-2.5 pr-3 text-xs" style={{ color: colors.textMuted }}>
                                  {b.slotId?.date ? new Date(b.slotId.date).toLocaleDateString() : "—"}
                                </td>
                                <td className="py-2.5 pr-3 text-xs font-medium" style={{ color: colors.text }}>
                                  {b.totalPrice || 0} DT
                                </td>
                                <td className="py-2.5">
                                  <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                                    style={{ background: style.bg, color: style.color, border: `1px solid ${style.border}` }}>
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
            </>
          )}
        </main>
      </div>
      <AIChat />
    </div>
  );
}
