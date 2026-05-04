import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, CreditCard, Calendar, Clock, CheckCircle, XCircle, Loader,
  Search, Filter, Download, Menu, X, Sun, Moon, ArrowUpRight,
  TrendingUp, Activity, ExternalLink
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar } from "recharts";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { bookingsAPI } from "../services/api.js";

const statusStyle = {
  CONFIRMED: { bg: "rgba(34,197,94,0.1)", color: "#22C55E", border: "rgba(34,197,94,0.3)", label: "Confirmed" },
  PENDING: { bg: "rgba(250,204,21,0.1)", color: "#FACC15", border: "rgba(250,204,21,0.3)", label: "Pending" },
  CANCELLED: { bg: "rgba(239,68,68,0.1)", color: "#EF4444", border: "rgba(239,68,68,0.3)", label: "Cancelled" },
  COMPLETED: { bg: "rgba(99,102,241,0.1)", color: "#6366F1", border: "rgba(99,102,241,0.3)", label: "Completed" },
};

export function Payments({ role = "client", mode = "bookings" }) {
  const navigate = useNavigate();
  const { colors, toggleTheme, isDark } = useTheme();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const sidebarOffset = window.innerWidth >= 768 ? (sidebarOpen ? "240px" : "64px") : "0";

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = role === "owner" ? await bookingsAPI.getGymBookings() : await bookingsAPI.getMyBookings();
        const data = Array.isArray(res) ? res : res.bookings || [];
        setBookings(data);
      } catch (err) {
        console.error("Failed to load bookings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [role]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Cancel this booking?")) return;
    setCancelling(bookingId);
    try {
      await bookingsAPI.cancelBooking(bookingId, { cancelReason: "Cancelled by user" });
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: "CANCELLED" } : b));
      // Show success toast
      if (window.showToast) {
        window.showToast("Booking cancelled successfully.", "success");
      }
    } catch (err) {
      alert("Failed to cancel booking.");
      // Show error toast
      if (window.showToast) {
        window.showToast("Failed to cancel booking.", "error");
      }
    } finally {
      setCancelling(null);
    }
  };

  const filtered = useMemo(() => {
    let result = filter === "ALL" ? bookings : bookings.filter(b => b.status === filter);
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(b => 
        b.gymId?.name?.toLowerCase().includes(s) || 
        b.serviceId?.name?.toLowerCase().includes(s)
      );
    }
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [bookings, filter, search]);

  const totalSpent = useMemo(() => bookings.filter(b => b.paymentStatus === "PAID").reduce((s, b) => s + (b.totalPrice || 0), 0), [bookings]);

  // Stripe-like design tokens
  const stripeColors = isDark ? {
    bg: "#0A0A0B",
    surface: "#18181B",
    border: "#27272A",
    textMain: "#FAFAFA",
    textMuted: "#A1A1AA",
    accent: "#6366F1", // Indigo
    rowHover: "#27272A",
  } : {
    bg: "#F4F4F5",
    surface: "#FFFFFF",
    border: "#E4E4E7",
    textMain: "#09090B",
    textMuted: "#71717A",
    accent: "#4F46E5",
    rowHover: "#F4F4F5",
  };

  const chartData = useMemo(() => {
    if (mode !== "payments") return [];
    // Group by month for chart
    const months = {};
    const paid = bookings.filter(b => b.paymentStatus === "PAID");
    paid.forEach(b => {
      const dateVal = b.date || b.slotId?.date || b.createdAt;
      const d = new Date(dateVal);
      const m = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      months[m] = (months[m] || 0) + (b.totalPrice || 0);
    });
    return Object.entries(months).map(([name, total]) => ({ name, total })).slice(-6); // last 6 months
  }, [bookings, mode]);

  const serviceChartData = useMemo(() => {
    if (mode !== "payments") return [];
    const services = {};
    bookings.filter(b => b.paymentStatus === "PAID").forEach(b => {
      const sName = b.serviceId?.name || "Other";
      services[sName] = (services[sName] || 0) + (b.totalPrice || 0);
    });
    return Object.entries(services).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value).slice(0, 4);
  }, [bookings, mode]);

  const statusChartData = useMemo(() => {
    if (mode !== "payments") return [];
    const counts = { CONFIRMED: 0, PENDING: 0, CANCELLED: 0, COMPLETED: 0 };
    bookings.forEach(b => { if(counts[b.status] !== undefined) counts[b.status]++; });
    return Object.entries(counts).map(([name, value]) => ({ name, value, color: statusStyle[name]?.color || stripeColors.textMuted })).filter(d => d.value > 0);
  }, [bookings, mode, stripeColors]);

  /* ───────────────────────────────────────────────────────────────────
     RENDER: PAYMENTS (Stripe Style)
  ────────────────────────────────────────────────────────────────────── */
  if (mode === "payments") {
    return (
      <div className="flex min-h-screen" style={{ background: stripeColors.bg, fontFamily: "Inter, sans-serif" }}>
        <Sidebar role={role} isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
        
        <div className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: sidebarOffset }}>
          <style>{`
            .stripe-btn { transition: all 150ms ease; }
            .stripe-btn:hover { background: ${stripeColors.rowHover}; }
            .stripe-row { transition: background 150ms ease; }
            .stripe-row:hover { background: ${stripeColors.rowHover}; }
            .stripe-input::placeholder { color: ${stripeColors.textMuted}; }
          `}</style>
          
          {/* Topbar */}
          <nav className="flex items-center justify-between px-5" style={{ height: 56, background: stripeColors.surface, borderBottom: `1px solid ${stripeColors.border}` }}>
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden" style={{ color: stripeColors.textMuted }}>
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <h1 className="text-xl font-bold tracking-tight" style={{ color: stripeColors.textMain }}>Payments</h1>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={toggleTheme} className="stripe-btn p-2 rounded-md" style={{ color: stripeColors.textMuted }}>
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button className="stripe-btn flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium" style={{ border: `1px solid ${stripeColors.border}`, color: stripeColors.textMain }}>
                <Download size={14} /> Export
              </button>
            </div>
          </nav>

          <div className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-6xl xl:max-w-7xl mx-auto space-y-6">
              
              {/* Balance Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1 rounded-xl p-6" style={{ background: stripeColors.surface, border: `1px solid ${stripeColors.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                  <p className="text-sm font-medium mb-2" style={{ color: stripeColors.textMuted }}>Total Spent</p>
                  <div className="text-4xl font-bold tracking-tight mb-4" style={{ color: stripeColors.textMain }}>
                    {totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xl font-medium" style={{ color: stripeColors.textMuted }}>DT</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm" style={{ color: "#22C55E" }}>
                    <TrendingUp size={16} />
                    <span className="font-medium">+12% this month</span>
                  </div>
                </div>

                {/* Chart Area */}
                <div className="md:col-span-2 rounded-xl p-6 flex flex-col justify-end" style={{ background: stripeColors.surface, border: `1px solid ${stripeColors.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", height: 200 }}>
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={stripeColors.border} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: stripeColors.textMuted, fontSize: 12 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: stripeColors.textMuted, fontSize: 12 }} dx={-10} />
                        <Tooltip 
                          contentStyle={{ background: stripeColors.surface, border: `1px solid ${stripeColors.border}`, borderRadius: "8px", color: stripeColors.textMain }}
                          itemStyle={{ color: stripeColors.accent, fontWeight: 600 }}
                        />
                        <Line type="monotone" dataKey="total" stroke={stripeColors.accent} strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: stripeColors.surface }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-sm" style={{ color: stripeColors.textMuted }}>
                      <Activity size={24} className="mb-2 opacity-50" />
                      Not enough data
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Charts Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Spend by Service */}
                <div className="rounded-xl p-6" style={{ background: stripeColors.surface, border: `1px solid ${stripeColors.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", height: 250 }}>
                  <h3 className="text-sm font-bold mb-4" style={{ color: stripeColors.textMain }}>Spend by Service</h3>
                  {serviceChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={serviceChartData} layout="vertical" margin={{ left: 0, right: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={stripeColors.border} />
                        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: stripeColors.textMuted, fontSize: 11 }} />
                        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: stripeColors.textMuted, fontSize: 11 }} width={80} />
                        <Tooltip 
                          contentStyle={{ background: stripeColors.surface, border: `1px solid ${stripeColors.border}`, borderRadius: "8px", color: stripeColors.textMain }}
                          itemStyle={{ color: stripeColors.accent, fontWeight: 600 }}
                          cursor={{ fill: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)" }}
                        />
                        <Bar dataKey="value" fill={stripeColors.accent} radius={[0, 4, 4, 0]} barSize={20} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-sm" style={{ color: stripeColors.textMuted }}>No data available</div>
                  )}
                </div>

                {/* Status Distribution */}
                <div className="rounded-xl p-6" style={{ background: stripeColors.surface, border: `1px solid ${stripeColors.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", height: 250 }}>
                  <h3 className="text-sm font-bold mb-4" style={{ color: stripeColors.textMain }}>Booking Statuses</h3>
                  {statusChartData.length > 0 ? (
                    <div className="flex h-full items-center">
                      <ResponsiveContainer width="50%" height="100%">
                        <PieChart>
                          <Pie data={statusChartData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={2} dataKey="value" stroke="none">
                            {statusChartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ background: stripeColors.surface, border: `1px solid ${stripeColors.border}`, borderRadius: "8px", color: stripeColors.textMain }}
                            itemStyle={{ fontWeight: 600 }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="flex-1 space-y-3 pl-4">
                        {statusChartData.map(s => (
                          <div key={s.name} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                              <span style={{ color: stripeColors.textMuted }}>{statusStyle[s.name]?.label || s.name}</span>
                            </div>
                            <span className="font-bold" style={{ color: stripeColors.textMain }}>{s.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-sm" style={{ color: stripeColors.textMuted }}>No data available</div>
                  )}
                </div>
              </div>

              {/* Transactions List */}
              <div className="rounded-xl overflow-hidden" style={{ background: stripeColors.surface, border: `1px solid ${stripeColors.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                {/* List Header/Controls */}
                <div className="px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ borderColor: stripeColors.border }}>
                  <h2 className="text-lg font-bold" style={{ color: stripeColors.textMain }}>Transactions</h2>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: stripeColors.textMuted }} />
                      <input 
                        type="text" 
                        placeholder="Search..." 
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="stripe-input w-full sm:w-64 pl-9 pr-4 py-2 rounded-md text-sm outline-none transition-all"
                        style={{ background: stripeColors.bg, border: `1px solid ${stripeColors.border}`, color: stripeColors.textMain }}
                        onFocus={e => e.target.style.borderColor = stripeColors.accent}
                        onBlur={e => e.target.style.borderColor = stripeColors.border}
                      />
                    </div>
                    <button className="stripe-btn flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium" style={{ border: `1px solid ${stripeColors.border}`, color: stripeColors.textMain }}>
                      <Filter size={14} /> <span className="hidden sm:inline">Filter</span>
                    </button>
                  </div>
                </div>

                {/* Table */}
                {loading ? (
                  <div className="flex justify-center py-16"><Loader size={24} className="animate-spin" style={{ color: stripeColors.accent }} /></div>
                ) : filtered.length === 0 ? (
                  <div className="text-center py-16" style={{ color: stripeColors.textMuted }}>
                    <CreditCard size={32} className="mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No transactions found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse whitespace-nowrap">
                      <thead>
                        <tr style={{ borderBottom: `1px solid ${stripeColors.border}`, background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)" }}>
                          <th className="px-6 py-3 text-[11px] font-semibold tracking-wider uppercase" style={{ color: stripeColors.textMuted }}>Amount</th>
                          <th className="px-6 py-3 text-[11px] font-semibold tracking-wider uppercase" style={{ color: stripeColors.textMuted }}>Status</th>
                          <th className="px-6 py-3 text-[11px] font-semibold tracking-wider uppercase" style={{ color: stripeColors.textMuted }}>Description</th>
                          <th className="px-6 py-3 text-[11px] font-semibold tracking-wider uppercase" style={{ color: stripeColors.textMuted }}>Customer</th>
                          <th className="px-6 py-3 text-[11px] font-semibold tracking-wider uppercase" style={{ color: stripeColors.textMuted }}>Date</th>
                          <th className="px-6 py-3 text-[11px] font-semibold tracking-wider uppercase" style={{ color: stripeColors.textMuted }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((b, i) => {
                          const isPaid = b.paymentStatus === "PAID";
                          const st = isPaid ? { c: "#22C55E", bg: "rgba(34,197,94,0.1)" } : { c: "#71717A", bg: "rgba(113,113,122,0.1)" };
                          return (
                            <tr key={b._id} className="stripe-row text-sm" style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${stripeColors.border}` : "none", color: stripeColors.textMain }}>
                              <td className="px-6 py-4 font-semibold">{b.totalPrice || 0} DT</td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: st.bg, color: st.c }}>
                                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: st.c }} />
                                  {b.paymentStatus || "UNPAID"}
                                </span>
                              </td>
                              <td className="px-6 py-4 font-medium">{b.serviceId?.name || "Service"}</td>
                              <td className="px-6 py-4" style={{ color: stripeColors.textMuted }}>
                                {b.clientId?.firstName || b.clientId?.email || (role === "client" ? JSON.parse(localStorage.getItem("flexmatch_user") || "{}").firstName : "Unknown")}
                              </td>
                              <td className="px-6 py-4" style={{ color: stripeColors.textMuted }}>
                                {new Date(b.date || b.slotId?.date || b.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} <span className="text-xs ml-1 opacity-70">{new Date(b.date || b.slotId?.date || b.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button className="text-xs font-medium opacity-0 group-hover:opacity-100 hover:underline flex items-center gap-1 ml-auto" style={{ color: stripeColors.accent }}>
                                  View <ExternalLink size={12} />
                                </button>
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
        </div>
      </div>
    );
  }

  /* ───────────────────────────────────────────────────────────────────
     RENDER: BOOKINGS (Standard layout with Sidebar)
  ────────────────────────────────────────────────────────────────────── */
  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.95)",
    border: `1px solid ${colors.border}`,
    borderRadius: "16px",
  };

  return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role={role} isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: sidebarOffset }}>
        
        {/* Navigation Bar */}
        <nav className="sticky top-0 z-40 flex items-center justify-between px-5 border-b"
          style={{ height: 56, background: isDark ? "rgba(10,10,10,0.95)" : "rgba(255,255,255,0.95)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden flex items-center justify-center text-lg" style={{ color: colors.textMuted }}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="text-xl font-bold" style={{ color: colors.text }}>My Bookings</h1>
          </div>
          <button onClick={toggleTheme} className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors" style={{ color: colors.textMuted }}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </nav>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-6xl xl:max-w-7xl mx-auto space-y-6">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium" style={{ color: colors.textMuted }}>Track and manage your sessions</p>
                <p className="text-xs mt-1" style={{ color: colors.textMuted }}>Total spent: <span className="font-bold text-sm" style={{ color: colors.text }}>{totalSpent} DT</span></p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {["ALL", "CONFIRMED", "PENDING", "CANCELLED", "COMPLETED"].map(f => (
                  <button key={f} onClick={() => setFilter(f)}
                    className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all"
                    style={{ 
                      background: filter === f ? "var(--color-accent)" : "transparent", 
                      color: filter === f ? "#FFFFFF" : colors.textMuted, 
                      border: `1px solid ${filter === f ? "var(--color-accent)" : colors.border}` 
                    }}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            {loading ? (
              <div className="flex justify-center py-16"><Loader size={32} className="animate-spin" style={{ color: "var(--color-accent)" }} /></div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16" style={cardStyle}>
                <Calendar size={48} className="mx-auto mb-4 opacity-20" style={{ color: colors.text }} />
                <h3 className="text-lg font-bold mb-1" style={{ color: colors.text }}>No bookings found</h3>
                <p className="text-sm" style={{ color: colors.textMuted }}>You don't have any {filter !== "ALL" ? filter.toLowerCase() : ""} bookings yet.</p>
                <button onClick={() => navigate("/client/location")} className="mt-4 px-6 py-2 rounded-lg text-sm font-bold text-white transition-all" style={{ background: "var(--color-accent)", boxShadow: "0 4px 12px rgba(227,0,15,0.2)" }}>
                  Find Gyms
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map(booking => {
                  const st = statusStyle[booking.status] || statusStyle.PENDING;
                  return (
                    <div key={booking._id} className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1" style={{ ...cardStyle, boxShadow: isDark ? "0 4px 20px rgba(0,0,0,0.25)" : "0 4px 20px rgba(15,23,42,0.08)" }}>
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <h3 className="text-lg font-bold truncate" style={{ color: colors.text }}>
                              {booking.serviceId?.name || "Session"}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                              style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                              {st.label}
                            </span>
                          </div>
                          <p className="text-sm font-medium mb-3 flex items-center gap-1.5" style={{ color: colors.textMuted }}>
                            {booking.gymId?.name || "Gym"}
                            {booking.paymentStatus === "PAID" && <span className="px-1.5 py-0.5 rounded bg-green-500/10 text-green-500 text-[10px] border border-green-500/20 font-bold ml-2">PAID</span>}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-xs font-medium" style={{ color: colors.textMuted }}>
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)" }}>
                              <Calendar size={14} />
                              {booking.slotId?.date ? new Date(booking.slotId.date).toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' }) : "—"}
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)" }}>
                              <Clock size={14} />
                              {booking.slotId?.startTime || "—"}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start flex-shrink-0 gap-3 border-t sm:border-t-0 pt-4 sm:pt-0 border-dashed" style={{ borderColor: colors.border }}>
                          <div className="text-right">
                            <div className="text-xl font-black" style={{ color: colors.text }}>
                              {booking.totalPrice || 0} DT
                            </div>
                          </div>
                          {(booking.status === "CONFIRMED" || booking.status === "PENDING") && (
                            <button 
                              onClick={() => booking.paymentStatus === "PAID" ? alert("Paid bookings cannot be cancelled directly. Please contact support.") : handleCancel(booking._id)} 
                              disabled={cancelling === booking._id}
                              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                              style={{ 
                                background: booking.paymentStatus === "PAID" ? (isDark ? "#222" : "#F1F5F9") : "var(--color-accent-subtle)", 
                                color: booking.paymentStatus === "PAID" ? colors.textMuted : "var(--color-accent)",
                                cursor: booking.paymentStatus === "PAID" ? "not-allowed" : "pointer",
                                opacity: booking.paymentStatus === "PAID" ? 0.6 : 1
                              }}
                              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"}
                              onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
                              {cancelling === booking._id ? <Loader size={14} className="animate-spin" /> : <XCircle size={14} />}
                              Cancel Booking
                            </button>
                          )}
                          {booking.status === "COMPLETED" && (
                            <span className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl" style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E" }}>
                              <CheckCircle size={14} /> Session Done
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}