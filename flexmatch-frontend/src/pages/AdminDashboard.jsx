import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from "recharts";
import {
  Activity, Zap, CheckCircle2, DollarSign, Sparkles, Globe,
  Search, Download, Users, Building2,
  ChevronDown, Eye, Trash2, AlertTriangle, CheckCircle,
  Clock, RefreshCw, Shield, ToggleLeft, ToggleRight, Loader,
} from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import { useTheme } from "../contexts/ThemeContext";
import { adminAPI } from "../services/api";

const systemMetrics = [
  { label: "Server Uptime", value: 99.8, color: "#22C55E", icon: <Activity size={16} /> },
  { label: "API Response Time", value: 98.2, color: "#E3000F", icon: <Zap size={16} /> },
  { label: "Booking Success Rate", value: 97.2, color: "#E3000F", icon: <CheckCircle2 size={16} /> },
  { label: "Payment Success Rate", value: 95.6, color: "#E3000F", icon: <DollarSign size={16} /> },
  { label: "AI Model Accuracy", value: 92.1, color: "#E3000F", icon: <Sparkles size={16} /> },
  { label: "CDN Cache Hit Rate", value: 88.4, color: "#FACC15", icon: <Globe size={16} /> },
];

const statusStyle = {
  active:       { bg: "rgba(34,197,94,0.1)",  color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  pending:      { bg: "rgba(234,179,8,0.1)",  color: "#EAB308", border: "rgba(234,179,8,0.3)" },
  inactive:     { bg: "rgba(160,160,160,0.1)", color: "#A0A0A0", border: "#2E2E2E" },
  suspended:    { bg: "rgba(227,0,15,0.1)",   color: "#E3000F", border: "rgba(227,0,15,0.3)" },
  acknowledged: { bg: "rgba(34,197,94,0.1)",  color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  unresolved:   { bg: "rgba(227,0,15,0.1)",   color: "#E3000F", border: "rgba(227,0,15,0.3)" },
  escalated:    { bg: "rgba(234,179,8,0.1)",  color: "#EAB308", border: "rgba(234,179,8,0.3)" },
};

export function AdminDashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();

  const activeSection = searchParams.get("section") || "overview";
  const [searchGyms, setSearchGyms] = useState("");
  const [searchClients, setSearchClients] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [stats, setStats] = useState(null);
  const [gymsList, setGymsList] = useState([]);
  const [clientsList, setClientsList] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [userGrowthData, setUserGrowthData] = useState([]);
  const [pieData, setPieData] = useState([]);

  const c = colors;

  useEffect(() => {
    const storedUser = localStorage.getItem("flexmatch_user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [statsRes, gymsRes, clientsRes, revenueRes] = await Promise.allSettled([
        adminAPI.getStats(),
        adminAPI.getGyms(),
        adminAPI.getClients(),
        adminAPI.getRevenue(),
      ]);

      if (statsRes.status === "fulfilled") setStats(statsRes.value.stats || statsRes.value);
      if (gymsRes.status === "fulfilled")  setGymsList(gymsRes.value.gyms || []);
      if (clientsRes.status === "fulfilled") setClientsList(clientsRes.value.clients || []);

      if (revenueRes.status === "fulfilled") {
        const rev = revenueRes.value;
        setRevenueData(rev.monthly || []);
        setUserGrowthData(rev.userGrowth || []);
        const breakdown = rev.serviceBreakdown || [];
        const pieColors = ["#E3000F", "#E3000F99", "#E3000F66", "#E3000F44", "#E3000F22"];
        setPieData(breakdown.slice(0, 5).map((s, i) => ({
          name: s.name, value: s.percentage, color: pieColors[i],
        })));
      }
    } catch (err) {
      console.error("Admin fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleGym = async (gymId, currentStatus) => {
    try {
      if (currentStatus === "active") {
        await adminAPI.deactivateGym(gymId);
        setGymsList(prev => prev.map(g => g._id === gymId ? { ...g, isActive: false } : g));
      } else {
        await adminAPI.activateGym(gymId);
        setGymsList(prev => prev.map(g => g._id === gymId ? { ...g, isActive: true } : g));
      }
    } catch (err) { console.error("Toggle gym:", err); }
  };

  const handleToggleClient = async (clientId, currentStatus) => {
    try {
      if (currentStatus === "active") {
        await adminAPI.deactivateUser(clientId);
        setClientsList(prev => prev.map(cl => cl._id === clientId ? { ...cl, isActive: false } : cl));
      } else {
        await adminAPI.activateUser(clientId);
        setClientsList(prev => prev.map(cl => cl._id === clientId ? { ...cl, isActive: true } : cl));
      }
    } catch (err) { console.error("Toggle client:", err); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await adminAPI.deleteUser(userId);
      setClientsList(prev => prev.filter(cl => cl._id !== userId));
    } catch (err) { console.error("Delete:", err); }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-lg px-3 py-2" style={{ background: "#222", border: `1px solid ${c.border}` }}>
        <p className="text-xs mb-1 font-medium" style={{ color: c.text }}>{label}</p>
        {payload.map((p) => (
          <p key={p.name} className="text-xs" style={{ color: p.color }}>
            {p.name}: {p.value?.toLocaleString()} DT
          </p>
        ))}
      </div>
    );
  };

  const cardStyle = { background: c.card, border: `1px solid ${c.border}`, borderRadius: "12px" };

  const topStats = [
    { label: "Total Gyms",       value: stats?.totalGyms ?? "—",                                           sub: `${stats?.pendingGyms ?? 0} pending approval`, icon: <Building2 size={20} />, color: "#E3000F" },
    { label: "Total Clients",    value: stats?.totalClients?.toLocaleString() ?? "—",                      sub: "registered users",                            icon: <Users size={20} />,    color: "#22C55E" },
    { label: "Platform Revenue", value: stats?.totalRevenue ? `${stats.totalRevenue.toLocaleString()} DT` : "—", sub: "from all bookings",                    icon: <DollarSign size={20} />, color: "#E3000F" },
    { label: "Total Bookings",   value: stats?.totalBookings?.toLocaleString() ?? "—",                     sub: "all time",                                    icon: <Activity size={20} />,  color: "#FACC15" },
  ];

  const displayGyms = gymsList.map(g => ({
    _id: g._id,
    id: g._id?.slice(-6).toUpperCase(),
    name: g.name,
    owner: g.ownerId?.name || g.ownerName || "—",
    city: g.location?.city || g.city || "—",
    status: g.isActive === false ? "inactive" : "active",
    bookings: g.totalBookings || 0,
    revenue: `${(g.totalRevenue || 0).toLocaleString()} DT`,
    joined: g.createdAt ? new Date(g.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—",
  }));

  const displayClients = clientsList.map(cl => ({
    _id: cl._id,
    id: cl._id?.slice(-6).toUpperCase(),
    name: cl.name || cl.userId?.name || "—",
    email: cl.email || cl.userId?.email || "—",
    bookings: cl.totalBookings || 0,
    spend: `${(cl.totalSpent || 0).toLocaleString()} DT`,
    status: cl.isActive === false ? "suspended" : "active",
    joined: cl.createdAt ? new Date(cl.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—",
  }));

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: c.bg }}>
      <Loader size={32} className="animate-spin" style={{ color: "#E3000F" }} />
    </div>
  );

  return (
    <div className="flex min-h-screen" style={{ background: c.bg }}>
      <Sidebar role="admin" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} user={user} />

      <div className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: window.innerWidth >= 768 ? (sidebarOpen ? "224px" : "64px") : "0" }}>
        <header className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ background: c.headerBg, borderColor: c.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: c.text }}>Admin Dashboard</h1>
            <p className="text-sm" style={{ color: c.textMuted }}>
              FlexMatch Platform · {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
              style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.3)" }}>
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              All Systems Operational
            </div>
            <button
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-all"
              style={{ background: "#E3000F" }}
              onClick={() => {
                const data = {
                  totalGyms: stats?.totalGyms,
                  totalClients: stats?.totalClients,
                  totalRevenue: stats?.totalRevenue,
                  totalBookings: stats?.totalBookings,
                  exportedAt: new Date().toLocaleString(),
                };
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `flexmatch-report-${new Date().toISOString().split("T")[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
              <Download size={15} /> Export Report
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all"
              style={{ background: c.card, border: `1px solid ${c.border}` }}
              onClick={() => navigate("/admin/profile")}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(227,0,15,0.4)"; e.currentTarget.style.background = "rgba(227,0,15,0.08)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = c.border; e.currentTarget.style.background = c.card; }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>A</div>
              <span className="text-sm hidden md:block" style={{ color: c.text }}>Admin</span>
              <ChevronDown size={14} style={{ color: c.textMuted }} />
            </div>
          </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 px-6 pt-5">
          {topStats.map((stat) => (
            <div key={stat.label} className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: c.textMuted }}>{stat.label}</span>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${stat.color}18`, color: stat.color }}>
                  {stat.icon}
                </div>
              </div>
              <div className="text-2xl font-bold mb-1" style={{ color: c.text }}>{stat.value}</div>
              <div className="text-xs" style={{ color: c.textMuted }}>{stat.sub}</div>
            </div>
          ))}
        </div>

        <main className="flex-1 overflow-y-auto px-6 py-5">

          {/* OVERVIEW */}
          {activeSection === "overview" && (
            <div className="space-y-5">
              <div className="grid lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="font-semibold" style={{ color: c.text }}>Platform Revenue</h3>
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      <Sparkles size={10} /> All Gyms
                    </div>
                  </div>
                  {revenueData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={c.border} vertical={false} />
                        <XAxis dataKey="month" tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: c.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="revenue" name="Revenue" fill="#E3000F" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-48 flex items-center justify-center" style={{ color: c.textMuted }}>No revenue data yet</div>
                  )}
                </div>

                <div className="p-5 rounded-xl" style={cardStyle}>
                  <h3 className="font-semibold mb-1" style={{ color: c.text }}>Booking Categories</h3>
                  <p className="text-xs mb-4" style={{ color: c.textMuted }}>By service type</p>
                  {pieData.length > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                            {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                          </Pie>
                          <Tooltip formatter={(v) => [`${v}%`, ""]} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="space-y-2 mt-2">
                        {pieData.map(d => (
                          <div key={d.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: d.color }} />
                              <span className="text-xs" style={{ color: c.textMuted }}>{d.name}</span>
                            </div>
                            <span className="text-xs font-medium" style={{ color: c.text }}>{d.value}%</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="h-48 flex items-center justify-center" style={{ color: c.textMuted }}>No data</div>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="p-5 rounded-xl" style={cardStyle}>
                  <h3 className="font-semibold mb-1" style={{ color: c.text }}>User Growth</h3>
                  <p className="text-xs mb-4" style={{ color: c.textMuted }}>Client registrations over time</p>
                  {userGrowthData.length > 0 ? (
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
                  ) : (
                    <div className="h-36 flex items-center justify-center" style={{ color: c.textMuted }}>No data</div>
                  )}
                </div>

                <div className="p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" style={{ color: c.text }}>Platform Health</h3>
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: "#22C55E" }}>
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Healthy
                    </div>
                  </div>
                  <div className="space-y-3">
                    {systemMetrics.map(m => (
                      <div key={m.label}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span style={{ color: m.color }}>{m.icon}</span>
                            <span className="text-xs" style={{ color: c.textMuted }}>{m.label}</span>
                          </div>
                          <span className="text-xs font-medium" style={{ color: m.color }}>{m.value}%</span>
                        </div>
                        <div className="h-1.5 rounded-full" style={{ background: c.border }}>
                          <div className="h-full rounded-full" style={{ width: `${m.value}%`, background: m.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold" style={{ color: c.text }}>Registered Gyms</h3>
                  <button onClick={() => navigate("/admin/dashboard?section=gyms")}
                    className="text-xs px-3 py-1.5 rounded-lg"
                    style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                    View All Gyms
                  </button>
                </div>
                <div className="space-y-3">
                  {displayGyms.slice(0, 4).map((gym, i) => (
                    <div key={gym._id} className="flex items-center gap-4 p-3 rounded-xl"
                      style={{ background: c.cardAlt || "rgba(255,255,255,0.03)" }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                        style={{ background: i === 0 ? "#E3000F" : c.border, color: i === 0 ? "#fff" : c.textMuted }}>
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm" style={{ color: c.text }}>{gym.name}</div>
                        <div className="text-xs mt-0.5" style={{ color: c.textMuted }}>{gym.city} · {gym.bookings} bookings</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-sm" style={{ color: c.text }}>{gym.revenue}</div>
                        <span className="text-xs px-2 py-0.5 rounded-full capitalize"
                          style={{ background: statusStyle[gym.status]?.bg, color: statusStyle[gym.status]?.color, border: `1px solid ${statusStyle[gym.status]?.border}` }}>
                          {gym.status}
                        </span>
                      </div>
                    </div>
                  ))}
                  {displayGyms.length === 0 && (
                    <p className="text-center py-4 text-sm" style={{ color: c.textMuted }}>No gyms registered yet</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* GYMS */}
          {activeSection === "gyms" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: c.textMuted }} />
                  <input type="text" placeholder="Search gyms..." value={searchGyms}
                    onChange={e => setSearchGyms(e.target.value)}
                    className="pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none w-64"
                    style={{ background: c.inputBg || c.card, border: `1px solid ${c.border}`, color: c.text }} />
                </div>
                <span className="text-sm" style={{ color: c.textMuted }}>
                  {displayGyms.filter(g => g.name.toLowerCase().includes(searchGyms.toLowerCase())).length} gyms
                </span>
              </div>
              <div className="rounded-xl overflow-hidden" style={cardStyle}>
                <table className="w-full">
                  <thead>
                    <tr style={{ background: c.cardAlt || "rgba(255,255,255,0.03)", borderBottom: `1px solid ${c.border}` }}>
                      {["ID", "Gym Name", "Owner", "City", "Joined", "Bookings", "Revenue", "Status", "Actions"].map(h => (
                        <th key={h} className="px-4 py-3.5 text-left text-xs font-medium" style={{ color: c.textMuted }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayGyms.filter(g => g.name.toLowerCase().includes(searchGyms.toLowerCase())).map((gym) => (
                      <tr key={gym._id} style={{ borderBottom: `1px solid ${c.border}` }}>
                        <td className="px-4 py-3.5 text-xs font-mono" style={{ color: c.textMuted }}>{gym.id}</td>
                        <td className="px-4 py-3.5 font-medium text-sm" style={{ color: c.text }}>{gym.name}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.textMuted }}>{gym.owner}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.textMuted }}>{gym.city}</td>
                        <td className="px-4 py-3.5 text-xs" style={{ color: c.textMuted }}>{gym.joined}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.text }}>{gym.bookings}</td>
                        <td className="px-4 py-3.5 font-semibold text-sm" style={{ color: c.text }}>{gym.revenue}</td>
                        <td className="px-4 py-3.5">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                            style={{ background: statusStyle[gym.status]?.bg, color: statusStyle[gym.status]?.color, border: `1px solid ${statusStyle[gym.status]?.border}` }}>
                            {gym.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <button onClick={() => handleToggleGym(gym._id, gym.status)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ background: "transparent", border: `1px solid ${c.border}`, color: c.textMuted }}>
                            {gym.status === "active" ? <ToggleLeft size={12} /> : <ToggleRight size={12} />}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {displayGyms.length === 0 && (
                      <tr><td colSpan={9} className="px-4 py-8 text-center text-sm" style={{ color: c.textMuted }}>No gyms found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CLIENTS */}
          {activeSection === "clients" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: c.textMuted }} />
                  <input type="text" placeholder="Search clients..." value={searchClients}
                    onChange={e => setSearchClients(e.target.value)}
                    className="pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none w-64"
                    style={{ background: c.inputBg || c.card, border: `1px solid ${c.border}`, color: c.text }} />
                </div>
                <span className="text-sm" style={{ color: c.textMuted }}>
                  {displayClients.filter(cl => cl.name.toLowerCase().includes(searchClients.toLowerCase())).length} clients
                </span>
              </div>
              <div className="rounded-xl overflow-hidden" style={cardStyle}>
                <table className="w-full">
                  <thead>
                    <tr style={{ background: c.cardAlt || "rgba(255,255,255,0.03)", borderBottom: `1px solid ${c.border}` }}>
                      {["ID", "Name", "Email", "Bookings", "Total Spent", "Joined", "Status", "Actions"].map(h => (
                        <th key={h} className="px-4 py-3.5 text-left text-xs font-medium" style={{ color: c.textMuted }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayClients.filter(cl => cl.name.toLowerCase().includes(searchClients.toLowerCase())).map((cl) => (
                      <tr key={cl._id} style={{ borderBottom: `1px solid ${c.border}` }}>
                        <td className="px-4 py-3.5 text-xs font-mono" style={{ color: c.textMuted }}>{cl.id}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>
                              {cl.name[0]}
                            </div>
                            <span className="font-medium text-sm" style={{ color: c.text }}>{cl.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs" style={{ color: c.textMuted }}>{cl.email}</td>
                        <td className="px-4 py-3.5 text-sm" style={{ color: c.text }}>{cl.bookings}</td>
                        <td className="px-4 py-3.5 font-semibold text-sm" style={{ color: c.text }}>{cl.spend}</td>
                        <td className="px-4 py-3.5 text-xs" style={{ color: c.textMuted }}>{cl.joined}</td>
                        <td className="px-4 py-3.5">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                            style={{ background: statusStyle[cl.status]?.bg, color: statusStyle[cl.status]?.color, border: `1px solid ${statusStyle[cl.status]?.border}` }}>
                            {cl.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => handleToggleClient(cl._id, cl.status)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium"
                              style={{
                                background: cl.status === "suspended" ? "rgba(34,197,94,0.1)" : "rgba(227,0,15,0.08)",
                                color: cl.status === "suspended" ? "#22C55E" : "#E3000F",
                                border: `1px solid ${cl.status === "suspended" ? "rgba(34,197,94,0.3)" : "rgba(227,0,15,0.2)"}`,
                              }}>
                              {cl.status === "suspended" ? "Reactivate" : "Suspend"}
                            </button>
                            <button onClick={() => handleDeleteUser(cl._id)}
                              className="w-7 h-7 rounded-lg flex items-center justify-center"
                              style={{ background: "transparent", border: `1px solid ${c.border}`, color: c.textMuted }}>
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {displayClients.length === 0 && (
                      <tr><td colSpan={8} className="px-4 py-8 text-center text-sm" style={{ color: c.textMuted }}>No clients found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REVENUE */}
          {activeSection === "revenue" && (
            <div className="space-y-5">
              <div className="grid md:grid-cols-3 gap-5">
                {[
                  { label: "Total Revenue",  value: stats?.totalRevenue ? `${stats.totalRevenue.toLocaleString()} DT` : "0 DT", change: "From all paid bookings", color: "#E3000F" },
                  { label: "Total Bookings", value: stats?.totalBookings?.toLocaleString() ?? "0",                              change: "All time",              color: "#22C55E" },
                  { label: "Active Gyms",    value: stats?.activeGyms?.toString() ?? "0",                                       change: "Currently running",     color: "#E3000F" },
                ].map(s => (
                  <div key={s.label} className="p-5 rounded-xl" style={cardStyle}>
                    <div className="text-sm mb-2" style={{ color: c.textMuted }}>{s.label}</div>
                    <div className="text-3xl font-black mb-1" style={{ color: c.text }}>{s.value}</div>
                    <div className="text-xs" style={{ color: s.color }}>{s.change}</div>
                  </div>
                ))}
              </div>
              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: c.text }}>Monthly Revenue Trend</h3>
                {revenueData.length > 0 ? (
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
                      <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#E3000F" fill="url(#totalGrad)" strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center" style={{ color: c.textMuted }}>No revenue data yet</div>
                )}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {activeSection === "settings" && (
            <div className="space-y-5 max-w-2xl">
              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: c.text }}>Platform Settings</h3>
                <div className="space-y-4">
                  {[
                    { label: "AI Recommendations", desc: "Enable AI-powered gym matching for clients", enabled: true },
                    { label: "Auto-Approve Gyms",   desc: "Automatically approve new gym registrations", enabled: false },
                    { label: "Email Notifications", desc: "Send email alerts for critical events", enabled: true },
                    { label: "Maintenance Mode",    desc: "Put the platform in maintenance mode", enabled: false },
                  ].map(s => (
                    <div key={s.label} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: c.border }}>
                      <div>
                        <div className="font-medium text-sm" style={{ color: c.text }}>{s.label}</div>
                        <div className="text-xs mt-0.5" style={{ color: c.textMuted }}>{s.desc}</div>
                      </div>
                      <div className="w-11 h-6 rounded-full flex items-center cursor-pointer px-0.5"
                        style={{ background: s.enabled ? "#E3000F" : c.border, justifyContent: s.enabled ? "flex-end" : "flex-start" }}>
                        <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
