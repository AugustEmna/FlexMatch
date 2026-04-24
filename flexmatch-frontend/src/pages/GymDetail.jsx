import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapPin, Star, Users, Clock, ArrowLeft, TrendingUp, Loader, Heart, Share2, Calendar, ChevronRight, Dumbbell, Shield, Phone } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { AssistChat } from "../components/AssistChat.jsx";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, assistAPI } from "../services/api.js";

const GYM_HERO = "https://images.unsplash.com/photo-1668889995007-0ec1f4c9cb0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBneW0lMjBmaXRuZXNzJTIwZGFyayUyMGludGVyaW9yfGVufDF8fHx8MTc3MTQ5ODEwNnww&ixlib=rb-4.1.0&q=80&w=1080";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-2.5" style={{ background: "#fff", border: "1px solid #E8E8E8", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
      <p className="text-xs mb-0.5" style={{ color: "#717171" }}>{label}</p>
      <p className="text-sm font-bold" style={{ color: "#E3000F" }}>{payload[0].value}% full</p>
    </div>
  );
};

const CustomTooltipDark = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-4 py-2.5" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A", boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}>
      <p className="text-xs mb-0.5" style={{ color: "#888" }}>{label}</p>
      <p className="text-sm font-bold" style={{ color: "#E3000F" }}>{payload[0].value}% full</p>
    </div>
  );
};

