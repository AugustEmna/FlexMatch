import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from "recharts";
import {
  Activity, Zap, CheckCircle2, DollarSign, Sparkles, Globe,
  Search, Download, Users, Building2,
  ChevronDown, Eye, Trash2, AlertTriangle, CheckCircle,
  Clock, RefreshCw, Shield, ToggleLeft, ToggleRight,
} from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import { useTheme } from "../contexts/ThemeContext";

/* ─── Data ─────────────────────────────────────────────────────────── */

const revenueData = [
  { month: "Jan", eliteSport: 8200, powerFit: 5100, zenYoga: 3200, champion: 4500, total: 21000 },
  { month: "Feb", eliteSport: 9100, powerFit: 5800, zenYoga: 3600, champion: 4800, total: 23300 },
  { month: "Mar", eliteSport: 8700, powerFit: 5400, zenYoga: 3900, champion: 5100, total: 23100 },
  { month: "Apr", eliteSport: 10200, powerFit: 6200, zenYoga: 4100, champion: 5400, total: 25900 },
  { month: "May", eliteSport: 11500, powerFit: 7000, zenYoga: 4500, champion: 6000, total: 29000 },
  { month: "Jun", eliteSport: 10800, powerFit: 6800, zenYoga: 4300, champion: 5700, total: 27600 },
];

const userGrowthData = [
  { month: "Jan", clients: 9800, owners: 38 },
  { month: "Feb", clients: 10200, owners: 40 },
  { month: "Mar", clients: 10900, owners: 42 },
  { month: "Apr", clients: 11400, owners: 44 },
  { month: "May", clients: 11900, owners: 46 },
  { month: "Jun", clients: 12384, owners: 47 },
];

const pieData = [
  { name: "CrossFit", value: 32, color: "#E3000F" },
  { name: "Yoga", value: 22, color: "#E3000F99" },
  { name: "Boxing", value: 18, color: "#E3000F66" },
  { name: "Swimming", value: 15, color: "#E3000F44" },
  { name: "Other", value: 13, color: "#E3000F22" },
];

const gyms = [
  { id: "G-001", name: "EliteSport Center", owner: "Karim Ben Ali", city: "Tunis", status: "active", bookings: 1284, revenue: "10,800 DT", joined: "Jan 2024" },
  { id: "G-002", name: "PowerFit Center", owner: "Ahmed Trabelsi", city: "Sfax", status: "active", bookings: 876, revenue: "6,800 DT", joined: "Mar 2024" },
  { id: "G-003", name: "Zen Yoga Studio", owner: "Rim Khamassi", city: "Sousse", status: "active", bookings: 654, revenue: "4,300 DT", joined: "Apr 2024" },
  { id: "G-004", name: "Champion Boxing", owner: "Youssef Ayari", city: "Tunis", status: "pending", bookings: 423, revenue: "5,700 DT", joined: "Jun 2024" },
  { id: "G-005", name: "AquaFit Pool", owner: "Nour Belhaj", city: "Monastir", status: "active", bookings: 312, revenue: "3,200 DT", joined: "May 2024" },
  { id: "G-006", name: "CrossZone", owner: "Sami Dridi", city: "Bizerte", status: "inactive", bookings: 189, revenue: "2,100 DT", joined: "Jul 2024" },
];

const clients = [
  { id: "C-001", name: "Sana Mzoughi", email: "sana@email.tn", phone: "+216 55 123 456", bookings: 24, spend: "840 DT", status: "active", joined: "Jan 2025" },
  { id: "C-002", name: "Karim Bouaziz", email: "karim@email.tn", phone: "+216 22 987 654", bookings: 18, spend: "620 DT", status: "active", joined: "Feb 2025" },
  { id: "C-003", name: "Ines Hammami", email: "ines@email.tn", phone: "+216 98 456 789", bookings: 31, spend: "1,120 DT", status: "active", joined: "Jan 2025" },
  { id: "C-004", name: "Tarek Slim", email: "tarek@email.tn", phone: "+216 77 321 654", bookings: 7, spend: "180 DT", status: "suspended", joined: "Mar 2025" },
  { id: "C-005", name: "Amira Ben Salem", email: "amira@email.tn", phone: "+216 44 654 321", bookings: 42, spend: "1,560 DT", status: "active", joined: "Dec 2024" },
  { id: "C-006", name: "Rami Dridi", email: "rami@email.tn", phone: "+216 29 876 543", bookings: 11, spend: "390 DT", status: "active", joined: "Apr 2025" },
];

