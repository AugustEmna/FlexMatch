import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, LogOut, ArrowLeft, Loader, Save, Edit2, X, Dumbbell, Weight, Menu, Sun, Moon } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { authAPI, bookingsAPI } from "../services/api.js";

const statusStyle = {
  CONFIRMED: { bg: "rgba(34,197,94,0.1)", color: "#22C55E" },
  COMPLETED: { bg: "rgba(59,130,246,0.1)", color: "#3B82F6" },
  CANCELLED: { bg: "rgba(227,0,15,0.08)", color: "#E3000F" },
  PENDING:   { bg: "rgba(250,204,21,0.1)", color: "#FACC15" },
};

export function ClientProfile() {
  const navigate = useNavigate();
  const { colors, toggleTheme, isDark } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", weight: "", height: "" });

  useEffect(() => {
    const stored = localStorage.getItem("flexmatch_user");
    if (!stored) { navigate("/login"); return; }
    const u = JSON.parse(stored);
    setUser(u);
    setForm({ firstName: u.firstName || "", lastName: u.lastName || "", weight: u.weight || "", height: u.height || "" });

    const fetchBookings = async () => {
      try {
        const res = await bookingsAPI.getMyBookings();
        const data = Array.isArray(res) ? res : res.bookings || [];
        setBookings(data.slice(0, 5));
      } catch { setBookings([]); }
      finally { setLoading(false); }
    };
    fetchBookings();
  }, [navigate]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authAPI.updateProfile({
        firstName: form.firstName,
        lastName: form.lastName,
        ...(form.weight && { weight: Number(form.weight) }),
        ...(form.height && { height: Number(form.height) }),
      });
      const updatedUser = { ...user, ...form };
      localStorage.setItem("flexmatch_user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setEditing(false);
    } catch (err) {
      alert("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("flexmatch_token");
    localStorage.removeItem("flexmatch_user");
    navigate("/login");
  };

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)",
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
  };

  const inputStyle = {
    background: isDark ? "#0A0A0A" : "#F5F5F5",
    border: `1px solid ${colors.border}`,
    color: colors.text, borderRadius: "8px",
    padding: "8px 12px", width: "100%", outline: "none", fontSize: "14px",
  };

  if (!user) return null;

  return (
    <div className="min-h-screen" style={{ background: colors.bg }}>
      <nav className="sticky top-0 z-40 px-5 border-b"
        style={{ height: 56, background: isDark ? "rgba(10,10,10,0.88)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/client/dashboard")} className="p-2 rounded-lg"
              style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
              <ArrowLeft size={18} style={{ color: colors.text }} />
            </button>
            <h1 className="text-xl font-bold" style={{ color: colors.text }}>My Profile</h1>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
            style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.3)", color: "#E3000F" }}>
            <LogOut size={15} />Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Profile card */}
        <div className="p-8 rounded-2xl" style={cardStyle}>
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold"
                style={{ background: "#E3000F" }}>
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
              <div>
                {editing ? (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input style={{ ...inputStyle, width: "120px" }} value={form.firstName}
                        onChange={e => setForm({ ...form, firstName: e.target.value })}
                        onFocus={e => (e.target.style.borderColor = "#E3000F")}
                        onBlur={e => (e.target.style.borderColor = colors.border)} />
                      <input style={{ ...inputStyle, width: "120px" }} value={form.lastName}
                        onChange={e => setForm({ ...form, lastName: e.target.value })}
                        onFocus={e => (e.target.style.borderColor = "#E3000F")}
                        onBlur={e => (e.target.style.borderColor = colors.border)} />
                    </div>
                    <div className="flex gap-2">
                      <input style={{ ...inputStyle, width: "90px" }} type="number" value={form.weight}
                        placeholder="Weight kg" onChange={e => setForm({ ...form, weight: e.target.value })}
                        onFocus={e => (e.target.style.borderColor = "#E3000F")}
                        onBlur={e => (e.target.style.borderColor = colors.border)} />
                      <input style={{ ...inputStyle, width: "90px" }} type="number" value={form.height}
                        placeholder="Height cm" onChange={e => setForm({ ...form, height: e.target.value })}
                        onFocus={e => (e.target.style.borderColor = "#E3000F")}
                        onBlur={e => (e.target.style.borderColor = colors.border)} />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold" style={{ color: colors.text }}>
                      {user.firstName} {user.lastName}
                    </h2>
                    <p style={{ color: colors.textMuted }}>
                      {user.role === "CLIENT" ? "Athlete Profile" : user.role}
                    </p>
                    <div className="flex gap-4 mt-2 text-sm" style={{ color: colors.textMuted }}>
                      {user.weight && <span className="flex items-center gap-1"><Weight size={13} />{user.weight} kg</span>}
                      {user.height && <span className="flex items-center gap-1"><Dumbbell size={13} />{user.height} cm</span>}
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              {editing ? (
                <>
                  <button onClick={() => setEditing(false)} className="p-2 rounded-lg"
                    style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
                    <X size={16} style={{ color: colors.textMuted }} />
                  </button>
                  <button onClick={handleSave} disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white"
                    style={{ background: "#E3000F" }}>
                    {saving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
                    Save
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
                  style={{ background: colors.card, border: `1px solid ${colors.border}`, color: colors.text }}>
                  <Edit2 size={14} />Edit
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t" style={{ borderColor: colors.border }}>
            <div className="space-y-1">
              <p className="text-sm" style={{ color: colors.textMuted }}>Email</p>
              <div className="flex items-center gap-2 text-sm" style={{ color: colors.text }}>
                <Mail size={15} />{user.email}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm" style={{ color: colors.textMuted }}>Role</p>
              <p className="text-sm font-medium" style={{ color: colors.text }}>{user.role}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm" style={{ color: colors.textMuted }}>Account Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: "#22C55E" }} />
                <p className="text-sm" style={{ color: "#22C55E" }}>Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Bookings", value: bookings.length },
            { label: "Completed", value: bookings.filter(b => b.status === "COMPLETED").length },
            { label: "Upcoming", value: bookings.filter(b => b.status === "CONFIRMED" || b.status === "PENDING").length },
          ].map(stat => (
            <div key={stat.label} className="p-5 rounded-xl text-center" style={cardStyle}>
              <div className="text-2xl font-bold" style={{ color: "#E3000F" }}>{stat.value}</div>
              <div className="text-xs mt-1" style={{ color: colors.textMuted }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Recent bookings */}
        <div className="p-6 rounded-xl" style={cardStyle}>
          <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>Recent Bookings</h3>
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader size={24} className="animate-spin" style={{ color: "#E3000F" }} />
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-sm text-center py-6" style={{ color: colors.textMuted }}>No bookings yet</p>
          ) : (
            <div className="space-y-3">
              {bookings.map(b => {
                const st = statusStyle[b.status] || statusStyle.PENDING;
                return (
                  <div key={b._id} className="p-4 rounded-lg flex items-center justify-between"
                    style={{ background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)" }}>
                    <div>
                      <p className="font-medium text-sm" style={{ color: colors.text }}>
                        {b.serviceId?.name || "Session"} at {b.gymId?.name || "Gym"}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: colors.textMuted }}>
                        {b.slotId?.date ? new Date(b.slotId.date).toLocaleDateString() : "—"}
                        {b.slotId?.startTime ? ` · ${b.slotId.startTime}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium"
                        style={{ background: st.bg, color: st.color }}>{b.status}</span>
                      <p className="text-sm font-medium" style={{ color: colors.text }}>{b.totalPrice || 0} DT</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}