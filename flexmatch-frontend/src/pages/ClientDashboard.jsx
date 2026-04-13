import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, MapPin, Star, Calendar, Clock, Bell,
  Grid3x3, Map as MapIcon, Navigation, Sun, Moon, LogOut, Loader, Menu,
  X, Sparkles, ChevronRight, Filter, Flame, ArrowRight, Zap,
} from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { AIChat } from "../components/AIChat.jsx";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, bookingsAPI, notificationsAPI, aiAPI } from "../services/api.js";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const createIcon = (color, size = 36) => L.divIcon({
  className: "",
  html: `<div style="width:${size}px;height:${size}px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid rgba(255,255,255,0.9);box-shadow:0 4px 15px ${color}88;"></div>`,
  iconSize: [size, size], iconAnchor: [size / 2, size], popupAnchor: [0, -size],
});
const gymIcon = createIcon("#E3000F");
const aiGymIcon = createIcon("#F59E0B", 42);
const userIconMarker = L.divIcon({
  className: "",
  html: `<div style="position:relative"><div style="width:20px;height:20px;background:#3B82F6;border-radius:50%;border:3px solid white;box-shadow:0 0 0 4px rgba(59,130,246,0.3)"></div><div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:40px;height:40px;background:rgba(59,130,246,0.2);border-radius:50%;animation:pulse 2s infinite"></div></div>`,
  iconSize: [20, 20], iconAnchor: [10, 10],
});

const DARK_TILE = "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png";
const DARK_TILE_LABELS = "https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png";
const logoImg = "/logo.png";

function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView(center, zoom || 13, { animate: true }); }, [center]);
  return null;
}

function MapSearch({ onSearch }) {
  const [q, setQ] = useState("");
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000]" style={{ width: "min(320px, calc(100% - 32px))" }}>
      <div className="flex items-center gap-2 px-4 py-3 rounded-2xl"
        style={{ background: "rgba(10,10,10,0.92)", border: "1px solid rgba(227,0,15,0.3)", backdropFilter: "blur(12px)" }}>
        <Search size={15} style={{ color: "#E3000F" }} />
        <input value={q} onChange={e => { setQ(e.target.value); onSearch(e.target.value); }}
          placeholder="Search gyms on map..."
          className="flex-1 bg-transparent outline-none text-sm text-white placeholder-gray-500" />
        {q && <button onClick={() => { setQ(""); onSearch(""); }}><X size={14} style={{ color: "#666" }} /></button>}
      </div>
    </div>
  );
}

