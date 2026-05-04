import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin, Star, Calendar, Bell, Sun, Moon, Loader, Menu, X,
  Sparkles, ChevronRight, ArrowRight, TrendingUp, Dumbbell, Clock,
  Users, Target, Activity, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { AssistChat } from "../components/AssistChat.jsx";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, bookingsAPI, notificationsAPI, assistAPI } from "../services/api.js";

/* ─── DESIGN TOKENS ─────────────────────────────────────────────────── */
const R = { sm: 6, md: 10, lg: 16 };
const S = { xs: 8, sm: 16, md: 24, lg: 32 };

const gymImages = [
  "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=70",
  "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=70",
  "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?auto=format&fit=crop&w=900&q=70",
  "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?auto=format&fit=crop&w=900&q=70",
];
const getGymImage = (gym, i) => gym?.photos?.[0] || gymImages[(gym?._id || `${i}`).toString().split("").reduce((s, c) => s + c.charCodeAt(0), 0) % gymImages.length];

/* ─── COMPONENT ─────────────────────────────────────────────────────── */
export function ClientDashboard() {
  const navigate = useNavigate();
  const { colors, toggleTheme, isDark } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [gyms, setGyms] = useState([]);
  const [topPicks, setTopPicks] = useState([]);
  const [recommendedGyms, setRecommendedGyms] = useState([]);
  const [nextBooking, setNextBooking] = useState(null);
  const [allBookings, setAllBookings] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("flexmatch_user");
    if (!storedUser) { navigate("/login"); return; }
    const u = JSON.parse(storedUser);
    setUser(u);
    (async () => {
      try {
        const [gD, bD, nD] = await Promise.allSettled([gymsAPI.getAllGyms(), bookingsAPI.getMyBookings(), notificationsAPI.getUnreadCount()]);
        if (gD.status === "fulfilled") setGyms(Array.isArray(gD.value) ? gD.value : gD.value.gyms || []);
        if (bD.status === "fulfilled") {
          const b = Array.isArray(bD.value) ? bD.value : bD.value.bookings || [];
          setAllBookings(b);
          setNextBooking(b.find(x => x.status === "CONFIRMED" || x.status === "PENDING") || null);
        }
        if (nD.status === "fulfilled") setUnreadCount(nD.value.count || 0);
        if (u?.id) { try { const r = await assistAPI.getRecommendations(u.id, 4); const recs = (r?.data ?? r)?.recommendations || []; setRecommendedGyms(recs.map(x => x.gymId)); } catch { } }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [navigate]);

  useEffect(() => {
    if (gyms.length > 0) {
      const picks = recommendedGyms.length > 0 ? gyms.filter(g => recommendedGyms.includes(g._id)) : gyms.filter(g => g.isActive).slice(0, 4);
      setTopPicks(picks.slice(0, 4));
    }
  }, [recommendedGyms, gyms]);

  /* ── Derived data ── */
  const completedCount = allBookings.filter(b => b.status === "COMPLETED").length;
  const confirmedCount = allBookings.filter(b => b.status === "CONFIRMED").length;
  const pendingCount = allBookings.filter(b => b.status === "PENDING").length;
  const cancelledCount = allBookings.filter(b => b.status === "CANCELLED").length;
  const visitedGyms = new Set(allBookings.map(b => b.gymId?._id || b.gymId)).size;
  const totalSpent = allBookings.filter(b => b.paymentStatus === "PAID").reduce((s, b) => s + (b.totalPrice || 0), 0);
  const recentActivity = [...allBookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);
  const getUserInitials = () => `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase();
  const getUserName = () => user?.firstName || "User";
  const getGreeting = () => { const h = new Date().getHours(); return h < 12 ? "Good Morning" : h < 18 ? "Good Afternoon" : "Good Evening"; };

  /* ── Chart data ── */
  const weeklyData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const now = new Date();
    // Monday-based week start
    const dayOfWeek = now.getDay(); // 0=Sun,1=Mon,...
    const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() + diffToMon);
    startOfWeek.setHours(0, 0, 0, 0);
    return days.map((day, i) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const dayStr = d.toDateString();
      const count = allBookings.filter(b => {
        // Use slotId.date (actual session date) if available, otherwise fall back to createdAt
        const raw = b.slotId?.date || b.startDate || b.createdAt;
        return raw ? new Date(raw).toDateString() === dayStr : false;
      }).length;
      return { day, sessions: count, goal: 1 };
    });
  }, [allBookings]);

  const monthlySpending = useMemo(() => {
    const months = {};
    allBookings.filter(b => b.paymentStatus === "PAID").forEach(b => {
      const dateVal = b.date || b.slotId?.date || b.createdAt;
      const m = new Date(dateVal).toLocaleDateString("en-US", { month: "short" });
      months[m] = (months[m] || 0) + (b.totalPrice || 0);
    });
    const labels = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const currentMonth = new Date().getMonth();
    return labels.slice(Math.max(0, currentMonth - 5), currentMonth + 1).map(m => ({ month: m, amount: months[m] || 0 }));
  }, [allBookings]);

  const statusDistribution = useMemo(() => [
    { name: "Completed", value: completedCount, color: "#22C55E" },
    { name: "Confirmed", value: confirmedCount, color: "#3B82F6" },
    { name: "Pending", value: pendingCount, color: "#F59E0B" },
    { name: "Cancelled", value: cancelledCount, color: "#EF4444" },
  ].filter(x => x.value > 0), [completedCount, confirmedCount, pendingCount, cancelledCount]);

  /* ── Theme tokens ── */
  const bg = isDark ? "#080808" : "#F4F5F7";
  const card = isDark ? "#111111" : "#FFFFFF";
  const border = isDark ? "#1E1E1E" : "#E8E8E8";
  const muted = isDark ? "#666" : "#999";
  const subtle = isDark ? "#191919" : "#F7F7F7";
  const gridLine = isDark ? "#1A1A1A" : "#F0F0F0";

  const cs = { background: card, border: `1px solid ${border}`, borderRadius: R.lg };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
      <Loader size={28} className="animate-spin" style={{ color: "#E3000F" }} />
    </div>
  );

  /* ── Custom Tooltip ── */
  const ChartTooltip = ({ active, payload, label, suffix = "" }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: isDark ? "#1A1A1A" : "#fff", border: `1px solid ${border}`, borderRadius: R.md, padding: "8px 12px", fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
        <p style={{ color: muted, marginBottom: 2 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}{suffix}</p>
        ))}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen" style={{ background: bg, fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} user={user} />

      <div className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: window.innerWidth >= 768 ? (sidebarOpen ? "240px" : "64px") : "0" }}>

        <style>{`
          .c-row:hover{background:${isDark?'#161616':'#FAFAFA'}}
          .c-card{transition:all 180ms ease}
          .c-card:hover{border-color:${isDark?'#333':'#D0D0D0'};box-shadow:0 2px 12px ${isDark?'rgba(0,0,0,0.3)':'rgba(0,0,0,0.06)'}}
        `}</style>

        {/* ═ NAVBAR ═ */}
        <nav
          className="sticky top-0 z-40 flex items-center justify-between px-5 border-b"
          style={{ height: 56, background: isDark ? "rgba(8,8,8,0.95)" : "rgba(255,255,255,0.95)", borderColor: border, backdropFilter: "blur(12px)" }}
        >
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden" style={{ color: muted, minHeight: "unset", minWidth: "unset" }}>
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <h1 className="text-sm sm:text-base font-bold" style={{ color: colors.text }}>
              Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={toggleTheme} style={{ width: 36, height: 36, borderRadius: R.md, display: "flex", alignItems: "center", justifyContent: "center", color: muted, minHeight: "unset", minWidth: "unset" }}>
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button onClick={() => navigate("/client/notifications")} className="relative"
              style={{ width: 36, height: 36, borderRadius: R.md, display: "flex", alignItems: "center", justifyContent: "center", color: muted, minHeight: "unset", minWidth: "unset" }}>
              <Bell size={15} />
              {unreadCount > 0 && <div className="absolute" style={{ top: 5, right: 5, width: 14, height: 14, borderRadius: 7, background: "#E3000F", fontSize: 8, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{unreadCount}</div>}
            </button>
          </div>
        </nav>

        {/* ═ CONTENT ═ */}
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
          <div style={{ padding: S.md }}>

            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between" style={{ marginBottom: S.md }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#E3000F", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>{getGreeting()}</p>
                <h1 style={{ fontSize: 32, fontWeight: 800, color: colors.text, margin: 0, lineHeight: 1.1 }}>{getUserName()}</h1>
                <p style={{ fontSize: 14, color: muted, marginTop: 6 }}>
                  {completedCount > 0 ? `${completedCount} sessions completed · ${visitedGyms} gyms explored` : "Your fitness dashboard is ready."}
                </p>
              </div>
              <div className="flex items-center" style={{ gap: S.sm, marginTop: S.sm }}>
                <button onClick={() => navigate("/client/location")}
                  style={{ height: 40, padding: "0 16px", borderRadius: R.md, background: "#E3000F", color: "#fff", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, border: "none", cursor: "pointer", minHeight: "unset", minWidth: "unset", boxShadow: "0 2px 10px rgba(227,0,15,0.2)" }}>
                  <MapPin size={14} /> Find Gyms
                </button>
                <button onClick={() => navigate("/client/bookings")}
                  style={{ height: 40, padding: "0 16px", borderRadius: R.md, background: isDark ? "rgba(255,255,255,0.05)" : "#fff", color: colors.text, fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, border: `1px solid ${border}`, cursor: "pointer", minHeight: "unset", minWidth: "unset" }}>
                  <Calendar size={14} /> Bookings
                </button>
              </div>
            </div>

            {/* KPI Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: S.sm, marginBottom: S.md }}>
              {[
                { label: "Total Sessions", value: completedCount, icon: <Target size={18} />, change: completedCount > 0 ? "+12%" : null, up: true },
                { label: "Gyms Visited", value: visitedGyms, icon: <Dumbbell size={18} />, change: visitedGyms > 0 ? `${visitedGyms}` : null, up: true },
                { label: "Total Spent", value: `${totalSpent} DT`, icon: <TrendingUp size={18} />, change: totalSpent > 0 ? "this month" : null, up: false },
                { label: "Pending", value: pendingCount, icon: <Clock size={18} />, change: pendingCount > 0 ? "active" : null, up: null },
              ].map(s => (
                <div key={s.label} className="c-card" style={{ ...cs, padding: S.md }}>
                  <div className="flex items-start justify-between" style={{ marginBottom: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: R.sm, background: subtle, display: "flex", alignItems: "center", justifyContent: "center", color: muted }}>{s.icon}</div>
                    {s.change && (
                      <span className="flex items-center" style={{ fontSize: 11, fontWeight: 600, color: s.up === true ? "#22C55E" : s.up === false ? "#EF4444" : muted, gap: 2, padding: "2px 6px", borderRadius: 10, background: s.up === true ? "rgba(34,197,94,0.1)" : s.up === false ? "rgba(239,68,68,0.1)" : subtle }}>
                        {s.up === true && <ArrowUpRight size={12} />}
                        {s.up === false && <ArrowDownRight size={12} />}
                        {s.change}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: colors.text, lineHeight: 1 }}>{s.value}</div>
                  <div style={{ fontSize: 13, color: muted, marginTop: 6 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Row 2: Upcoming + Weekly Activity Chart + Status Distribution */}
            <div className="grid lg:grid-cols-12" style={{ gap: S.sm, marginBottom: S.sm }}>

              {/* Upcoming Booking — 3 cols */}
              <div className="lg:col-span-3" style={{ ...cs, padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <div style={{ padding: `${S.sm}px ${S.sm}px 12px`, borderBottom: `1px solid ${border}` }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>Next Session</p>
                </div>
                {nextBooking ? (
                  <div style={{ padding: S.sm, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", cursor: "pointer" }} onClick={() => navigate("/client/payments")}>
                    <div className="flex items-center" style={{ gap: 6, marginBottom: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 4, background: "#22C55E", animation: "pulse 2s ease-in-out infinite" }} />
                      <span style={{ fontSize: 11, fontWeight: 600, color: "#22C55E", textTransform: "uppercase" }}>{nextBooking.status}</span>
                    </div>
                    <p style={{ fontSize: 16, fontWeight: 700, color: colors.text, margin: 0 }}>{nextBooking.serviceId?.name || "Session"}</p>
                    <p style={{ fontSize: 13, color: muted, marginTop: 4 }}>{nextBooking.gymId?.name || "Gym"}</p>
                    <div style={{ marginTop: 12, padding: "8px 12px", borderRadius: R.sm, background: subtle }}>
                      <div className="flex items-center" style={{ gap: 6 }}>
                        <Calendar size={13} style={{ color: muted }} />
                        <span style={{ fontSize: 12, color: colors.text, fontWeight: 500 }}>{new Date(nextBooking.date || nextBooking.slotId?.date || nextBooking.createdAt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
                      </div>
                      <div className="flex items-center" style={{ gap: 6, marginTop: 4 }}>
                        <Clock size={13} style={{ color: muted }} />
                        <span style={{ fontSize: 12, color: colors.text, fontWeight: 500 }}>{new Date(nextBooking.date || nextBooking.slotId?.date || nextBooking.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                    </div>
                    <div className="flex items-center" style={{ gap: 4, marginTop: 12, fontSize: 12, fontWeight: 600, color: "#E3000F" }}>
                      View details <ArrowRight size={12} />
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: S.md, textAlign: "center", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <Calendar size={24} style={{ color: muted, marginBottom: 8 }} />
                    <p style={{ fontSize: 13, color: muted }}>No upcoming sessions</p>
                    <button onClick={() => navigate("/client/location")} style={{ marginTop: 8, fontSize: 12, fontWeight: 600, color: "#E3000F", background: "none", border: "none", cursor: "pointer", minHeight: "unset", minWidth: "unset" }}>
                      Book one →
                    </button>
                  </div>
                )}
              </div>

              {/* Weekly Activity Chart — 6 cols */}
              <div className="lg:col-span-6" style={{ ...cs, padding: S.sm }}>
                <div className="flex items-center justify-between" style={{ marginBottom: S.sm }}>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: colors.text, margin: 0 }}>Weekly Activity</h3>
                    <p style={{ fontSize: 12, color: muted, marginTop: 2 }}>Sessions this week</p>
                  </div>
                  <div className="flex items-center" style={{ gap: S.sm }}>
                    <div className="flex items-center" style={{ gap: 4 }}><div style={{ width: 8, height: 8, borderRadius: 2, background: "#E3000F" }} /><span style={{ fontSize: 11, color: muted }}>Sessions</span></div>
                    <div className="flex items-center" style={{ gap: 4 }}><div style={{ width: 8, height: 8, borderRadius: 2, background: gridLine }} /><span style={{ fontSize: 11, color: muted }}>Goal</span></div>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={weeklyData} barCategoryGap="25%">
                    <CartesianGrid strokeDasharray="3 3" stroke={gridLine} vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="goal" fill={gridLine} radius={[3, 3, 0, 0]} />
                    <Bar dataKey="sessions" fill="#E3000F" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Status Distribution — 3 cols */}
              <div className="lg:col-span-3" style={{ ...cs, padding: S.sm }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: colors.text, margin: `0 0 4px` }}>Booking Status</h3>
                <p style={{ fontSize: 12, color: muted, marginBottom: S.sm }}>Distribution</p>
                {statusDistribution.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={130}>
                      <PieChart>
                        <Pie data={statusDistribution} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="value" stroke="none">
                          {statusDistribution.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ marginTop: S.xs }}>
                      {statusDistribution.map(s => (
                        <div key={s.name} className="flex items-center justify-between" style={{ padding: "4px 0" }}>
                          <div className="flex items-center" style={{ gap: 6 }}>
                            <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                            <span style={{ fontSize: 12, color: muted }}>{s.name}</span>
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 600, color: colors.text }}>{s.value}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: "center", paddingTop: S.lg }}>
                    <Activity size={24} style={{ color: muted, marginBottom: 8 }} />
                    <p style={{ fontSize: 12, color: muted }}>No booking data yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Row 3: Spending Trend + Recent Activity + Top Gyms */}
            <div className="grid lg:grid-cols-12" style={{ gap: S.sm }}>

              {/* Spending Trend — 4 cols */}
              <div className="lg:col-span-4" style={{ ...cs, padding: S.sm }}>
                <div className="flex items-center justify-between" style={{ marginBottom: S.sm }}>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: colors.text, margin: 0 }}>Spending</h3>
                    <p style={{ fontSize: 12, color: muted, marginTop: 2 }}>Monthly trend</p>
                  </div>
                  <span style={{ fontSize: 18, fontWeight: 800, color: colors.text }}>{totalSpent} DT</span>
                </div>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={monthlySpending}>
                    <defs>
                      <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E3000F" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#E3000F" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridLine} vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTooltip suffix=" DT" />} />
                    <Area type="monotone" dataKey="amount" stroke="#E3000F" strokeWidth={2} fill="url(#spendGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Recent Activity — 5 cols */}
              <div className="lg:col-span-5" style={{ ...cs, padding: 0, overflow: "hidden" }}>
                <div className="flex items-center justify-between" style={{ padding: `12px ${S.sm}px`, borderBottom: `1px solid ${border}` }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: colors.text, margin: 0 }}>Recent Activity</h3>
                  <button onClick={() => navigate("/client/bookings")}
                    style={{ fontSize: 12, fontWeight: 600, color: "#E3000F", background: "none", border: "none", cursor: "pointer", minHeight: "unset", minWidth: "unset" }}>
                    See all
                  </button>
                </div>
                {recentActivity.length === 0 ? (
                  <div style={{ padding: S.lg, textAlign: "center" }}>
                    <p style={{ fontSize: 13, color: muted }}>No activity yet</p>
                  </div>
                ) : (
                  <div>
                    {/* Table header */}
                    <div className="flex items-center" style={{ padding: `8px ${S.sm}px`, borderBottom: `1px solid ${border}`, background: subtle }}>
                      <span style={{ flex: 1, fontSize: 11, fontWeight: 600, color: muted, textTransform: "uppercase", letterSpacing: "0.04em" }}>Service</span>
                      <span style={{ width: 100, fontSize: 11, fontWeight: 600, color: muted, textTransform: "uppercase", letterSpacing: "0.04em" }}>Date</span>
                      <span style={{ width: 80, fontSize: 11, fontWeight: 600, color: muted, textTransform: "uppercase", letterSpacing: "0.04em", textAlign: "right" }}>Status</span>
                    </div>
                    {recentActivity.map((b, i) => {
                      const sc = { COMPLETED: "#22C55E", CONFIRMED: "#3B82F6", PENDING: "#F59E0B", CANCELLED: "#EF4444" }[b.status] || "#F59E0B";
                      return (
                        <div key={b._id} className="c-row flex items-center cursor-pointer"
                          style={{ padding: `10px ${S.sm}px`, borderBottom: i < recentActivity.length - 1 ? `1px solid ${border}` : "none", transition: "background 150ms" }}
                          onClick={() => navigate("/client/bookings")}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontSize: 13, fontWeight: 600, color: colors.text, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.serviceId?.name || "Session"}</p>
                            <p style={{ fontSize: 11, color: muted, marginTop: 1 }}>{b.gymId?.name || "Gym"}</p>
                          </div>
                          <span style={{ width: 100, fontSize: 12, color: muted }}>{new Date(b.date || b.slotId?.date || b.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                          <span style={{ width: 80, textAlign: "right" }}>
                            <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: R.sm, background: `${sc}15`, color: sc }}>{b.status}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Top Gyms — 3 cols */}
              <div className="lg:col-span-3" style={{ ...cs, padding: 0, overflow: "hidden" }}>
                <div className="flex items-center justify-between" style={{ padding: `12px ${S.sm}px`, borderBottom: `1px solid ${border}` }}>
                  <div className="flex items-center" style={{ gap: 6 }}>
                    <Sparkles size={14} style={{ color: "#F59E0B" }} />
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: colors.text, margin: 0 }}>Top Gyms</h3>
                  </div>
                  <button onClick={() => navigate("/client/location")} style={{ fontSize: 12, fontWeight: 600, color: muted, background: "none", border: "none", cursor: "pointer", minHeight: "unset", minWidth: "unset" }}>All</button>
                </div>
                {topPicks.length > 0 ? topPicks.slice(0, 4).map((gym, i) => (
                  <div key={gym._id} className="c-row flex items-center cursor-pointer"
                    style={{ padding: `8px ${S.sm}px`, borderBottom: i < Math.min(topPicks.length, 4) - 1 ? `1px solid ${border}` : "none", gap: 10, transition: "background 150ms" }}
                    onClick={() => navigate(`/client/gym/${gym._id}`)}>
                    <div style={{ width: 40, height: 40, borderRadius: R.md, overflow: "hidden", flexShrink: 0 }}>
                      <ImageWithFallback src={getGymImage(gym, i)} alt={gym.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: colors.text, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{gym.name}</p>
                      <p style={{ fontSize: 11, color: muted }}>{gym.address?.city || "Tunisia"}</p>
                    </div>
                    <div className="flex items-center" style={{ gap: 3, flexShrink: 0 }}>
                      <Star size={11} fill="#F59E0B" color="#F59E0B" />
                      <span style={{ fontSize: 12, fontWeight: 700, color: colors.text }}>{gym.rating || "—"}</span>
                    </div>
                  </div>
                )) : (
                  <div style={{ padding: S.md, textAlign: "center" }}>
                    <p style={{ fontSize: 12, color: muted }}>Explore gyms to get recommendations</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
        <AssistChat />
      </div>
    </div>
  );
}