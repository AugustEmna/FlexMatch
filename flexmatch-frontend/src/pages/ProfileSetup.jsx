import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Building2, Users, MapPin, Phone, AlertCircle, Loader, Camera, Sun, Moon } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { authAPI } from "../services/api.js";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

const TUNISIAN_CITIES = ["Tunis", "Sfax", "Sousse", "Monastir", "Bizerte", "Nabeul", "Ariana", "Ben Arous", "Gabès", "Le Kef"];
const FITNESS_GOALS = ["Weight Loss", "Muscle Gain", "Cardio Fitness", "Flexibility", "Athletic Performance", "General Health"];
const GYM_SERVICES = ["Gym", "Boxing", "Yoga", "Swimming", "CrossFit", "Spinning", "Pilates", "Sauna"];

const getInputStyle = (isDark) => ({
  background: isDark ? "#0A0A0A" : "#F8FAFC",
  border: `1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"}`,
  color: isDark ? "#FFFFFF" : "#0F172A",
});

function InputField({ label, placeholder, type = "text", icon, value, onChange, disabled, isDark }) {
  const inputStyle = getInputStyle(isDark);
  return (
    <div>
      <label className="block text-sm font-medium mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>{label}</label>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>{icon}</div>}
        <input type={type} placeholder={placeholder} value={value} onChange={onChange} disabled={disabled}
          className="w-full rounded-xl py-3 text-sm outline-none transition-all"
          style={{ ...inputStyle, paddingLeft: icon ? "40px" : "16px", paddingRight: "16px" }}
          onFocus={e => (e.target.style.borderColor = "#E3000F")}
          onBlur={e => (e.target.style.borderColor = isDark ? "#2E2E2E" : "#D5DEE9")} />
      </div>
    </div>
  );
}

