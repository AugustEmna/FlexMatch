import { useState } from "react";
import { Sparkles, TrendingUp, Users, Calendar, DollarSign, Bell, Search, ChevronDown } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { AIChat } from "../components/AIChat.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";

const OWNER_BG = "https://images.unsplash.com/photo-1693214674451-2111f7690877?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXJrJTIwZ3ltJTIwaW50ZXJpb3IlMjBlcXVpcG1lbnQlMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTU4NzcxNHww&ixlib=rb-4.1.0&q=80&w=1080";

const peakHoursData = [
  { hour: "6AM", clients: 12, predicted: 15 }, { hour: "8AM", clients: 45, predicted: 50 },
  { hour: "10AM", clients: 30, predicted: 28 }, { hour: "12PM", clients: 55, predicted: 58 },
  { hour: "2PM", clients: 22, predicted: 25 }, { hour: "4PM", clients: 38, predicted: 40 },
  { hour: "6PM", clients: 68, predicted: 72 }, { hour: "8PM", clients: 42, predicted: 45 },
  { hour: "10PM", clients: 15, predicted: 18 },
];

const revenueData = [
  { month: "Jan", actual: 8200, forecast: 8500 }, { month: "Feb", actual: 9100, forecast: 9300 },
  { month: "Mar", actual: 8700, forecast: 9000 }, { month: "Apr", actual: 10200, forecast: 10500 },
  { month: "May", actual: 11500, forecast: 11800 }, { month: "Jun", actual: 10800, forecast: 11200 },
  { month: "Jul", actual: null, forecast: 12500 }, { month: "Aug", actual: null, forecast: 13100 },
];

const reservations = [
  { id: "R-001", client: "Karim B.", service: "CrossFit", date: "2025-07-10", time: "18:00", amount: 55, status: "confirmed" },
  { id: "R-002", client: "Sana M.", service: "Yoga", date: "2025-07-10", time: "09:00", amount: 35, status: "confirmed" },
  { id: "R-003", client: "Ahmed T.", service: "Boxing", date: "2025-07-11", time: "17:00", amount: 65, status: "pending" },
  { id: "R-004", client: "Rim K.", service: "Swimming", date: "2025-07-11", time: "10:00", amount: 40, status: "cancelled" },
  { id: "R-005", client: "Youssef A.", service: "Gym Session", date: "2025-07-12", time: "07:00", amount: 25, status: "confirmed" },
  { id: "R-006", client: "Nour B.", service: "Spinning", date: "2025-07-12", time: "19:00", amount: 45, status: "pending" },
];

