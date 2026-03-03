import { useState } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import {
  Search,
  ChevronDown,
  Bell,
  TrendingUp,
  ArrowUp,
  Download,
  Mail,
  Sparkles,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { AIChat } from "../components/AIChat";
import { useTheme } from "../contexts/ThemeContext";

const REPORTS_BG =
  "https://images.unsplash.com/photo-1770698693897-ee89c1f7aea2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRpYyUyMHBlcmZvcm1hbmNlJTIwdHJhY2slMjBzdGFkaXVtJTIwZGFyayUyMG5pZ2h0fGVufDF8fHx8MTc3MTcwNTk0NHww&ixlib=rb-4.1.0&q=80&w=1080";

const revenueData = [
  { month: "Jan", actual: 8200, forecast: 8500 },
  { month: "Feb", actual: 9100, forecast: 9300 },
  { month: "Mar", actual: 8700, forecast: 9000 },
  { month: "Apr", actual: 10200, forecast: 10500 },
  { month: "May", actual: 11500, forecast: 11800 },
  { month: "Jun", actual: 10800, forecast: 11200 },
  { month: "Jul", actual: 12100, forecast: 12500 },
  { month: "Aug", actual: null, forecast: 13100 },
];

const serviceBreakdown = [
  { name: "CrossFit", bookings: 87, revenue: 8200, percentage: 21.3 },
  { name: "Yoga", bookings: 124, revenue: 5580, percentage: 14.5 },
  { name: "Personal Training", bookings: 45, revenue: 10800, percentage: 28.1 },
  { name: "Boxing", bookings: 62, revenue: 6820, percentage: 17.7 },
  { name: "Swimming", bookings: 53, revenue: 4250, percentage: 11.1 },
  { name: "Spinning", bookings: 34, revenue: 2800, percentage: 7.3 },
];

const paymentMethodData = [
  { name: "Stripe", value: 45, color: "#E3000F" },
  { name: "Cash", value: 30, color: "#666666" },
  { name: "PayPal", value: 25, color: "#AAAAAA" },
];

const peakHoursData = [
  { hour: "6AM-9AM", revenue: 4200 },
  { hour: "9AM-12PM", revenue: 2800 },
  { hour: "12PM-3PM", revenue: 1900 },
  { hour: "3PM-6PM", revenue: 3400 },
  { hour: "6PM-8PM", revenue: 6100 },
  { hour: "8PM-10PM", revenue: 3200 },
];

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
  const [notifOpen, setNotifOpen] = useState(false);

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.88)" : "rgba(255,255,255,0.92)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(8px)",
  };

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img
          src={REPORTS_BG}
          alt=""
          className="w-full h-full object-cover"
          style={{
            filter: isDark
              ? "brightness(0.15) saturate(0.5)"
              : "brightness(0.5) saturate(0.85)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? "rgba(10,10,10,0.62)"
              : "rgba(240,242,245,0.55)",
          }}
        />
      </div>

      <Sidebar role="owner" />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Top bar */}
        <header
          className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{
            background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)",
            borderColor: colors.border,
            backdropFilter: "blur(12px)",
          }}
        >
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Reports</h1>
            <div className="flex items-center gap-2 text-sm mt-0.5" style={{ color: colors.textMuted }}>
              <span>Dashboard</span>
              <ChevronDown size={12} className="rotate-[-90deg]" />
              <span style={{ color: "#E3000F" }}>Reports</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="pl-4 pr-10 py-2 rounded-lg text-sm outline-none cursor-pointer appearance-none"
                style={{ background: "#1A1A1A", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
              >
                <option value="last7">Last 7 Days</option>
                <option value="last30">Last 30 Days</option>
                <option value="last3months">Last 3 Months</option>
                <option value="custom">Custom Range</option>
              </select>
              <ChevronDown
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "#A0A0A0" }}
              />
            </div>
            <button
              className="relative w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}
              onClick={() => setNotifOpen(!notifOpen)}
            >
              <Bell size={16} style={{ color: "#A0A0A0" }} />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: "#E3000F" }} />
            </button>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer"
              style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: "#E3000F" }}
              >
                K
              </div>
              <span className="text-sm text-white hidden md:block">Karim B.</span>
              <ChevronDown size={14} style={{ color: "#A0A0A0" }} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Report Type Tabs */}
          <div className="flex items-center gap-6 border-b" style={{ borderColor: "#2E2E2E" }}>
            {[
              { key: "revenue", label: "Revenue" },
              { key: "bookings", label: "Bookings" },
              { key: "clients", label: "Clients" },
              { key: "ai", label: "AI Insights" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="relative pb-3 text-sm font-medium transition-all"
                style={{ color: activeTab === tab.key ? "#E3000F" : "#A0A0A0" }}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "#E3000F" }} />
                )}
              </button>
            ))}
          </div>

          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Total Revenue</span>
              <div className="text-3xl font-bold mt-2" style={{ color: "#E3000F" }}>38,450 DT</div>
              <div className="text-xs mt-1" style={{ color: colors.textMuted }}>This period</div>
            </div>
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Growth Rate</span>
              <div className="text-3xl font-bold mt-2 flex items-center gap-2" style={{ color: colors.text }}>
                +12.3%
                <ArrowUp size={24} style={{ color: "#22C55E" }} />
              </div>
              <div className="text-xs mt-1" style={{ color: "#22C55E" }}>vs last period</div>
            </div>
            <div className="p-5 rounded-xl" style={cardStyle}>
              <span className="text-sm" style={{ color: colors.textMuted }}>Best Performing</span>
              <div className="text-xl font-bold mt-2" style={{ color: colors.text }}>CrossFit</div>
              <div
                className="inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium"
                style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}
              >
                8,200 DT
              </div>
            </div>
          </div>

          {/* Revenue Chart */}
          <div className="p-5 rounded-xl" style={cardStyle}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold" style={{ color: colors.text }}>Revenue Forecast</h3>
                <div
                  className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
                >
                  <Sparkles size={10} />AI Forecast
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                <XAxis dataKey="month" tick={{ fill: colors.textMuted, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: colors.textMuted, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: colors.textMuted, fontSize: "12px" }} />
                <Line type="monotone" dataKey="actual" name="Actual Revenue" stroke="#E3000F" strokeWidth={3} dot={{ fill: "#E3000F", r: 5 }} connectNulls={false} />
                <Line type="monotone" dataKey="forecast" name="AI Forecasted" stroke="#E3000F" strokeWidth={2} strokeDasharray="6 4" dot={{ fill: "#E3000F66", r: 4 }} opacity={0.6} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Breakdown Table */}
          <div className="p-5 rounded-xl" style={cardStyle}>
            <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Revenue Breakdown by Service</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                    {["Service Name", "Bookings Count", "Revenue (DT)", "% of Total"].map((h) => (
                      <th key={h} className="pb-3 text-left text-xs font-medium" style={{ color: colors.textMuted }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {serviceBreakdown.map((s, i) => (
                    <tr
                      key={s.name}
                      style={{
                        background: i % 2 === 0 ? "transparent" : isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
                      }}
                    >
                      <td className="py-3 pr-3 font-medium" style={{ color: colors.text }}>{s.name}</td>
                      <td className="py-3 pr-3" style={{ color: colors.textMuted }}>{s.bookings}</td>
                      <td className="py-3 pr-3 font-semibold" style={{ color: colors.text }}>{s.revenue.toLocaleString()} DT</td>
                      <td className="py-3" style={{ color: "#E3000F" }}>{s.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Row: Payment Methods + Peak Hours */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Payment Methods Breakdown */}
            <div className="p-5 rounded-xl" style={cardStyle}>
              <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Payment Methods Breakdown</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={paymentMethodData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {paymentMethodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div
                          className="rounded-lg px-3 py-2"
                          style={{ background: colors.tooltipBg, border: `1px solid ${colors.border}` }}
                        >
                          <p className="text-xs font-medium" style={{ color: colors.text }}>
                            {payload[0].name}: {payload[0].value}%
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-4 mt-4">
                {paymentMethodData.map((method) => (
                  <div key={method.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: method.color }} />
                    <span className="text-xs" style={{ color: colors.textMuted }}>
                      {method.name} {method.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Peak Revenue Hours */}
            <div className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold" style={{ color: colors.text }}>Peak Revenue Hours</h3>
                <div
                  className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
                >
                  <Sparkles size={10} />AI
                </div>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={peakHoursData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                  <XAxis dataKey="hour" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="revenue" name="Revenue (DT)" fill="#E3000F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Export Section */}
          <div className="flex items-center justify-between p-5 rounded-xl" style={cardStyle}>
            <div>
              <h3 className="font-semibold" style={{ color: colors.text }}>Export Report</h3>
              <p className="text-xs mt-1" style={{ color: colors.textMuted }}>Download or email this report</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
                style={{
                  background: isDark ? "#222222" : "#F0F2F5",
                  border: `1px solid ${colors.border}`,
                  color: colors.text,
                }}
              >
                <option>PDF</option>
                <option>Excel</option>
                <option>CSV</option>
              </select>
              <button
                className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:scale-105 transition-transform"
                style={{ background: "#E3000F", color: "#FFFFFF" }}
              >
                <Download size={16} />Export Report
              </button>
              <button
                className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border hover:scale-105 transition-transform"
                style={{ color: colors.text, borderColor: colors.border }}
              >
                <Mail size={16} />Email Report
              </button>
            </div>
          </div>
        </main>
      </div>

      <AIChat />
    </div>
  );
}