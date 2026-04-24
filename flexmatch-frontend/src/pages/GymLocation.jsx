import { useState, useEffect, useRef } from "react";
import { MapPin, Save, Loader, CheckCircle, Navigation } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { gymsAPI } from "../services/api.js";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const TUNISIAN_CITIES = ["Tunis", "Sfax", "Sousse", "Monastir", "Bizerte", "Nabeul", "Ariana", "Ben Arous", "Gabès", "Le Kef"];

// Component to handle map clicks
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function GymLocation() {
  const { colors, isDark } = useTheme();
  const mapRef = useRef(null);

  const [gym, setGym] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);

  const [form, setForm] = useState({
    street: "", city: "", zipCode: "",
    lat: 36.8065, lng: 10.1815, // Default: Tunis
  });

  useEffect(() => {
    const fetchGym = async () => {
      try {
        const res = await gymsAPI.getMyGym();
        const data = res.gym || res;
        setGym(data);
        setForm({
          street: data.address?.street || "",
          city: data.address?.city || "",
          zipCode: data.address?.zipCode || "",
          lat: data.location?.coordinates?.[1] || 36.8065,
          lng: data.location?.coordinates?.[0] || 10.1815,
        });
      } catch (err) {
        setError("Failed to load gym data.");
      } finally {
        setLoading(false);
      }
    };
    fetchGym();
  }, []);

  const handleAutoLocate = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm(f => ({ ...f, lat: latitude, lng: longitude }));
        mapRef.current?.setView([latitude, longitude], 16);
        setLocating(false);
      },
      () => {
        setError("Could not get your location. Please click on the map manually.");
        setLocating(false);
      }
    );
  };

  const handleLocationSelect = (lat, lng) => {
    setForm(f => ({ ...f, lat, lng }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await gymsAPI.updateGym(gym._id, {
        address: { street: form.street, city: form.city, zipCode: form.zipCode },
        location: {
          type: "Point",
          coordinates: [parseFloat(form.lng), parseFloat(form.lat)],
        },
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
      <Sidebar role="owner" isOpen={true} />
      <div className="flex-1 overflow-y-auto p-6" style={{ marginLeft: window.innerWidth >= 768 ? "240px" : "0" }}>
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.text }}>Gym Location</h1>
            <p className="text-sm mt-1" style={{ color: colors.textMuted }}>
              Click on the map to set your gym's location, or use auto-detect
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg text-sm" style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent)", color: "var(--color-accent)" }}>
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader size={28} className="animate-spin" style={{ color: "var(--color-accent)" }} />
            </div>
          ) : (
            <>
              {/* Map */}
              <div className="rounded-xl overflow-hidden" style={{ height: "400px", border: `1px solid ${colors.border}`, position: "relative" }}>
                <MapContainer
                  center={[form.lat, form.lng]}
                  zoom={14}
                  style={{ height: "100%", width: "100%" }}
                  ref={mapRef}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[form.lat, form.lng]} />
                  <MapClickHandler onLocationSelect={handleLocationSelect} />
                </MapContainer>

                {/* Auto-locate button overlay */}
                <button onClick={handleAutoLocate} disabled={locating}
                  className="ds-btn-md absolute bottom-4 right-4 z-[1000] flex items-center gap-2 rounded-xl text-white text-sm font-medium shadow-lg"
                  style={{ background: "var(--color-accent)" }}>
                  {locating
                    ? <><Loader size={14} className="animate-spin" /> Locating...</>
                    : <><Navigation size={14} /> Use My Location</>}
                </button>
              </div>

              {/* Coordinates display */}
              <div className="p-4 rounded-xl flex items-center gap-3" style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent-muted)" }}>
                <MapPin size={18} style={{ color: "var(--color-accent)" }} />
                <div>
                  <p className="text-sm font-medium" style={{ color: colors.text }}>Selected Location</p>
                  <p className="text-xs" style={{ color: colors.textMuted }}>
                    Lat: {form.lat.toFixed ? form.lat.toFixed(6) : form.lat} · Lng: {form.lng.toFixed ? form.lng.toFixed(6) : form.lng}
                  </p>
                </div>
                <p className="text-xs ml-auto" style={{ color: colors.textMuted }}>Click map to change</p>
              </div>

              {/* Address form */}
              <div className="p-6 rounded-xl space-y-4" style={cardStyle}>
                <h3 className="font-semibold flex items-center gap-2" style={{ color: colors.text }}>
                  <MapPin size={18} style={{ color: "var(--color-accent)" }} /> Address Details
                </h3>
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: colors.textMuted }}>Street Address</label>
                  <input style={inputStyle} value={form.street} placeholder="e.g. 15 Avenue Habib Bourguiba"
                    onChange={e => setForm({ ...form, street: e.target.value })}
                    className="ds-input-md"
                    onFocus={e => (e.target.style.borderColor = "var(--color-accent)")}
                    onBlur={e => (e.target.style.borderColor = colors.border)} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: colors.textMuted }}>City</label>
                    <select className="ds-input-md" style={{ ...inputStyle, cursor: "pointer" }} value={form.city}
                      onChange={e => setForm({ ...form, city: e.target.value })}>
                      <option value="">Select city</option>
                      {TUNISIAN_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: colors.textMuted }}>ZIP Code</label>
                    <input className="ds-input-md" style={inputStyle} value={form.zipCode} placeholder="e.g. 1000"
                      onChange={e => setForm({ ...form, zipCode: e.target.value })}
                      onFocus={e => (e.target.style.borderColor = "var(--color-accent)")}
                      onBlur={e => (e.target.style.borderColor = colors.border)} />
                  </div>
                </div>
              </div>

              <button onClick={handleSave} disabled={saving}
                className="ds-btn-md w-full rounded-xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: saved ? "#22C55E" : "var(--color-accent)", opacity: saving ? 0.7 : 1 }}>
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