const statusStyle = {
  confirmed: { bg: "rgba(34,197,94,0.1)", color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  pending: { bg: "rgba(250,204,21,0.1)", color: "#FACC15", border: "rgba(250,204,21,0.3)" },
  cancelled: { bg: "rgba(227,0,15,0.08)", color: "#E3000F", border: "rgba(227,0,15,0.2)" },
};

export function OwnerDashboard() {
  const [notifOpen, setNotifOpen] = useState(false);
  const { colors, isDark } = useTheme();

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

        <header className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0 relative z-10"
          style={{ background: isDark ? "rgba(10,10,10,0.85)" : "rgba(255,255,255,0.9)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Dashboard</h1>
            <p className="text-sm" style={{ color: colors.textMuted }}>EliteSport Center — Tunis</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
              <input placeholder="Search..." className="pl-9 pr-4 py-2 rounded-lg text-sm outline-none w-48"
                style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }} />
            </div>
            <button className="relative w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}
              onClick={() => setNotifOpen(!notifOpen)}>
              <Bell size={16} style={{ color: colors.textMuted }} />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: "#E3000F" }} />
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>K</div>
              <span className="text-sm hidden md:block" style={{ color: colors.text }}>Karim B.</span>
              <ChevronDown size={14} style={{ color: colors.textMuted }} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10">
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { label: "Total Bookings", value: "1,284", icon: <Calendar size={20} />, change: "+12% this month" },
              { label: "Monthly Revenue", value: "10,800 DT", icon: <DollarSign size={20} />, change: "+8.5% vs last month" },
              { label: "Active Clients", value: "342", icon: <Users size={20} />, change: "+23 new this week" },
              { label: "Capacity Now", value: "67%", icon: <TrendingUp size={20} />, change: "68 / 100 slots" },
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

          <div className="grid lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold" style={{ color: colors.text }}>Peak vs Low Hours</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      <Sparkles size={10} />AI Graph
                    </div>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: colors.textMuted }}>Today's client traffic analysis</p>
                </div>
              </div>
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
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold" style={{ color: colors.text }}>Revenue Forecast</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      <Sparkles size={10} />AI Forecast
                    </div>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: colors.textMuted }}>Actual vs AI-predicted revenue (DT)</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                  <XAxis dataKey="month" tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: colors.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine x="Jun" stroke={colors.border} strokeDasharray="4 4" label={{ value: "Today", fill: colors.textMuted, fontSize: 10 }} />
                  <Line type="monotone" dataKey="actual" name="Actual (DT)" stroke="#E3000F" strokeWidth={2.5} dot={{ fill: "#E3000F", r: 4 }} connectNulls={false} />
                  <Line type="monotone" dataKey="forecast" name="AI Forecast (DT)" stroke="#E3000F66" strokeWidth={2} strokeDasharray="6 4" dot={{ fill: "#E3000F66", r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold" style={{ color: colors.text }}>Live Capacity</h3>
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                  <Sparkles size={10} />Live
                </div>
              </div>
              <div className="text-center mb-4">
                <div className="text-4xl font-black" style={{ color: colors.text }}>67%</div>
                <div className="text-sm mt-1" style={{ color: colors.textMuted }}>68 of 100 slots occupied</div>
              </div>
              <div className="h-3 rounded-full overflow-hidden mb-3" style={{ background: colors.border }}>
                <div className="h-full rounded-full" style={{ width: "67%", background: "linear-gradient(to right, #E3000F, #FF4444)" }} />
              </div>
              {[
                { zone: "Main Floor", pct: 75 }, { zone: "Cardio Area", pct: 55 },
                { zone: "Pool", pct: 30 }, { zone: "Boxing Ring", pct: 80 },
              ].map(z => (
                <div key={z.zone} className="flex items-center gap-2 mt-2">
                  <span className="text-xs w-24 flex-shrink-0" style={{ color: colors.textMuted }}>{z.zone}</span>
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: colors.border }}>
                    <div className="h-full rounded-full" style={{ width: `${z.pct}%`, background: z.pct > 70 ? "#E3000F" : "#E3000F99" }} />
                  </div>
                  <span className="text-xs w-8 text-right" style={{ color: colors.textMuted }}>{z.pct}%</span>
                </div>
              ))}
              <div className="mt-4 p-3 rounded-lg text-xs" style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.2)", color: "#E3000F" }}>
                <Sparkles size={11} className="inline mr-1" />
                AI estimates peak at 6 PM: ~90% capacity
              </div>
            </div>

            <div className="p-5 rounded-xl lg:col-span-2" style={cardStyle}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold" style={{ color: colors.text }}>Recent Reservations</h3>
                <button className="text-xs px-3 py-1.5 rounded-lg"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                  View All
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                      {["ID", "Client", "Service", "Date", "Time", "Amount", "Status"].map(h => (
                        <th key={h} className="pb-3 text-left text-xs font-medium" style={{ color: colors.textMuted }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r, i) => (
                      <tr key={r.id} style={{ background: i % 2 === 0 ? "transparent" : (isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)") }}>
                        <td className="py-2.5 pr-3 text-xs" style={{ color: colors.textMuted }}>{r.id}</td>
                        <td className="py-2.5 pr-3 text-xs font-medium" style={{ color: colors.text }}>{r.client}</td>
                        <td className="py-2.5 pr-3 text-xs" style={{ color: colors.textMuted }}>{r.service}</td>
                        <td className="py-2.5 pr-3 text-xs" style={{ color: colors.textMuted }}>{r.date}</td>
                        <td className="py-2.5 pr-3 text-xs" style={{ color: colors.textMuted }}>{r.time}</td>
                        <td className="py-2.5 pr-3 text-xs font-medium" style={{ color: colors.text }}>{r.amount} DT</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{ background: statusStyle[r.status].bg, color: statusStyle[r.status].color, border: `1px solid ${statusStyle[r.status].border}` }}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
      <AIChat />
    </div>
  );
}