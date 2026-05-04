import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Search, Loader, Star, ChevronDown, SlidersHorizontal, X, Users, Dumbbell, Heart, Map as MapIcon, List, Navigation, Menu, ArrowLeft, Clock, Calendar, ChevronRight, TrendingUp, Shield, Share2, Phone, Globe, Mail, Sparkles, CheckCircle, Info } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { AssistChat } from "../components/AssistChat.jsx";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, assistAPI } from "../services/api.js";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const logoImg = "/logo.png";

// Fix Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Escape any user/data-derived value before injecting it into divIcon HTML.
const escapeHtml = (v) =>
  String(v ?? "").replace(/[&<>"'`/]/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;", "`": "&#96;", "/": "&#47;",
  }[c]));

// Custom gym marker icon
const createGymIcon = (isHovered = false, isActive = false) => {
  const size = isHovered || isActive ? 40 : 32;
  const bg = isActive ? "#006AFF" : isHovered ? "#E3000F" : "#1A1A1A";
  const border = isActive ? "#006AFF" : isHovered ? "#E3000F" : "#fff";
  return L.divIcon({
    className: "custom-gym-marker",
    html: `<div style="
      width:${size}px;height:${size}px;
      background:${bg};
      border:3px solid ${border};
      border-radius:50%;
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 4px 14px rgba(0,0,0,0.35);
      transition:all 0.2s ease;
      transform:${isHovered || isActive ? "scale(1.15)" : "scale(1)"};
    ">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/>
      </svg>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

// Price marker icon (Zillow-style)
const createPriceIcon = (price, isHovered = false) => {
  const bg = isHovered ? "#E3000F" : "#ffffff";
  const color = isHovered ? "#ffffff" : "#1A1A1A";
  const shadow = isHovered
    ? "0 4px 16px rgba(227,0,15,0.4)"
    : "0 2px 8px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.1)";
  // `price` is API-derived — null/undefined means no pricing set yet.
  const numeric = Number(price);
  const label = (price != null && Number.isFinite(numeric) && numeric > 0) ? `${numeric} DT` : "—";
  return L.divIcon({
    className: "price-marker",
    html: `<div style="
      background:${bg};
      color:${color};
      padding:4px 10px;
      border-radius:20px;
      font-size:12px;
      font-weight:700;
      font-family:'Inter',sans-serif;
      white-space:nowrap;
      box-shadow:${shadow};
      border:2px solid ${isHovered ? "#E3000F" : "#e0e0e0"};
      transition:all 0.15s ease;
      transform:${isHovered ? "scale(1.12)" : "scale(1)"};
      cursor:pointer;
    ">${escapeHtml(label)}</div>`,
    iconSize: null,
    iconAnchor: [30, 15],
  });
};

// Map auto-fit component
function MapBounds({ gyms }) {
  const map = useMap();
  useEffect(() => {
    if (gyms.length === 0) return;
    const coords = gyms
      .filter((g) => {
        const c = g.location?.coordinates;
        // Skip default [0,0] coords (schema default for gyms without a real location)
        return c && (Math.abs(c[0]) > 0.5 || Math.abs(c[1]) > 0.5);
      })
      .map((g) => [g.location.coordinates[1], g.location.coordinates[0]]);
    if (coords.length > 0) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
      // Prevent zooming out so far that Italy/the whole Med becomes visible
      requestAnimationFrame(() => {
        if (map.getZoom() < 9) map.setZoom(9);
      });
    }
  }, [gyms, map]);
  return null;
}

