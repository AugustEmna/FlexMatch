import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { 
  ArrowLeft, Calendar, Clock, CheckCircle, MapPin, CreditCard, 
  Sparkles, Loader, Menu, X, Sun, Moon, ChevronRight, AlertCircle, ShieldCheck
} from "lucide-react";
import { AssistChat } from "../components/AssistChat.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, bookingsAPI, paymentsAPI } from "../services/api.js";

const BOOKING_BG = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=2000";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function getDaysInMonth(year, month) { return new Date(year, month + 1, 0).getDate(); }
function getFirstDay(year, month) { return new Date(year, month, 1).getDay(); }

export function CalendarBooking() {
  const navigate = useNavigate();
  const { id: gymId } = useParams();
  const location = useLocation();
  const { colors, toggleTheme, isDark } = useTheme();

  const preselectedServiceId = location.state?.serviceId || null;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [step, setStep] = useState("select");
  const [confirmedBookingId, setConfirmedBookingId] = useState(null);

  const [gym, setGym] = useState(null);
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingGym, setLoadingGym] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDay(year, month);
  const canBook = selectedDate && selectedSlot && selectedService;

  const sidebarOffset = window.innerWidth >= 768 ? (sidebarOpen ? "240px" : "64px") : "0";

  // ── Effect: Fetch Gym & Services ──
  useEffect(() => {
    const fetchGym = async () => {
      try {
        const data = await gymsAPI.getGymById(gymId);
        const gymData = data.gym || data;
        setGym(gymData);
        const gymServices = gymData.services || data.services || [];
        setServices(gymServices);
        
        if (gymServices.length > 0) {
          const pre = preselectedServiceId
            ? gymServices.find(s => s._id === preselectedServiceId)
            : gymServices[0];
          setSelectedService(pre || gymServices[0]);
        }
      } catch (err) {
        setError("Failed to load gym details.");
      } finally {
        setLoadingGym(false);
      }
    };
    if (gymId) fetchGym();
  }, [gymId, preselectedServiceId]);

  // ── Effect: Fetch Slots ──
  useEffect(() => {
    if (!selectedDate || !gymId || !selectedService) return;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedSlot(null);
      setError("");
      try {
        const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(selectedDate).padStart(2, "0")}`;
        const data = await gymsAPI.getTimeSlots(gymId, selectedService._id);
        const allSlots = data.timeSlots || [];
        
        const filtered = allSlots.filter(slot => {
          const d = new Date(slot.date);
          const sDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          return sDate === dateStr;
        });
        
        setSlots(filtered);
        if (filtered.length === 0) {
          setError("No available slots for this date. Try another day.");
        }
      } catch (err) {
        console.error("Slots fetch error:", err);
        setSlots([]);
        setError("Failed to load available times.");
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [selectedDate, gymId, year, month, selectedService]);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
    setSelectedDate(null);
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setSelectedDate(null);
  };

  const handlePayment = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await bookingsAPI.createBooking({
        gymId,
        serviceId: selectedService._id,
        slotId: selectedSlot._id,
      });

      const bookingId = res.booking?._id || res._id;
      if (!bookingId) throw new Error("Could not create booking. Please try again.");

      if (paymentMethod === "stripe") {
        const payRes = await paymentsAPI.initiatePayment({ bookingId });
        if (payRes.session?.url) {
          window.location.href = payRes.session.url;
          return;
        } else {
          throw new Error("Stripe checkout initiation failed.");
        }
      }

      setConfirmedBookingId(bookingId);
      
      if (paymentMethod === "cash") {
        navigate(`/payment/success?bookingId=${bookingId}&method=cash`);
        return;
      }

      setStep("done");
      if (window.showToast) window.showToast("Booking created successfully!", "success");
    } catch (err) {
      setError(err?.message || err?.error || "Booking process failed.");
      if (window.showToast) window.showToast(err?.message || "Booking failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (step === "select") navigate(-1);
    else if (step === "confirm") setStep("select");
    else if (step === "done") navigate("/client/dashboard");
  };

  // ── UI Components ──
  const glassStyle = {
    background: isDark ? "rgba(15, 15, 15, 0.8)" : "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(12px)",
    border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"}`,
    borderRadius: "24px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
  };

  const accentColor = "#E3000F";

  if (loadingGym) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: colors.bg }}>
        <Loader size={40} className="animate-spin" style={{ color: accentColor }} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen" style={{ background: colors.bg, fontFamily: "'Inter', sans-serif" }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex-1 flex flex-col overflow-hidden relative" style={{ marginLeft: sidebarOffset, transition: "margin-left 0.3s ease" }}>
        
        {/* Background Layer */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <img src={BOOKING_BG} alt="" className="w-full h-full object-cover" 
               style={{ filter: isDark ? "brightness(0.12) grayscale(0.2)" : "brightness(0.95) saturate(1.1)" }} />
          <div className="absolute inset-0" style={{ background: isDark ? "linear-gradient(to bottom, rgba(0,0,0,0.8), rgba(0,0,0,0.95))" : "rgba(255,255,255,0.6)" }} />
        </div>

        {/* Navbar */}
        <nav className="sticky top-0 z-40 flex items-center justify-between px-6 border-b"
          style={{ height: 64, background: isDark ? "rgba(10,10,10,0.85)" : "rgba(255,255,255,0.9)", borderColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)", backdropFilter: "blur(12px)" }}>
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden" style={{ color: colors.textMuted }}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <button onClick={handleBack} className="flex items-center gap-2 text-sm font-bold transition-colors hover:opacity-70" style={{ color: colors.text }}>
              <ArrowLeft size={18} /> {step === "select" ? "Back to Gym" : "Change Selection"}
            </button>
          </div>
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-black tracking-widest uppercase hidden sm:block" style={{ color: accentColor }}>FLEXMATCH</h1>
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-black/5" style={{ color: colors.textMuted }}>
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </nav>

        {/* Content Area */}
        <main className="relative z-10 flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            
            {/* Header Section */}
            <div className="mb-8">
              <h2 className="text-4xl font-black mb-2" style={{ color: colors.text }}>
                {step === "select" ? "Book your session" : "Review & Payment"}
              </h2>
              <div className="flex items-center gap-2 text-sm" style={{ color: colors.textMuted }}>
                <MapPin size={14} style={{ color: accentColor }} />
                <span className="font-semibold">{gym?.name}</span>
                <span className="mx-1">•</span>
                <span>{gym?.address?.city || "Tunis"}</span>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4" 
                   style={{ background: isDark ? "rgba(227,0,15,0.1)" : "#FFF5F5", border: `1px solid ${accentColor}44`, color: accentColor }}>
                <AlertCircle size={20} />
                <span className="text-sm font-bold">{error}</span>
              </div>
            )}

            {step === "select" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Column: Selection */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Services Grid */}
                  <div style={glassStyle} className="p-6">
                    <h3 className="text-lg font-black mb-4 flex items-center gap-2" style={{ color: colors.text }}>
                      1. Choose a Service
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {services.map(s => (
                        <button key={s._id} onClick={() => setSelectedService(s)}
                          className="p-4 rounded-2xl text-left transition-all relative overflow-hidden group"
                          style={{
                            background: selectedService?._id === s._id ? `${accentColor}11` : "transparent",
                            border: `2px solid ${selectedService?._id === s._id ? accentColor : isDark ? "#222" : "#EEE"}`,
                          }}>
                          <div className="relative z-10">
                            <p className="text-sm font-black mb-1" style={{ color: colors.text }}>{s.name}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: colors.textMuted }}>{s.duration} min</span>
                              <span className="text-lg font-black" style={{ color: selectedService?._id === s._id ? accentColor : colors.text }}>{s.price} DT</span>
                            </div>
                          </div>
                          {selectedService?._id === s._id && (
                            <div className="absolute top-2 right-2">
                              <CheckCircle size={16} style={{ color: accentColor }} />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Calendar Grid */}
                  <div style={glassStyle} className="p-6">
                    <h3 className="text-lg font-black mb-6 flex items-center gap-2" style={{ color: colors.text }}>
                      2. Select Date
                    </h3>
                    
                    {/* Calendar Header */}
                    <div className="flex items-center justify-between mb-8 px-2">
                      <button onClick={prevMonth} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5" style={{ border: `1px solid ${isDark ? "#333" : "#DDD"}`, color: colors.text }}>
                        ‹
                      </button>
                      <div className="text-center">
                        <p className="text-xl font-black uppercase tracking-widest" style={{ color: colors.text }}>{MONTHS[month]}</p>
                        <p className="text-xs font-bold" style={{ color: colors.textMuted }}>{year}</p>
                      </div>
                      <button onClick={nextMonth} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5" style={{ border: `1px solid ${isDark ? "#333" : "#DDD"}`, color: colors.text }}>
                        ›
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                      {DAYS.map(d => (
                        <div key={d} className="text-center text-[10px] font-black uppercase tracking-widest pb-4" style={{ color: colors.textMuted }}>{d}</div>
                      ))}
                      {[...Array(firstDay)].map((_, i) => <div key={"e" + i} />)}
                      {[...Array(daysInMonth)].map((_, i) => {
                        const day = i + 1;
                        const dateObj = new Date(year, month, day);
                        const isPast = dateObj < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                        const isSelected = selectedDate === day;
                        
                        return (
                          <button key={day} disabled={isPast} onClick={() => setSelectedDate(day)}
                            className="aspect-square rounded-2xl flex flex-col items-center justify-center transition-all"
                            style={{
                              background: isSelected ? accentColor : isPast ? "transparent" : (isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)"),
                              color: isSelected ? "#FFF" : isPast ? (isDark ? "#333" : "#CCC") : colors.text,
                              opacity: isPast ? 0.3 : 1,
                              border: isSelected ? `2px solid ${accentColor}` : `2px solid transparent`,
                              cursor: isPast ? "not-allowed" : "pointer"
                            }}>
                            <span className="text-sm font-black">{day}</span>
                            {isSelected && <span className="text-[8px] font-black uppercase mt-0.5">SELECTED</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Slots */}
                  {selectedDate && (
                    <div style={glassStyle} className="p-6 animate-in fade-in slide-in-from-bottom-4">
                      <h3 className="text-lg font-black mb-6 flex items-center gap-2" style={{ color: colors.text }}>
                        3. Choose Time
                      </h3>
                      
                      {loadingSlots ? (
                        <div className="flex justify-center py-10"><Loader size={24} className="animate-spin" style={{ color: accentColor }} /></div>
                      ) : slots.length === 0 ? (
                        <div className="text-center py-10" style={{ color: colors.textMuted }}>
                          <AlertCircle size={32} className="mx-auto mb-2 opacity-30" />
                          <p className="text-sm font-bold">No slots available for this day.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                          {slots.map(slot => {
                            const isFull = (slot.bookedSpots || 0) >= (slot.availableSpots || 1);
                            const isSelected = selectedSlot?._id === slot._id;
                            
                            return (
                              <button key={slot._id} disabled={isFull} onClick={() => setSelectedSlot(slot)}
                                className="py-3 px-1 rounded-xl text-center transition-all border-2"
                                style={{
                                  background: isSelected ? `${accentColor}22` : "transparent",
                                  borderColor: isSelected ? accentColor : isDark ? "#222" : "#EEE",
                                  color: isSelected ? accentColor : isFull ? (isDark ? "#333" : "#CCC") : colors.text,
                                  opacity: isFull ? 0.4 : 1
                                }}>
                                <p className="text-sm font-black">{slot.startTime}</p>
                                <p className="text-[9px] font-bold" style={{ opacity: 0.7 }}>
                                  {isFull ? "FULL" : `${(slot.availableSpots || 1) - (slot.bookedSpots || 0)} left`}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-6 pt-6 border-t flex items-center gap-2" style={{ borderColor: isDark ? "#222" : "#EEE" }}>
                        <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                          <ShieldCheck size={16} className="text-blue-500" />
                        </div>
                        <p className="text-xs" style={{ color: colors.textMuted }}>
                          <span className="font-bold" style={{ color: colors.text }}>Safe Booking:</span> Only available spots are shown. Your reservation is instantly confirmed.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Summary Card */}
                <div className="lg:col-span-4 lg:sticky lg:top-24">
                  <div style={glassStyle} className="p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 scale-150">
                      <Sparkles size={100} style={{ color: accentColor }} />
                    </div>
                    
                    <h3 className="text-xl font-black mb-6" style={{ color: colors.text }}>Booking Summary</h3>
                    
                    <div className="space-y-5 relative z-10">
                      {[
                        { icon: <Calendar size={16} />, label: "Session", value: selectedService?.name || "Not selected" },
                        { icon: <MapPin size={16} />, label: "Gym", value: gym?.name || "Loading..." },
                        { icon: <Calendar size={16} />, label: "Date", value: selectedDate ? `${MONTHS[month]} ${selectedDate}, ${year}` : "Choose a date" },
                        { icon: <Clock size={16} />, label: "Time", value: selectedSlot ? selectedSlot.startTime : "Pick a time" },
                        { icon: <ShieldCheck size={16} />, label: "Duration", value: selectedService ? `${selectedService.duration} min` : "—" },
                      ].map((item, i) => (
                        <div key={i} className="flex gap-4">
                          <div className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: isDark ? "rgba(255,255,255,0.05)" : "#F5F5F5", color: accentColor }}>
                            {item.icon}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: colors.textMuted }}>{item.label}</p>
                            <p className="text-sm font-bold truncate" style={{ color: colors.text }}>{item.value}</p>
                          </div>
                        </div>
                      ))}

                      <div className="pt-6 border-t mt-4" style={{ borderColor: isDark ? "#222" : "#EEE" }}>
                        <div className="flex items-end justify-between">
                          <div>
                            <p className="text-xs font-bold" style={{ color: colors.textMuted }}>Total Amount</p>
                            <p className="text-4xl font-black" style={{ color: accentColor }}>{selectedService?.price || 0} <span className="text-lg">DT</span></p>
                          </div>
                          <button disabled={!canBook} onClick={() => setStep("confirm")}
                            className="h-14 px-6 rounded-2xl font-black text-sm flex items-center gap-2 transition-all"
                            style={{ 
                              background: canBook ? accentColor : (isDark ? "#222" : "#DDD"),
                              color: "#FFF",
                              boxShadow: canBook ? `0 12px 24px ${accentColor}44` : "none"
                            }}>
                            Continue <ChevronRight size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Step: Confirmation & Payment */
              <div className="max-w-2xl mx-auto space-y-6">
                <div style={glassStyle} className="p-8">
                  <h3 className="text-2xl font-black mb-8" style={{ color: colors.text }}>Verify Details</h3>
                  
                  <div className="space-y-4 mb-10">
                    {[
                      { label: "Gym Location", value: gym?.name },
                      { label: "Selected Service", value: selectedService?.name },
                      { label: "Appointment Date", value: `${MONTHS[month]} ${selectedDate}, ${year}` },
                      { label: "Scheduled Time", value: selectedSlot?.startTime },
                      { label: "Session Length", value: `${selectedService?.duration} minutes` },
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center py-4 border-b" style={{ borderColor: isDark ? "rgba(255,255,255,0.05)" : "#EEE" }}>
                        <span className="text-xs font-black uppercase tracking-widest" style={{ color: colors.textMuted }}>{item.label}</span>
                        <span className="text-base font-bold" style={{ color: colors.text }}>{item.value}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center py-6">
                      <span className="text-lg font-black" style={{ color: colors.text }}>Amount to Pay</span>
                      <span className="text-4xl font-black" style={{ color: accentColor }}>{selectedService?.price} DT</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-black mb-6 flex items-center gap-3" style={{ color: colors.text }}>
                    <CreditCard size={24} style={{ color: accentColor }} /> Select Payment Method
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
                    {[
                      { id: "stripe", label: "Credit Card", icon: <CreditCard size={24} />, desc: "Secure online payment" },
                      { id: "cash", label: "Pay at Gym", icon: <CheckCircle size={24} />, desc: "Cash on arrival" },
                    ].map(p => (
                      <button key={p.id} onClick={() => setPaymentMethod(p.id)}
                        className="p-6 rounded-3xl text-left transition-all border-2 flex flex-col gap-4"
                        style={{
                          background: paymentMethod === p.id ? `${accentColor}11` : "transparent",
                          borderColor: paymentMethod === p.id ? accentColor : (isDark ? "#222" : "#EEE"),
                        }}>
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: paymentMethod === p.id ? accentColor : (isDark ? "#111" : "#F5F5F5"), color: paymentMethod === p.id ? "#FFF" : colors.text }}>
                          {p.icon}
                        </div>
                        <div>
                          <p className="text-base font-black" style={{ color: colors.text }}>{p.label}</p>
                          <p className="text-xs font-bold" style={{ color: colors.textMuted }}>{p.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <button disabled={submitting} onClick={handlePayment}
                    className="w-full h-18 rounded-3xl font-black text-lg text-white flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                    style={{ 
                      background: accentColor, 
                      minHeight: "72px",
                      boxShadow: `0 16px 32px ${accentColor}44`,
                      opacity: submitting ? 0.7 : 1
                    }}>
                    {submitting ? (
                      <><Loader size={24} className="animate-spin" /> Processing...</>
                    ) : (
                      <>Confirm Booking <ChevronRight size={20} /></>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>

        <AssistChat />
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: ${isDark ? "#333" : "#DDD"}; border-radius: 10px; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
}