export function ClientDashboard() {
  const navigate = useNavigate();
  const { colors, toggleTheme, isDark } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [mapSearch, setMapSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sportType, setSportType] = useState("all");
  const [nearRadius, setNearRadius] = useState(5000);
  const [showNearMe, setShowNearMe] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);

  const [user, setUser] = useState(null);
  const [gyms, setGyms] = useState([]);
  const [aiGyms, setAiGyms] = useState([]);
  const [aiRecommended, setAiRecommended] = useState([]);
  const [nextBooking, setNextBooking] = useState(null);
  const [allBookings, setAllBookings] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("flexmatch_user");
    if (!storedUser) { navigate("/login"); return; }
    const u = JSON.parse(storedUser);
    setUser(u);

    const fetchData = async () => {
      try {
        const [gymsData, bookingsData, notifData] = await Promise.allSettled([
          gymsAPI.getAllGyms(),
          bookingsAPI.getMyBookings(),
          notificationsAPI.getUnreadCount(),
        ]);
        if (gymsData.status === "fulfilled") {
          const list = Array.isArray(gymsData.value) ? gymsData.value : gymsData.value.gyms || [];
          setGyms(list);
        }
        if (bookingsData.status === "fulfilled") {
          const b = Array.isArray(bookingsData.value) ? bookingsData.value : bookingsData.value.bookings || [];
          setAllBookings(b);
          setNextBooking(b.find(x => x.status === "CONFIRMED" || x.status === "PENDING") || null);
        }
        if (notifData.status === "fulfilled") setUnreadCount(notifData.value.count || 0);
        if (u?.id) {
          try {
            const rec = await aiAPI.getRecommendations(u.id, 3);
            setAiRecommended(rec.recommendations?.map(r => r.gym_id) || []);
          } catch { }
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [navigate]);

  useEffect(() => {
    if (gyms.length > 0) {
      const picks = aiRecommended.length > 0
        ? gyms.filter(g => aiRecommended.includes(g._id))
        : gyms.filter(g => g.isActive).slice(0, 3);
      setAiGyms(picks.slice(0, 3));
    }
  }, [aiRecommended, gyms]);

  const handleGetLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => { setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setShowNearMe(true); setLocating(false); setViewMode("map"); },
      () => { setLocating(false); alert("Could not get your location."); }
    );
  };

  const handleSearch = async (q) => {
    setSearchQuery(q);
    try {
      const r = await gymsAPI.getAllGyms({ search: q });
      setGyms(Array.isArray(r) ? r : r.gyms || []);
    } catch { }
  };

  const filteredGyms = gyms.filter(g => {
    if (availableOnly && !g.isActive) return false;
    if (sportType !== "all") {
      if (!g.services?.some(s => s.type?.toLowerCase().includes(sportType) || s.name?.toLowerCase().includes(sportType))) return false;
    }
    if (mapSearch && !g.name?.toLowerCase().includes(mapSearch.toLowerCase()) && !g.address?.city?.toLowerCase().includes(mapSearch.toLowerCase())) return false;
    return true;
  });

  const gymsOnMap = filteredGyms.filter(g => g.location?.coordinates?.[0] && g.location?.coordinates?.[1]);
  const nearbyGyms = showNearMe && userLocation
    ? gymsOnMap.filter(g => {
      const d = Math.sqrt(Math.pow((g.location.coordinates[1] - userLocation.lat) * 111000, 2) + Math.pow((g.location.coordinates[0] - userLocation.lng) * 111000, 2));
      return d <= nearRadius;
    }) : gymsOnMap;

  const isAI = id => aiRecommended.includes(id);
  const completedCount = allBookings.filter(b => b.status === "COMPLETED").length;
  const visitedGyms = new Set(allBookings.map(b => b.gymId?._id || b.gymId)).size;
  const totalSpent = allBookings.filter(b => b.paymentStatus === "PAID").reduce((s, b) => s + (b.totalPrice || 0), 0);
  const getUserInitials = () => `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase();
  const getUserName = () => user?.firstName || "User";
  const handleLogout = () => { localStorage.removeItem("flexmatch_token"); localStorage.removeItem("flexmatch_user"); navigate("/"); };
  const getGreeting = () => { const h = new Date().getHours(); return h < 12 ? "Morning" : h < 18 ? "Afternoon" : "Evening"; };
  const mapCenter = userLocation ? [userLocation.lat, userLocation.lng] : [36.8065, 10.1815];

  const cs = {
    background: isDark ? "rgba(22,22,22,0.85)" : "rgba(255,255,255,0.9)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(12px)",
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: colors.bg }}>
      <Loader size={36} className="animate-spin" style={{ color: "#E3000F" }} />
    </div>
  );

  return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} user={user} />
      
      <div className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: window.innerWidth >= 768 ? (sidebarOpen ? "224px" : "64px") : "0" }}>
      <style>{`
        @keyframes pulse{0%{transform:translate(-50%,-50%) scale(1);opacity:.6}100%{transform:translate(-50%,-50%) scale(2.5);opacity:0}}
        .leaflet-popup-content-wrapper{background:rgba(12,12,12,0.98)!important;border:1px solid rgba(227,0,15,0.25)!important;border-radius:14px!important;box-shadow:0 16px 40px rgba(0,0,0,.6)!important;padding:0!important}
        .leaflet-popup-tip{background:rgba(12,12,12,0.98)!important}
        .leaflet-popup-content{margin:0!important}
        .leaflet-container{background:#0a0a0a}

        /* MOBILE RESPONSIVE */
        .cd-page-pad { padding: 24px; }
        .cd-greeting-row { display: flex; flex-direction: column; gap: 16px; }
        .cd-greeting-title { font-size: 2.25rem; }
        .cd-stats-bar { display: flex; }
        .cd-search-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .cd-search-input { flex: 1; min-width: 160px; }
        .cd-view-label { display: inline; }
        .cd-filter-label { display: inline; }
        .cd-near-label { display: inline; }
        .cd-gym-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .cd-map-height { height: 580px; }
        .cd-stat-item { padding: 12px 20px; }

        @media (max-width: 1024px) {
          .cd-gym-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 768px) {
          .cd-page-pad { padding: 16px; }
          .cd-greeting-title { font-size: 1.75rem; }
          .cd-stats-bar { flex-direction: row; overflow-x: auto; }
          .cd-stat-item { padding: 10px 14px; min-width: 90px; }
          .cd-gym-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .cd-map-height { height: 420px; }
          .cd-view-label { display: none; }
          .cd-filter-label { display: none; }
          .cd-near-label { display: none; }
        }

        @media (max-width: 480px) {
          .cd-page-pad { padding: 12px; }
          .cd-greeting-title { font-size: 1.5rem; }
          .cd-gym-grid { grid-template-columns: 1fr; }
          .cd-stats-bar { gap: 0; border-radius: 14px; overflow: hidden; }
          .cd-stat-item { flex: 1; padding: 10px 8px; }
          .cd-map-height { height: 360px; }
          .cd-search-row { gap: 6px; }
          .cd-search-input { min-width: 100%; }
        }
      `}</style>

        {/* ── NAVBAR ── */}
        <nav className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 border-b"
          style={{ background: isDark ? "rgba(8,8,8,0.95)" : "rgba(255,255,255,0.97)", borderColor: colors.border, backdropFilter: "blur(20px)" }}>
          <div className="flex items-center gap-2">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden flex items-center justify-center text-lg" style={{ color: colors.textMuted }}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div onClick={() => navigate("/")} className="flex items-center gap-2 cursor-pointer flex-1 md:flex-none">
              <img src={logoImg} alt="FlexMatch" className="w-7 h-7 object-contain" style={{ filter: "drop-shadow(0 0 6px rgba(227,0,15,0.4))" }} />
              <span className="font-bold text-sm" style={{ color: colors.text }}>FlexMatch</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={toggleTheme} className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ color: colors.textMuted }}>{isDark ? <Sun size={15} /> : <Moon size={15} />}</button>
            <button onClick={() => navigate("/client/notifications")} className="relative w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ color: colors.textMuted }}>
              <Bell size={15} />
              {unreadCount > 0 && <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-white" style={{ background: "#E3000F", fontSize: "8px" }}>{unreadCount}</div>}
          </button>
          <div className="flex items-center gap-2 pl-2 border-l cursor-pointer" style={{ borderColor: colors.border }} onClick={() => navigate("/client/profile")}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: "#E3000F" }}>{getUserInitials()}</div>
            <span className="text-sm hidden sm:block font-medium" style={{ color: colors.text }}>{getUserName()}</span>
          </div>
          <button onClick={handleLogout} className="w-8 h-8 flex items-center justify-center rounded-lg"
            style={{ color: colors.textMuted }}
            onMouseEnter={e => e.currentTarget.style.color = "#E3000F"}
            onMouseLeave={e => e.currentTarget.style.color = colors.textMuted}>
            <LogOut size={15} />
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto cd-page-pad" style={{ display: "flex", flexDirection: "column", gap: "32px" }}>

        {/* ── GREETING + STATS ── */}
        <div className="cd-greeting-row" style={{ alignItems: "flex-start" }}>
          <div>
            <p className="text-sm mb-1 font-medium" style={{ color: "#E3000F" }}>Good {getGreeting()}</p>
            <h1 className="cd-greeting-title font-black" style={{ color: colors.text }}>
              {getUserName()} <span style={{ color: colors.textMuted, fontWeight: 400, fontSize: "1.5rem" }}>👋</span>
            </h1>
            <p className="mt-1 text-sm" style={{ color: colors.textMuted }}>
              {completedCount > 0 ? `${completedCount} sessions completed · Keep going 🔥` : "Ready to start your fitness journey?"}
            </p>
          </div>

          <div className="cd-stats-bar rounded-2xl" style={cs}>
            {[
              { value: completedCount, label: "Sessions", icon: "🏋️" },
              { value: visitedGyms, label: "Gyms", icon: "📍" },
              { value: `${totalSpent} DT`, label: "Spent", icon: "💳" },
            ].map((s, i) => (
              <div key={s.label} className="cd-stat-item flex items-center gap-2"
                style={{ borderRight: i < 2 ? `1px solid ${colors.border}` : "none" }}>
                <span className="text-lg">{s.icon}</span>
                <div>
                  <div className="font-black text-base leading-tight" style={{ color: colors.text }}>{s.value}</div>
                  <div className="text-xs" style={{ color: colors.textMuted }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── NEXT BOOKING ── */}
        {nextBooking && (
          <div className="flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all"
            style={{ ...cs, borderColor: "rgba(227,0,15,0.2)" }}
            onClick={() => navigate("/client/payments")}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#E3000F"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(227,0,15,0.2)"}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(227,0,15,0.1)" }}>
              <Calendar size={18} style={{ color: "#E3000F" }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs mb-0.5" style={{ color: colors.textMuted }}>Upcoming session</p>
              <p className="font-semibold text-sm truncate" style={{ color: colors.text }}>
                {nextBooking.serviceId?.name || "Session"} <span style={{ color: colors.textMuted }}>at</span> {nextBooking.gymId?.name || "Gym"}
              </p>
            </div>
            <div className="flex items-center gap-1 text-xs font-medium flex-shrink-0" style={{ color: "#E3000F" }}>
              View <ArrowRight size={13} />
            </div>
          </div>
        )}

        {/* ── AI PICKS ── */}
        {aiGyms.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles size={16} style={{ color: "#F59E0B" }} />
                <span className="font-bold" style={{ color: colors.text }}>AI Picks For You</span>
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(245,158,11,0.1)", color: "#F59E0B" }}>
                  Personalized
                </span>
              </div>
              <button className="text-xs flex items-center gap-1" style={{ color: colors.textMuted }}>
                See all <ChevronRight size={12} />
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: "thin" }}>
              {aiGyms.map((gym, i) => (
                <div key={gym._id} onClick={() => navigate(`/client/gym/${gym._id}`)}
                  className="flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer transition-all"
                  style={{ width: "min(256px, 75vw)", background: isDark ? "#161616" : "#fff", border: "1px solid rgba(245,158,11,0.2)" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#F59E0B"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(245,158,11,0.2)"; e.currentTarget.style.transform = "translateY(0)"; }}>
                  <div className="relative overflow-hidden" style={{ height: "120px" }}>
                    <ImageWithFallback src={gym.photos?.[0] || "https://images.unsplash.com/photo-1668889995007-0ec1f4c9cb0c?w=400"} alt={gym.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%)" }} />
                    <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(245,158,11,0.95)", fontSize: "10px", fontWeight: 700, color: "#000" }}>
                      ✦ #{i + 1}
                    </div>
                    <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
                      <span className="text-white font-bold text-sm truncate">{gym.name}</span>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Star size={10} fill="#F59E0B" color="#F59E0B" />
                        <span className="text-white text-xs">{gym.rating || "—"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs" style={{ color: colors.textMuted }}>{gym.address?.city || "Tunisia"}</p>
                      {gym.services?.length > 0 && (
                        <p className="font-bold text-sm" style={{ color: "#F59E0B" }}>
                          From {Math.min(...gym.services.map(s => s.price))} DT
                        </p>
                      )}
                    </div>
                    <ArrowRight size={16} style={{ color: colors.textMuted }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SEARCH + CONTROLS ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="cd-search-row">
            <div className="cd-search-input relative">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
              <input type="text" value={searchQuery}
                onChange={e => handleSearch(e.target.value)}
                placeholder="Search gyms..."
                className="w-full pl-11 pr-4 py-3 rounded-xl text-sm outline-none"
                style={{ ...cs, color: colors.text }}
                onFocus={e => e.target.style.borderColor = "#E3000F"}
                onBlur={e => e.target.style.borderColor = colors.border} />
            </div>
            <button onClick={handleGetLocation} disabled={locating}
              className="flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-medium transition-all"
              style={{ ...cs, color: userLocation ? "#E3000F" : colors.textMuted, borderColor: userLocation ? "rgba(227,0,15,0.4)" : colors.border }}>
              {locating ? <Loader size={14} className="animate-spin" style={{ color: "#E3000F" }} /> : <Navigation size={14} />}
              <span className="cd-near-label">{userLocation ? "Near Me ✓" : "Near Me"}</span>
            </button>
            <div className="flex items-center gap-0.5 p-1 rounded-xl" style={cs}>
              {[{ mode: "grid", icon: <Grid3x3 size={15} />, label: "Grid" }, { mode: "map", icon: <MapIcon size={15} />, label: "Map" }].map(({ mode, icon, label }) => (
                <button key={mode} onClick={() => setViewMode(mode)}
                  className="px-3 py-2 rounded-lg flex items-center gap-1.5 text-sm font-medium transition-all"
                  style={{ background: viewMode === mode ? "#E3000F" : "transparent", color: viewMode === mode ? "#fff" : colors.textMuted }}>
                  {icon}<span className="cd-view-label">{label}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className="px-3 py-3 rounded-xl flex items-center gap-2 text-sm font-medium"
              style={{ ...cs, borderColor: showFilters ? "#E3000F" : colors.border, color: showFilters ? "#E3000F" : colors.textMuted }}>
              <Filter size={14} /><span className="cd-filter-label">Filter</span>
            </button>
          </div>

          {showFilters && (
            <div className="p-4 rounded-2xl" style={cs}>
              <div className="flex flex-wrap gap-5 items-center">
                <div>
                  <p className="text-xs font-medium mb-2" style={{ color: colors.textMuted }}>Sport</p>
                  <div className="flex gap-2 flex-wrap">
                    {["all", "crossfit", "yoga", "boxing", "training", "swimming"].map(s => (
                      <button key={s} onClick={() => setSportType(s)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium capitalize"
                        style={{ background: sportType === s ? "#E3000F" : "transparent", color: sportType === s ? "#fff" : colors.textMuted, border: `1px solid ${sportType === s ? "#E3000F" : colors.border}` }}>
                        {s === "all" ? "All" : s}
                      </button>
                    ))}
                  </div>
                </div>
                {userLocation && (
                  <div>
                    <p className="text-xs font-medium mb-2" style={{ color: colors.textMuted }}>Radius: {nearRadius / 1000}km</p>
                    <input type="range" min="1000" max="50000" step="1000" value={nearRadius}
                      onChange={e => setNearRadius(Number(e.target.value))} className="w-32 accent-red-600" />
                  </div>
                )}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={availableOnly} onChange={e => setAvailableOnly(e.target.checked)} className="accent-red-600" />
                  <span className="text-sm" style={{ color: colors.textMuted }}>Active only</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* ── GYMS HEADER ── */}
        <div className="flex items-center justify-between" style={{ marginBottom: "-16px" }}>
          <h2 className="font-bold" style={{ color: colors.text }}>
            {showNearMe ? `Within ${nearRadius / 1000}km` : "All Gyms"}
            <span className="ml-2 text-sm font-normal" style={{ color: colors.textMuted }}>
              {(viewMode === "map" ? nearbyGyms : filteredGyms).length} found
            </span>
          </h2>
        </div>

        {/* ── MAP VIEW ── */}
        {viewMode === "map" && (
          <div className="relative rounded-2xl overflow-hidden cd-map-height"
            style={{ border: "1px solid rgba(227,0,15,0.15)", boxShadow: "0 0 60px rgba(0,0,0,0.3)" }}>
            <MapContainer center={mapCenter} zoom={13} style={{ height: "100%", width: "100%" }} zoomControl={false}>
              <TileLayer url={DARK_TILE} attribution="" />
              <TileLayer url={DARK_TILE_LABELS} attribution='&copy; <a href="https://carto.com">CARTO</a>' />
              <MapController center={mapCenter} zoom={userLocation ? 13 : 12} />
              {userLocation && showNearMe && (
                <Circle center={[userLocation.lat, userLocation.lng]} radius={nearRadius}
                  pathOptions={{ color: "#E3000F", fillColor: "#E3000F", fillOpacity: 0.04, weight: 1, dashArray: "5 5" }} />
              )}
              {userLocation && (
                <Marker position={[userLocation.lat, userLocation.lng]} icon={userIconMarker}>
                  <Popup><div style={{ padding: "12px", color: "white", fontSize: 13 }}>📍 Your Location</div></Popup>
                </Marker>
              )}
              {nearbyGyms.map(gym => (
                <Marker key={gym._id} position={[gym.location.coordinates[1], gym.location.coordinates[0]]}
                  icon={isAI(gym._id) ? aiGymIcon : gymIcon}>
                  <Popup>
                    <div style={{ padding: "16px", color: "white", minWidth: "180px" }}>
                      {isAI(gym._id) && (
                        <div style={{ display: "inline-flex", gap: 4, padding: "2px 8px", borderRadius: 20, background: "rgba(245,158,11,0.15)", color: "#F59E0B", border: "1px solid rgba(245,158,11,0.3)", fontSize: 11, marginBottom: 8 }}>✦ AI Pick</div>
                      )}
                      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{gym.name}</div>
                      <div style={{ color: "#888", fontSize: 12, marginBottom: 8 }}>📍 {gym.address?.city || "Tunisia"}</div>
                      <div style={{ display: "flex", gap: 10, marginBottom: 10, fontSize: 12 }}>
                        <span style={{ color: "#F59E0B" }}>⭐ {gym.rating || "—"}</span>
                        <span style={{ color: gym.isActive ? "#22C55E" : "#666" }}>{gym.isActive ? "● Open" : "● Closed"}</span>
                      </div>
                      {gym.services?.length > 0 && (
                        <div style={{ color: "#E3000F", fontWeight: 700, fontSize: 16, marginBottom: 10 }}>
                          From {Math.min(...gym.services.map(s => s.price))} DT
                        </div>
                      )}
                      <button onClick={() => navigate(`/client/gym/${gym._id}`)}
                        style={{ width: "100%", padding: "7px", background: "#E3000F", color: "white", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                        View Gym →
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
            <MapSearch onSearch={setMapSearch} />
            <div className="absolute bottom-4 left-4 z-[1000] flex flex-col gap-1.5">
              {[{ c: "#E3000F", l: "Gym" }, { c: "#F59E0B", l: "AI Pick" }, ...(userLocation ? [{ c: "#3B82F6", l: "You" }] : [])].map(x => (
                <div key={x.l} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
                  style={{ background: "rgba(8,8,8,0.88)", border: "1px solid rgba(255,255,255,0.07)", color: "white" }}>
                  <div style={{ width: 7, height: 7, background: x.c, borderRadius: "50%" }} />{x.l}
                </div>
              ))}
            </div>
            <button onClick={handleGetLocation} disabled={locating}
              className="absolute bottom-4 right-4 z-[1000] flex items-center gap-2 px-3 py-2 rounded-xl text-white text-sm font-medium"
              style={{ background: "rgba(8,8,8,0.9)", border: "1px solid rgba(227,0,15,0.35)", backdropFilter: "blur(8px)" }}>
              {locating ? <Loader size={13} className="animate-spin" /> : <Navigation size={13} />}
              <span className="hidden sm:inline">{userLocation ? "Near Me ✓" : "My Location"}</span>
            </button>
          </div>
        )}

        {/* ── GRID VIEW ── */}
        {viewMode === "grid" && (
          filteredGyms.length === 0 ? (
            <div className="text-center py-16 rounded-2xl" style={cs}>
              <Search size={40} className="mx-auto mb-3 opacity-20" style={{ color: colors.textMuted }} />
              <p className="font-semibold mb-1" style={{ color: colors.text }}>No gyms found</p>
              <p className="text-sm" style={{ color: colors.textMuted }}>Try a different search</p>
            </div>
          ) : (
            <div className="cd-gym-grid pb-10">
              {filteredGyms.map(gym => (
                <div key={gym._id} onClick={() => navigate(`/client/gym/${gym._id}`)}
                  className="rounded-2xl overflow-hidden cursor-pointer transition-all duration-200"
                  style={{ background: isDark ? "#141414" : "#fff", border: isAI(gym._id) ? "1px solid rgba(245,158,11,0.25)" : `1px solid ${colors.border}` }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = isAI(gym._id) ? "#F59E0B" : "#E3000F"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = isAI(gym._id) ? "rgba(245,158,11,0.25)" : colors.border; e.currentTarget.style.transform = "translateY(0)"; }}>

                  <div className="relative overflow-hidden" style={{ height: "160px" }}>
                    <ImageWithFallback src={gym.photos?.[0] || "https://images.unsplash.com/photo-1668889995007-0ec1f4c9cb0c?w=400"} alt={gym.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)" }} />
                    {isAI(gym._id) && (
                      <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
                        style={{ background: "rgba(245,158,11,0.92)", color: "#000" }}>
                        <Sparkles size={9} /> AI
                      </div>
                    )}
                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ background: "rgba(0,0,0,0.5)", color: gym.isActive ? "#22C55E" : "#888", backdropFilter: "blur(4px)", border: `1px solid ${gym.isActive ? "rgba(34,197,94,0.3)" : "transparent"}` }}>
                        {gym.isActive ? "● Open" : "● Closed"}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                      <div className="min-w-0 flex-1 mr-2">
                        <h3 className="font-bold text-white text-sm leading-tight truncate">{gym.name}</h3>
                        <div className="flex items-center gap-1 mt-0.5 text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>
                          <MapPin size={9} style={{ color: "#E3000F" }} /><span className="truncate">{gym.address?.city || "Tunisia"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-lg backdrop-blur flex-shrink-0">
                        <Star size={9} fill="#F59E0B" color="#F59E0B" />
                        <span className="text-white text-xs font-semibold">{gym.rating || "—"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3">
                    {gym.services?.length > 0 && (
                      <div className="flex gap-1 flex-wrap mb-2">
                        {gym.services.slice(0, 2).map(s => (
                          <span key={s._id} className="px-2 py-0.5 rounded-full text-xs"
                            style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)", color: colors.textMuted, border: `1px solid ${colors.border}` }}>
                            {s.name}
                          </span>
                        ))}
                        {gym.services.length > 2 && (
                          <span className="text-xs px-1" style={{ color: colors.textMuted }}>+{gym.services.length - 2}</span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        {gym.services?.length > 0
                          ? <p className="text-xs"><span style={{ color: colors.textMuted }}>From </span><span className="font-bold" style={{ color: "#E3000F" }}>{Math.min(...gym.services.map(s => s.price))} DT</span></p>
                          : <p className="text-xs" style={{ color: colors.textMuted }}>Cap: {gym.capacity || "?"}</p>}
                      </div>
                      <button onClick={e => { e.stopPropagation(); navigate(`/client/gym/${gym._id}`); }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-white text-xs font-semibold flex-shrink-0"
                        style={{ background: "#E3000F" }}>
                        View <ArrowRight size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
      <AIChat />
      </div>
    </div>
  );
}