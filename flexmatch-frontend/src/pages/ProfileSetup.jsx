import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Building2, Users, MapPin, Phone, AlertCircle, Loader, Eye, EyeOff } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { authAPI } from "../services/api.js";

const logoImg = "/logo.png";
const AUTH_BG = "https://images.unsplash.com/photo-1700784795176-7ff886439d79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRlJTIwc2lsaG91ZXR0ZSUyMGd5bSUyMGRhcmslMjBkcmFtYXRpYyUyMGxpZ2h0aW5nfGVufDF8fHx8MTc3MTUzNzY1Mnww&ixlib=rb-4.1.0&q=80&w=1080";

const TUNISIAN_CITIES = ["Tunis", "Sfax", "Sousse", "Monastir", "Bizerte", "Nabeul", "Ariana", "Ben Arous", "Gabès", "Le Kef"];
const FITNESS_GOALS = ["Weight Loss", "Muscle Gain", "Cardio Fitness", "Flexibility", "Athletic Performance", "General Health"];
const GYM_SERVICES = ["Gym", "Boxing", "Yoga", "Swimming", "CrossFit", "Spinning", "Pilates", "Sauna"];

export function ProfileSetup() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  const roleFromState = location.state?.role || "";

  const [activeRole, setActiveRole] = useState(
    roleFromState === "GYM_OWNER" ? "owner" : "client"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const [clientForm, setClientForm] = useState({
    firstName: "", lastName: "", weight: "", height: "", bio: "", password: "",
  });

  const [ownerForm, setOwnerForm] = useState({
    firstName: "", lastName: "", gymName: "", address: "", city: "", phone: "", password: "",
  });

  useEffect(() => {
    if (!email) navigate("/register");
  }, [email, navigate]);

  const toggleService = (service) => {
    setSelectedServices(prev =>
      prev.includes(service) ? prev.filter(s => s !== service) : [...prev, service]
    );
  };

  const toggleGoal = (goal) => {
    setSelectedGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      if (activeRole === "client") {
        if (!clientForm.firstName || !clientForm.lastName) {
          setError("Please enter your first and last name");
          setLoading(false);
          return;
        }
        if (!clientForm.password || clientForm.password.length < 6) {
          setError("Password must be at least 6 characters");
          setLoading(false);
          return;
        }

        const profileData = {
          firstName: clientForm.firstName,
          lastName: clientForm.lastName,
          password: clientForm.password,
          ...(clientForm.weight && { weight: Number(clientForm.weight) }),
          ...(clientForm.height && { height: Number(clientForm.height) }),
          ...(clientForm.bio && { bio: clientForm.bio }),
          ...(selectedGoals.length > 0 && { fitnessGoals: selectedGoals }),
        };

        const response = await authAPI.setupProfile(profileData);
        const currentUser = JSON.parse(localStorage.getItem("flexmatch_user") || "{}");
        localStorage.setItem("flexmatch_user", JSON.stringify({ 
          ...currentUser, 
          ...response.user,
          gymId: response.user.gymId || null,
        }));
        navigate("/owner/dashboard");

      } else {
        if (!ownerForm.firstName || !ownerForm.lastName || !ownerForm.gymName || !ownerForm.city) {
          setError("Please fill in your name, gym name, and city");
          setLoading(false);
          return;
        }
        if (!ownerForm.password || ownerForm.password.length < 6) {
          setError("Password must be at least 6 characters");
          setLoading(false);
          return;
        }

        const profileData = {
          firstName: ownerForm.firstName,
          lastName: ownerForm.lastName,
          gymName: ownerForm.gymName,
          city: ownerForm.city,
          password: ownerForm.password,
          ...(ownerForm.address && { address: ownerForm.address }),
          ...(ownerForm.phone && { phone: ownerForm.phone }),
          ...(selectedServices.length > 0 && { services: selectedServices }),
        };

        const response = await authAPI.setupProfile(profileData);
        const currentUser = JSON.parse(localStorage.getItem("flexmatch_user") || "{}");
        localStorage.setItem("flexmatch_user", JSON.stringify({ ...currentUser, ...response.user }));
        navigate("/owner/dashboard");
      }
    } catch (err) {
      setError(err?.message || err?.error || "Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#FFFFFF",
  };

  const InputField = ({ label, placeholder, type = "text", icon, value, onChange }) => (
    <div>
      <label className="block text-sm font-medium mb-2 text-white">{label}</label>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A0A0A0" }}>{icon}</div>}
        <input type={type} placeholder={placeholder} value={value} onChange={onChange}
          disabled={loading}
          className="w-full rounded-xl py-3 text-sm outline-none transition-all"
          style={{ ...inputStyle, paddingLeft: icon ? "40px" : "16px", paddingRight: "16px" }}
          onFocus={e => (e.target.style.borderColor = "#E3000F")}
          onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
      </div>
    </div>
  );

  const PasswordField = ({ value, onChange }) => (
    <div>
      <label className="block text-sm font-medium mb-2 text-white">Create Password</label>
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Min. 6 characters"
          value={value}
          onChange={onChange}
          disabled={loading}
          className="w-full rounded-xl py-3 text-sm outline-none transition-all"
          style={{ ...inputStyle, paddingLeft: "16px", paddingRight: "44px" }}
          onFocus={e => (e.target.style.borderColor = "#E3000F")}
          onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
        <button type="button" onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2"
          style={{ color: "#A0A0A0" }}>
          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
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

          {/* Role tabs */}
          <div className="flex gap-2 mb-6 p-1 rounded-xl" style={{ background: "#0A0A0A", border: "1px solid #2E2E2E" }}>
            {[{ role: "client", label: "Client", icon: <Users size={15} /> }, { role: "owner", label: "Gym Owner", icon: <Building2 size={15} /> }].map(tab => (
              <button key={tab.role} onClick={() => !loading && setActiveRole(tab.role)} disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{ background: activeRole === tab.role ? "#E3000F" : "transparent", color: activeRole === tab.role ? "#FFFFFF" : "#A0A0A0" }}>
                {tab.icon}{tab.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-lg flex gap-2 items-start" style={{ background: "rgba(227,0,15,0.1)", border: "1px solid #E3000F" }}>
              <AlertCircle size={16} style={{ color: "#E3000F", marginTop: "2px", flexShrink: 0 }} />
              <p style={{ color: "#E3000F", fontSize: "0.875rem" }}>{error}</p>
            </div>
          )}

          {/* Client form */}
          {activeRole === "client" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <InputField label="First Name" placeholder="John"
                  value={clientForm.firstName}
                  onChange={e => setClientForm({ ...clientForm, firstName: e.target.value })} />
                <InputField label="Last Name" placeholder="Doe"
                  value={clientForm.lastName}
                  onChange={e => setClientForm({ ...clientForm, lastName: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Weight (kg)" placeholder="e.g. 75" type="number"
                  value={clientForm.weight}
                  onChange={e => setClientForm({ ...clientForm, weight: e.target.value })} />
                <InputField label="Height (cm)" placeholder="e.g. 175" type="number"
                  value={clientForm.height}
                  onChange={e => setClientForm({ ...clientForm, height: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-white">Fitness Goals</label>
                <div className="flex flex-wrap gap-2">
                  {FITNESS_GOALS.map(goal => (
                    <button key={goal} type="button" onClick={() => toggleGoal(goal)} disabled={loading}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
                      style={{
                        border: `1px solid ${selectedGoals.includes(goal) ? "#E3000F" : "#2E2E2E"}`,
                        color: selectedGoals.includes(goal) ? "#E3000F" : "#A0A0A0",
                        background: selectedGoals.includes(goal) ? "rgba(227,0,15,0.1)" : "transparent",
                      }}>
                      {goal}
                    </button>
                  ))}
                </div>
              </div>
              <InputField label="Bio (optional)" placeholder="Tell us about yourself..."
                value={clientForm.bio}
                onChange={e => setClientForm({ ...clientForm, bio: e.target.value })} />
              <PasswordField
                value={clientForm.password}
                onChange={e => setClientForm({ ...clientForm, password: e.target.value })} />
            </div>
          ) : (
            /* Owner form */
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <InputField label="First Name" placeholder="John"
                  value={ownerForm.firstName}
                  onChange={e => setOwnerForm({ ...ownerForm, firstName: e.target.value })} />
                <InputField label="Last Name" placeholder="Doe"
                  value={ownerForm.lastName}
                  onChange={e => setOwnerForm({ ...ownerForm, lastName: e.target.value })} />
              </div>
              <InputField label="Gym Name" placeholder="e.g. EliteSport Center"
                value={ownerForm.gymName}
                onChange={e => setOwnerForm({ ...ownerForm, gymName: e.target.value })} />
              <InputField label="Address" placeholder="Street address" icon={<MapPin size={16} />}
                value={ownerForm.address}
                onChange={e => setOwnerForm({ ...ownerForm, address: e.target.value })} />
              <InputField label="Contact Phone" placeholder="+216 XX XXX XXX" icon={<Phone size={16} />}
                value={ownerForm.phone}
                onChange={e => setOwnerForm({ ...ownerForm, phone: e.target.value })} />
              <div>
                <label className="block text-sm font-medium mb-2 text-white">City</label>
                <select value={ownerForm.city} onChange={e => setOwnerForm({ ...ownerForm, city: e.target.value })}
                  disabled={loading}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                  style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: ownerForm.city ? "#FFFFFF" : "#A0A0A0" }}
                  onFocus={e => (e.target.style.borderColor = "#E3000F")}
                  onBlur={e => (e.target.style.borderColor = "#2E2E2E")}>
                  <option value="">Select City</option>
                  {TUNISIAN_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-white">Services Offered</label>
                <div className="flex flex-wrap gap-2">
                  {GYM_SERVICES.map(s => (
                    <button key={s} type="button" onClick={() => toggleService(s)} disabled={loading}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
                      style={{
                        border: `1px solid ${selectedServices.includes(s) ? "#E3000F" : "#2E2E2E"}`,
                        color: selectedServices.includes(s) ? "#E3000F" : "#A0A0A0",
                        background: selectedServices.includes(s) ? "rgba(227,0,15,0.1)" : "transparent",
                      }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <PasswordField
                value={ownerForm.password}
                onChange={e => setOwnerForm({ ...ownerForm, password: e.target.value })} />
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading}
            className="w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 mt-6 flex items-center justify-center gap-2"
            style={{ background: "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.3)", opacity: loading ? 0.7 : 1 }}
            onMouseEnter={e => !loading && (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseLeave={e => !loading && (e.currentTarget.style.transform = "translateY(0)")}>
            {loading ? <><Loader size={16} className="animate-spin" />Saving Profile...</> : "Complete Profile & Enter FlexMatch"}
          </button>
        </div>
      </div>
    </div>
  );
}