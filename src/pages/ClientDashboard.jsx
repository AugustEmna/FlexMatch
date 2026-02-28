import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, MapPin, Star, Sparkles, Calendar, Clock, ChevronRight,
  Bell, SlidersHorizontal, Grid3x3, Map as MapIcon, Navigation, Sun, Moon, LogOut,
} from "lucide-react";
import { AIChat } from "../components/AIChat.jsx";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";

const logoImg = "/logo.png";

const CLIENT_BG = "https://images.unsplash.com/photo-1716367840427-4c148eb7bf15?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBmaXRuZXNzJTIwZ3lmJTIwd2VsY29tZSUyMG1vdGl2YXRpb25hbHxlbnwxfHx8fDE3NzE1ODc3MTV8MA&ixlib=rb-4.1.0&q=80&w=1080";
const GYM_IMG_1 = "https://images.unsplash.com/photo-1668889995007-0ec1f4c9cb0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBneW0lMjBmaXRuZXNzJTIwZGFyayUyMGludGVyaW9yfGVufDF8fHx8MTc3MTQ5ODEwNnww&ixlib=rb-4.1.0&q=80&w=400";
const GYM_IMG_2 = "https://images.unsplash.com/photo-1591311630200-ffa9120a540f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjB3ZWlnaHRzJTIwdHJhaW5pbmclMjBlcXVpcG1lbnR8ZW58MXx8fHwxNzcxNDExNzYyfDA&ixlib=rb-4.1.0&q=80&w=400";
const GYM_IMG_3 = "https://images.unsplash.com/photo-1671581081519-321ab53e0dac?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjBmaXRuZXNzJTIwY2xhc3MlMjB5b2dhJTIwc3R1ZGlvfGVufDF8fHx8MTc3MTQ5ODExOHww&ixlib=rb-4.1.0&q=80&w=400";
const GYM_IMG_4 = "https://images.unsplash.com/photo-1737381508529-a110d717d5a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib3hpbmclMjBtYXJ0aWFsJTIwYXJ0cyUyMHRyYWluaW5nJTIwZGFya3xlbnwxfHx8fDE3NzE0OTgxMTl8MA&ixlib=rb-4.1.0&q=80&w=400";
const GYM_IMG_5 = "https://images.unsplash.com/photo-1768172241142-7dedca6aa0fc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzd2ltbWluZyUyMHBvb2wlMjBzcG9ydHMlMjBmYWNpbGl0eXxlbnwxfHx8fDE3NzE0OTgxMTl8MA&ixlib=rb-4.1.0&q=80&w=400";
const GYM_IMG_6 = "https://images.unsplash.com/photo-1758875570120-e156041a857a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcm9zc2ZpdCUyMGZ1bmN0aW9uYWwlMjB0cmFpbmluZyUyMGd5bXxlbnwxfHx8fDE3NzE0NDc0Njh8MA&ixlib=rb-4.1.0&q=80&w=400";

const gyms = [
  { id: "1", name: "EliteSport Center", distance: "1.2 km", rating: 4.8, reviews: 142, price: 45, type: "Gym · Boxing · Yoga", img: GYM_IMG_1, available: true, ai: true, capacity: 18, maxCapacity: 30, openUntil: "10:00 PM" },
  { id: "2", name: "FitZone Tunis", distance: "2.5 km", rating: 4.3, reviews: 87, price: 60, type: "CrossFit · HIIT", img: GYM_IMG_2, available: true, ai: false, capacity: 22, maxCapacity: 25, openUntil: "9:00 PM" },
  { id: "3", name: "PowerGym Ariana", distance: "3.8 km", rating: 4.9, reviews: 203, price: 50, type: "Gym · Personal Training", img: GYM_IMG_3, available: false, ai: false, capacity: 30, maxCapacity: 30, openUntil: "11:00 PM" },
  { id: "4", name: "Champion Boxing", distance: "3.2 km", rating: 4.7, reviews: 156, price: 55, type: "Boxing · MMA", img: GYM_IMG_4, available: true, ai: false, capacity: 12, maxCapacity: 20, openUntil: "10:00 PM" },
  { id: "5", name: "AquaFit Pool", distance: "2.8 km", rating: 4.5, reviews: 98, price: 40, type: "Swimming · Aqua Gym", img: GYM_IMG_5, available: true, ai: false, capacity: 8, maxCapacity: 15, openUntil: "8:00 PM" },
  { id: "6", name: "CrossZone Performance", distance: "1.9 km", rating: 4.8, reviews: 201, price: 45, type: "CrossFit · HIIT", img: GYM_IMG_6, available: true, ai: true, capacity: 15, maxCapacity: 25, openUntil: "11:00 PM" },
];

