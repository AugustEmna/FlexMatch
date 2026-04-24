import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, Mail, MapPin, Phone, Edit2, Save, X, Loader, Building2, Users } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI } from "../services/api.js";

function normalizeGymResponse(payload) {
  if (!payload) return null;
  if (payload.gym) return payload.gym;
  if (payload.data?.gym) return payload.data.gym;
  if (payload.data) return payload.data;
  return payload;
}

export function OwnerProfile() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();

  const [user, setUser] = useState(null);
  const [gym, setGym] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ gymName: "", phone: "", city: "", description: "" });

  useEffect(() => {
    const stored = localStorage.getItem("flexmatch_user");
    if (!stored) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(stored));

    const fetchGym = async () => {
      try {
        const response = await gymsAPI.getMyGym();
        const data = normalizeGymResponse(response);
        setGym(data);
        setForm({
          gymName: data?.name || "",
          phone: data?.phone || "",
          city: data?.address?.city || "",
          description: data?.description || "",
        });
      } catch {
        setGym(null);
      } finally {
        setLoading(false);
      }
    };

    fetchGym();
  }, [navigate]);

  const handleSave = async () => {
    if (!gym) return;
    setSaving(true);
    try {
      await gymsAPI.updateGym({
        name: form.gymName,
        phone: form.phone,
        description: form.description,
        address: { ...gym?.address, city: form.city },
      });
      setGym((prev) => ({ ...prev, name: form.gymName, phone: form.phone, description: form.description, address: { ...prev?.address, city: form.city } }));
      setEditing(false);
      if (window.showToast) window.showToast("Gym profile updated successfully.", "success");
    } catch {
      if (window.showToast) window.showToast("Failed to update gym profile.", "error");
      else alert("Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("flexmatch_token");
    localStorage.removeItem("flexmatch_user");
    navigate("/");
  };

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.86)" : "rgba(255,255,255,0.96)",
    border: `1px solid ${colors.border}`,
    borderRadius: "16px",
  };

  const inputStyle = {
    background: isDark ? "#0A0A0A" : "#F5F5F5",
    border: `1px solid ${colors.border}`,
    color: colors.text,
    borderRadius: "10px",
    padding: "9px 12px",
    width: "100%",
    outline: "none",
    fontSize: "14px",
  };

  return (
    <div className="min-h-screen" style={{ background: colors.bg }}>
      <header
        className="sticky top-0 z-40 flex items-center gap-3 px-5 border-b"
        style={{
          height: 56,
          borderColor: colors.border,
          background: isDark ? "rgba(10,10,10,0.92)" : "rgba(255,255,255,0.95)",
          backdropFilter: "blur(12px)",
        }}
      >
        <button
          onClick={() => navigate("/owner/dashboard")}
          className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
          style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}
        >
          <ArrowLeft size={16} style={{ color: colors.textMuted }} />
        </button>
        <h1 className="text-xl font-bold flex-1" style={{ color: colors.text }}>Gym Profile</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
          style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.3)", color: "#E3000F" }}
        >
          <LogOut size={15} />Logout
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-6 py-6 space-y-5">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader size={28} className="animate-spin" style={{ color: "#E3000F" }} />
          </div>
        ) : (
          <>
            {!gym && (
              <div className="p-6 md:p-8 rounded-2xl text-center" style={cardStyle}>
                <div className="w-14 h-14 rounded-xl mx-auto mb-4 flex items-center justify-center" style={{ background: "rgba(227,0,15,0.1)" }}>
                  <Building2 size={26} style={{ color: "#E3000F" }} />
                </div>
                <h2 className="text-xl font-bold mb-2" style={{ color: colors.text }}>Finish your gym setup</h2>
                <p className="text-sm mb-5" style={{ color: colors.textMuted }}>
                  Your owner account is active, but your gym profile is still incomplete. Finish setup to make your page visible and professional for clients.
                </p>
                <button
                  onClick={() => navigate("/register")}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                  style={{ background: "#E3000F" }}
                >
                  Complete Setup
                </button>
              </div>
            )}

            <section className="p-6 rounded-xl" style={cardStyle}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-lg font-bold" style={{ background: "#E3000F" }}>
                    {(gym?.name || "G")[0]}
                  </div>
                  <div>
                    {editing && gym ? (
                      <input
                        style={{ ...inputStyle, marginBottom: "6px" }}
                        value={form.gymName}
                        onChange={(e) => setForm({ ...form, gymName: e.target.value })}
                        onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
                        onBlur={(e) => (e.target.style.borderColor = colors.border)}
                      />
                    ) : (
                      <h2 className="text-xl font-bold" style={{ color: colors.text }}>{gym?.name || "Your Gym"}</h2>
                    )}
                    <p className="text-sm" style={{ color: colors.textMuted }}>
                      {user?.firstName} {user?.lastName} · Gym Owner
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {editing && gym ? (
                    <>
                      <button onClick={() => setEditing(false)} className="p-2 rounded-lg" style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
                        <X size={15} style={{ color: colors.textMuted }} />
                      </button>
                      <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-white" style={{ background: "#E3000F" }}>
                        {saving ? <Loader size={13} className="animate-spin" /> : <Save size={13} />}Save
                      </button>
                    </>
                  ) : gym ? (
                    <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm" style={{ background: colors.card, border: `1px solid ${colors.border}`, color: colors.text }}>
                      <Edit2 size={13} />Edit
                    </button>
                  ) : (
                    <button onClick={() => navigate("/owner/services")} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium" style={{ background: "rgba(227,0,15,0.1)", border: "1px solid rgba(227,0,15,0.25)", color: "#E3000F" }}>
                      Manage Services
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin size={16} style={{ color: "#E3000F", flexShrink: 0 }} />
                  {editing && gym ? (
                    <input
                      style={inputStyle}
                      value={form.city}
                      placeholder="City"
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
                      onBlur={(e) => (e.target.style.borderColor = colors.border)}
                    />
                  ) : (
                    <span style={{ color: colors.text }}>{gym?.address?.city || "—"}</span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={16} style={{ color: "#E3000F", flexShrink: 0 }} />
                  {editing && gym ? (
                    <input
                      style={inputStyle}
                      value={form.phone}
                      placeholder="+216 XX XXX XXX"
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
                      onBlur={(e) => (e.target.style.borderColor = colors.border)}
                    />
                  ) : (
                    <span style={{ color: colors.text }}>{gym?.phone || "—"}</span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={16} style={{ color: "#E3000F", flexShrink: 0 }} />
                  <span style={{ color: colors.text }}>{user?.email}</span>
                </div>
              </div>

              {editing && gym && (
                <div className="mt-3">
                  <label className="block text-xs mb-1.5" style={{ color: colors.textMuted }}>Description</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }}
                    value={form.description}
                    placeholder="Describe your gym..."
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
                    onBlur={(e) => (e.target.style.borderColor = colors.border)}
                  />
                </div>
              )}
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { label: "Capacity", value: gym?.capacity || "—" },
                { label: "Services", value: gym?.services?.length || 0 },
                { label: "Status", value: gym?.isActive ? "Active" : "Inactive" },
              ].map((stat) => (
                <div key={stat.label} className="p-4 rounded-xl text-center" style={cardStyle}>
                  <div className="text-xl font-bold" style={{ color: stat.label === "Status" ? (gym?.isActive ? "#22C55E" : "#E3000F") : colors.text }}>
                    {stat.value}
                  </div>
                  <div className="text-xs mt-1" style={{ color: colors.textMuted }}>{stat.label}</div>
                </div>
              ))}
            </section>

            {gym?.services?.length > 0 && (
              <section className="p-6 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-3" style={{ color: colors.text }}>Services</h3>
                <div className="flex flex-wrap gap-2">
                  {gym.services.map((s) => (
                    <span key={s._id || s.name} className="px-3 py-1.5 rounded-full text-sm" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      {s.name}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-1.5" style={{ color: colors.text }}>
                  <Building2 size={16} style={{ color: "#E3000F" }} />
                  <span className="text-sm font-semibold">Profile quality</span>
                </div>
                <p className="text-sm" style={{ color: colors.textMuted }}>
                  {gym ? "Gym profile is connected and visible to clients." : "Gym details are missing. Complete setup to improve trust and visibility."}
                </p>
              </div>
              <div className="p-4 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-1.5" style={{ color: colors.text }}>
                  <Users size={16} style={{ color: "#E3000F" }} />
                  <span className="text-sm font-semibold">Owner identity</span>
                </div>
                <p className="text-sm" style={{ color: colors.textMuted }}>
                  Keep your phone and city up to date so customers can contact and locate your gym confidently.
                </p>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}