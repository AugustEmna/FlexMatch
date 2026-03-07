import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Save, Loader, CheckCircle } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { gymsAPI } from "../services/api.js";

const TUNISIAN_CITIES = ["Tunis", "Sfax", "Sousse", "Monastir", "Bizerte", "Nabeul", "Ariana", "Ben Arous", "Gabès", "Le Kef"];

export function GymLocation() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();

  const [gym, setGym] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    street: "", city: "", state: "", zipCode: "",
    lat: "", lng: "",
  });

  useEffect(() => {
    const fetchGym = async () => {
      try {
        const data = await gymsAPI.getMyGym();
        setGym(data);
        setForm({
          street: data.address?.street || "",
          city: data.address?.city || "",
          state: data.address?.state || "",
          zipCode: data.address?.zipCode || "",
          lat: data.location?.coordinates?.[1] || "",
          lng: data.location?.coordinates?.[0] || "",
        });
      } catch (err) {
        setError("Failed to load gym data.");
      } finally {
        setLoading(false);
      }
    };
    fetchGym();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await gymsAPI.updateGym({
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          zipCode: form.zipCode,
        },
        ...(form.lat && form.lng && {
          location: {
            type: "Point",
            coordinates: [parseFloat(form.lng), parseFloat(form.lat)],
          }
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err?.message || "Failed to save location.");
    } finally {
      setSaving(false);
    }
  };

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.95)",
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
  };

  const inputStyle = {
    background: isDark ? "#0A0A0A" : "#F5F5F5",
    border: `1px solid ${colors.border}`,
    color: colors.text,
    borderRadius: "10px",
    padding: "10px 14px",
    width: "100%",
    outline: "none",
    fontSize: "14px",
  };

  return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role="owner" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.text }}>Gym Location</h1>
            <p className="text-sm mt-1" style={{ color: colors.textMuted }}>Update your gym's address and map coordinates</p>
          </div>

          {error && (
            <div className="p-3 rounded-lg text-sm" style={{ background: "rgba(227,0,15,0.1)", border: "1px solid #E3000F", color: "#E3000F" }}>
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader size={28} className="animate-spin" style={{ color: "#E3000F" }} />
            </div>
          ) : (
            <>
              <div className="p-6 rounded-xl space-y-4" style={cardStyle}>
                <h3 className="font-semibold flex items-center gap-2" style={{ color: colors.text }}>
                  <MapPin size={18} style={{ color: "#E3000F" }} />Address
                </h3>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: colors.textMuted }}>Street Address</label>
                  <input style={inputStyle} value={form.street} placeholder="e.g. 15 Avenue Habib Bourguiba"
                    onChange={e => setForm({ ...form, street: e.target.value })}
                    onFocus={e => (e.target.style.borderColor = "#E3000F")}
                    onBlur={e => (e.target.style.borderColor = colors.border)} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: colors.textMuted }}>City</label>
                    <select style={{ ...inputStyle, cursor: "pointer" }} value={form.city}
                      onChange={e => setForm({ ...form, city: e.target.value })}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = colors.border)}>
                      <option value="">Select city</option>
                      {TUNISIAN_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: colors.textMuted }}>ZIP Code</label>
                    <input style={inputStyle} value={form.zipCode} placeholder="e.g. 1000"
                      onChange={e => setForm({ ...form, zipCode: e.target.value })}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = colors.border)} />
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-xl space-y-4" style={cardStyle}>
                <h3 className="font-semibold" style={{ color: colors.text }}>GPS Coordinates (optional)</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: colors.textMuted }}>Latitude</label>
                    <input style={inputStyle} type="number" value={form.lat} placeholder="e.g. 36.8065"
                      onChange={e => setForm({ ...form, lat: e.target.value })}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = colors.border)} />
                  </div>
                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: colors.textMuted }}>Longitude</label>
                    <input style={inputStyle} type="number" value={form.lng} placeholder="e.g. 10.1815"
                      onChange={e => setForm({ ...form, lng: e.target.value })}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = colors.border)} />
                  </div>
                </div>
              </div>

              {/* Map preview */}
              {form.lat && form.lng && (
                <div className="rounded-xl overflow-hidden" style={{ height: "250px", border: `1px solid ${colors.border}` }}>
                  <iframe title="Location Preview" className="w-full h-full"
                    style={{ filter: isDark ? "invert(90%) hue-rotate(180deg) brightness(0.85)" : "none", border: "none" }}
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(form.lng) - 0.02}%2C${parseFloat(form.lat) - 0.01}%2C${parseFloat(form.lng) + 0.02}%2C${parseFloat(form.lat) + 0.01}&layer=mapnik&marker=${form.lat}%2C${form.lng}`} />
                </div>
              )}

              <button onClick={handleSave} disabled={saving}
                className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all"
                style={{ background: saved ? "#22C55E" : "#E3000F", opacity: saving ? 0.7 : 1 }}>
                {saving ? <><Loader size={16} className="animate-spin" />Saving...</>
                  : saved ? <><CheckCircle size={16} />Saved!</>
                  : <><Save size={16} />Save Location</>}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}