const aiRecommended = [
  { id: "1", name: "EliteSport Center", match: "98% match", price: 35, img: GYM_IMG_1 },
  { id: "6", name: "CrossZone", match: "94% match", price: 45, img: GYM_IMG_6 },
  { id: "4", name: "Champion Boxing", match: "91% match", price: 55, img: GYM_IMG_4 },
  { id: "2", name: "FitZone Tunis", match: "88% match", price: 25, img: GYM_IMG_2 },
];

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
  const [aiRecommendedFilter, setAiRecommendedFilter] = useState(false);
  const [distanceFilter, setDistanceFilter] = useState("10+");

  const filteredGyms = gyms.filter((g) => {
    if (searchQuery && !g.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (availableOnly && !g.available) return false;
    if (sportType !== "all" && !g.type.toLowerCase().includes(sportType.toLowerCase())) return false;
    if (aiRecommendedFilter && !g.ai) return false;
    if (distanceFilter !== "10+" && parseFloat(g.distance) > parseFloat(distanceFilter)) return false;
    return true;
  });

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.88)" : "rgba(255,255,255,0.92)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(10px)",
  };

  return (
    <div className="min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={CLIENT_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.22) saturate(0.7)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0"
          style={{ background: isDark ? "linear-gradient(160deg, rgba(10,10,10,0.5) 0%, rgba(10,10,10,0.3) 100%)" : "linear-gradient(160deg, rgba(240,242,245,0.55) 0%, rgba(240,242,245,0.45) 100%)" }} />
      </div>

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
          <button className="relative w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
            <Bell size={16} style={{ color: colors.textMuted }} />
            <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: "#E3000F" }} />
          </button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>S</div>
            <span className="text-sm hidden md:block" style={{ color: colors.text }}>Sana M.</span>
          </div>
          <button onClick={() => navigate("/")} className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
            style={{ background: colors.card, border: `1px solid ${colors.border}`, color: colors.textMuted }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(227,0,15,0.08)"; e.currentTarget.style.color = "#E3000F"; e.currentTarget.style.borderColor = "rgba(227,0,15,0.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = colors.card; e.currentTarget.style.color = colors.textMuted; e.currentTarget.style.borderColor = colors.border; }}>
            <LogOut size={16} />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-8 relative z-10">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.text }}>Good morning, Sana! 👋</h1>
            <p className="text-sm mt-1" style={{ color: colors.textMuted }}>Find your perfect gym and book a session</p>
          </div>
          <div className="p-4 rounded-xl flex items-center gap-4 flex-shrink-0" style={cardStyle}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}>
              <Calendar size={20} />
            </div>
            <div>
              <div className="text-xs mb-0.5" style={{ color: colors.textMuted }}>Next session</div>
              <div className="font-semibold text-sm" style={{ color: colors.text }}>Yoga · FitZone</div>
              <div className="flex items-center gap-1 text-xs mt-0.5" style={{ color: colors.textMuted }}>
                <Clock size={11} />Tomorrow · 10:00 AM
              </div>
            </div>
            <button onClick={() => navigate("/booking")} className="ml-2 px-3 py-1.5 rounded-lg text-xs font-medium" style={{ background: "#E3000F", color: "#FFFFFF" }}>View</button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search location, gym name..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                style={{ ...cardStyle, color: colors.text }}
                onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
                onBlur={(e) => (e.target.style.borderColor = colors.border)} />
            </div>
            <div className="flex items-center px-4 rounded-xl gap-2" style={cardStyle}>
              <MapPin size={15} style={{ color: "#E3000F" }} />
              <span className="text-sm hidden md:block" style={{ color: colors.text }}>Tunis, TN</span>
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
              style={{ ...cardStyle, background: showFilters ? "rgba(227,0,15,0.1)" : cardStyle.background, border: `1px solid ${showFilters ? "#E3000F" : colors.border}`, color: showFilters ? "#E3000F" : colors.textMuted }}>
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
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium" style={{ color: colors.textMuted }}>Distance</span>
                  <div className="flex gap-2">
                    {["1", "3", "5", "10+"].map((d) => (
                      <button key={d} onClick={() => setDistanceFilter(d)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                        style={{ background: distanceFilter === d ? "#E3000F" : "transparent", color: distanceFilter === d ? "#FFFFFF" : colors.textMuted, border: `1px solid ${distanceFilter === d ? "#E3000F" : colors.border}` }}>
                        {d} km
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} className="w-4 h-4 accent-red-600" />
                    <span className="text-sm" style={{ color: colors.textMuted }}>Open Now</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={aiRecommendedFilter} onChange={(e) => setAiRecommendedFilter(e.target.checked)} className="w-4 h-4 accent-red-600" />
                    <span className="text-sm flex items-center gap-1" style={{ color: colors.textMuted }}>
                      <Sparkles size={12} style={{ color: "#E3000F" }} />AI Only
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {viewMode === "map" ? (
          <div className="rounded-xl overflow-hidden" style={{ ...cardStyle, height: "calc(100vh - 350px)", minHeight: "560px" }}>
            <div className="flex h-full">
              <div className="w-2/5 overflow-y-auto p-4 space-y-3 border-r" style={{ borderColor: colors.border }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium" style={{ color: colors.text }}>{filteredGyms.length} gyms nearby</span>
                  <button className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1" style={{ background: "#E3000F", color: "#FFFFFF" }}>
                    <Navigation size={12} />Near Me
                  </button>
                </div>
                {filteredGyms.map((gym) => (
                  <div key={gym.id}
                    onMouseEnter={() => setHoveredGymId(gym.id)}
                    onMouseLeave={() => setHoveredGymId(null)}
                    onClick={() => setSelectedGymId(gym.id)}
                    className="rounded-xl overflow-hidden cursor-pointer transition-all"
                    style={{ background: isDark ? "#111" : "#f9f9f9", border: hoveredGymId === gym.id || selectedGymId === gym.id ? "2px solid #E3000F" : `1px solid ${colors.border}` }}>
                    <div className="relative h-24">
                      <ImageWithFallback src={gym.img} alt={gym.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-semibold text-sm" style={{ color: colors.text }}>{gym.name}</h3>
                        <div className="flex items-center gap-1"><Star size={11} fill="#E3000F" color="#E3000F" /><span className="text-xs font-medium" style={{ color: colors.text }}>{gym.rating}</span></div>
                      </div>
                      <div className="text-xs mb-2" style={{ color: colors.textMuted }}>{gym.distance} · {gym.price} DT/session</div>
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/gym/${gym.id}`); }} className="flex-1 py-1.5 rounded-lg text-xs font-medium border" style={{ color: colors.text, borderColor: colors.border }}>Details</button>
                        <button onClick={(e) => { e.stopPropagation(); navigate("/booking"); }} className="flex-1 py-1.5 rounded-lg text-xs font-medium" style={{ background: "#E3000F", color: "#FFFFFF" }}>Book</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex-1 relative">
                <div className="w-full h-full flex items-center justify-center" style={{ background: isDark ? "#0f0f0f" : "#E8EAF0", backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 35px, ${colors.border} 35px, ${colors.border} 36px), repeating-linear-gradient(90deg, transparent, transparent 35px, ${colors.border} 35px, ${colors.border} 36px)` }}>
                  <div className="absolute" style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
                    <div className="w-4 h-4 rounded-full animate-pulse" style={{ background: "#4A90E2", border: "3px solid #FFFFFF", boxShadow: "0 0 20px rgba(74,144,226,0.6)" }} />
                    <div className="text-xs mt-1 text-center font-medium" style={{ color: "#4A90E2" }}>You are here</div>
                  </div>
                  {filteredGyms.map((gym, idx) => {
                    const angle = (idx / filteredGyms.length) * 2 * Math.PI;
                    const r = 150;
                    const x = Math.cos(angle) * r;
                    const y = Math.sin(angle) * r;
                    const active = hoveredGymId === gym.id || selectedGymId === gym.id;
                    return (
                      <div key={gym.id} className="absolute transition-all cursor-pointer"
                        style={{ top: `calc(50% + ${y}px)`, left: `calc(50% + ${x}px)`, transform: `translate(-50%, -50%) ${active ? "scale(1.3)" : "scale(1)"}`, zIndex: active ? 10 : 1 }}
                        onMouseEnter={() => setHoveredGymId(gym.id)}
                        onMouseLeave={() => setHoveredGymId(null)}
                        onClick={() => setSelectedGymId(gym.id)}>
                        <MapPin size={30} fill="#E3000F" color="#E3000F" />
                        {active && (
                          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-2 rounded-lg whitespace-nowrap" style={{ background: colors.card, border: "1px solid #E3000F" }}>
                            <div className="text-xs font-semibold mb-1" style={{ color: colors.text }}>{gym.name}</div>
                            <div className="text-xs mb-2" style={{ color: colors.textMuted }}>{gym.distance} · {gym.price} DT</div>
                            <button onClick={(e) => { e.stopPropagation(); navigate(`/gym/${gym.id}`); }} className="w-full py-1 rounded text-xs font-medium" style={{ background: "#E3000F", color: "#FFFFFF" }}>View Details</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="absolute bottom-6 right-6 flex flex-col gap-2">
                  {["+", "−"].map((t) => (
                    <button key={t} className="w-10 h-10 rounded-lg flex items-center justify-center font-bold" style={{ background: colors.card, border: `1px solid ${colors.border}`, color: colors.text }}>{t}</button>
                  ))}
                  <button className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "#E3000F", color: "#FFFFFF" }}><Navigation size={16} /></button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <section>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="font-semibold" style={{ color: colors.text }}>AI Recommended</h2>
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                  <Sparkles size={10} />For You
                </div>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2">
                {aiRecommended.map((gym) => (
                  <div key={gym.id} onClick={() => navigate(`/gym/${gym.id}`)}
                    className="flex-shrink-0 w-48 rounded-xl overflow-hidden cursor-pointer transition-all duration-200"
                    style={cardStyle}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#E3000F"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.transform = "translateY(0)"; }}>
                    <div className="relative h-28 overflow-hidden">
                      <ImageWithFallback src={gym.img} alt={gym.name} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: "rgba(0,0,0,0.8)", color: "#E3000F" }}>
                        <Sparkles size={9} />{gym.match}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-sm font-medium truncate" style={{ color: colors.text }}>{gym.name}</div>
                      <div className="text-xs mt-1" style={{ color: colors.textMuted }}>From {gym.price} DT</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="pb-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold" style={{ color: colors.text }}>Gyms Near You ({filteredGyms.length})</h2>
                <button className="text-sm flex items-center gap-1" style={{ color: "#E3000F" }}>
                  Sort by distance <ChevronRight size={14} />
                </button>
              </div>
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredGyms.map((gym) => (
                  <div key={gym.id} onClick={() => navigate(`/gym/${gym.id}`)}
                    className="rounded-xl overflow-hidden cursor-pointer transition-all duration-200"
                    style={cardStyle}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#E3000F"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.transform = "translateY(0)"; }}>
                    <div className="relative h-44 overflow-hidden">
                      <ImageWithFallback src={gym.img} alt={gym.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)" }} />
                      <div className="absolute top-3 right-3">
                        <span className="px-2 py-1 rounded-full text-xs font-medium"
                          style={{ background: gym.available ? "rgba(34,197,94,0.2)" : "rgba(160,160,160,0.2)", color: gym.available ? "#22C55E" : "#A0A0A0", border: `1px solid ${gym.available ? "rgba(34,197,94,0.4)" : "#2E2E2E"}`, backdropFilter: "blur(4px)" }}>
                          {gym.available ? "Available" : "Full"}
                        </span>
                      </div>
                      {gym.ai && (
                        <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium" style={{ background: "rgba(227,0,15,0.9)", color: "#FFFFFF" }}>
                          <Sparkles size={10} />AI Pick
                        </div>
                      )}
                      <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs text-white">
                        <MapPin size={11} style={{ color: "#E3000F" }} />{gym.distance}
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-semibold" style={{ color: colors.text }}>{gym.name}</h3>
                        <div className="flex items-center gap-1 ml-2">
                          <Star size={13} fill="#E3000F" color="#E3000F" />
                          <span className="text-sm font-medium" style={{ color: colors.text }}>{gym.rating}</span>
                          <span className="text-xs" style={{ color: colors.textMuted }}>({gym.reviews})</span>
                        </div>
                      </div>
                      <p className="text-xs mb-3" style={{ color: colors.textMuted }}>{gym.type}</p>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs" style={{ color: colors.textMuted }}>From </span>
                          <span className="font-bold" style={{ color: colors.text }}>{gym.price} DT</span>
                          <span className="text-xs" style={{ color: colors.textMuted }}>/session</span>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); navigate("/booking"); }}
                          className="px-4 py-2 rounded-lg text-white text-sm font-semibold transition-all"
                          style={{ background: "#E3000F" }}>
                          Book
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
      <AIChat />
    </div>
  );
}