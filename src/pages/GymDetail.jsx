import { useNavigate } from "react-router-dom";
import { MapPin, Star, Users, Clock, ArrowLeft, Sparkles } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { AIChat } from "../components/AIChat.jsx";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";

const GYM_HERO = "https://images.unsplash.com/photo-1668889995007-0ec1f4c9cb0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBneW0lMjBmaXRuZXNzJTIwZGFyayUyMGludGVyaW9yfGVufDF8fHx8MTc3MTQ5ODEwNnww&ixlib=rb-4.1.0&q=80&w=1080";

const bestHoursData = [
  { hour: "6AM", crowd: 20 }, { hour: "8AM", crowd: 70 }, { hour: "10AM", crowd: 45 },
  { hour: "12PM", crowd: 80 }, { hour: "2PM", crowd: 35 }, { hour: "4PM", crowd: 55 },
  { hour: "6PM", crowd: 95 }, { hour: "8PM", crowd: 65 }, { hour: "10PM", crowd: 25 },
];

const services = [
  { name: "CrossFit HIIT", duration: 60, price: 55, type: "Group", spots: 8 },
  { name: "Yoga Flow", duration: 45, price: 35, type: "Group", spots: 12 },
  { name: "Boxing Training", duration: 60, price: 80, type: "1-on-1", spots: 1 },
  { name: "Personal Training", duration: 60, price: 120, type: "1-on-1", spots: 1 },
  { name: "Spinning Class", duration: 45, price: 45, type: "Group", spots: 15 },
];

const reviews = [
  { name: "Ahmed K.", rating: 5, text: "Best gym in Tunis! The equipment is top-notch and the trainers are incredibly professional.", date: "2 days ago" },
  { name: "Rim M.", rating: 5, text: "Love the AI peak hour feature — I always go when it's not crowded. Game changer!", date: "1 week ago" },
  { name: "Youssef T.", rating: 4, text: "Great facilities and clean environment. The yoga classes are amazing.", date: "2 weeks ago" },
];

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

  return (
    <div className="min-h-screen" style={{ background: "#0A0A0A" }}>
      <div className="relative h-72 md:h-96 overflow-hidden">
        <ImageWithFallback src={GYM_HERO} alt="EliteSport Center" className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(10,10,10,1) 100%)" }} />
        <button onClick={() => navigate("/client/dashboard")}
          className="absolute top-5 left-5 w-10 h-10 rounded-full flex items-center justify-center transition-all"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.1)", color: "#FFFFFF" }}>
          <ArrowLeft size={18} />
        </button>
      </div>

      <main className="max-w-5xl mx-auto px-6 -mt-8 relative pb-12 space-y-6">
        <div className="rounded-2xl p-6" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-white text-2xl font-bold">EliteSport Center</h1>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium"
                  style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.3)" }}>
                  Open Now
                </span>
              </div>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                <div className="flex items-center gap-1">
                  <Star size={14} fill="#E3000F" color="#E3000F" />
                  <span className="text-white font-semibold text-sm">4.8</span>
                  <span className="text-sm" style={{ color: "#A0A0A0" }}>(234 reviews)</span>
                </div>
                <div className="flex items-center gap-1 text-sm" style={{ color: "#A0A0A0" }}>
                  <MapPin size={13} style={{ color: "#E3000F" }} />
                  15 Ave Habib Bourguiba, Tunis · 1.2 km away
                </div>
                <div className="flex items-center gap-1 text-sm" style={{ color: "#A0A0A0" }}>
                  <Users size={13} />
                  <span>Capacity: </span>
                  <span className="text-white font-medium">68/100</span>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3 flex-wrap text-xs" style={{ color: "#A0A0A0" }}>
                {["Gym", "CrossFit", "Boxing", "Yoga", "Swimming", "Sauna"].map(tag => (
                  <span key={tag} className="px-2 py-1 rounded-full" style={{ background: "#222222", border: "1px solid #2E2E2E" }}>{tag}</span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-shrink-0">
              <button onClick={() => navigate("/booking")}
                className="px-6 py-3 rounded-xl text-white font-semibold transition-all"
                style={{ background: "#E3000F", boxShadow: "0 0 15px rgba(227,0,15,0.3)" }}
                onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
                onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
                Book Now
              </button>
              <div className="text-center text-xs" style={{ color: "#A0A0A0" }}>From 25 DT/session</div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t" style={{ borderColor: "#2E2E2E" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm" style={{ color: "#A0A0A0" }}>Current Capacity</span>
              <span className="text-white text-sm font-medium">68%</span>
            </div>
            <div className="h-2 rounded-full" style={{ background: "#2E2E2E" }}>
              <div className="h-full rounded-full" style={{ width: "68%", background: "linear-gradient(to right, #E3000F, #FF4444)" }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-white font-semibold">AI Best Hours</h3>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
              style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
              <Sparkles size={10} />AI Powered
            </div>
          </div>
          <p className="text-xs mb-4" style={{ color: "#A0A0A0" }}>
            Best time to visit: <span className="text-white font-medium">7-9 AM</span> or <span className="text-white font-medium">2-4 PM</span> for minimum wait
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

        <div className="rounded-xl overflow-hidden" style={{ border: "1px solid #2E2E2E", height: "250px", position: "relative" }}>
          <iframe title="Gym Map" className="w-full h-full"
            style={{ filter: "invert(90%) hue-rotate(180deg) brightness(0.85) contrast(0.9)", border: "none" }}
            src="https://www.openstreetmap.org/export/embed.html?bbox=10.1615%2C36.7965%2C10.2015%2C36.8165&layer=mapnik&marker=36.8065%2C10.1815" />
          <div className="absolute bottom-3 right-3">
            <a href="https://www.openstreetmap.org/" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-white"
              style={{ background: "#E3000F" }}>
              <MapPin size={12} />Get Directions
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-white font-semibold text-lg mb-4">Services & Classes</h3>
          <div className="space-y-2">
            {services.map(service => (
              <div key={service.name} className="flex items-center justify-between p-4 rounded-xl transition-all"
                style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "#E3000F")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "#2E2E2E")}>
                <div>
                  <div className="text-white font-medium text-sm">{service.name}</div>
                  <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "#A0A0A0" }}>
                    <span className="flex items-center gap-1"><Clock size={11} /> {service.duration} min</span>
                    <span className="flex items-center gap-1"><Users size={11} /> {service.type}</span>
                    <span style={{ color: service.spots < 5 ? "#E3000F" : "#A0A0A0" }}>{service.spots} spots left</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-white font-bold">{service.price} DT</span>
                  <button onClick={() => navigate("/booking")}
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
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold text-lg">Reviews</h3>
            <div className="flex items-center gap-2">
              <Star size={16} fill="#E3000F" color="#E3000F" />
              <span className="text-white font-bold">4.8</span>
              <span className="text-sm" style={{ color: "#A0A0A0" }}>· 234 reviews</span>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {reviews.map(review => (
              <div key={review.name} className="p-4 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "#E3000F" }}>
                      {review.name[0]}
                    </div>
                    <div>
                      <div className="text-white text-sm font-medium">{review.name}</div>
                      <div className="text-xs" style={{ color: "#A0A0A0" }}>{review.date}</div>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(review.rating)].map((_, i) => <Star key={i} size={11} fill="#E3000F" color="#E3000F" />)}
                  </div>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "#A0A0A0" }}>{review.text}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <AIChat />
    </div>
  );
}