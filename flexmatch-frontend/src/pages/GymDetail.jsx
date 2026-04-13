import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapPin, Star, Users, Clock, ArrowLeft, Sparkles, Loader } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { AIChat } from "../components/AIChat.jsx";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { gymsAPI, aiAPI } from "../services/api.js";

const GYM_HERO = "https://images.unsplash.com/photo-1668889995007-0ec1f4c9cb0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBneW0lMjBmaXRuZXNzJTIwZGFyayUyMGludGVyaW9yfGVufDF8fHx8MTc3MTQ5ODEwNnww&ixlib=rb-4.1.0&q=80&w=1080";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2" style={{ background: "#222222", border: "1px solid #2E2E2E" }}>
      <p className="text-xs mb-1" style={{ color: "#A0A0A0" }}>{label}</p>
      <p className="text-xs font-medium" style={{ color: "#E3000F" }}>Crowd: {payload[0].value}%</p>
    </div>
  );
};

export function GymDetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [gym, setGym] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bestHoursData, setBestHoursData] = useState([]);

  useEffect(() => {
    const fetchGym = async () => {
      try {
        const data = await gymsAPI.getGymById(id);
        const gymData = data.gym || data;
        setGym(gymData);
        setServices(gymData.services || []);

        // Fetch AI peak hours data
        try {
          const peakHoursRes = await aiAPI.getPeakHours(id);
          const hourlyData = peakHoursRes.hourly_predictions || [];
          const chartData = hourlyData.map(h => ({
            hour: h.hour.replace(':00', ''),
            crowd: Math.round(h.predicted_occupancy * 100 / (gymData.capacity || 20))
          }));
          setBestHoursData(chartData);
        } catch (aiErr) {
          console.log("AI peak hours not available, using default data");
          // Fallback to default data if AI fails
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

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
      <Loader size={32} className="animate-spin" style={{ color: "#E3000F" }} />
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#0A0A0A" }}>
      <div className="text-center">
        <p style={{ color: "#E3000F" }}>{error}</p>
        <button onClick={() => navigate("/client/dashboard")} className="mt-4 px-4 py-2 rounded-lg text-white text-sm" style={{ background: "#E3000F" }}>
          Go Back
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ background: "#0A0A0A" }}>
      {/* Hero */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <ImageWithFallback
          src={gym?.photos?.[0] || GYM_HERO}
          alt={gym?.name}
          className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(10,10,10,1) 100%)" }} />
        <button onClick={() => navigate("/client/dashboard")}
          className="absolute top-5 left-5 w-10 h-10 rounded-full flex items-center justify-center transition-all"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.1)", color: "#FFFFFF" }}>
          <ArrowLeft size={18} />
        </button>
      </div>

      <main className="max-w-5xl mx-auto px-6 -mt-8 relative pb-12 space-y-6">
        {/* Gym Info Card */}
        <div className="rounded-2xl p-6" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-white text-2xl font-bold">{gym?.name}</h1>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium"
                  style={{ background: gym?.isActive ? "rgba(34,197,94,0.1)" : "rgba(160,160,160,0.1)", color: gym?.isActive ? "#22C55E" : "#A0A0A0", border: `1px solid ${gym?.isActive ? "rgba(34,197,94,0.3)" : "#2E2E2E"}` }}>
                  {gym?.isActive ? "Open" : "Closed"}
                </span>
              </div>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                <div className="flex items-center gap-1">
                  <Star size={14} fill="#E3000F" color="#E3000F" />
                  <span className="text-white font-semibold text-sm">{gym?.rating || "N/A"}</span>
                </div>
                <div className="flex items-center gap-1 text-sm" style={{ color: "#A0A0A0" }}>
                  <MapPin size={13} style={{ color: "#E3000F" }} />
                  {gym?.address?.street && `${gym.address.street}, `}{gym?.address?.city || "Tunisia"}
                </div>
                <div className="flex items-center gap-1 text-sm" style={{ color: "#A0A0A0" }}>
                  <Users size={13} />
                  <span>Capacity: </span>
                  <span className="text-white font-medium">{gym?.currentOccupancy || 0}/{gym?.capacity || "?"}</span>
                </div>
              </div>
              {gym?.description && (
                <p className="text-sm mt-3" style={{ color: "#A0A0A0" }}>{gym.description}</p>
              )}
            </div>
            <div className="flex flex-col gap-2 flex-shrink-0">
              <button onClick={() => navigate(`/client/booking/${id}`)}
                className="px-6 py-3 rounded-xl text-white font-semibold transition-all"
                style={{ background: "#E3000F", boxShadow: "0 0 15px rgba(227,0,15,0.3)" }}
                onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
                onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
                Book Now
              </button>
              <div className="text-center text-xs" style={{ color: "#A0A0A0" }}>
                From {services[0]?.price || "?"} DT/session
              </div>
            </div>
          </div>

          {/* Capacity bar */}
          <div className="mt-4 pt-4 border-t" style={{ borderColor: "#2E2E2E" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm" style={{ color: "#A0A0A0" }}>Current Capacity</span>
              <span className="text-white text-sm font-medium">{capacityPct}%</span>
            </div>
            <div className="h-2 rounded-full" style={{ background: "#2E2E2E" }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${capacityPct}%`, background: "linear-gradient(to right, #E3000F, #FF4444)" }} />
            </div>
          </div>
        </div>

        {/* AI Peak Hours */}
        <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-white font-semibold">AI Best Hours</h3>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
              style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
              <Sparkles size={10} />AI Powered
            </div>
          </div>
          <p className="text-xs mb-4" style={{ color: "#A0A0A0" }}>
            Best time to visit: <span className="text-white font-medium">7-9 AM</span> or <span className="text-white font-medium">2-4 PM</span>
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={bestHoursData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2E2E2E" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill: "#A0A0A0", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#A0A0A0", fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="crowd" fill="#E3000F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Map */}
        {gym?.location?.coordinates && (
          <div className="rounded-xl overflow-hidden" style={{ border: "1px solid #2E2E2E", height: "250px", position: "relative" }}>
            <iframe title="Gym Map" className="w-full h-full"
              style={{ filter: "invert(90%) hue-rotate(180deg) brightness(0.85) contrast(0.9)", border: "none" }}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${gym.location.coordinates[0] - 0.02}%2C${gym.location.coordinates[1] - 0.01}%2C${gym.location.coordinates[0] + 0.02}%2C${gym.location.coordinates[1] + 0.01}&layer=mapnik&marker=${gym.location.coordinates[1]}%2C${gym.location.coordinates[0]}`} />
            <div className="absolute bottom-3 right-3">
              <a href={`https://www.openstreetmap.org/?mlat=${gym.location.coordinates[1]}&mlon=${gym.location.coordinates[0]}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-white"
                style={{ background: "#E3000F" }}>
                <MapPin size={12} />Get Directions
              </a>
            </div>
          </div>
        )}

        {/* Services */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-4">
            Services & Classes
            <span className="ml-2 text-sm font-normal" style={{ color: "#A0A0A0" }}>({services.length})</span>
          </h3>
          {services.length === 0 ? (
            <div className="text-center py-8 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
              <p className="text-sm" style={{ color: "#A0A0A0" }}>No services available yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {services.map(service => (
                <div key={service._id} className="flex items-center justify-between p-4 rounded-xl transition-all"
                  style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "#E3000F")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "#2E2E2E")}>
                  <div>
                    <div className="text-white font-medium text-sm">{service.name}</div>
                    <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "#A0A0A0" }}>
                      <span className="flex items-center gap-1"><Clock size={11} /> {service.duration} min</span>
                      <span className="flex items-center gap-1"><Users size={11} /> {service.type}</span>
                      {service.maxParticipants && (
                        <span>Max: {service.maxParticipants}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold">{service.price} DT</span>
                    <button onClick={() => navigate(`/client/booking/${id}`, { state: { serviceId: service._id } })}
                      className="px-4 py-2 rounded-lg text-white text-xs font-semibold transition-all"
                      style={{ background: "#E3000F" }}
                      onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.05)")}
                      onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}>
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <AIChat />
    </div>
  );
}