import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, Mail, Shield, Edit2, Save, X, Loader, Lock } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { adminAPI } from "../services/api.js";

export function AdminProfile() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [passwordForm, setPasswordForm] = useState({ current: "", newPass: "", confirm: "" });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("flexmatch_user");
    if (!stored) { navigate("/admin"); return; }
    const u = JSON.parse(stored);
    setUser(u);
    setForm({ firstName: u.firstName || "Super", lastName: u.lastName || "Admin", email: u.email || "" });

    const fetchStats = async () => {
      try {
        const res = await adminAPI.getStats();
        setStats(res.stats || res);
      } catch { setStats(null); }
      finally { setLoading(false); }
    };
    fetchStats();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("flexmatch_token");
    localStorage.removeItem("flexmatch_user");
    navigate("/");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updatedUser = { ...user, firstName: form.firstName, lastName: form.lastName };
      localStorage.setItem("flexmatch_user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setEditing(false);
    } catch {
      alert("Failed to save.");
    } finally {
      setSaving(false);
    }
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

  return (
    <div className="min-h-screen" style={{ background: colors.bg }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-5 border-b"
        style={{ height: 56, background: isDark ? "rgba(10,10,10,0.88)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
        <button onClick={() => navigate("/admin/dashboard")}
          className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
          style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
          <ArrowLeft size={16} style={{ color: colors.textMuted }} />
        </button>
        <h1 className="text-xl font-bold flex-1" style={{ color: colors.text }}>Admin Profile</h1>
        <button onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
          style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.3)", color: "#E3000F" }}>
          <LogOut size={15} />Logout
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-6 space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader size={28} className="animate-spin" style={{ color: "#E3000F" }} />
          </div>
        ) : (
          <>
            {/* Profile card */}
            <div className="p-6 rounded-xl" style={cardStyle}>
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold"
                    style={{ background: "#E3000F" }}>
                    {form.firstName?.[0] || "A"}
                  </div>
                  <div>
                    {editing ? (
                      <div className="flex gap-2 mb-1">
                        <input style={{ ...inputStyle, width: "110px" }} value={form.firstName}
                          onChange={e => setForm({ ...form, firstName: e.target.value })}
                          onFocus={e => (e.target.style.borderColor = "#E3000F")}
                          onBlur={e => (e.target.style.borderColor = colors.border)} />
                        <input style={{ ...inputStyle, width: "110px" }} value={form.lastName}
                          onChange={e => setForm({ ...form, lastName: e.target.value })}
                          onFocus={e => (e.target.style.borderColor = "#E3000F")}
                          onBlur={e => (e.target.style.borderColor = colors.border)} />
                      </div>
                    ) : (
                      <h2 className="text-xl font-bold" style={{ color: colors.text }}>
                        {form.firstName} {form.lastName}
                      </h2>
                    )}
                    <div className="flex items-center gap-1.5 mt-1">
                      <Shield size={13} style={{ color: "#E3000F" }} />
                      <span className="text-sm" style={{ color: "#E3000F" }}>Super Administrator</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {editing ? (
                    <>
                      <button onClick={() => setEditing(false)} className="p-2 rounded-lg"
                        style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
                        <X size={15} style={{ color: colors.textMuted }} />
                      </button>
                      <button onClick={handleSave} disabled={saving}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-white"
                        style={{ background: "#E3000F" }}>
                        {saving ? <Loader size={13} className="animate-spin" /> : <Save size={13} />}Save
                      </button>
                    </>
                  ) : (
                    <button onClick={() => setEditing(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm"
                      style={{ background: colors.card, border: `1px solid ${colors.border}`, color: colors.text }}>
                      <Edit2 size={13} />Edit
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t" style={{ borderColor: colors.border }}>
                <div className="flex items-center gap-3">
                  <Mail size={16} style={{ color: "#E3000F", flexShrink: 0 }} />
                  <span style={{ color: colors.text }}>{user?.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Shield size={16} style={{ color: "#E3000F", flexShrink: 0 }} />
                  <span style={{ color: colors.text }}>Full Platform Access</span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Total Gyms",    value: stats?.totalGyms ?? "—" },
                { label: "Total Clients", value: stats?.totalClients ?? "—" },
                { label: "Total Revenue", value: stats?.totalRevenue ? `${stats.totalRevenue.toLocaleString()} DT` : "—" },
              ].map(stat => (
                <div key={stat.label} className="p-4 rounded-xl text-center" style={cardStyle}>
                  <div className="text-xl font-bold" style={{ color: "#E3000F" }}>{stat.value}</div>
                  <div className="text-xs mt-1" style={{ color: colors.textMuted }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Change password */}
            <div className="p-6 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2" style={{ color: colors.text }}>
                  <Lock size={16} style={{ color: "#E3000F" }} />Change Password
                </h3>
                <button onClick={() => setShowPasswordForm(!showPasswordForm)}
                  className="text-sm px-3 py-1.5 rounded-lg transition-all"
                  style={{ background: showPasswordForm ? "rgba(227,0,15,0.1)" : colors.card, color: showPasswordForm ? "#E3000F" : colors.textMuted, border: `1px solid ${showPasswordForm ? "rgba(227,0,15,0.3)" : colors.border}` }}>
                  {showPasswordForm ? "Cancel" : "Change"}
                </button>
              </div>
              {showPasswordForm && (
                <div className="space-y-3">
                  {[
                    { label: "Current Password", key: "current" },
                    { label: "New Password", key: "newPass" },
                    { label: "Confirm Password", key: "confirm" },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-xs mb-1.5" style={{ color: colors.textMuted }}>{f.label}</label>
                      <input type="password" style={inputStyle}
                        value={passwordForm[f.key]}
                        onChange={e => setPasswordForm({ ...passwordForm, [f.key]: e.target.value })}
                        onFocus={e => (e.target.style.borderColor = "#E3000F")}
                        onBlur={e => (e.target.style.borderColor = colors.border)} />
                    </div>
                  ))}
                  <button className="w-full py-2.5 rounded-xl text-white text-sm font-semibold mt-2"
                    style={{ background: "#E3000F" }}>
                    Update Password
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}