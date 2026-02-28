import { useState, useRef, useCallback } from "react";
import { MapPin, Phone, Clock, Save, Navigation, Crosshair } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { AIChat } from "../components/AIChat.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";

const LOCATION_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaXRuZXNzJTIwdHJhaW5pbmclMjBkYXJrJTIwZHJhbWF0aWMlMjBhdG1vc3BoZXJlfGVufDF8fHx8MTc3MTcwNTkxN3ww&ixlib=rb-4.1.0&q=80&w=1080";

const streets = [
  { x1: "0%", y1: "35%", x2: "100%", y2: "38%" },
  { x1: "0%", y1: "60%", x2: "100%", y2: "58%" },
  { x1: "0%", y1: "80%", x2: "100%", y2: "80%" },
  { x1: "25%", y1: "0%", x2: "22%", y2: "100%" },
  { x1: "55%", y1: "0%", x2: "58%", y2: "100%" },
  { x1: "78%", y1: "0%", x2: "75%", y2: "100%" },
];

const streetLabels = [
  { x: "5%", y: "33%", label: "Av. Habib Bourguiba" },
  { x: "5%", y: "57%", label: "Rue de Carthage" },
  { x: "26%", y: "15%", label: "Av. de la Liberté" },
  { x: "59%", y: "15%", label: "Rue Ibn Khaldoun" },
];