const notifications = [
  { id: "N-001", type: "New Gym Registration", detail: "CrossZone Sousse wants to join", recipient: "Admin", status: "pending", time: "5 min ago", priority: "high" },
  { id: "N-002", type: "Payment Failed", detail: "Booking #B-4421 at EliteSport", recipient: "Karim B.", status: "unresolved", time: "1 hour ago", priority: "high" },
  { id: "N-003", type: "Booking Confirmed", detail: "Session booked at PowerFit", recipient: "Sana M.", status: "acknowledged", time: "2 hours ago", priority: "low" },
  { id: "N-004", type: "Gym Report Ready", detail: "Monthly report for June 2025", recipient: "EliteSport", status: "acknowledged", time: "3 hours ago", priority: "low" },
  { id: "N-005", type: "User Complaint", detail: "Equipment issue at Champion Boxing", recipient: "Admin", status: "escalated", time: "5 hours ago", priority: "high" },
  { id: "N-006", type: "New Client Signup", detail: "12 new clients registered today", recipient: "Admin", status: "acknowledged", time: "6 hours ago", priority: "low" },
];

const systemMetrics = [
  { label: "Server Uptime", value: 99.8, color: "#22C55E", icon: <Activity size={16} /> },
  { label: "API Response Time", value: 98.2, color: "#E3000F", icon: <Zap size={16} /> },
  { label: "Booking Success Rate", value: 97.2, color: "#E3000F", icon: <CheckCircle2 size={16} /> },
  { label: "Payment Success Rate", value: 95.6, color: "#E3000F", icon: <DollarSign size={16} /> },
  { label: "AI Model Accuracy", value: 92.1, color: "#E3000F", icon: <Sparkles size={16} /> },
  { label: "CDN Cache Hit Rate", value: 88.4, color: "#FACC15", icon: <Globe size={16} /> },
];