export function ProfileSetup() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const email = location.state?.email || "";
  const roleFromState = location.state?.role || "";
  const fileInputRef = useRef(null);

  const [activeRole] = useState(roleFromState === "GYM_OWNER" ? "owner" : "client");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoBase64, setPhotoBase64] = useState("");

  // Get name from localStorage (saved at register)
  const storedUser = JSON.parse(localStorage.getItem("flexmatch_user") || "{}");
  const displayName = `${storedUser.firstName || ""} ${storedUser.lastName || ""}`.trim();

  const [clientForm, setClientForm] = useState({ weight: "", height: "", bio: "" });
  const [ownerForm, setOwnerForm] = useState({ gymName: "", address: "", city: "", phone: "" });

  useEffect(() => { if (!email) navigate("/register"); }, [email, navigate]);

  const toggleService = s => setSelectedServices(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  const toggleGoal = g => setSelectedGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPhotoPreview(ev.target.result);
      setPhotoBase64(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      let profileData = {};

      if (activeRole === "client") {
        profileData = {
          ...(clientForm.weight && { weight: Number(clientForm.weight) }),
          ...(clientForm.height && { height: Number(clientForm.height) }),
          ...(clientForm.bio && { bio: clientForm.bio }),
          ...(selectedGoals.length > 0 && { fitnessGoals: selectedGoals }),
          ...(photoBase64 && { profilePhoto: photoBase64 }),
        };
      } else {
        if (!ownerForm.gymName || !ownerForm.city) {
          setError("Please fill in gym name and city");
          setLoading(false);
          return;
        }
        profileData = {
          gymName: ownerForm.gymName,
          city: ownerForm.city,
          ...(ownerForm.address && { address: ownerForm.address }),
          ...(ownerForm.phone && { phone: ownerForm.phone }),
          ...(selectedServices.length > 0 && { services: selectedServices }),
          ...(photoBase64 && { profilePhoto: photoBase64 }),
        };
      }

      const response = await authAPI.setupProfile(profileData);
      const currentUser = JSON.parse(localStorage.getItem("flexmatch_user") || "{}");
      localStorage.setItem("flexmatch_user", JSON.stringify({
        ...currentUser,
        ...response.user,
        ...(response.user?.gymId && { gymId: response.user.gymId }),
      }));

      navigate(activeRole === "owner" ? "/owner/dashboard" : "/client/dashboard");
    } catch (err) {
      setError(err?.message || err?.error || "Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden" style={{ background: isDark ? "#0A0A0A" : "#F4F6FA" }}>
      <div className="absolute inset-0">
        <ImageWithFallback src={AUTH_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "blur(10px) brightness(0.25)" : "blur(10px) brightness(0.6) saturate(0.85)", transform: "scale(1.05)" }} />
        <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.7)" : "rgba(244,246,250,0.78)" }} />
      </div>
      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 z-20 w-9 h-9 rounded-lg flex items-center justify-center transition-all"
        style={{ background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.95)", border: `1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"}`, color: isDark ? "#A0A0A0" : "#64748B", backdropFilter: "blur(8px)" }}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8">
          <img src={logoImg} alt="FlexMatch" className="w-12 h-12 object-contain mx-auto mb-4"
            style={{ filter: "drop-shadow(0 0 12px rgba(227,0,15,0.4))" }} />
          <h2 className="text-2xl font-bold mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>Complete your profile</h2>
          <p className="text-sm" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>
            Welcome {displayName && <span style={{ color: isDark ? "#FFFFFF" : "#0F172A", fontWeight: 600 }}>{displayName}</span>}! Just a few more details.
          </p>
        </div>

        <div className="rounded-2xl p-8" style={{ background: isDark ? "rgba(26,26,26,0.95)" : "rgba(255,255,255,0.95)", border: `1px solid ${isDark ? "#2E2E2E" : "#DCE3EE"}`, backdropFilter: "blur(12px)" }}>
          {/* Steps */}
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

          {/* Role badge — not switchable, role already selected */}
          <div className="flex items-center justify-center gap-2 mb-6 px-4 py-2 rounded-xl"
            style={{ background: "rgba(227,0,15,0.08)", border: "1px solid rgba(227,0,15,0.2)" }}>
            {activeRole === "client" ? <Users size={16} style={{ color: "#E3000F" }} /> : <Building2 size={16} style={{ color: "#E3000F" }} />}
            <span className="text-sm font-medium" style={{ color: "#E3000F" }}>
              {activeRole === "client" ? "Client Profile" : "Gym Owner Profile"}
            </span>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-lg flex gap-2 items-start" style={{ background: "rgba(227,0,15,0.1)", border: "1px solid #E3000F" }}>
              <AlertCircle size={16} style={{ color: "#E3000F", marginTop: "2px", flexShrink: 0 }} />
              <p style={{ color: "#E3000F", fontSize: "0.875rem" }}>{error}</p>
            </div>
          )}

          {/* Photo upload */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center cursor-pointer"
                style={{ background: isDark ? "#1A1A1A" : "#F8FAFC", border: `2px solid ${isDark ? "#2E2E2E" : "#D5DEE9"}` }}
                onClick={() => fileInputRef.current?.click()}>
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-2xl font-bold" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>
                    {storedUser.firstName?.[0] || "?"}
                  </div>
                )}
              </div>
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background: "#E3000F", border: `2px solid ${isDark ? "#0A0A0A" : "#FFFFFF"}` }}>
                <Camera size={13} color="white" />
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>
          </div>
          <p className="text-center text-xs mb-6" style={{ color: isDark ? "#A0A0A0" : "#64748B" }}>Tap to upload profile photo (optional)</p>

          {/* Client form */}
          {activeRole === "client" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Weight (kg)" placeholder="75" type="number" value={clientForm.weight} disabled={loading}
                  onChange={e => setClientForm({ ...clientForm, weight: e.target.value })} isDark={isDark} />
                <InputField label="Height (cm)" placeholder="175" type="number" value={clientForm.height} disabled={loading}
                  onChange={e => setClientForm({ ...clientForm, height: e.target.value })} isDark={isDark} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>Fitness Goals</label>
                <div className="flex flex-wrap gap-2">
                  {FITNESS_GOALS.map(goal => (
                    <button key={goal} type="button" onClick={() => toggleGoal(goal)} disabled={loading}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                      style={{ border: `1px solid ${selectedGoals.includes(goal) ? "#E3000F" : (isDark ? "#2E2E2E" : "#D5DEE9")}`, color: selectedGoals.includes(goal) ? "#E3000F" : (isDark ? "#A0A0A0" : "#64748B"), background: selectedGoals.includes(goal) ? "rgba(227,0,15,0.1)" : "transparent" }}>
                      {goal}
                    </button>
                  ))}
                </div>
              </div>
              <InputField label="Bio (optional)" placeholder="Tell us about yourself..." value={clientForm.bio} disabled={loading}
                onChange={e => setClientForm({ ...clientForm, bio: e.target.value })} isDark={isDark} />
            </div>
          ) : (
            /* Owner form */
            <div className="space-y-4">
              <InputField label="Gym Name *" placeholder="e.g. EliteSport Center" value={ownerForm.gymName} disabled={loading}
                onChange={e => setOwnerForm({ ...ownerForm, gymName: e.target.value })} isDark={isDark} />
              <InputField label="Address" placeholder="Street address" icon={<MapPin size={16} />} value={ownerForm.address} disabled={loading}
                onChange={e => setOwnerForm({ ...ownerForm, address: e.target.value })} isDark={isDark} />
              <InputField label="Contact Phone" placeholder="+216 XX XXX XXX" icon={<Phone size={16} />} value={ownerForm.phone} disabled={loading}
                onChange={e => setOwnerForm({ ...ownerForm, phone: e.target.value })} isDark={isDark} />
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>City *</label>
                <select value={ownerForm.city} onChange={e => setOwnerForm({ ...ownerForm, city: e.target.value })} disabled={loading}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none"
                  style={{ background: isDark ? "#0A0A0A" : "#F8FAFC", border: `1px solid ${isDark ? "#2E2E2E" : "#D5DEE9"}`, color: ownerForm.city ? (isDark ? "#FFFFFF" : "#0F172A") : (isDark ? "#A0A0A0" : "#64748B") }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = isDark ? "#2E2E2E" : "#D5DEE9")}>
                  <option value="">Select City</option>
                  {TUNISIAN_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: isDark ? "#FFFFFF" : "#0F172A" }}>Services Offered</label>
                <div className="flex flex-wrap gap-2">
                  {GYM_SERVICES.map(s => (
                    <button key={s} type="button" onClick={() => toggleService(s)} disabled={loading}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                      style={{ border: `1px solid ${selectedServices.includes(s) ? "#E3000F" : (isDark ? "#2E2E2E" : "#D5DEE9")}`, color: selectedServices.includes(s) ? "#E3000F" : (isDark ? "#A0A0A0" : "#64748B"), background: selectedServices.includes(s) ? "rgba(227,0,15,0.1)" : "transparent" }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading}
            className="w-full py-3 rounded-xl text-white font-semibold transition-all mt-6 flex items-center justify-center gap-2"
            style={{ background: "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.3)", opacity: loading ? 0.7 : 1 }}
            onMouseEnter={e => !loading && (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
            {loading ? <><Loader size={16} className="animate-spin" />Saving...</> : "Enter FlexMatch"}
          </button>

          <p className="text-center text-xs mt-4" style={{ color: isDark ? "#666" : "#64748B" }}>
            You can update these details later from your profile
          </p>
        </div>
      </div>
    </div>
  );
}