export function GymDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { colors, isDark } = useTheme();

  const [gym, setGym] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bestHoursData, setBestHoursData] = useState([]);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const fetchGym = async () => {
      try {
        const data = await gymsAPI.getGymById(id);
        const gymData = data.gym || data;
        setGym(gymData);
        setServices(gymData.services || data.services || []);

        try {
          const peakHoursRes = await assistAPI.getPeakHours(id);
          const hourlyData = peakHoursRes.hourly_predictions || [];
          const chartData = hourlyData.map(h => ({
            hour: h.hour.replace(':00', ''),
            crowd: Math.round(h.predicted_occupancy * 100 / (gymData.capacity || 20))
          }));
          setBestHoursData(chartData);
        } catch (aiErr) {
          console.log("Peak hours data not available, using default data");
          setBestHoursData([
            { hour: "6AM", crowd: 20 }, { hour: "8AM", crowd: 70 }, { hour: "10AM", crowd: 45 },
            { hour: "12PM", crowd: 80 }, { hour: "2PM", crowd: 35 }, { hour: "4PM", crowd: 55 },
            { hour: "6PM", crowd: 95 }, { hour: "8PM", crowd: 65 }, { hour: "10PM", crowd: 25 },
          ]);
        }
      } catch (err) {
        setError("Failed to load gym details.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchGym();
  }, [id]);

  const capacityPct = gym
    ? Math.round(((gym.currentOccupancy || 0) / (gym.capacity || 1)) * 100)
    : 0;

  const capacityColor = capacityPct > 80 ? "#E3000F" : capacityPct > 50 ? "#F59E0B" : "#22C55E";
  const minPrice = services.length > 0 ? Math.min(...services.map(s => s.price)) : null;

  // ── Theme colors ──
  const bg = isDark ? "#0A0A0A" : "#FFFFFF";
  const cardBg = isDark ? "#141414" : "#FFFFFF";
  const cardBorder = isDark ? "#222" : "#E8E8E8";
  const sectionBg = isDark ? "#111111" : "#F9F9F9";
  const mutedText = isDark ? "#888" : "#717171";
  const text = colors.text;
  const chartGrid = isDark ? "#222" : "#F0F0F0";
  const chartTick = isDark ? "#666" : "#999";

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
      <Loader size={32} className="animate-spin" style={{ color: "#E3000F" }} />
    </div>
  );

  const handleGoBack = () => navigate(-1);

  if (error) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: bg }}>
      <div className="text-center">
        <p className="text-lg font-semibold" style={{ color: text }}>Something went wrong</p>
        <p className="text-sm mt-1" style={{ color: mutedText }}>{error}</p>
        <button onClick={handleGoBack} className="mt-4 px-6 py-2.5 rounded-full text-white text-sm font-semibold" style={{ background: "#E3000F" }}>
          Go Back
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ background: bg }}>

      {/* ─── Sticky Header ─── */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-5 border-b"
        style={{
          height: 56,
          background: isDark ? "rgba(10,10,10,0.95)" : "rgba(255,255,255,0.97)",
          borderColor: cardBorder,
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={handleGoBack}
            className="flex items-center gap-2 text-sm font-medium rounded-full px-3"
            style={{ color: text, minHeight: 36, minWidth: "unset" }}
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back to search</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSaved(!isSaved)}
            className="flex items-center gap-1.5 rounded-full px-3 text-sm font-medium"
            style={{
              border: `1px solid ${cardBorder}`,
              background: "transparent",
              color: isSaved ? "#E3000F" : mutedText,
              minHeight: 36, minWidth: "unset",
            }}
          >
            <Heart size={14} fill={isSaved ? "#E3000F" : "none"} />
            <span className="hidden sm:inline">{isSaved ? "Saved" : "Save"}</span>
          </button>
          <button
            className="flex items-center gap-1.5 rounded-full px-3 text-sm font-medium"
            style={{
              border: `1px solid ${cardBorder}`,
              background: "transparent",
              color: mutedText,
              minHeight: 36, minWidth: "unset",
            }}
          >
            <Share2 size={14} />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </header>

      {/* ─── Hero Photo ─── */}
      <div className="relative w-full overflow-hidden" style={{ height: "clamp(240px, 35vh, 420px)" }}>
        <ImageWithFallback
          src={gym?.photos?.[0] || GYM_HERO}
          alt={gym?.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{
          background: isDark
            ? "linear-gradient(to bottom, transparent 40%, rgba(10,10,10,0.95) 100%)"
            : "linear-gradient(to bottom, transparent 50%, rgba(255,255,255,0.8) 100%)"
        }} />

        {/* Status badge on photo */}
        <div className="absolute top-4 left-4 flex gap-2">
          <span
            className="px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: gym?.isActive ? "rgba(34,197,94,0.9)" : "rgba(100,100,100,0.9)",
              color: "#fff",
            }}
          >
            {gym?.isActive ? "● Open Now" : "● Closed"}
          </span>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <main className="max-w-6xl mx-auto px-4 md:px-6 -mt-6 relative pb-16">
        <div className="flex flex-col lg:flex-row gap-6">

          {/* ─── Left Column (Main Info) ─── */}
          <div className="flex-1 min-w-0 space-y-5">

            {/* Gym Title Card */}
            <div className="rounded-2xl p-5 md:p-6" style={{ background: cardBg, border: `1px solid ${cardBorder}`, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-2xl md:text-3xl font-bold leading-tight" style={{ color: text }}>{gym?.name}</h1>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <div className="flex items-center gap-1">
                      <MapPin size={14} style={{ color: "#E3000F" }} />
                      <span className="text-sm" style={{ color: mutedText }}>
                        {gym?.address?.street && `${gym.address.street}, `}{gym?.address?.city || "Tunisia"}
                      </span>
                    </div>
                  </div>
                </div>
                {gym?.rating && (
                  <div className="shrink-0 flex flex-col items-center px-3 py-2 rounded-xl" style={{ background: isDark ? "#1A1A1A" : "#FFF9F9", border: "1px solid rgba(227,0,15,0.15)" }}>
                    <div className="flex items-center gap-1">
                      <Star size={16} fill="#E3000F" color="#E3000F" />
                      <span className="text-xl font-bold" style={{ color: text }}>{gym.rating}</span>
                    </div>
                    <span className="text-[10px] font-medium mt-0.5" style={{ color: mutedText }}>Rating</span>
                  </div>
                )}
              </div>

              {gym?.description && (
                <p className="text-sm mt-4 leading-relaxed" style={{ color: mutedText }}>{gym.description}</p>
              )}

              {/* Quick stats row */}
              <div className="flex items-center gap-4 mt-4 pt-4 flex-wrap" style={{ borderTop: `1px solid ${cardBorder}` }}>
                <div className="flex items-center gap-1.5">
                  <Users size={14} style={{ color: mutedText }} />
                  <span className="text-sm" style={{ color: text }}>
                    <span className="font-semibold">{gym?.currentOccupancy || 0}</span>
                    <span style={{ color: mutedText }}>/{gym?.capacity || "?"} capacity</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Dumbbell size={14} style={{ color: mutedText }} />
                  <span className="text-sm" style={{ color: text }}>
                    <span className="font-semibold">{services.length}</span>
                    <span style={{ color: mutedText }}> service{services.length !== 1 ? "s" : ""}</span>
                  </span>
                </div>
              </div>

              {/* Capacity bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium" style={{ color: mutedText }}>Current Occupancy</span>
                  <span className="text-xs font-bold" style={{ color: capacityColor }}>{capacityPct}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: isDark ? "#222" : "#F0F0F0" }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${capacityPct}%`, background: `linear-gradient(90deg, ${capacityColor}, ${capacityColor}cc)` }}
                  />
                </div>
              </div>
            </div>

            {/* Services & Classes */}
            <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${cardBorder}` }}>
              <div className="px-5 md:px-6 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${cardBorder}` }}>
                <div className="flex items-center gap-2">
                  <Calendar size={16} style={{ color: "#E3000F" }} />
                  <h2 className="text-base font-bold" style={{ color: text }}>Services & Classes</h2>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: isDark ? "#1F1F1F" : "#F2F2F2", color: mutedText }}>{services.length}</span>
                </div>
              </div>

              {services.length === 0 ? (
                <div className="py-12 text-center px-6">
                  <Dumbbell size={32} style={{ color: isDark ? "#333" : "#DDD", margin: "0 auto" }} />
                  <p className="text-sm font-medium mt-3" style={{ color: text }}>No services listed yet</p>
                  <p className="text-xs mt-1" style={{ color: mutedText }}>Check back later for available classes and sessions.</p>
                </div>
              ) : (
                <div>
                  {services.map((service, i) => (
                    <div
                      key={service._id}
                      className="flex items-center justify-between px-5 md:px-6 py-4 transition-colors cursor-pointer"
                      style={{
                        borderBottom: i < services.length - 1 ? `1px solid ${cardBorder}` : "none",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = isDark ? "#1A1A1A" : "#FAFAFA"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold" style={{ color: text }}>{service.name}</span>
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                            style={{
                              background: service.type === "group" ? (isDark ? "#1A2332" : "#EFF6FF") : (isDark ? "#1F1A2E" : "#F5F3FF"),
                              color: service.type === "group" ? "#3B82F6" : "#8B5CF6",
                            }}
                          >
                            {service.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="flex items-center gap-1 text-xs" style={{ color: mutedText }}>
                            <Clock size={11} /> {service.duration} min
                          </span>
                          {service.maxParticipants && (
                            <span className="flex items-center gap-1 text-xs" style={{ color: mutedText }}>
                              <Users size={11} /> Max {service.maxParticipants}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-3">
                        <div className="text-right">
                          <span className="text-base font-bold" style={{ color: text }}>{service.price} DT</span>
                          <p className="text-[10px]" style={{ color: mutedText }}>/session</p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/client/booking/${id}`, { state: { serviceId: service._id } });
                          }}
                          className="flex items-center gap-1 rounded-full text-white text-xs font-semibold px-4 transition-all"
                          style={{ background: "#E3000F", minHeight: 36, minWidth: "unset" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#C40010"}
                          onMouseLeave={e => e.currentTarget.style.background = "#E3000F"}
                        >
                          Book <ChevronRight size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Peak Hours */}
            <div className="rounded-2xl p-5 md:p-6" style={{ background: cardBg, border: `1px solid ${cardBorder}` }}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <TrendingUp size={16} style={{ color: "#E3000F" }} />
                  <h2 className="text-base font-bold" style={{ color: text }}>Peak Hours</h2>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: isDark ? "#2A1215" : "#FFF1F1", color: "#E3000F" }}>
                  AI-POWERED
                </span>
              </div>
              <p className="text-xs mb-5" style={{ color: mutedText }}>
                Best times to visit based on occupancy predictions
              </p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={bestHoursData} barCategoryGap="18%">
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
                  <XAxis dataKey="hour" tick={{ fill: chartTick, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: chartTick, fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip content={isDark ? <CustomTooltipDark /> : <CustomTooltip />} />
                  <Bar dataKey="crowd" fill="#E3000F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Map */}
            {gym?.location?.coordinates && (
              <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${cardBorder}`, height: "280px", position: "relative" }}>
                <iframe title="Gym Map" className="w-full h-full"
                  style={{ filter: isDark ? "invert(90%) hue-rotate(180deg) brightness(0.85) contrast(0.9)" : "none", border: "none" }}
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${gym.location.coordinates[0] - 0.02}%2C${gym.location.coordinates[1] - 0.01}%2C${gym.location.coordinates[0] + 0.02}%2C${gym.location.coordinates[1] + 0.01}&layer=mapnik&marker=${gym.location.coordinates[1]}%2C${gym.location.coordinates[0]}`} />
                <div className="absolute bottom-3 right-3">
                  <a href={`https://www.openstreetmap.org/?mlat=${gym.location.coordinates[1]}&mlon=${gym.location.coordinates[0]}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-white"
                    style={{ background: "#E3000F", boxShadow: "0 4px 12px rgba(227,0,15,0.3)" }}>
                    <MapPin size={12} /> Get Directions
                  </a>
                </div>
                <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{ background: isDark ? "rgba(20,20,20,0.9)" : "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)", color: text, border: `1px solid ${cardBorder}` }}>
                  <MapPin size={11} style={{ display: "inline", verticalAlign: "-2px", marginRight: 4, color: "#E3000F" }} />
                  {gym?.address?.city || "Tunisia"}
                </div>
              </div>
            )}
          </div>

          {/* ─── Right Column (Sticky Sidebar) ─── */}
          <div className="lg:w-[340px] shrink-0">
            <div className="lg:sticky lg:top-[72px] space-y-4">

              {/* Booking CTA Card */}
              <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${cardBorder}`, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                {minPrice !== null ? (
                  <div className="mb-4">
                    <span className="text-sm" style={{ color: mutedText }}>Starting from</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-3xl font-bold" style={{ color: text }}>{minPrice} DT</span>
                      <span className="text-sm" style={{ color: mutedText }}>/session</span>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4">
                    <span className="text-sm" style={{ color: mutedText }}>Pricing not available yet</span>
                  </div>
                )}

                <button
                  onClick={() => services.length > 0 && navigate(`/client/booking/${id}`, { state: { serviceId: services[0]._id } })}
                  className="w-full rounded-full text-white font-bold text-base flex items-center justify-center gap-2 transition-all"
                  style={{
                    background: services.length > 0 ? "linear-gradient(135deg, #E3000F, #C40010)" : "#999",
                    minHeight: 48,
                    boxShadow: services.length > 0 ? "0 4px 16px rgba(227,0,15,0.3)" : "none",
                    cursor: services.length > 0 ? "pointer" : "not-allowed",
                  }}
                  disabled={services.length === 0}
                  onMouseEnter={e => services.length > 0 && (e.currentTarget.style.transform = "translateY(-1px)")}
                  onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}
                >
                  <Calendar size={16} /> Book a Session
                </button>

                <p className="text-[11px] text-center mt-2.5" style={{ color: mutedText }}>
                  Free cancellation available
                </p>

                <div className="mt-4 pt-4 space-y-3" style={{ borderTop: `1px solid ${cardBorder}` }}>
                  <button
                    onClick={() => setIsSaved(!isSaved)}
                    className="w-full rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all"
                    style={{
                      minHeight: 42,
                      border: `1px solid ${cardBorder}`,
                      background: "transparent",
                      color: isSaved ? "#E3000F" : text,
                    }}
                  >
                    <Heart size={14} fill={isSaved ? "#E3000F" : "none"} color={isSaved ? "#E3000F" : "currentColor"} />
                    {isSaved ? "Saved to favorites" : "Save to favorites"}
                  </button>
                </div>
              </div>

              {/* Quick Info Card */}
              <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${cardBorder}` }}>
                <h3 className="text-sm font-bold mb-3" style={{ color: text }}>Quick Info</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: isDark ? "#1A1A1A" : "#F5F5F5" }}>
                      <MapPin size={14} style={{ color: "#E3000F" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs" style={{ color: mutedText }}>Address</p>
                      <p className="text-sm font-medium truncate" style={{ color: text }}>
                        {gym?.address?.street ? `${gym.address.street}, ${gym?.address?.city}` : gym?.address?.city || "Tunisia"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: isDark ? "#1A1A1A" : "#F5F5F5" }}>
                      <Users size={14} style={{ color: "#E3000F" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs" style={{ color: mutedText }}>Capacity</p>
                      <p className="text-sm font-medium" style={{ color: text }}>{gym?.capacity || "N/A"} people</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: isDark ? "#1A1A1A" : "#F5F5F5" }}>
                      <Shield size={14} style={{ color: "#E3000F" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs" style={{ color: mutedText }}>Status</p>
                      <p className="text-sm font-medium" style={{ color: gym?.isActive ? "#22C55E" : mutedText }}>
                        {gym?.isActive ? "Currently Open" : "Currently Closed"}
                      </p>
                    </div>
                  </div>
                  {gym?.rating && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: isDark ? "#1A1A1A" : "#F5F5F5" }}>
                        <Star size={14} style={{ color: "#E3000F" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs" style={{ color: mutedText }}>Rating</p>
                        <p className="text-sm font-medium" style={{ color: text }}>{gym.rating} / 5</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <AssistChat />
    </div>
  );
}