const statusStyle = {
  active: { bg: "rgba(34,197,94,0.1)", color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  pending: { bg: "rgba(234,179,8,0.1)", color: "#EAB308", border: "rgba(234,179,8,0.3)" },
  inactive: { bg: "rgba(160,160,160,0.1)", color: "#A0A0A0", border: "#2E2E2E" },
  suspended: { bg: "rgba(227,0,15,0.1)", color: "#E3000F", border: "rgba(227,0,15,0.3)" },
  acknowledged: { bg: "rgba(34,197,94,0.1)", color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  unresolved: { bg: "rgba(227,0,15,0.1)", color: "#E3000F", border: "rgba(227,0,15,0.3)" },
  escalated: { bg: "rgba(234,179,8,0.1)", color: "#EAB308", border: "rgba(234,179,8,0.3)" },
};

export function AdminDashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();

  const activeSection = searchParams.get("section") || "overview";
  const [searchGyms, setSearchGyms] = useState("");
  const [searchClients, setSearchClients] = useState("");
  const [gymsList, setGymsList] = useState(gyms);
  const [clientsList, setClientsList] = useState(clients);
  const [notifList, setNotifList] = useState(notifications);

  const c = colors;

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-lg px-3 py-2" style={{ background: c.tooltipBg, border: `1px solid ${c.border}` }}>
        <p className="text-xs mb-1 font-medium" style={{ color: c.text }}>{label}</p>
        {payload.map((p) => (
          <p key={p.name} className="text-xs" style={{ color: p.color }}>
            {p.name}: {p.value?.toLocaleString()} {p.unit || "DT"}
          </p>
        ))}
      </div>
    );
  };

  const cardStyle = {
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: "12px",
  };

  const topStats = [
    { label: "Total Gyms", value: "47", sub: "+3 pending approval", icon: <Building2 size={20} />, color: "#E3000F" },
    { label: "Total Clients", value: "12,384", sub: "+234 this month", icon: <Users size={20} />, color: "#22C55E" },
    { label: "Platform Revenue", value: "284,500 DT", sub: "+18% vs last month", icon: <DollarSign size={20} />, color: "#E3000F" },
    { label: "Active Sessions", value: "1,847", sub: "Right now · live", icon: <Activity size={20} />, color: "#FACC15" },
  ];

  return (
    <div className="flex min-h-screen" style={{ background: c.bg }}>
      <Sidebar role="admin" />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header
          className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ background: c.headerBg, borderColor: c.border, backdropFilter: "blur(12px)" }}
        >
          <div>
            <h1 className="font-bold text-xl" style={{ color: c.text }}>Admin Dashboard</h1>
            <p className="text-sm" style={{ color: c.textMuted }}>
              FlexMatch Platform · {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
              style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.3)" }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              All Systems Operational
            </div>
            <button
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-all"
              style={{ background: "#E3000F" }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.88")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              <Download size={15} />Export Report
            </button>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{ background: c.card, border: `1px solid ${c.border}` }}
            >
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>A</div>
              <span className="text-sm hidden md:block" style={{ color: c.text }}>Admin</span>
              <ChevronDown size={14} style={{ color: c.textMuted }} />
            </div>
          </div>
        </header>

        {/* Top stats - always visible */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 px-6 pt-5">
          {topStats.map((stat) => (
            <div key={stat.label} className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: c.textMuted }}>{stat.label}</span>
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: `${stat.color}18`, color: stat.color }}
                >
                  {stat.icon}
                </div>
              </div>
              <div className="text-2xl font-bold mb-1" style={{ color: c.text }}>{stat.value}</div>
              <div className="text-xs" style={{ color: c.textMuted }}>{stat.sub}</div>
            </div>
          ))}
        </div>

        <main className="flex-1 overflow-y-auto px-6 py-5">

          {/* ── OVERVIEW ── */}
          {activeSection === "overview" && (
            <div className="space-y-5">
              <div className="grid lg:grid-cols-3 gap-5">
                {/* Revenue chart */}
                <div className="lg:col-span-2 p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold" style={{ color: c.text }}>Platform Revenue</h3>
                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                          <Sparkles size={10} />All Gyms
                        </div>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: c.textMuted }}>Monthly per gym (DT)</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={c.border} vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ color: c.textMuted, fontSize: 11 }} />
                      <Bar dataKey="eliteSport" name="EliteSport" fill="#E3000F" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="powerFit" name="PowerFit" fill="#E3000F99" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="zenYoga" name="Zen Yoga" fill="#E3000F55" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="champion" name="Champion" fill="#E3000F33" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Booking categories pie */}
                <div className="p-5 rounded-xl" style={cardStyle}>
                  <h3 className="font-semibold mb-1" style={{ color: c.text }}>Booking Categories</h3>
                  <p className="text-xs mb-4" style={{ color: c.textMuted }}>Breakdown by sport type</p>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(v) => [`${v}%`, ""]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-2">
                    {pieData.map((d) => (
                      <div key={d.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: d.color }} />
                          <span className="text-xs" style={{ color: c.textMuted }}>{d.name}</span>
                        </div>
                        <span className="text-xs font-medium" style={{ color: c.text }}>{d.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {/* User Growth */}
                <div className="p-5 rounded-xl" style={cardStyle}>
                  <h3 className="font-semibold mb-1" style={{ color: c.text }}>User Growth</h3>
                  <p className="text-xs mb-4" style={{ color: c.textMuted }}>Clients & gym owners over time</p>
                  <ResponsiveContainer width="100%" height={160}>
                    <AreaChart data={userGrowthData}>
                      <defs>
                        <linearGradient id="clientGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#E3000F" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#E3000F" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={c.border} vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="clients" name="Clients" stroke="#E3000F" fill="url(#clientGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Platform Health */}
                <div className="p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" style={{ color: c.text }}>Platform Health</h3>
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: "#22C55E" }}>
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />Healthy
                    </div>
                  </div>
                  <div className="space-y-3">
                    {systemMetrics.map((m) => (
                      <div key={m.label}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span style={{ color: m.color }}>{m.icon}</span>
                            <span className="text-xs" style={{ color: c.textMuted }}>{m.label}</span>
                          </div>
                          <span className="text-xs font-medium" style={{ color: m.color }}>{m.value}%</span>
                        </div>
                        <div className="h-1.5 rounded-full" style={{ background: c.border }}>
                          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${m.value}%`, background: m.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Gyms */}
              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold" style={{ color: c.text }}>Top Performing Gyms</h3>
                  <button
                    onClick={() => navigate("/admin/dashboard?section=gyms")}
                    className="text-xs px-3 py-1.5 rounded-lg"
                    style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
                  >
                    View All Gyms
                  </button>
                </div>
                <div className="space-y-3">
                  {gyms.slice(0, 4).map((gym, i) => (
                    <div key={gym.id} className="flex items-center gap-4 p-3 rounded-xl transition-all" style={{ background: c.cardAlt }}>
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                        style={{ background: i === 0 ? "#E3000F" : c.border, color: i === 0 ? "#fff" : c.textMuted }}
                      >
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm" style={{ color: c.text }}>{gym.name}</div>
                        <div className="text-xs mt-0.5" style={{ color: c.textMuted }}>{gym.city} · {gym.bookings.toLocaleString()} bookings</div>
                      </div>
                      <div>
                        <div className="font-bold text-sm text-right" style={{ color: c.text }}>{gym.revenue}</div>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full capitalize"
                          style={{ background: statusStyle[gym.status]?.bg, color: statusStyle[gym.status]?.color, border: `1px solid ${statusStyle[gym.status]?.border}` }}
                        >
                          {gym.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── GYMS ── */}
          {activeSection === "gyms" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: c.textMuted }} />
                  <input
                    type="text"
                    placeholder="Search gyms..."
                    value={searchGyms}
                    onChange={(e) => setSearchGyms(e.target.value)}
                    className="pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none w-64"
                    style={{ background: c.inputBg, border: `1px solid ${c.border}`, color: c.text }}
                    onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
                    onBlur={(e) => (e.target.style.borderColor = c.border)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: c.textMuted }}>
                    {gymsList.filter((g) => g.name.toLowerCase().includes(searchGyms.toLowerCase())).length} gyms
                  </span>
                  <button className="px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2" style={{ background: "#E3000F", color: "#FFFFFF" }}>
                    + Add Gym
                  </button>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden" style={cardStyle}>
                <table className="w-full">
                  <thead>
                    <tr style={{ background: c.cardAlt, borderBottom: `1px solid ${c.border}` }}>
                      {["ID", "Gym Name", "Owner", "City", "Joined", "Bookings", "Revenue", "Status", "Actions"].map((h) => (
                        <th key={h} className="px-4 py-3.5 text-left text-xs font-medium" style={{ color: c.textMuted }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {gymsList.filter((g) => g.name.toLowerCase().includes(searchGyms.toLowerCase())).map((gym, i) => (
                      <tr key={gym.id} style={{ background: i % 2 !== 0 ? c.tableAlt : "transparent", borderBottom: `1px solid ${c.border}` }}>
                        <td className="px-4 py-3.5 text-xs font-mono" style={{ color: c.textMuted }}>{gym.id}</td>
                        <td className="px-4 py-3.5 font-medium text-sm" style={{ color: c.text }}>{gym.name}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.textMuted }}>{gym.owner}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.textMuted }}>{gym.city}</td>
                        <td className="px-4 py-3.5 text-xs" style={{ color: c.textMuted }}>{gym.joined}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.text }}>{gym.bookings.toLocaleString()}</td>
                        <td className="px-4 py-3.5 font-semibold text-sm" style={{ color: c.text }}>{gym.revenue}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className="px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                            style={{ background: statusStyle[gym.status]?.bg, color: statusStyle[gym.status]?.color, border: `1px solid ${statusStyle[gym.status]?.border}` }}
                          >
                            {gym.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            {[
                              { Icon: Eye, title: "View" },
                              { Icon: gym.status === "active" ? ToggleLeft : ToggleRight, title: "Toggle" },
                              { Icon: Trash2, title: "Delete" },
                            ].map(({ Icon, title }, j) => (
                              <button
                                key={j}
                                title={title}
                                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                                style={{ background: "transparent", border: `1px solid ${c.border}`, color: c.textMuted }}
                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#E3000F"; e.currentTarget.style.color = "#E3000F"; }}
                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = c.border; e.currentTarget.style.color = c.textMuted; }}
                              >
                                <Icon size={12} />
                              </button>
                            ))}
                            {gym.status === "pending" && (
                              <button
                                className="px-2.5 py-1 rounded-lg text-xs font-medium"
                                style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.3)" }}
                                onClick={() => setGymsList((prev) => prev.map((g) => g.id === gym.id ? { ...g, status: "active" } : g))}
                              >
                                Approve
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── CLIENTS ── */}
          {activeSection === "clients" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: c.textMuted }} />
                  <input
                    type="text"
                    placeholder="Search clients..."
                    value={searchClients}
                    onChange={(e) => setSearchClients(e.target.value)}
                    className="pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none w-64"
                    style={{ background: c.inputBg, border: `1px solid ${c.border}`, color: c.text }}
                    onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
                    onBlur={(e) => (e.target.style.borderColor = c.border)}
                  />
                </div>
                <span className="text-sm" style={{ color: c.textMuted }}>
                  {clientsList.filter((cl) => cl.name.toLowerCase().includes(searchClients.toLowerCase())).length} clients
                </span>
              </div>

              <div className="rounded-xl overflow-hidden" style={cardStyle}>
                <table className="w-full">
                  <thead>
                    <tr style={{ background: c.cardAlt, borderBottom: `1px solid ${c.border}` }}>
                      {["ID", "Name", "Email", "Phone", "Bookings", "Total Spent", "Joined", "Status", "Actions"].map((h) => (
                        <th key={h} className="px-4 py-3.5 text-left text-xs font-medium" style={{ color: c.textMuted }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {clientsList.filter((cl) => cl.name.toLowerCase().includes(searchClients.toLowerCase())).map((cl, i) => (
                      <tr key={cl.id} style={{ background: i % 2 !== 0 ? c.tableAlt : "transparent", borderBottom: `1px solid ${c.border}` }}>
                        <td className="px-4 py-3.5 text-xs font-mono" style={{ color: c.textMuted }}>{cl.id}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>{cl.name[0]}</div>
                            <span className="font-medium text-sm" style={{ color: c.text }}>{cl.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs" style={{ color: c.textMuted }}>{cl.email}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.textMuted }}>{cl.phone}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.text }}>{cl.bookings}</td>
                        <td className="px-4 py-3.5 font-semibold text-sm" style={{ color: c.text }}>{cl.spend}</td>
                        <td className="px-4 py-3.5 text-xs" style={{ color: c.textMuted }}>{cl.joined}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className="px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                            style={{ background: statusStyle[cl.status]?.bg, color: statusStyle[cl.status]?.color, border: `1px solid ${statusStyle[cl.status]?.border}` }}
                          >
                            {cl.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                            style={{
                              background: cl.status === "suspended" ? "rgba(34,197,94,0.1)" : "rgba(227,0,15,0.08)",
                              color: cl.status === "suspended" ? "#22C55E" : "#E3000F",
                              border: `1px solid ${cl.status === "suspended" ? "rgba(34,197,94,0.3)" : "rgba(227,0,15,0.2)"}`,
                            }}
                            onClick={() => setClientsList((prev) => prev.map((x) => x.id === cl.id ? { ...x, status: x.status === "suspended" ? "active" : "suspended" } : x))}
                          >
                            {cl.status === "suspended" ? "Reactivate" : "Suspend"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── REVENUE ── */}
          {activeSection === "revenue" && (
            <div className="space-y-5">
              <div className="grid md:grid-cols-3 gap-5">
                {[
                  { label: "This Month", value: "27,600 DT", change: "+8.2% vs May", color: "#E3000F" },
                  { label: "This Quarter", value: "80,500 DT", change: "+12.4% vs Q1", color: "#22C55E" },
                  { label: "This Year", value: "149,900 DT", change: "On track for 300K DT", color: "#E3000F" },
                ].map((s) => (
                  <div key={s.label} className="p-5 rounded-xl" style={cardStyle}>
                    <div className="text-sm mb-2" style={{ color: c.textMuted }}>{s.label}</div>
                    <div className="text-3xl font-black mb-1" style={{ color: c.text }}>{s.value}</div>
                    <div className="text-xs" style={{ color: s.color }}>{s.change}</div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-semibold" style={{ color: c.text }}>Monthly Total Revenue Trend</h3>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                    <Sparkles size={10} />AI Forecast
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E3000F" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#E3000F" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={c.border} vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="total" name="Total Revenue" stroke="#E3000F" fill="url(#totalGrad)" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: c.text }}>Revenue Per Gym</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={c.border} vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ color: c.textMuted, fontSize: 11 }} />
                    <Bar dataKey="eliteSport" name="EliteSport" fill="#E3000F" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="powerFit" name="PowerFit" fill="#E3000F88" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="zenYoga" name="Zen Yoga" fill="#E3000F55" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="champion" name="Champion" fill="#E3000F33" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── NOTIFICATIONS ── */}
          {activeSection === "notifications" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div
                  className="px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
                >
                  {notifList.filter((n) => ["pending", "unresolved", "escalated"].includes(n.status)).length} require action
                </div>
                <button
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
                  style={{ background: c.card, border: `1px solid ${c.border}`, color: c.textMuted }}
                >
                  <RefreshCw size={14} />Refresh
                </button>
              </div>

              <div className="space-y-3">
                {notifList.map((notif) => (
                  <div
                    key={notif.id}
                    className="p-4 rounded-xl flex items-start gap-4 transition-all"
                    style={{
                      background: c.card,
                      border: `1px solid ${notif.priority === "high" && notif.status !== "acknowledged" ? "rgba(227,0,15,0.3)" : c.border}`,
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: notif.priority === "high" ? "rgba(227,0,15,0.1)" : "rgba(34,197,94,0.1)",
                        color: notif.priority === "high" ? "#E3000F" : "#22C55E",
                      }}
                    >
                      {notif.priority === "high" ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-semibold text-sm" style={{ color: c.text }}>{notif.type}</span>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full capitalize"
                          style={{ background: statusStyle[notif.status]?.bg || "transparent", color: statusStyle[notif.status]?.color || c.textMuted, border: `1px solid ${statusStyle[notif.status]?.border || c.border}` }}
                        >
                          {notif.status}
                        </span>
                        {notif.priority === "high" && (
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(227,0,15,0.08)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                            High Priority
                          </span>
                        )}
                      </div>
                      <p className="text-sm mb-1" style={{ color: c.textMuted }}>{notif.detail}</p>
                      <div className="flex items-center gap-1 text-xs" style={{ color: c.textMuted }}>
                        <Clock size={11} />{notif.time} · {notif.recipient}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        className="px-3 py-1.5 rounded-lg text-xs font-medium"
                        style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.3)" }}
                        onClick={() => setNotifList((prev) => prev.map((n) => n.id === notif.id ? { ...n, status: "acknowledged" } : n))}
                      >
                        <CheckCircle2 size={12} className="inline mr-1" />Acknowledge
                      </button>
                      {notif.priority === "high" && notif.status !== "escalated" && (
                        <button
                          className="px-3 py-1.5 rounded-lg text-xs font-medium"
                          style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
                          onClick={() => setNotifList((prev) => prev.map((n) => n.id === notif.id ? { ...n, status: "escalated" } : n))}
                        >
                          Escalate
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SETTINGS ── */}
          {activeSection === "settings" && (
            <div className="space-y-5 max-w-2xl">
              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: c.text }}>Platform Settings</h3>
                <div className="space-y-4">
                  {[
                    { label: "AI Recommendations", desc: "Enable AI-powered gym matching for clients", enabled: true },
                    { label: "Auto-Approve Gyms", desc: "Automatically approve new gym registrations", enabled: false },
                    { label: "Email Notifications", desc: "Send email alerts for critical events", enabled: true },
                    { label: "Maintenance Mode", desc: "Put the platform in maintenance mode", enabled: false },
                  ].map((s) => (
                    <div key={s.label} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: c.border }}>
                      <div>
                        <div className="font-medium text-sm" style={{ color: c.text }}>{s.label}</div>
                        <div className="text-xs mt-0.5" style={{ color: c.textMuted }}>{s.desc}</div>
                      </div>
                      <div
                        className="w-11 h-6 rounded-full flex items-center cursor-pointer transition-all px-0.5"
                        style={{ background: s.enabled ? "#E3000F" : c.border, justifyContent: s.enabled ? "flex-end" : "flex-start" }}
                      >
                        <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: c.text }}>Admin Profile</h3>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold" style={{ background: "#E3000F" }}>A</div>
                  <div>
                    <div className="font-semibold" style={{ color: c.text }}>Super Admin</div>
                    <div className="text-sm" style={{ color: c.textMuted }}>admin@flexmatch.tn</div>
                    <div className="flex items-center gap-1 mt-1 text-xs" style={{ color: "#E3000F" }}>
                      <Shield size={11} />Full platform access
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium" style={{ background: c.cardAlt, border: `1px solid ${c.border}`, color: c.text }}>Edit Profile</button>
                  <button className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>Change Password</button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}