export function GymLocation() {
  const { colors, isDark } = useTheme();
  const [address, setAddress] = useState({
    street: "15 Avenue Habib Bourguiba",
    city: "Tunis", zip: "1000",
    phone: "+216 71 234 567",
    hours: "06:00 - 23:00",
    lat: "36.8065", lng: "10.1815",
  });
  const [saved, setSaved] = useState(false);
  const [pinPos, setPinPos] = useState({ x: 50, y: 48 });
  const [isDragging, setIsDragging] = useState(false);
  const mapRef = useRef(null);

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const getRelativePos = useCallback((e, rect) => {
    const x = Math.min(Math.max(((e.clientX - rect.left) / rect.width) * 100, 2), 98);
    const y = Math.min(Math.max(((e.clientY - rect.top) / rect.height) * 100, 2), 98);
    return { x, y };
  }, []);

  const handleMapMouseDown = (e) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const pinPxX = (pinPos.x / 100) * rect.width;
    const pinPxY = (pinPos.y / 100) * rect.height;
    const dist = Math.sqrt((e.clientX - rect.left - pinPxX) ** 2 + (e.clientY - rect.top - pinPxY) ** 2);
    if (dist < 40) setIsDragging(true);
    e.preventDefault();
  };

  const handleMapMouseMove = useCallback((e) => {
    if (!isDragging || !mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const pos = getRelativePos(e, rect);
    setPinPos(pos);
    const lat = (36.77 + (pos.y / 100) * (-0.1)).toFixed(4);
    const lng = (10.13 + (pos.x / 100) * 0.12).toFixed(4);
    setAddress(prev => ({ ...prev, lat: String(lat), lng: String(lng) }));
  }, [isDragging, getRelativePos]);

  const handleMapClick = (e) => {
    if (!mapRef.current || isDragging) return;
    const rect = mapRef.current.getBoundingClientRect();
    const pos = getRelativePos(e, rect);
    setPinPos(pos);
    const lat = (36.77 + (pos.y / 100) * (-0.1)).toFixed(4);
    const lng = (10.13 + (pos.x / 100) * 0.12).toFixed(4);
    setAddress(prev => ({ ...prev, lat: String(lat), lng: String(lng) }));
  };

  const cardStyle = { background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` };
  const inputStyle = { background: isDark ? "#0A0A0A" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text };

  const InputField = ({ label, value, onChange, icon, placeholder }) => (
    <div>
      <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>{label}</label>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }}>{icon}</div>}
        <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="w-full rounded-xl py-3 text-sm outline-none transition-all"
          style={{ ...inputStyle, paddingLeft: icon ? "40px" : "16px", paddingRight: "16px" }}
          onFocus={e => (e.target.style.borderColor = "#E3000F")}
          onBlur={e => (e.target.style.borderColor = colors.border)} />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={LOCATION_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.18) saturate(0.6)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.6)" : "rgba(240,242,245,0.55)" }} />
      </div>

      <Sidebar role="owner" />

      <div className="flex-1 flex flex-col relative z-10">
        <header className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Gym Location</h1>
            <p className="text-sm" style={{ color: colors.textMuted }}>Manage your gym's location and contact info</p>
          </div>
          <button onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-all duration-200"
            style={{ background: saved ? "#22C55E" : "#E3000F", boxShadow: `0 0 15px ${saved ? "rgba(34,197,94,0.3)" : "rgba(227,0,15,0.3)"}` }}>
            <Save size={16} />
            {saved ? "Saved!" : "Save Changes"}
          </button>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs"
                style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.2)", color: "#E3000F" }}>
                <Crosshair size={13} />
                <span>Click anywhere on the map or drag the red pin to set your gym's exact location</span>
              </div>

              <div ref={mapRef}
                className="rounded-xl overflow-hidden relative select-none"
                style={{ border: `1px solid ${colors.border}`, height: "400px", cursor: isDragging ? "grabbing" : "crosshair", background: isDark ? "#0D1117" : "#1A2332" }}
                onMouseDown={handleMapMouseDown}
                onMouseMove={handleMapMouseMove}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
                onClick={handleMapClick}>
                <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.3 }}>
                  {[10, 20, 30, 40, 50, 60, 70, 80, 90].map(p => (
                    <g key={p}>
                      <line x1={`${p}%`} y1="0" x2={`${p}%`} y2="100%" stroke="#1E3A5F" strokeWidth="0.5" />
                      <line x1="0" y1={`${p}%`} x2="100%" y2={`${p}%`} stroke="#1E3A5F" strokeWidth="0.5" />
                    </g>
                  ))}
                  {streets.map((s, i) => (
                    <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#2A4A6B" strokeWidth={i < 3 ? "6" : "4"} />
                  ))}
                  {streets.map((s, i) => (
                    <line key={"h" + i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#3A6B9F" strokeWidth={i < 3 ? "2" : "1"} />
                  ))}
                  {[
                    { x: "5%", y: "5%", w: "15%", h: "25%" }, { x: "27%", y: "5%", w: "24%", h: "27%" },
                    { x: "60%", y: "5%", w: "13%", h: "27%" }, { x: "5%", y: "40%", w: "15%", h: "17%" },
                    { x: "27%", y: "41%", w: "24%", h: "15%" }, { x: "60%", y: "40%", w: "12%", h: "16%" },
                    { x: "76%", y: "41%", w: "20%", h: "15%" }, { x: "5%", y: "63%", w: "15%", h: "15%" },
                    { x: "27%", y: "62%", w: "24%", h: "16%" }, { x: "60%", y: "62%", w: "12%", h: "16%" },
                    { x: "76%", y: "62%", w: "20%", h: "16%" }, { x: "5%", y: "83%", w: "15%", h: "14%" },
                    { x: "27%", y: "83%", w: "24%", h: "14%" }, { x: "60%", y: "83%", w: "12%", h: "14%" },
                    { x: "76%", y: "83%", w: "20%", h: "14%" },
                  ].map((b, i) => (
                    <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill="#0F1B2A" stroke="#162033" strokeWidth="1" rx="1" />
                  ))}
                </svg>

                {streetLabels.map((sl, i) => (
                  <div key={i} className="absolute text-xs pointer-events-none"
                    style={{ left: sl.x, top: sl.y, color: "#4A7FA8", opacity: 0.85, fontSize: "9px", whiteSpace: "nowrap" }}>
                    {sl.label}
                  </div>
                ))}

                <div className="absolute" style={{ top: "46%", left: "38%", color: "#2A5A8A", fontSize: "11px", fontWeight: "600", opacity: 0.6, pointerEvents: "none" }}>TUNIS</div>

                <div className="absolute transition-none"
                  style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%`, transform: "translate(-50%, -100%)", cursor: "grab", zIndex: 10, filter: `drop-shadow(0 0 ${isDragging ? "20px" : "12px"} rgba(227,0,15,${isDragging ? "0.9" : "0.7"}))` }}>
                  <svg width="32" height="42" viewBox="0 0 32 42" fill="none">
                    <path d="M16 0C7.164 0 0 7.164 0 16C0 28 16 42 16 42C16 42 32 28 32 16C32 7.164 24.836 0 16 0Z" fill="#E3000F" />
                    <circle cx="16" cy="16" r="7" fill="white" />
                    <circle cx="16" cy="16" r="4" fill="#E3000F" />
                  </svg>
                </div>

                <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg text-xs font-mono"
                  style={{ background: "rgba(0,0,0,0.75)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.3)", backdropFilter: "blur(4px)" }}>
                  {address.lat}° N, {address.lng}° E
                </div>

                <button className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white"
                  style={{ background: "#E3000F", boxShadow: "0 0 12px rgba(227,0,15,0.4)" }}
                  onClick={e => { e.stopPropagation(); setPinPos({ x: 50, y: 48 }); setAddress(prev => ({ ...prev, lat: "36.8065", lng: "10.1815" })); }}>
                  <Navigation size={11} />Use Current Location
                </button>
              </div>

              <div className="p-4 rounded-xl" style={cardStyle}>
                <h4 className="text-sm font-medium mb-3" style={{ color: colors.text }}>GPS Coordinates</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs mb-1.5 block" style={{ color: colors.textMuted }}>Latitude</label>
                    <input value={address.lat} onChange={e => setAddress({ ...address, lat: e.target.value })}
                      className="w-full rounded-lg px-3 py-2.5 text-sm outline-none font-mono" style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = colors.border)} />
                  </div>
                  <div>
                    <label className="text-xs mb-1.5 block" style={{ color: colors.textMuted }}>Longitude</label>
                    <input value={address.lng} onChange={e => setAddress({ ...address, lng: e.target.value })}
                      className="w-full rounded-lg px-3 py-2.5 text-sm outline-none font-mono" style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = "#E3000F")}
                      onBlur={e => (e.target.style.borderColor = colors.border)} />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Address Information</h3>
                <div className="space-y-4">
                  <InputField label="Street Address" value={address.street} onChange={v => setAddress({ ...address, street: v })} icon={<MapPin size={16} />} placeholder="Street address" />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>City</label>
                      <select value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })}
                        className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle}
                        onFocus={e => (e.target.style.borderColor = "#E3000F")}
                        onBlur={e => (e.target.style.borderColor = colors.border)}>
                        {["Tunis", "Sfax", "Sousse", "Monastir", "Bizerte", "Nabeul", "Ariana", "Ben Arous"].map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <InputField label="Postal Code" value={address.zip} onChange={v => setAddress({ ...address, zip: v })} placeholder="1000" />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Contact & Hours</h3>
                <div className="space-y-4">
                  <InputField label="Contact Phone" value={address.phone} onChange={v => setAddress({ ...address, phone: v })} icon={<Phone size={16} />} placeholder="+216 XX XXX XXX" />
                  <InputField label="Operating Hours" value={address.hours} onChange={v => setAddress({ ...address, hours: v })} icon={<Clock size={16} />} placeholder="06:00 - 23:00" />
                </div>
              </div>

              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Days of Operation</h3>
                <div className="flex gap-2 flex-wrap">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
                    <button key={day}
                      className="w-10 h-10 rounded-lg text-sm font-medium transition-all"
                      style={{ background: i < 6 ? "rgba(227,0,15,0.1)" : (isDark ? "#0A0A0A" : "#F0F2F5"), color: i < 6 ? "#E3000F" : colors.textMuted, border: `1px solid ${i < 6 ? "#E3000F" : colors.border}` }}
                      onClick={e => {
                        const el = e.currentTarget;
                        const isActive = el.style.borderColor === "rgb(227, 0, 15)";
                        el.style.borderColor = isActive ? colors.border : "#E3000F";
                        el.style.background = isActive ? (isDark ? "#0A0A0A" : "#F0F2F5") : "rgba(227,0,15,0.1)";
                        el.style.color = isActive ? colors.textMuted : "#E3000F";
                      }}>
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl flex items-start gap-3"
                style={{ background: "rgba(227,0,15,0.05)", border: "1px solid rgba(227,0,15,0.15)" }}>
                <MapPin size={18} style={{ color: "#E3000F", flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <div className="text-sm font-medium" style={{ color: colors.text }}>Current Location</div>
                  <div className="text-xs mt-0.5" style={{ color: colors.textMuted }}>{address.street}, {address.city} {address.zip}</div>
                  <div className="text-xs mt-0.5" style={{ color: colors.textMuted }}>{address.hours} · {address.phone}</div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      <AIChat />
    </div>
  );
}