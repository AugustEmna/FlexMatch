import { useState, useEffect } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import { Download, TrendingUp, Sparkles, Loader, Clock, X } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { useTheme } from "../contexts/ThemeContext";
import { bookingsAPI, gymsAPI, assistAPI } from "../services/api";

const REPORTS_BG = "https://images.unsplash.com/photo-1770698693897-ee89c1f7aea2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRpYyUyMHBlcmZvcm1hbmNlJTIwdHJhY2slMjBzdGFkaXVtJTIwZGFyayUyMG5pZ2h0fGVufDF8fHx8MTc3MTcwNTk0NHww&ixlib=rb-4.1.0&q=80&w=1080";
const PAYMENT_COLORS = { STRIPE: "var(--color-accent)", CASH: "var(--color-text-secondary)", PAYPAL: "var(--color-border-strong)" };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2" style={{ background: "var(--color-bg-elevated)", border: "1px solid var(--color-border-default)" }}>
      <p className="text-xs mb-1" style={{ color: "var(--color-text-secondary)" }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-xs font-medium" style={{ color: p.color }}>
          {p.name}: {typeof p.value === "number" ? `${p.value.toLocaleString()} DT` : p.value}
        </p>
      ))}
    </div>
  );
};

export function Reports() {
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState("revenue");
  const [dateRange, setDateRange] = useState("last30");
  const [loading, setLoading] = useState(true);

  const [gymId, setGymId] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [peakHoursData, setPeakHoursData] = useState([]);
  const [serviceBreakdown, setServiceBreakdown] = useState([]);
  const [paymentMethodData, setPaymentMethodData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => { fetchAllData(); }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);

      // Gym
      const gymRes = await gymsAPI.getMyGym();
      const gym = gymRes.gym || gymRes;
      if (gym?._id) setGymId(gym._id);

      // Bookings
      const bookingsRes = await bookingsAPI.getGymBookings();
      const allBookings = Array.isArray(bookingsRes) ? bookingsRes : bookingsRes.bookings || [];
      setBookings(allBookings);

      // Revenue
      const paid = allBookings.filter(b => b.paymentStatus === "PAID");
      const total = paid.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
      setTotalRevenue(total);

      // Service breakdown
      const serviceMap = {};
      allBookings.forEach(b => {
        const name = b.serviceId?.name || "Unknown";
        if (!serviceMap[name]) serviceMap[name] = { name, bookings: 0, revenue: 0 };
        serviceMap[name].bookings += 1;
        if (b.paymentStatus === "PAID") serviceMap[name].revenue += b.totalPrice || 0;
      });
      const breakdown = Object.values(serviceMap).map(s => ({
        ...s, percentage: total > 0 ? ((s.revenue / total) * 100).toFixed(1) : 0,
      })).sort((a, b) => b.revenue - a.revenue);
      setServiceBreakdown(breakdown);

      // Payment methods
      const methodMap = {};
      paid.forEach(b => {
        const method = b.paymentMethod || "CASH";
        methodMap[method] = (methodMap[method] || 0) + 1;
      });
      const methodData = Object.entries(methodMap).map(([name, value]) => ({
        name, value, color: PAYMENT_COLORS[name] || "#666666",
      }));
      setPaymentMethodData(methodData.length > 0 ? methodData : [{ name: "CASH", value: 100, color: "var(--color-text-secondary)" }]);

      // Predictive data
      if (gym?._id) {
        try {
          const forecastRes = await assistAPI.getRevenueForecast(gym._id, 30);
          const forecast = forecastRes?.data ?? forecastRes ?? {};
          const history = forecast.monthly_history || [];
          const chartData = history.slice(-6).map(h => ({ month: h.month, actual: Math.round(h.y), forecast: null }));
          if (forecast.daily_forecast?.length > 0) {
            chartData.push({ month: "Next 30d", actual: null, forecast: Math.round(forecast.total_predicted_revenue) });
          }
          setForecastData(chartData);
        } catch { console.log("Forecast not available"); }

        try {
          const peakRes = await assistAPI.getPeakHours(gym._id);
          const hourly = (peakRes?.data ?? peakRes)?.hourly_data || [];
          const grouped = [
            { hour: "6AM-9AM", revenue: 0 }, { hour: "9AM-12PM", revenue: 0 },
            { hour: "12PM-3PM", revenue: 0 }, { hour: "3PM-6PM", revenue: 0 },
            { hour: "6PM-8PM", revenue: 0 }, { hour: "8PM-10PM", revenue: 0 },
          ];
          hourly.forEach(h => {
            const hr = h.hour; const val = Math.round(h.avg_occupancy * 100);
            if (hr >= 6 && hr < 9) grouped[0].revenue += val;
            else if (hr >= 9 && hr < 12) grouped[1].revenue += val;
            else if (hr >= 12 && hr < 15) grouped[2].revenue += val;
            else if (hr >= 15 && hr < 18) grouped[3].revenue += val;
            else if (hr >= 18 && hr < 20) grouped[4].revenue += val;
            else if (hr >= 20 && hr < 22) grouped[5].revenue += val;
          });
          setPeakHoursData(grouped);
        } catch { console.log("Peak hours data not available"); }
      }
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const bestService = serviceBreakdown[0];
  const confirmedCount = bookings.filter(b => b.status === "CONFIRMED" || b.status === "COMPLETED").length;
  const cancelledCount = bookings.filter(b => b.status === "CANCELLED").length;

  const cardStyle = {
    background: isDark ? "rgba(23,23,23,0.9)" : "rgba(255,255,255,0.96)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(8px)",
    boxShadow: "var(--elevation-1)",
  };

  const handleExport = () => {
    const data = { exportedAt: new Date().toLocaleString(), totalRevenue, totalBookings: bookings.length, confirmedBookings: confirmedCount, cancelledBookings: cancelledCount, serviceBreakdown };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `flexmatch-report-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: colors.bg }}>
      <Loader size={32} className="animate-spin" style={{ color: "var(--color-accent)" }} />
    </div>
  );

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={REPORTS_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.15) saturate(0.5)" : "brightness(0.72) saturate(0.75)" }} />
        <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.62)" : "rgba(255,255,255,0.8)" }} />
      </div>

      <Sidebar role="owner" isOpen={true} />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10" style={{ marginLeft: window.innerWidth >= 768 ? "240px" : "0" }}>
        <header className="flex items-center justify-between px-5 border-b flex-shrink-0"
          style={{ height: 56, background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Reports & Analytics</h1>
            <p className="text-sm mt-0.5" style={{ color: colors.textMuted }}>Advanced operational insights for your gym</p>
          </div>
          <select value={dateRange} onChange={e => setDateRange(e.target.value)}
            className="ds-input-md pl-4 pr-10 rounded-lg text-sm outline-none cursor-pointer"
            style={{ background: isDark ? "#1A1A1A" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }}>
            <option value="last7">Last 7 Days</option>
            <option value="last30">Last 30 Days</option>
            <option value="last3months">Last 3 Months</option>
          </select>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Tabs */}
          <div className="flex items-center gap-6 border-b" style={{ borderColor: colors.border }}>
            {[{ key: "revenue", label: "Revenue" }, { key: "bookings", label: "Bookings" }, { key: "insights", label: "Insights" }].map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className="relative pb-3 text-sm font-medium transition-all"
                style={{ color: activeTab === tab.key ? "var(--color-accent)" : colors.textMuted }}>
                {tab.label}
                {activeTab === tab.key && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "var(--color-accent)" }} />}
              </button>
            ))}
          </div>

          {/* KPI Cards — always visible */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Total Revenue</span>
              <div className="text-3xl font-bold mt-2" style={{ color: "var(--color-accent)" }}>{totalRevenue.toLocaleString()} DT</div>
              <div className="text-xs mt-1" style={{ color: colors.textMuted }}>From paid bookings</div>
            </div>
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Total Bookings</span>
              <div className="text-3xl font-bold mt-2 flex items-center gap-2" style={{ color: colors.text }}>
                {bookings.length} <TrendingUp size={24} style={{ color: "var(--color-success)" }} />
              </div>
              <div className="text-xs mt-1" style={{ color: colors.textMuted }}>{confirmedCount} confirmed · {cancelledCount} cancelled</div>
            </div>
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Best Performing</span>
              <div className="text-xl font-bold mt-2" style={{ color: colors.text }}>{bestService?.name || "No data"}</div>
              {bestService && (
                <div className="inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium" style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)" }}>
                  {bestService.revenue.toLocaleString()} DT
                </div>
              )}
            </div>
          </div>

          {/* ── REVENUE TAB ── */}
          {activeTab === "revenue" && (
            <div className="space-y-6">
              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-semibold" style={{ color: colors.text }}>Revenue History & Forecast</h3>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                    <Sparkles size={10} /> Forecast
                  </div>
                </div>
                {forecastData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={forecastData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                      <XAxis dataKey="month" tick={{ fill: colors.textMuted, fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: colors.textMuted, fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ color: colors.textMuted, fontSize: "12px" }} />
                      <Line type="monotone" dataKey="actual" name="Actual Revenue" stroke="var(--color-accent)" strokeWidth={3} dot={{ fill: "var(--color-accent)", r: 5 }} connectNulls={false} />
                      <Line type="monotone" dataKey="forecast" name="Forecasted" stroke="var(--color-accent)" strokeWidth={2} strokeDasharray="6 4" dot={{ fill: "rgba(220,38,38,0.45)", r: 4 }} opacity={0.6} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center" style={{ color: colors.textMuted }}>Not enough data for forecast yet</div>
                )}
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Revenue Breakdown by Service</h3>
                {serviceBreakdown.length === 0 ? (
                  <p className="text-sm text-center py-6" style={{ color: colors.textMuted }}>No booking data yet</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                          {["Service Name", "Bookings", "Revenue (DT)", "% of Total"].map(h => (
                            <th key={h} className="pb-3 text-left text-xs font-medium" style={{ color: colors.textMuted }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {serviceBreakdown.map((s, i) => (
                          <tr key={s.name} style={{ background: i % 2 === 0 ? "transparent" : isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)" }}>
                            <td className="py-3 pr-3 font-medium" style={{ color: colors.text }}>{s.name}</td>
                            <td className="py-3 pr-3" style={{ color: colors.textMuted }}>{s.bookings}</td>
                            <td className="py-3 pr-3 font-semibold" style={{ color: colors.text }}>{s.revenue.toLocaleString()} DT</td>
                            <td className="py-3" style={{ color: "var(--color-accent)" }}>{s.percentage}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="font-semibold" style={{ color: colors.text }}>Peak Hours</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                      <Sparkles size={10} /> Predictive
                    </div>
                  </div>
                  {peakHoursData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={peakHoursData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                        <XAxis dataKey="hour" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="revenue" name="Occupancy %" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-40 flex items-center justify-center" style={{ color: colors.textMuted }}>Predictive insights module not connected</div>
                  )}
                </div>

                <div className="p-5 rounded-xl" style={cardStyle}>
                  <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Payment Methods</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={paymentMethodData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={5} dataKey="value">
                        {paymentMethodData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                      </Pie>
                      <Tooltip content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        return <div className="rounded-lg px-3 py-2" style={{ background: "var(--color-bg-elevated)", border: "1px solid var(--color-border-default)" }}><p className="text-xs font-medium" style={{ color: "var(--color-text-primary)" }}>{payload[0].name}: {payload[0].value}</p></div>;
                      }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex items-center justify-center gap-4 mt-2">
                    {paymentMethodData.map(m => (
                      <div key={m.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ background: m.color }} />
                        <span className="text-xs" style={{ color: colors.textMuted }}>{m.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-5 rounded-xl" style={cardStyle}>
                <div>
                  <h3 className="font-semibold" style={{ color: colors.text }}>Export Report</h3>
                  <p className="text-xs mt-1" style={{ color: colors.textMuted }}>Download this report as JSON</p>
                </div>
                <button onClick={handleExport}
                  className="ds-btn-md text-sm font-medium flex items-center gap-2 transition-all"
                  style={{ background: "var(--color-accent)", color: "#FFFFFF" }}
                  onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
                  onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
                  <Download size={16} /> Export
                </button>
              </div>
            </div>
          )}

          {/* ── BOOKINGS TAB ── */}
          {activeTab === "bookings" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total",     value: bookings.length,                                              color: colors.text },
                  { label: "Confirmed", value: confirmedCount,                                               color: "var(--color-success)" },
                  { label: "Cancelled", value: cancelledCount,                                               color: "var(--color-accent)" },
                  { label: "Pending",   value: bookings.filter(b => b.status === "PENDING").length,          color: "var(--color-warning)" },
                ].map(stat => (
                  <div key={stat.label} className="p-5 rounded-xl text-center" style={cardStyle}>
                    <div className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
                    <div className="text-xs mt-1" style={{ color: colors.textMuted }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: colors.text }}>
                  All Bookings <span className="text-xs font-normal ml-2" style={{ color: colors.textMuted }}>({bookings.length} total)</span>
                </h3>
                {bookings.length === 0 ? (
                  <p className="text-sm text-center py-8" style={{ color: colors.textMuted }}>No bookings yet</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                          {["Client", "Service", "Date", "Amount", "Payment", "Status"].map(h => (
                            <th key={h} className="pb-3 text-left text-xs font-medium" style={{ color: colors.textMuted }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.slice(0, 20).map((b, i) => {
                          const statusColors = { CONFIRMED: "var(--color-success)", COMPLETED: "#6366F1", CANCELLED: "var(--color-accent)", PENDING: "var(--color-warning)" };
                          return (
                            <tr key={b._id} style={{ background: i % 2 === 0 ? "transparent" : isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)" }}>
                              <td className="py-2.5 pr-3 text-xs font-medium" style={{ color: colors.text }}>{b.clientId?.firstName || "Client"} {b.clientId?.lastName || ""}</td>
                              <td className="py-2.5 pr-3 text-xs" style={{ color: colors.textMuted }}>{b.serviceId?.name || "—"}</td>
                              <td className="py-2.5 pr-3 text-xs" style={{ color: colors.textMuted }}>{b.slotId?.date ? new Date(b.slotId.date).toLocaleDateString() : "—"}</td>
                              <td className="py-2.5 pr-3 text-xs font-medium" style={{ color: colors.text }}>{b.totalPrice || 0} DT</td>
                              <td className="py-2.5 pr-3">
                                <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: b.paymentStatus === "PAID" ? "rgba(34,197,94,0.1)" : "rgba(250,204,21,0.1)", color: b.paymentStatus === "PAID" ? "var(--color-success)" : "var(--color-warning)" }}>
                                  {b.paymentStatus || "UNPAID"}
                                </span>
                              </td>
                              <td className="py-2.5">
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ color: statusColors[b.status] || colors.textMuted }}>{b.status}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {bookings.length > 20 && <p className="text-xs text-center mt-4" style={{ color: colors.textMuted }}>Showing 20 of {bookings.length} bookings</p>}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── INSIGHTS TAB ── */}
          {activeTab === "insights" && (
            <div className="space-y-6">
              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={18} style={{ color: "var(--color-accent)" }} />
                  <h3 className="font-semibold" style={{ color: colors.text }}>Insights Summary</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { label: "Best Time to Open", value: peakHoursData.length > 0 ? peakHoursData.reduce((a, b) => a.revenue > b.revenue ? a : b).hour : "Not enough data", icon: <Clock size={18} /> },
                    { label: "Top Service",        value: serviceBreakdown[0]?.name || "Not enough data", icon: <Sparkles size={18} /> },
                    { label: "Cancellation Rate",  value: bookings.length > 0 ? `${((cancelledCount / bookings.length) * 100).toFixed(1)}%` : "0%", icon: <X size={18} /> },
                    { label: "Revenue Forecast",   value: forecastData.find(d => d.forecast) ? `${forecastData.find(d => d.forecast).forecast.toLocaleString()} DT` : "Not enough data", icon: <TrendingUp size={18} /> },
                  ].map(insight => (
                    <div key={insight.label} className="p-4 rounded-xl flex items-center gap-4"
                      style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent-muted)" }}>
                      <div className="text-2xl">{insight.icon}</div>
                      <div>
                        <div className="text-xs" style={{ color: colors.textMuted }}>{insight.label}</div>
                        <div className="font-bold mt-0.5" style={{ color: colors.text }}>{insight.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-semibold" style={{ color: colors.text }}>Peak Hours Analysis</h3>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                    <Sparkles size={10} /> Predictive
                  </div>
                </div>
                {peakHoursData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={peakHoursData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                      <XAxis dataKey="hour" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="revenue" name="Occupancy %" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center flex-col gap-2" style={{ color: colors.textMuted }}>
                    <Sparkles size={24} style={{ opacity: 0.3 }} />
                    <p className="text-sm">Predictive insights module not connected or no data</p>
                  </div>
                )}
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-semibold" style={{ color: colors.text }}>Revenue Forecast</h3>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                    <Sparkles size={10} /> Predictive Forecast
                  </div>
                </div>
                {forecastData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={forecastData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                      <XAxis dataKey="month" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="actual" name="Actual (DT)" stroke="var(--color-accent)" strokeWidth={2.5} dot={{ fill: "var(--color-accent)", r: 4 }} connectNulls={false} />
                      <Line type="monotone" dataKey="forecast" name="Forecast (DT)" stroke="rgba(220,38,38,0.45)" strokeWidth={2} strokeDasharray="6 4" dot={{ fill: "rgba(220,38,38,0.45)", r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center" style={{ color: colors.textMuted }}>Not enough data for forecast yet</div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
