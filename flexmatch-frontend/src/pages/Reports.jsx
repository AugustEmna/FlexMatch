import { useState, useEffect } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import { ChevronDown, TrendingUp, ArrowUp, ArrowDown, Download, Mail, Sparkles, Loader } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { AIChat } from "../components/AIChat";
import { useTheme } from "../contexts/ThemeContext";
import { bookingsAPI, gymsAPI, aiAPI } from "../services/api";

const REPORTS_BG = "https://images.unsplash.com/photo-1770698693897-ee89c1f7aea2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRpYyUyMHBlcmZvcm1hbmNlJTIwdHJhY2slMjBzdGFkaXVtJTIwZGFyayUyMG5pZ2h0fGVufDF8fHx8MTc3MTcwNTk0NHww&ixlib=rb-4.1.0&q=80&w=1080";

const PAYMENT_COLORS = { STRIPE: "#E3000F", CASH: "#666666", PAYPAL: "#AAAAAA" };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2" style={{ background: "#222222", border: "1px solid #2E2E2E" }}>
      <p className="text-xs mb-1" style={{ color: "#A0A0A0" }}>{label}</p>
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

  // Real data states
  const [gymId, setGymId] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [peakHoursData, setPeakHoursData] = useState([]);
  const [serviceBreakdown, setServiceBreakdown] = useState([]);
  const [paymentMethodData, setPaymentMethodData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [monthlyHistory, setMonthlyHistory] = useState([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);

      // Get gym
      const gymRes = await gymsAPI.getMyGym();
      const gym = gymRes.gym;
      setGymId(gym._id);

      // Get bookings
      const bookingsRes = await bookingsAPI.getGymBookings();
      const allBookings = bookingsRes.bookings || [];
      setBookings(allBookings);

      // Calculate total revenue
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
        ...s,
        percentage: total > 0 ? ((s.revenue / total) * 100).toFixed(1) : 0
      })).sort((a, b) => b.revenue - a.revenue);
      setServiceBreakdown(breakdown);

      // Payment methods
      const methodMap = {};
      paid.forEach(b => {
        const method = b.paymentMethod || "CASH";
        methodMap[method] = (methodMap[method] || 0) + 1;
      });
      const methodData = Object.entries(methodMap).map(([name, value]) => ({
        name, value, color: PAYMENT_COLORS[name] || "#666666"
      }));
      setPaymentMethodData(methodData.length > 0 ? methodData : [
        { name: "CASH", value: 100, color: "#666666" }
      ]);

      // AI data
      try {
        const forecastRes = await aiAPI.getRevenueForecast(gym._id, 30);
        const history = forecastRes.monthly_history || [];
        const forecast = forecastRes.daily_forecast || [];

        // Combine history + forecast for chart
        const chartData = history.slice(-6).map(h => ({
          month: h.month,
          actual: Math.round(h.y),
          forecast: null,
        }));
        if (forecast.length > 0) {
          chartData.push({
            month: "Next 30d",
            actual: null,
            forecast: Math.round(forecastRes.total_predicted_revenue),
          });
        }
        setForecastData(chartData);
        setMonthlyHistory(history);
      } catch (e) {
        console.log("AI forecast not available");
      }

      try {
        const peakRes = await aiAPI.getPeakHours(gym._id);
        const hourly = peakRes.hourly_data || [];
        const grouped = [
          { hour: "6AM-9AM", revenue: 0 },
          { hour: "9AM-12PM", revenue: 0 },
          { hour: "12PM-3PM", revenue: 0 },
          { hour: "3PM-6PM", revenue: 0 },
          { hour: "6PM-8PM", revenue: 0 },
          { hour: "8PM-10PM", revenue: 0 },
        ];
        hourly.forEach(h => {
          const hr = h.hour;
          const val = Math.round(h.avg_occupancy * 100);
          if (hr >= 6 && hr < 9) grouped[0].revenue += val;
          else if (hr >= 9 && hr < 12) grouped[1].revenue += val;
          else if (hr >= 12 && hr < 15) grouped[2].revenue += val;
          else if (hr >= 15 && hr < 18) grouped[3].revenue += val;
          else if (hr >= 18 && hr < 20) grouped[4].revenue += val;
          else if (hr >= 20 && hr < 22) grouped[5].revenue += val;
        });
        setPeakHoursData(grouped);
      } catch (e) {
        console.log("AI peak hours not available");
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
    background: isDark ? "rgba(26,26,26,0.88)" : "rgba(255,255,255,0.92)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(8px)",
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: colors.bg }}>
      <Loader size={32} className="animate-spin" style={{ color: "#E3000F" }} />
    </div>
  );

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={REPORTS_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.15) saturate(0.5)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0"
          style={{ background: isDark ? "rgba(10,10,10,0.62)" : "rgba(240,242,245,0.55)" }} />
      </div>

      <Sidebar role="owner" />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <header className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Reports & Analytics</h1>
            <p className="text-sm mt-0.5" style={{ color: colors.textMuted }}>AI-powered insights for your gym</p>
          </div>
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}
            className="pl-4 pr-10 py-2 rounded-lg text-sm outline-none cursor-pointer"
            style={{ background: "#1A1A1A", border: "1px solid #2E2E2E", color: "#FFFFFF" }}>
            <option value="last7">Last 7 Days</option>
            <option value="last30">Last 30 Days</option>
            <option value="last3months">Last 3 Months</option>
          </select>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Tabs */}
          <div className="flex items-center gap-6 border-b" style={{ borderColor: "#2E2E2E" }}>
            {[
              { key: "revenue", label: "Revenue" },
              { key: "bookings", label: "Bookings" },
              { key: "ai", label: "✦ AI Insights" },
            ].map((tab) => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className="relative pb-3 text-sm font-medium transition-all"
                style={{ color: activeTab === tab.key ? "#E3000F" : "#A0A0A0" }}>
                {tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "#E3000F" }} />
                )}
              </button>
            ))}
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Total Revenue</span>
              <div className="text-3xl font-bold mt-2" style={{ color: "#E3000F" }}>
                {totalRevenue.toLocaleString()} DT
              </div>
              <div className="text-xs mt-1" style={{ color: colors.textMuted }}>From paid bookings</div>
            </div>
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Total Bookings</span>
              <div className="text-3xl font-bold mt-2 flex items-center gap-2" style={{ color: colors.text }}>
                {bookings.length}
                <TrendingUp size={24} style={{ color: "#22C55E" }} />
              </div>
              <div className="text-xs mt-1" style={{ color: colors.textMuted }}>
                {confirmedCount} confirmed · {cancelledCount} cancelled
              </div>
            </div>
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Best Performing</span>
              <div className="text-xl font-bold mt-2" style={{ color: colors.text }}>
                {bestService?.name || "No data"}
              </div>
              {bestService && (
                <div className="inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}>
                  {bestService.revenue.toLocaleString()} DT
                </div>
              )}
            </div>
          </div>

          {/* Revenue Forecast Chart */}
          <div className="p-5 rounded-xl" style={cardStyle}>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="font-semibold" style={{ color: colors.text }}>Revenue History & Forecast</h3>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                <Sparkles size={10} /> AI Forecast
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
                  <Line type="monotone" dataKey="actual" name="Actual Revenue" stroke="#E3000F" strokeWidth={3}
                    dot={{ fill: "#E3000F", r: 5 }} connectNulls={false} />
                  <Line type="monotone" dataKey="forecast" name="AI Forecasted" stroke="#E3000F" strokeWidth={2}
                    strokeDasharray="6 4" dot={{ fill: "#E3000F66", r: 4 }} opacity={0.6} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center" style={{ color: colors.textMuted }}>
                Not enough data for forecast yet
              </div>
            )}
          </div>

          {/* Service Breakdown Table */}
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
                      <tr key={s.name}
                        style={{ background: i % 2 === 0 ? "transparent" : isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)" }}>
                        <td className="py-3 pr-3 font-medium" style={{ color: colors.text }}>{s.name}</td>
                        <td className="py-3 pr-3" style={{ color: colors.textMuted }}>{s.bookings}</td>
                        <td className="py-3 pr-3 font-semibold" style={{ color: colors.text }}>{s.revenue.toLocaleString()} DT</td>
                        <td className="py-3" style={{ color: "#E3000F" }}>{s.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Peak Hours + Payment Methods */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold" style={{ color: colors.text }}>Peak Hours</h3>
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                  <Sparkles size={10} /> AI
                </div>
              </div>
              {peakHoursData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={peakHoursData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                    <XAxis dataKey="hour" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="revenue" name="Occupancy %" fill="#E3000F" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center" style={{ color: colors.textMuted }}>
                  AI module not connected
                </div>
              )}
            </div>

            <div className="p-5 rounded-xl" style={cardStyle}>
              <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Payment Methods</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={paymentMethodData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                    paddingAngle={5} dataKey="value">
                    {paymentMethodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div className="rounded-lg px-3 py-2" style={{ background: "#222222", border: "1px solid #2E2E2E" }}>
                        <p className="text-xs font-medium" style={{ color: "#FFFFFF" }}>
                          {payload[0].name}: {payload[0].value}
                        </p>
                      </div>
                    );
                  }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-4 mt-2">
                {paymentMethodData.map(method => (
                  <div key={method.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: method.color }} />
                    <span className="text-xs" style={{ color: colors.textMuted }}>{method.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Export */}
          <div className="flex items-center justify-between p-5 rounded-xl" style={cardStyle}>
            <div>
              <h3 className="font-semibold" style={{ color: colors.text }}>Export Report</h3>
              <p className="text-xs mt-1" style={{ color: colors.textMuted }}>Download or email this report</p>
            </div>
            <div className="flex items-center gap-3">
              <select className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
                style={{ background: isDark ? "#222222" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }}>
                <option>PDF</option>
                <option>Excel</option>
                <option>CSV</option>
              </select>
              <button className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                style={{ background: "#E3000F", color: "#FFFFFF" }}>
                <Download size={16} /> Export
              </button>
              <button className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border"
                style={{ color: colors.text, borderColor: colors.border }}>
                <Mail size={16} /> Email
              </button>
            </div>
          </div>
        </main>
      </div>
      <AIChat />
    </div>
  );
}