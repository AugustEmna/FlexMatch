import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, MapPin, Star, Sparkles, Calendar, Clock, ChevronRight,
  Bell, SlidersHorizontal, Grid3x3, Map as MapIcon, Navigation, Sun, Moon, LogOut, Loader,
} from "lucide-react";
import { AIChat } from "../components/AIChat.jsx";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, bookingsAPI, notificationsAPI } from "../services/api.js";

const logoImg = "/logo.png";
const CLIENT_BG = "https://images.unsplash.com/photo-1716367840427-4c148eb7bf15?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBmaXRuZXNzJTIwZ3lmJTIwd2VsY29tZSUyMG1vdGl2YXRpb25hbHxlbnwxfHx8fDE3NzE1ODc3MTV8MA&ixlib=rb-4.1.0&q=80&w=1080";

export function ClientDashboard() {
  const navigate = useNavigate();
  const { colors, toggleTheme, isDark } = useTheme();

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sportType, setSportType] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [hoveredGymId, setHoveredGymId] = useState(null);
  const [selectedGymId, setSelectedGymId] = useState(null);
  const [distanceFilter, setDistanceFilter] = useState("10+");

  const [user, setUser] = useState(null);
  const [gyms, setGyms] = useState([]);
  const [nextBooking, setNextBooking] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user from localStorage
    const storedUser = localStorage.getItem("flexmatch_user");
    if (!storedUser) { navigate("/login"); return; }
    setUser(JSON.parse(storedUser));

    // Fetch real data
    const fetchData = async () => {
      try {
        const [gymsData, bookingsData, notifData] = await Promise.allSettled([
          gymsAPI.getAllGyms(),
          bookingsAPI.getMyBookings(),
          notificationsAPI.getUnreadCount(),
        ]);

        if (gymsData.status === "fulfilled") {
          const result = gymsData.value;
          setGyms(Array.isArray(result) ? result : result.gyms || []);
        }

        if (bookingsData.status === "fulfilled") {
          const bookings = Array.isArray(bookingsData.value)
            ? bookingsData.value
            : bookingsData.value.bookings || [];
          const upcoming = bookings.find(b => b.status === "CONFIRMED" || b.status === "PENDING");
          setNextBooking(upcoming || null);
        }

        if (notifData.status === "fulfilled") {
          setUnreadCount(notifData.value.count || 0);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const getUserInitials = () => {
    if (!user) return "?";
    return `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();
  };

  const getUserName = () => {
    if (!user) return "User";
    return user.firstName || `${user.firstName} ${user.lastName}`.trim();
  };

  const handleLogout = () => {
    localStorage.removeItem("flexmatch_token");
    localStorage.removeItem("flexmatch_user");
    navigate("/login");
  };

  // Search gyms from backend
  const handleSearch = async (query) => {
    setSearchQuery(query);
    try {
      const result = await gymsAPI.getAllGyms({ search: query });
      setGyms(Array.isArray(result) ? result : result.gyms || []);
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  const filteredGyms = gyms.filter((g) => {
    if (availableOnly && !g.isActive) return false;
    if (sportType !== "all") {
      const hasType = g.services?.some(s => s.type?.toLowerCase().includes(sportType.toLowerCase()) || s.name?.toLowerCase().includes(sportType.toLowerCase()));
      if (!hasType) return false;
    }
    return true;
  });

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.88)" : "rgba(255,255,255,0.92)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(10px)",
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={CLIENT_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.22) saturate(0.7)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0"
          style={{ background: isDark ? "linear-gradient(160deg, rgba(10,10,10,0.5) 0%, rgba(10,10,10,0.3) 100%)" : "linear-gradient(160deg, rgba(240,242,245,0.55) 0%, rgba(240,242,245,0.45) 100%)" }} />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 border-b"
        style={{ background: isDark ? "rgba(10,10,10,0.88)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(14px)" }}>
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
          <img src={logoImg} alt="FlexMatch" className="w-8 h-8 object-contain" style={{ filter: "drop-shadow(0 0 6px rgba(227,0,15,0.35))" }} />
          <span className="font-bold" style={{ color: colors.text }}>FlexMatch</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
            style={{ background: colors.card, border: `1px solid ${colors.border}`, color: colors.textMuted }}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={() => navigate("/client/notifications")}
            className="relative w-9 h-9 rounded-lg flex items-center justify-center transition-all"
            style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
            <Bell size={16} style={{ color: colors.textMuted }} />
            {unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: "#E3000F", fontSize: "9px" }}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </div>
            )}
          </button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all"
            style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ background: "#E3000F" }}>{getUserInitials()}</div>
            <span className="text-sm hidden md:block" style={{ color: colors.text }}>{getUserName()}</span>
          </div>
          <button onClick={handleLogout} className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
            style={{ background: colors.card, border: `1px solid ${colors.border}`, color: colors.textMuted }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(227,0,15,0.08)"; e.currentTarget.style.color = "#E3000F"; }}
            onMouseLeave={e => { e.currentTarget.style.background = colors.card; e.currentTarget.style.color = colors.textMuted; }}>
            <LogOut size={16} />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
              {getGreeting()}, {getUserName()}! 👋
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.textMuted }}>Find your perfect gym and book a session</p>
          </div>
          {nextBooking && (
            <div className="p-4 rounded-xl flex items-center gap-4 flex-shrink-0" style={cardStyle}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}>
                <Calendar size={20} />
              </div>
              <div>
                <div className="text-xs mb-0.5" style={{ color: colors.textMuted }}>Next session</div>
                <div className="font-semibold text-sm" style={{ color: colors.text }}>
                  {nextBooking.serviceId?.name || "Session"} · {nextBooking.gymId?.name || "Gym"}
                </div>
                <div className="flex items-center gap-1 text-xs mt-0.5" style={{ color: colors.textMuted }}>
                  <Clock size={11} />
                  {nextBooking.slotId?.date ? new Date(nextBooking.slotId.date).toLocaleDateString() : "Upcoming"}
                </div>
              </div>
              <button onClick={() => navigate("/client/payments")}
                className="ml-2 px-3 py-1.5 rounded-lg text-xs font-medium" style={{ background: "#E3000F", color: "#FFFFFF" }}>
                View
              </button>
            </div>
          )}
        </div>

        {/* Search */}
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
              <input type="text" value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search location, gym name..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                style={{ ...cardStyle, color: colors.text }}
                onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
                onBlur={(e) => (e.target.style.borderColor = colors.border)} />
            </div>
            <div className="flex items-center px-4 rounded-xl gap-2" style={cardStyle}>
              <MapPin size={15} style={{ color: "#E3000F" }} />
              <span className="text-sm hidden md:block" style={{ color: colors.text }}>Tunisia</span>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl" style={cardStyle}>
              {["grid", "map"].map((mode) => (
                <button key={mode} onClick={() => setViewMode(mode)}
                  className="px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all capitalize"
                  style={{ background: viewMode === mode ? "#E3000F" : "transparent", color: viewMode === mode ? "#FFFFFF" : colors.textMuted }}>
                  {mode === "grid" ? <Grid3x3 size={16} /> : <MapIcon size={16} />}
                  <span className="hidden md:inline">{mode === "grid" ? "Grid" : "Map"}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium transition-all"
              style={{ ...cardStyle, border: `1px solid ${showFilters ? "#E3000F" : colors.border}`, color: showFilters ? "#E3000F" : colors.textMuted }}>
              <SlidersHorizontal size={15} />
              <span className="hidden md:block">Filters</span>
            </button>
          </div>

          {showFilters && (
            <div className="p-4 rounded-xl" style={cardStyle}>
              <div className="flex flex-wrap gap-6 items-center">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium" style={{ color: colors.textMuted }}>Sport Type</span>
                  <div className="flex gap-2 flex-wrap">
                    {[{ key: "all", label: "All" }, { key: "crossfit", label: "CrossFit" }, { key: "yoga", label: "Yoga" }, { key: "boxing", label: "Boxing" }, { key: "training", label: "Personal Training" }].map((s) => (
                      <button key={s.key} onClick={() => setSportType(s.key)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                        style={{ background: sportType === s.key ? "#E3000F" : "transparent", color: sportType === s.key ? "#FFFFFF" : colors.textMuted, border: `1px solid ${sportType === s.key ? "#E3000F" : colors.border}` }}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} className="w-4 h-4 accent-red-600" />
                    <span className="text-sm" style={{ color: colors.textMuted }}>Active Only</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader size={32} className="animate-spin" style={{ color: "#E3000F" }} />
          </div>
        ) : (
          <section className="pb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold flex items-center gap-2" style={{ color: colors.text }}>
                Gyms in Tunisia
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}>
                  {filteredGyms.length} found
                </span>
              </h2>
              <button className="text-sm flex items-center gap-1" style={{ color: "#E3000F" }}>
                Sort by rating <ChevronRight size={14} />
              </button>
            </div>

            {filteredGyms.length === 0 ? (
              <div className="text-center py-16" style={{ color: colors.textMuted }}>
                <Search size={40} className="mx-auto mb-3 opacity-30" />
                <p>No gyms found. Try a different search.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredGyms.map((gym) => (
                  <div key={gym._id} onClick={() => navigate(`/client/gym/${gym._id}`)}
                    className="rounded-xl overflow-hidden cursor-pointer transition-all duration-200"
                    style={cardStyle}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#E3000F"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.transform = "translateY(0)"; }}>
                    <div className="relative h-44 overflow-hidden">
                      <ImageWithFallback
                        src={gym.photos?.[0] || `https://images.unsplash.com/photo-1668889995007-0ec1f4c9cb0c?w=400`}
                        alt={gym.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)" }} />
                      <div className="absolute top-3 right-3">
                        <span className="px-2 py-1 rounded-full text-xs font-medium"
                          style={{ background: gym.isActive ? "rgba(34,197,94,0.2)" : "rgba(160,160,160,0.2)", color: gym.isActive ? "#22C55E" : "#A0A0A0", border: `1px solid ${gym.isActive ? "rgba(34,197,94,0.4)" : "#2E2E2E"}`, backdropFilter: "blur(4px)" }}>
                          {gym.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs text-white">
                        <MapPin size={11} style={{ color: "#E3000F" }} />
                        {gym.address?.city || "Tunisia"}
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-semibold" style={{ color: colors.text }}>{gym.name}</h3>
                        <div className="flex items-center gap-1 ml-2">
                          <Star size={13} fill="#E3000F" color="#E3000F" />
                          <span className="text-sm font-medium" style={{ color: colors.text }}>{gym.rating || "N/A"}</span>
                        </div>
                      </div>
                      <p className="text-xs mb-3 truncate" style={{ color: colors.textMuted }}>
                        {gym.description || gym.address?.street || "Fitness center"}
                      </p>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs" style={{ color: colors.textMuted }}>Capacity: </span>
                          <span className="font-bold text-sm" style={{ color: colors.text }}>{gym.capacity || "?"}</span>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/client/gym/${gym._id}`); }}
                          className="px-4 py-2 rounded-lg text-white text-sm font-semibold transition-all"
                          style={{ background: "#E3000F" }}>
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
      <AIChat />
    </div>
  );
}
