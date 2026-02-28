import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Users, MapPin, Phone } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

export function ProfileSetup() {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState("client");

  const InputField = ({ label, placeholder, type = "text", icon }) => (
    <div>
      <label className="block text-sm font-medium mb-2 text-white">{label}</label>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }}>{icon}</div>}
        <input type={type} placeholder={placeholder}
          className="w-full rounded-xl py-3 text-sm outline-none transition-all"
          style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#FFFFFF", paddingLeft: icon ? "40px" : "16px", paddingRight: "16px" }}
          onFocus={e => (e.target.style.borderColor = "#E3000F")}
          onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
      </div>
    </div>
  );

  const SelectField = ({ label, options }) => (
    <div>
      <label className="block text-sm font-medium mb-2 text-white">{label}</label>
      <select className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
        style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#A0A0A0" }}
        onFocus={e => (e.target.style.borderColor = "#E3000F")}
        onBlur={e => (e.target.style.borderColor = "#2E2E2E")}>
        <option value="">Select {label}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden" style={{ background: "#0A0A0A" }}>
      <div className="absolute inset-0">
        <ImageWithFallback src={AUTH_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: "blur(10px) brightness(0.25)", transform: "scale(1.05)" }} />
        <div className="absolute inset-0" style={{ background: "rgba(10,10,10,0.7)" }} />
      </div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(227,0,15,0.08) 0%, transparent 70%)" }} />

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8">
          <img src={logoImg} alt="FlexMatch" className="w-12 h-12 object-contain mx-auto mb-4"
            style={{ filter: "drop-shadow(0 0 12px rgba(227,0,15,0.4))" }} />
          <h2 className="text-white text-2xl font-bold mb-2">Set up your profile</h2>
          <p className="text-sm" style={{ color: "#A0A0A0" }}>Tell us about yourself to personalize your FlexMatch experience</p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: "rgba(26,26,26,0.95)", border: "1px solid #2E2E2E", backdropFilter: "blur(12px)" }}>
          <div className="flex items-center gap-2 mb-6">
            {["Account Info", "OTP Verify", "Role", "Profile"].map((step, i) => (
              <div key={step} className="flex items-center gap-2 flex-1">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: "#E3000F" }}>
                  {i < 3 ? "✓" : i + 1}
                </div>
                {i < 3 && <div className="h-px flex-1" style={{ background: "#E3000F" }} />}
              </div>
            ))}
          </div>

          <div className="flex gap-2 mb-6 p-1 rounded-xl" style={{ background: "#0A0A0A", border: "1px solid #2E2E2E" }}>
            {[{ role: "client", label: "Client", icon: <Users size={15} /> }, { role: "owner", label: "Gym Owner", icon: <Building2 size={15} /> }].map(tab => (
              <button key={tab.role} onClick={() => setActiveRole(tab.role)}
                className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{ background: activeRole === tab.role ? "#E3000F" : "transparent", color: activeRole === tab.role ? "#FFFFFF" : "#A0A0A0" }}>
                {tab.icon}{tab.label}
              </button>
            ))}
          </div>

          {activeRole === "client" ? (
            <div className="space-y-4">
              <InputField label="Full Name" placeholder="Your full name" />
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Weight (kg)" placeholder="e.g. 75" type="number" />
                <InputField label="Height (cm)" placeholder="e.g. 175" type="number" />
              </div>
              <InputField label="Date of Birth" placeholder="" type="date" />
              <SelectField label="Fitness Goals" options={["Weight Loss", "Muscle Gain", "Cardio Fitness", "Flexibility", "Athletic Performance", "General Health"]} />
              <SelectField label="Experience Level" options={["Beginner", "Intermediate", "Advanced", "Professional"]} />
              <SelectField label="Preferred Sports" options={["Gym / Weightlifting", "Boxing", "Yoga", "Swimming", "CrossFit", "Football", "Basketball", "Running"]} />
            </div>
          ) : (
            <div className="space-y-4">
              <InputField label="Your Full Name" placeholder="Your name" />
              <InputField label="Gym Name" placeholder="e.g. EliteSport Center" />
              <InputField label="Address" placeholder="Street address, city" icon={<MapPin size={16} />} />
              <InputField label="Contact Phone" placeholder="+216 XX XXX XXX" icon={<Phone size={16} />} />
              <SelectField label="City" options={["Tunis", "Sfax", "Sousse", "Monastir", "Bizerte", "Nabeul", "Ariana", "Ben Arous"]} />
              <div>
                <label className="block text-sm font-medium mb-2 text-white">Services Offered</label>
                <div className="flex flex-wrap gap-2">
                  {["Gym", "Boxing", "Yoga", "Swimming", "CrossFit", "Spinning", "Pilates", "Sauna"].map(s => (
                    <button key={s}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
                      style={{ border: "1px solid #2E2E2E", color: "#A0A0A0", background: "transparent" }}
                      onClick={e => {
                        const el = e.currentTarget;
                        const isActive = el.dataset.active === "true";
                        el.dataset.active = isActive ? "false" : "true";
                        el.style.borderColor = isActive ? "#2E2E2E" : "#E3000F";
                        el.style.color = isActive ? "#A0A0A0" : "#E3000F";
                        el.style.background = isActive ? "transparent" : "rgba(227,0,15,0.1)";
                      }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button onClick={() => navigate(activeRole === "owner" ? "/owner/dashboard" : "/client/dashboard")}
            className="w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 mt-6"
            style={{ background: "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.3)" }}
            onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
            Complete Profile & Enter FlexMatch
          </button>
        </div>
      </div>
    </div>
  );
}