const CITIES = ["All", "Tunis", "Sfax", "Sousse", "Monastir", "Bizerte", "Nabeul", "Ariana", "Ben Arous", "Gabès"];
const SORT_OPTIONS = [
  { label: "Relevance", value: "relevance" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Rating", value: "rating" },
];

export function ClientLocation() {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();
  const listRef = useRef(null);
  const cardRefs = useRef({});

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [gyms, setGyms] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState("All");
  const [sortBy, setSortBy] = useState("relevance");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [hoveredGymId, setHoveredGymId] = useState(null);
  const [activeGymId, setActiveGymId] = useState(null);
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [savedGyms, setSavedGyms] = useState(new Set());

  // ── Inline detail panel state ──
  const [selectedGym, setSelectedGym] = useState(null);
  const [aiRecommendation, setAiRecommendation] = useState("");
  const [detailServices, setDetailServices] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [peakHoursData, setPeakHoursData] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const detailPanelRef = useRef(null);

  useEffect(() => {
    const fetchGyms = async () => {
      try {
        const allGyms = await gymsAPI.getAllGyms();
        setGyms(Array.isArray(allGyms) ? allGyms : allGyms.gyms || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchGyms();
  }, []);

  // Close sort dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest(".sort-dropdown-container")) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const toggleSaveGym = useCallback((e, gymId) => {
    e.stopPropagation();
    setSavedGyms((prev) => {
      const next = new Set(prev);
      if (next.has(gymId)) next.delete(gymId);
      else next.add(gymId);
      return next;
    });
  }, []);

  const filteredGyms = useMemo(() => {
    let result = [...gyms];

    // Search filter
    const term = searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter((gym) => {
        const name = gym.name?.toLowerCase() || "";
        const city = gym.address?.city?.toLowerCase() || "";
        const services = (gym.services || []).map((s) => s.name?.toLowerCase() || "").join(" ");
        return name.includes(term) || city.includes(term) || services.includes(term);
      });
    }

    // City filter
    if (selectedCity !== "All") {
      result = result.filter(
        (gym) => gym.address?.city?.toLowerCase() === selectedCity.toLowerCase()
      );
    }

    // Sort
    switch (sortBy) {
      case "price_asc":
        result.sort((a, b) => {
          const ap = a.services?.length ? Math.min(...a.services.map((s) => s.price)) : Infinity;
          const bp = b.services?.length ? Math.min(...b.services.map((s) => s.price)) : Infinity;
          return ap - bp;
        });
        break;
      case "price_desc":
        result.sort((a, b) => {
          const ap = a.services?.length ? Math.min(...a.services.map((s) => s.price)) : 0;
          const bp = b.services?.length ? Math.min(...b.services.map((s) => s.price)) : 0;
          return bp - ap;
        });
        break;
      case "rating":
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        break;
    }

    return result;
  }, [searchTerm, gyms, selectedCity, sortBy]);

  const mapCenter = useMemo(() => {
    if (filteredGyms.length > 0 && filteredGyms[0].location?.coordinates) {
      return [filteredGyms[0].location.coordinates[1], filteredGyms[0].location.coordinates[0]];
    }
    return [36.8065, 10.1815];
  }, [filteredGyms]);

  const handleMarkerClick = useCallback((gymId) => {
    setActiveGymId(gymId);
    if (!selectedGym) {
      const card = cardRefs.current[gymId];
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [selectedGym]);

  const getMinPrice = (gym) => {
    if (!gym.services?.length) return null;
    return Math.min(...gym.services.map((s) => s.price));
  };

  // ── Effect: Fetch Detail Data ──
  useEffect(() => {
    if (selectedGym) {
      setDetailLoading(true);
      setAiRecommendation("AI is analyzing gym data...");
      
      const fetchDetails = async () => {
        try {
          const data = await gymsAPI.getGymById(selectedGym._id);
          const gymData = data.gym || data;
          setDetailServices(gymData.services || data.services || []);
        } catch (err) {
          console.error("Failed to fetch services:", err);
        } finally {
          setDetailLoading(false);
        }
      };

      const fetchAiRec = async () => {
        try {
          const res = await assistAPI.getGymRecommendation(selectedGym._id);
          setAiRecommendation(res.data?.response || res.response || "An excellent choice for your fitness journey.");
        } catch (err) {
          console.error("AI Recommendation failed:", err);
          setAiRecommendation("Based on its rating and community feedback, this gym is a top-tier choice for reaching your fitness goals.");
        }
      };

      fetchDetails();
      fetchAiRec();
    }
  }, [selectedGym]);

  const handleSelectGym = useCallback(async (gym) => {
    setSelectedGym(gym);
    setActiveGymId(gym._id);
    if (detailPanelRef.current) detailPanelRef.current.scrollTop = 0;
    // Data is now fetched in useEffect based on selectedGym
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedGym(null);
    setActiveGymId(null);
    setDetailServices([]);
    setPeakHoursData([]);
  }, []);

  const detailCapacityPct = selectedGym
    ? Math.round(((selectedGym.currentOccupancy || 0) / (selectedGym.capacity || 1)) * 100)
    : 0;
  const detailCapacityColor = detailCapacityPct > 80 ? "#E3000F" : detailCapacityPct > 50 ? "#F59E0B" : "#22C55E";
  const detailMinPrice = detailServices.length > 0 ? Math.min(...detailServices.map(s => s.price)) : null;

  // ── Helper: Clean Description ──
  const cleanDescription = (desc) => {
    if (!desc) return "";
    // If it starts with "Phone:", it's likely a data dump from the CSV
    if (desc.startsWith("Phone:")) {
      const parts = desc.split("Hours:");
      if (parts.length > 1) {
        // Try to find if there's actual text after the hours dump
        const afterHours = parts[1].split("\n").slice(8).join("\n").trim();
        return afterHours || "No additional description provided.";
      }
      return "Professional fitness facility with modern equipment.";
    }
    return desc;
  };

  // ── Styles ──
  const panelBg = isDark ? "#0F0F0F" : "#FFFFFF";
  const cardBg = isDark ? "#1A1A1A" : "#FFFFFF";
  const cardBorder = isDark ? "#2A2A2A" : "#E8E8E8";
  const cardHoverBorder = "#E3000F";
  const searchBg = isDark ? "#1A1A1A" : "#F7F7F7";
  const chipBg = isDark ? "#1F1F1F" : "#F2F2F2";
  const chipActiveBg = isDark ? "#2A1215" : "#FFF1F1";
  const chipActiveColor = "#E3000F";
  const mutedText = isDark ? "#888" : "#717171";
  const subtleBg = isDark ? "#161616" : "#F9F9F9";

  const sidebarWidth = window.innerWidth >= 768 ? (sidebarOpen ? 240 : 64) : 0;

  return (
    <div className="flex min-h-screen" style={{ background: panelBg }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex flex-col flex-1" style={{ height: "100vh", overflow: "hidden", marginLeft: `${sidebarWidth}px`, transition: "margin-left 0.3s ease" }}>

      {/* ─── Top Bar ─── */}
      <header
        className="flex items-center justify-between px-5 border-b shrink-0"
        style={{
          height: 56,
          background: isDark ? "rgba(15,15,15,0.97)" : "rgba(255,255,255,0.97)",
          borderColor: colors.border,
          backdropFilter: "blur(12px)",
          zIndex: 40,
        }}
      >
        {/* Mobile menu + Search */}
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden flex items-center justify-center" style={{ color: colors.textMuted, minHeight: "unset", minWidth: "unset", width: 36, height: 36 }}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Search Bar - Zillow style centered */}
        <div
          className="flex items-center gap-2 flex-1 max-w-2xl mx-4 rounded-full px-4"
          style={{
            background: searchBg,
            border: `1px solid ${isDark ? "#2A2A2A" : "#DDDDDD"}`,
            height: "44px",
          }}
        >
          <Search size={16} style={{ color: mutedText, shrink: 0 }} />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search gyms, cities, or services…"
            className="flex-1 bg-transparent outline-none border-none text-sm"
            style={{ color: colors.text, minWidth: 0 }}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="flex items-center justify-center rounded-full"
              style={{ color: mutedText, width: 24, height: 24, minHeight: "unset", minWidth: "unset" }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Right side nav */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => navigate("/client/dashboard")}
            className="ds-btn-md text-sm font-semibold rounded-full"
            style={{
              background: "var(--color-accent)",
              color: "#fff",
              minHeight: "38px",
              padding: "0 16px",
            }}
          >
            Dashboard
          </button>
        </div>
      </header>

      {/* ─── Filter Bar ─── */}
      <div
        className="flex items-center gap-2 px-4 py-2.5 border-b shrink-0 overflow-x-auto"
        style={{
          background: isDark ? "#0F0F0F" : "#FFFFFF",
          borderColor: isDark ? "#1A1A1A" : "#F0F0F0",
          scrollbarWidth: "none",
        }}
      >
        {/* City filter pills */}
        <div className="flex items-center gap-1.5 shrink-0">
          {CITIES.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className="rounded-full text-xs font-medium whitespace-nowrap transition-all"
              style={{
                padding: "6px 14px",
                minHeight: "32px",
                minWidth: "unset",
                background: selectedCity === city ? chipActiveBg : chipBg,
                color: selectedCity === city ? chipActiveColor : mutedText,
                border: `1px solid ${selectedCity === city ? "rgba(227,0,15,0.3)" : "transparent"}`,
              }}
            >
              {city}
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 20, background: isDark ? "#2A2A2A" : "#E0E0E0", shrink: 0 }} />

        {/* Sort dropdown */}
        <div className="relative sort-dropdown-container shrink-0">
          <button
            onClick={() => setShowSortDropdown(!showSortDropdown)}
            className="flex items-center gap-1.5 rounded-full text-xs font-medium"
            style={{
              padding: "6px 14px",
              minHeight: "32px",
              minWidth: "unset",
              background: chipBg,
              color: mutedText,
            }}
          >
            <SlidersHorizontal size={12} />
            {SORT_OPTIONS.find((s) => s.value === sortBy)?.label}
            <ChevronDown size={12} />
          </button>
          {showSortDropdown && (
            <div
              className="absolute top-full left-0 mt-1 rounded-xl py-1 z-50"
              style={{
                background: isDark ? "#1A1A1A" : "#fff",
                border: `1px solid ${isDark ? "#2A2A2A" : "#E8E8E8"}`,
                boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
                minWidth: "180px",
              }}
            >
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setSortBy(opt.value);
                    setShowSortDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm transition-colors"
                  style={{
                    color: sortBy === opt.value ? "#E3000F" : colors.text,
                    background: "transparent",
                    fontWeight: sortBy === opt.value ? 600 : 400,
                    minHeight: "36px",
                    minWidth: "unset",
                    borderRadius: 0,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = isDark ? "#222" : "#F5F5F5")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results count */}
        <span className="text-xs shrink-0 ml-auto" style={{ color: mutedText }}>
          {filteredGyms.length} gym{filteredGyms.length !== 1 ? "s" : ""} found
        </span>
      </div>

      {/* ─── Mobile Map/List Toggle ─── */}
      <div className="flex md:hidden items-center justify-center gap-1 py-2 border-b shrink-0"
        style={{ borderColor: isDark ? "#1A1A1A" : "#F0F0F0" }}>
        <button
          onClick={() => setShowMobileMap(false)}
          className="flex items-center gap-1.5 rounded-full text-xs font-semibold px-4"
          style={{
            minHeight: 34, minWidth: "unset",
            background: !showMobileMap ? "#E3000F" : chipBg,
            color: !showMobileMap ? "#fff" : mutedText,
          }}
        >
          <List size={14} /> List
        </button>
        <button
          onClick={() => setShowMobileMap(true)}
          className="flex items-center gap-1.5 rounded-full text-xs font-semibold px-4"
          style={{
            minHeight: 34, minWidth: "unset",
            background: showMobileMap ? "#E3000F" : chipBg,
            color: showMobileMap ? "#fff" : mutedText,
          }}
        >
          <MapIcon size={14} /> Map
        </button>
      </div>

      {/* ─── Main Split Panel ─── */}
      <div className="flex flex-1 min-h-0">

        {/* ─── LEFT: Gym List ─── */}
        <div
          ref={listRef}
          className={`flex-1 overflow-y-auto ${showMobileMap ? "hidden md:block" : ""}`}
          style={{
            maxWidth: "680px",
            minWidth: "320px",
            background: subtleBg,
            scrollbarWidth: "thin",
            scrollbarColor: isDark ? "#333 transparent" : "#ccc transparent",
          }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader size={32} className="animate-spin" style={{ color: "#E3000F" }} />
            </div>
          ) : filteredGyms.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                style={{ background: chipActiveBg }}>
                <Search size={24} style={{ color: "#E3000F" }} />
              </div>
              <p className="text-lg font-semibold" style={{ color: colors.text }}>No gyms found</p>
              <p className="text-sm mt-2" style={{ color: mutedText }}>
                Try adjusting your search or filters to find what you're looking for.
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-0">
              {/* Results header */}
              <div className="mb-3 px-1">
                <h2 className="text-lg font-bold" style={{ color: colors.text }}>
                  {selectedCity === "All" ? "All Gyms" : `Gyms in ${selectedCity}`}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: mutedText }}>
                  {filteredGyms.length} result{filteredGyms.length !== 1 ? "s" : ""}
                </p>
              </div>

              {/* Gym cards */}
              {filteredGyms.map((gym) => {
                const minPrice = getMinPrice(gym);
                const isHovered = hoveredGymId === gym._id;
                const isActive = activeGymId === gym._id;
                return (
                  <div
                    key={gym._id}
                    ref={(el) => (cardRefs.current[gym._id] = el)}
                    onClick={() => handleSelectGym(gym)}
                    onMouseEnter={() => setHoveredGymId(gym._id)}
                    onMouseLeave={() => setHoveredGymId(null)}
                    className="group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 mb-3"
                    style={{
                      height: "280px",
                      border: `2px solid ${isHovered || isActive ? "#E3000F" : "transparent"}`,
                      boxShadow: isHovered
                        ? "0 8px 30px rgba(0,0,0,0.2)"
                        : "0 2px 8px rgba(0,0,0,0.08)",
                      transform: isHovered ? "translateY(-2px)" : "none",
                    }}
                  >
                    {/* Full background image */}
                    <ImageWithFallback
                      src={gym.photos?.[0] || "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=70"}
                      alt={gym.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500"
                      style={{ transform: isHovered ? "scale(1.05)" : "scale(1)" }}
                    />

                    {/* Gradient overlays */}
                    <div className="absolute inset-0" style={{
                      background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,0.85) 100%)",
                    }} />

                    {/* Top row: Status + Save */}
                    <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-3 z-10">
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-sm"
                          style={{
                            background: gym.isActive ? "rgba(34,197,94,0.85)" : "rgba(100,100,100,0.85)",
                            color: "#fff",
                          }}
                        >
                          {gym.isActive ? "Open" : "Closed"}
                        </span>
                        {gym.rating && (
                          <span
                            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-sm"
                            style={{ background: "rgba(0,0,0,0.5)", color: "#fff" }}
                          >
                            <Star size={11} fill="#FFC107" color="#FFC107" />
                            {gym.rating}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={(e) => toggleSaveGym(e, gym._id)}
                        className="w-9 h-9 rounded-full flex items-center justify-center transition-all backdrop-blur-sm"
                        style={{
                          background: savedGyms.has(gym._id) ? "rgba(227,0,15,0.8)" : "rgba(0,0,0,0.4)",
                          minHeight: "unset",
                          minWidth: "unset",
                        }}
                      >
                        <Heart
                          size={16}
                          fill={savedGyms.has(gym._id) ? "#fff" : "none"}
                          color="#fff"
                        />
                      </button>
                    </div>

                    {/* Bottom overlay: All details */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
                      {/* Name */}
                      <h3 className="text-white font-bold text-lg leading-tight truncate drop-shadow-md">
                        {gym.name}
                      </h3>

                      {/* Location */}
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin size={12} color="rgba(255,255,255,0.8)" />
                        <span className="text-xs text-white/80 truncate">
                          {gym.address?.street && `${gym.address.street}, `}
                          {gym.address?.city || "Tunisia"}
                        </span>
                      </div>

                      {/* Service tags */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {(gym.services || []).slice(0, 3).map((service) => (
                          <span
                            key={service._id}
                            className="px-2 py-0.5 rounded-full text-[10px] font-medium backdrop-blur-sm"
                            style={{
                              background: "rgba(255,255,255,0.15)",
                              color: "rgba(255,255,255,0.9)",
                              border: "1px solid rgba(255,255,255,0.2)",
                            }}
                          >
                            {service.name}
                          </span>
                        ))}
                        {(gym.services?.length || 0) > 3 && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                            style={{
                              background: "rgba(227,0,15,0.6)",
                              color: "#fff",
                            }}
                          >
                            +{gym.services.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Bottom row: Price + View Details + Capacity */}
                      <div className="flex items-center justify-between mt-3 pt-2.5" style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}>
                        <div className="flex items-center gap-3">
                          {minPrice !== null ? (
                            <span className="text-white font-bold text-base">
                              {minPrice} DT <span className="text-white/60 text-[11px] font-normal">/session</span>
                            </span>
                          ) : gym.priceTier ? (
                            <span className="text-white font-bold text-base">
                              {gym.priceTier} <span className="text-white/60 text-[11px] font-normal">Price Tier</span>
                            </span>
                          ) : (
                            <span className="text-white/60 text-xs">No pricing yet</span>
                          )}
                          <span className="flex items-center gap-1 text-white/60 text-[11px]">
                            <Users size={11} /> {gym.currentOccupancy || 0}/{gym.capacity || "?"} 
                          </span>
                        </div>
                        <span
                          className="text-xs font-bold px-4 py-1.5 rounded-full transition-all"
                          style={{
                            background: isHovered ? "#E3000F" : "rgba(255,255,255,0.15)",
                            color: "#fff",
                            backdropFilter: "blur(4px)",
                          }}
                        >
                          View details →
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ─── RIGHT: Map ─── */}
        <div
          className={`flex-1 relative ${showMobileMap ? "" : "hidden md:block"}`}
          style={{
            minWidth: 0,
            background: isDark ? "#0A0A0A" : "#E8E8E8",
          }}
        >
          <MapContainer
            center={mapCenter}
            zoom={12}
            style={{ height: "100%", width: "100%" }}
            zoomControl={false}
          >
            <TileLayer
              url={
                isDark
                  ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              }
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
            />
            <MapBounds gyms={filteredGyms} />
            {filteredGyms.map(
              (gym) => {
                const c = gym.location?.coordinates;
                return c && (Math.abs(c[0]) > 0.5 || Math.abs(c[1]) > 0.5) && (
                  <Marker
                    key={gym._id}
                    position={[gym.location.coordinates[1], gym.location.coordinates[0]]}
                    icon={createPriceIcon(
                      getMinPrice(gym),
                      hoveredGymId === gym._id || activeGymId === gym._id
                    )}
                    eventHandlers={{
                      click: () => handleMarkerClick(gym._id),
                      mouseover: () => setHoveredGymId(gym._id),
                      mouseout: () => setHoveredGymId(null),
                    }}
                  >
                    <Popup>
                      <div
                        className="cursor-pointer"
                        onClick={() => handleSelectGym(gym)}
                        style={{ minWidth: 200, fontFamily: "'Inter', sans-serif" }}
                      >
                        <div className="rounded-lg overflow-hidden mb-2" style={{ height: 100 }}>
                          <img
                            src={gym.photos?.[0] || "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=60"}
                            alt={gym.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <strong style={{ fontSize: 13, color: "#1A1A1A" }}>{gym.name}</strong>
                        <div style={{ fontSize: 11, color: "#717171", marginTop: 2 }}>
                          <span>{gym.address?.city || "Tunisia"}</span>
                          {gym.rating && (
                            <span style={{ marginLeft: 8 }}>★ {gym.rating}</span>
                          )}
                        </div>
                        {getMinPrice(gym) && (
                          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4, color: "#E3000F" }}>
                            From {getMinPrice(gym)} DT
                          </div>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                );
              }
            )}
          </MapContainer>

          {/* Map overlay zoom controls */}
          <div
            className="absolute top-4 right-4 flex flex-col gap-1 z-[1000]"
          >
            <button
              className="w-9 h-9 rounded-lg flex items-center justify-center text-lg font-bold"
              style={{
                background: isDark ? "#1A1A1A" : "#fff",
                color: isDark ? "#ccc" : "#333",
                border: `1px solid ${isDark ? "#333" : "#ddd"}`,
                boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                minHeight: "unset",
                minWidth: "unset",
              }}
              onClick={() => {
                const mapEl = document.querySelector(".leaflet-container");
                if (mapEl?._leaflet_map) mapEl._leaflet_map.zoomIn();
              }}
            >
              +
            </button>
            <button
              className="w-9 h-9 rounded-lg flex items-center justify-center text-lg font-bold"
              style={{
                background: isDark ? "#1A1A1A" : "#fff",
                color: isDark ? "#ccc" : "#333",
                border: `1px solid ${isDark ? "#333" : "#ddd"}`,
                boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                minHeight: "unset",
                minWidth: "unset",
              }}
              onClick={() => {
                const mapEl = document.querySelector(".leaflet-container");
                if (mapEl?._leaflet_map) mapEl._leaflet_map.zoomOut();
              }}
            >
              −
            </button>
          </div>

          {/* Gym count badge on map */}
          <div
            className="absolute bottom-4 left-4 z-[1000] flex items-center gap-2 px-3 py-2 rounded-full"
            style={{
              background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.95)",
              backdropFilter: "blur(8px)",
              boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
              border: `1px solid ${isDark ? "#333" : "#E0E0E0"}`,
            }}
          >
            <Dumbbell size={14} style={{ color: "#E3000F" }} />
            <span className="text-xs font-semibold" style={{ color: colors.text }}>
              {filteredGyms.filter((g) => g.location?.coordinates).length} gyms on map
            </span>
          </div>
        </div>

      </div>

      {/* ═══════ DETAIL MODAL OVERLAY ═══════ */}
      {selectedGym && (
        <div className="fixed inset-0 z-[2000] flex items-start justify-center" style={{ paddingTop: "2vh" }}>
          {/* Backdrop */}
          <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }} onClick={handleCloseDetail} />

          {/* Modal */}
          <div
            ref={detailPanelRef}
            className="relative overflow-y-auto rounded-2xl"
            style={{
              width: "min(780px, 92vw)",
              maxHeight: "96vh",
              background: isDark ? "#0F0F0F" : "#FFFFFF",
              boxShadow: "0 24px 80px rgba(0,0,0,0.35)",
              scrollbarWidth: "thin",
              scrollbarColor: isDark ? "#333 transparent" : "#ccc transparent",
            }}
          >
            {/* Sticky header */}
            <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-2.5 border-b"
              style={{ background: isDark ? "rgba(15,15,15,0.97)" : "rgba(255,255,255,0.97)", borderColor: cardBorder, backdropFilter: "blur(12px)" }}>
              <button onClick={handleCloseDetail} className="flex items-center gap-2 text-sm font-medium rounded-full px-3" style={{ color: colors.text, minHeight: 34, minWidth: "unset" }}>
                <ArrowLeft size={16} /> Back to search
              </button>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsSaved(!isSaved)} className="flex items-center gap-1.5 rounded-full px-3 text-xs font-medium" style={{ border: `1px solid ${cardBorder}`, background: "transparent", color: isSaved ? "#E3000F" : colors.text, minHeight: 32, minWidth: "unset" }}>
                  <Heart size={13} fill={isSaved ? "#E3000F" : "none"} /> Save
                </button>
                <button className="flex items-center gap-1.5 rounded-full px-3 text-xs font-medium" style={{ border: `1px solid ${cardBorder}`, background: "transparent", color: colors.text, minHeight: 32, minWidth: "unset" }}>
                  <Share2 size={13} /> Share
                </button>
              </div>
            </div>

            {/* Hero photo */}
            <div className="relative w-full overflow-hidden" style={{ height: "320px" }}>
              <ImageWithFallback
                src={selectedGym.photos?.[0] || "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1200&q=80"}
                alt={selectedGym.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.5) 100%)" }} />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: selectedGym.isActive ? "rgba(34,197,94,0.9)" : "rgba(100,100,100,0.9)", color: "#fff" }}>
                  {selectedGym.isActive ? "● Open" : "● Closed"}
                </span>
              </div>
              <div className="absolute bottom-4 left-5">
                <h2 className="text-2xl font-bold text-white drop-shadow-lg">{selectedGym.name}</h2>
              </div>
            </div>

            {/* Content */}
            <div className="px-6 py-5 space-y-5">

              {/* Zillow-style price + stats + CTA row */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  {detailMinPrice !== null ? (
                    <div className="text-3xl font-bold" style={{ color: colors.text }}>{detailMinPrice} DT<span className="text-sm font-normal ml-1" style={{ color: mutedText }}>/session</span></div>
                  ) : (
                    <div className="text-lg font-semibold" style={{ color: mutedText }}>Pricing TBD</div>
                  )}
                  <div className="flex items-center gap-1.5 mt-1">
                    <MapPin size={13} style={{ color: "#E3000F" }} />
                    <span className="text-sm" style={{ color: mutedText }}>
                      {selectedGym.address?.street && `${selectedGym.address.street}, `}{selectedGym.address?.city || "Tunisia"}
                    </span>
                  </div>
                </div>

                {/* Stats row */}
                <div className="flex items-center gap-4">
                  <div className="px-3 py-2 rounded-xl text-center" style={{ background: isDark ? "#1A1A1A" : "#F9F9F9", border: `1px solid ${cardBorder}`, minWidth: 80 }}>
                    <div className="text-lg font-bold" style={{ color: colors.text }}>{selectedGym.rating || "N/A"}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: mutedText }}>Rating</div>
                  </div>
                  <div className="px-3 py-2 rounded-xl text-center" style={{ background: isDark ? "#1A1A1A" : "#F9F9F9", border: `1px solid ${cardBorder}`, minWidth: 80 }}>
                    <div className="text-lg font-bold" style={{ color: colors.text }}>{selectedGym.capacity || "?"}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: mutedText }}>Capacity</div>
                  </div>
                  <div className="px-3 py-2 rounded-xl text-center" style={{ background: isDark ? "#1A1A1A" : "#F9F9F9", border: `1px solid ${cardBorder}`, minWidth: 80 }}>
                    <div className="text-lg font-bold" style={{ color: colors.text }}>{detailServices.length}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: mutedText }}>Services</div>
                  </div>
                </div>

                {/* CTA */}
                <div className="flex flex-col gap-2 shrink-0" style={{ minWidth: 200 }}>
                  <button
                    onClick={() => detailServices.length > 0 && navigate(`/client/booking/${selectedGym._id}`, { state: { serviceId: detailServices[0]._id } })}
                    className="w-full rounded-lg text-white text-sm font-bold flex items-center justify-center gap-1.5"
                    style={{ background: detailServices.length > 0 ? "#E3000F" : "#999", minHeight: 46, cursor: detailServices.length > 0 ? "pointer" : "not-allowed" }}
                    disabled={detailServices.length === 0}
                  >
                    <Calendar size={15} /> Book a Session
                  </button>
                  <button className="w-full rounded-lg text-sm font-medium flex items-center justify-center gap-1.5"
                    style={{ border: `1px solid ${cardBorder}`, background: "transparent", color: colors.text, minHeight: 42 }}
                    onClick={() => setIsSaved(!isSaved)}>
                    <Heart size={14} fill={isSaved ? "#E3000F" : "none"} color={isSaved ? "#E3000F" : "currentColor"} /> {isSaved ? "Saved" : "Save"}
                  </button>
                </div>
              </div>

              {/* Info pills */}
              <div className="flex flex-wrap gap-2 pt-3 pb-1" style={{ borderTop: `1px solid ${cardBorder}` }}>
                {[
                  { icon: <Dumbbell size={12} style={{ color: "#E3000F" }} />, label: "Fitness Center" },
                  { icon: <Users size={12} />, label: `${selectedGym.currentOccupancy || 0}/${selectedGym.capacity || "?"} occupancy` },
                  { icon: <Shield size={12} style={{ color: selectedGym.isActive ? "#22C55E" : mutedText }} />, label: selectedGym.isActive ? "Open Now" : "Closed" },
                ].map((pill, i) => (
                  <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs" style={{ background: isDark ? "#141414" : "#F5F5F5", color: colors.text, border: `1px solid ${cardBorder}` }}>
                    {pill.icon} {pill.label}
                  </span>
                ))}
              </div>

              {/* AI Recommendation */}
              <div className="rounded-2xl p-4" style={{ background: isDark ? "rgba(227,0,15,0.05)" : "#FFF9F9", border: `1px solid rgba(227,0,15,0.15)` }}>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={16} style={{ color: "#E3000F" }} />
                  <span className="text-sm font-bold" style={{ color: colors.text }}>FlexMatch AI Recommendation</span>
                </div>
                <p className="text-xs leading-relaxed italic" style={{ color: mutedText }}>
                  "{aiRecommendation}"
                </p>
              </div>

              {/* About */}
              <div>
                <h3 className="text-base font-bold mb-2 flex items-center gap-2" style={{ color: colors.text }}>
                  <Info size={16} style={{ color: "#E3000F" }} /> About this gym
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: mutedText }}>
                  {cleanDescription(selectedGym.description)}
                </p>
              </div>

              {/* Contact Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl p-4" style={{ background: isDark ? "#141414" : "#F9F9F9", border: `1px solid ${cardBorder}` }}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: mutedText }}>
                    <Phone size={14} style={{ color: "#E3000F" }} /> Contact Details
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-gray-500">Phone Number</p>
                      <p className="text-sm font-semibold" style={{ color: colors.text }}>{selectedGym.contact?.phone || "Not provided"}</p>
                    </div>
                    {selectedGym.contact?.website && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-gray-500">Website</p>
                        <a href={selectedGym.contact.website.startsWith('http') ? selectedGym.contact.website : `https://${selectedGym.contact.website}`} 
                           target="_blank" rel="noopener noreferrer" 
                           className="text-sm font-semibold hover:underline flex items-center gap-1" style={{ color: "#E3000F" }}>
                          <Globe size={12} /> {selectedGym.contact.website.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl p-4" style={{ background: isDark ? "#141414" : "#F9F9F9", border: `1px solid ${cardBorder}` }}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: mutedText }}>
                    <Clock size={14} style={{ color: "#E3000F" }} /> Operating Hours
                  </h4>
                  <div className="space-y-1.5">
                    {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                      <div key={day} className="flex justify-between items-center text-[11px]">
                        <span className="capitalize" style={{ color: mutedText }}>{day}</span>
                        <span className="font-bold" style={{ color: colors.text }}>{selectedGym.hours?.[day] || "Closed"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Amenities */}
              {selectedGym.amenities && (
                <div>
                  <h3 className="text-base font-bold mb-3 flex items-center gap-2" style={{ color: colors.text }}>
                    <Shield size={16} style={{ color: "#E3000F" }} /> Amenities & Facilities
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.entries(selectedGym.amenities).map(([key, value]) => {
                      if (!value) return null;
                      const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                      return (
                        <div key={key} className="flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-medium" 
                             style={{ background: isDark ? "#1A1A1A" : "#F5F5F5", color: colors.text, border: `1px solid ${cardBorder}` }}>
                          <CheckCircle size={12} style={{ color: "#22C55E" }} />
                          {label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Occupancy */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium" style={{ color: mutedText }}>Current Occupancy</span>
                  <span className="text-xs font-bold" style={{ color: detailCapacityColor }}>{detailCapacityPct}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: isDark ? "#222" : "#F0F0F0" }}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${detailCapacityPct}%`, background: detailCapacityColor }} />
                </div>
              </div>

              {/* Services */}
              <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${cardBorder}` }}>
                <div className="px-4 py-3 flex items-center gap-2" style={{ background: isDark ? "#141414" : "#F9F9F9", borderBottom: `1px solid ${cardBorder}` }}>
                  <Calendar size={14} style={{ color: "#E3000F" }} />
                  <span className="text-sm font-bold" style={{ color: colors.text }}>Services & Classes</span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{ background: isDark ? "#1F1F1F" : "#F0F0F0", color: mutedText }}>{detailServices.length}</span>
                </div>
                {detailLoading ? (
                  <div className="py-8 flex justify-center"><Loader size={20} className="animate-spin" style={{ color: "#E3000F" }} /></div>
                ) : detailServices.length === 0 ? (
                  <div className="py-8 text-center"><p className="text-xs" style={{ color: mutedText }}>No services available yet</p></div>
                ) : (
                  detailServices.map((service, i) => (
                    <div key={service._id} className="flex items-center justify-between px-4 py-3"
                      style={{ borderBottom: i < detailServices.length - 1 ? `1px solid ${cardBorder}` : "none", background: isDark ? "#0F0F0F" : "#fff" }}>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold" style={{ color: colors.text }}>{service.name}</span>
                          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-medium" style={{ background: service.type === "group" ? (isDark ? "#1A2332" : "#EFF6FF") : (isDark ? "#1F1A2E" : "#F5F3FF"), color: service.type === "group" ? "#3B82F6" : "#8B5CF6" }}>{service.type}</span>
                        </div>
                        <div className="flex items-center gap-2.5 mt-1">
                          <span className="flex items-center gap-1 text-[11px]" style={{ color: mutedText }}><Clock size={10} /> {service.duration} min</span>
                          {service.maxParticipants && <span className="flex items-center gap-1 text-[11px]" style={{ color: mutedText }}><Users size={10} /> Max {service.maxParticipants}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 ml-2">
                        <span className="text-sm font-bold" style={{ color: colors.text }}>{service.price} DT</span>
                        <button onClick={() => navigate(`/client/booking/${selectedGym._id}`, { state: { serviceId: service._id } })}
                          className="flex items-center gap-1 rounded-full text-white text-[11px] font-bold px-3"
                          style={{ background: "#E3000F", minHeight: 30, minWidth: "unset" }}>
                          Book <ChevronRight size={10} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Peak Hours */}
              {peakHoursData.length > 0 && (
                <div className="rounded-xl p-4" style={{ background: isDark ? "#141414" : "#FFFFFF", border: `1px solid ${cardBorder}` }}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <TrendingUp size={14} style={{ color: "#E3000F" }} />
                      <span className="text-sm font-bold" style={{ color: colors.text }}>Peak Hours</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold" style={{ background: isDark ? "#2A1215" : "#FFF1F1", color: "#E3000F" }}>AI</span>
                  </div>
                  <p className="text-[11px] mb-3" style={{ color: mutedText }}>Best times to visit</p>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={peakHoursData} barCategoryGap="18%">
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#222" : "#F0F0F0"} vertical={false} />
                      <XAxis dataKey="hour" tick={{ fill: isDark ? "#666" : "#999", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: isDark ? "#666" : "#999", fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
                      <Tooltip contentStyle={{ background: isDark ? "#1A1A1A" : "#fff", border: `1px solid ${cardBorder}`, borderRadius: 8, fontSize: 12 }} />
                      <Bar dataKey="crowd" fill="#E3000F" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Reviews */}
              {selectedGym.reviewsJson && (
                <div>
                  <h3 className="text-base font-bold mb-3 flex items-center gap-2" style={{ color: colors.text }}>
                    <Star size={16} style={{ color: "#E3000F" }} /> Member Reviews
                  </h3>
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {(() => {
                      try {
                        const reviews = JSON.parse(selectedGym.reviewsJson);
                        if (!Array.isArray(reviews) || reviews.length === 0) return <p className="text-xs" style={{ color: mutedText }}>No detailed reviews yet.</p>;
                        return reviews.map((rev, idx) => (
                          <div key={idx} className="p-3 rounded-xl border" style={{ background: isDark ? "#0F0F0F" : "#fff", borderColor: cardBorder }}>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-xs font-bold" style={{ color: colors.text }}>{rev.author_name || rev.author}</span>
                              <div className="flex items-center gap-1">
                                <Star size={10} fill="#F59E0B" color="#F59E0B" />
                                <span className="text-[10px] font-bold" style={{ color: colors.text }}>{rev.rating}</span>
                              </div>
                            </div>
                            <p className="text-[11px] leading-relaxed" style={{ color: mutedText }}>{rev.text}</p>
                            <span className="text-[9px] mt-2 block" style={{ color: mutedText }}>{rev.relative_time_description || rev.date}</span>
                          </div>
                        ));
                      } catch (e) { return null; }
                    })()}
                  </div>
                </div>
              )}

              {/* Map */}
              {(selectedGym.contact?.embedUrl || selectedGym.location?.coordinates) && (
                <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${cardBorder}`, height: "240px", position: "relative" }}>
                  <iframe title="Gym Map" className="w-full h-full"
                    style={{ filter: isDark ? "invert(90%) hue-rotate(180deg) brightness(0.85) contrast(0.9)" : "none", border: "none" }}
                    src={selectedGym.contact?.embedUrl || `https://www.openstreetmap.org/export/embed.html?bbox=${selectedGym.location.coordinates[0] - 0.02}%2C${selectedGym.location.coordinates[1] - 0.01}%2C${selectedGym.location.coordinates[0] + 0.02}%2C${selectedGym.location.coordinates[1] + 0.01}&layer=mapnik&marker=${selectedGym.location.coordinates[1]}%2C${selectedGym.location.coordinates[0]}`} />
                  <a href={selectedGym.contact?.googleMapsUrl || `https://www.openstreetmap.org/?mlat=${selectedGym.location.coordinates[1]}&mlon=${selectedGym.location.coordinates[0]}`}
                    target="_blank" rel="noopener noreferrer"
                    className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-4 py-2 rounded-full text-[11px] font-bold text-white shadow-lg"
                    style={{ background: "#E3000F" }}>
                    <MapPin size={12} /> Open in Maps
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <AssistChat />

      {/* Inline styles for scrollbar & marker cleanup */}
      <style>{`
        .custom-gym-marker, .price-marker { background: none !important; border: none !important; }
        .leaflet-popup-content-wrapper { border-radius: 12px !important; padding: 0 !important; overflow: hidden; }
        .leaflet-popup-content { margin: 8px !important; }
        .leaflet-popup-close-button { top: 4px !important; right: 6px !important; font-size: 18px !important; }
        .leaflet-control-zoom { display: none !important; }
        @media (max-width: 767px) {
          .leaflet-popup-content-wrapper { border-radius: 10px !important; }
        }
      `}</style>
      </div>
    </div>
  );
}