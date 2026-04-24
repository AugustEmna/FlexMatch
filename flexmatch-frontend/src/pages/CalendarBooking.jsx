import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, CheckCircle, MapPin, CreditCard, Sparkles, Loader, Menu, X, Sun, Moon } from "lucide-react";
import { AssistChat } from "../components/AssistChat.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { gymsAPI, bookingsAPI } from "../services/api.js";

const BOOKING_BG = "https://images.unsplash.com/photo-1637681241471-de08fe750e94?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXJrJTIwY29uY3JldGUlMjB0ZXh0dXJlJTIwY2FyYm9uJTIwZmliZXIlMjBmaXRuZXNzfGVufDF8fHx8MTc3MTUzNzY1MXww&ixlib=rb-4.1.0&q=80&w=1080";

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
  const today = new Date();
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

  // Fetch gym + services
  useEffect(() => {
    const fetchGym = async () => {
      try {
        const data = await gymsAPI.getGymById(gymId);
        setGym(data.gym || data);
        const gymServices = data.services || [];
        setServices(gymServices);
        if (gymServices.length > 0) {
          const pre = preselectedServiceId
            ? gymServices.find(s => s._id === preselectedServiceId)
            : gymServices[0];
          setSelectedService(pre || gymServices[0]);
        }
      } catch (err) {
        setError("Failed to load gym.");
      } finally {
        setLoadingGym(false);
      }
    };
    if (gymId) fetchGym();
  }, [gymId]);

  // Fetch slots when date or service changes
  useEffect(() => {
    if (!selectedDate || !gymId || !selectedService) return;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedSlot(null);
      try {
        const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(selectedDate).padStart(2, "0")}`;
        const data = await gymsAPI.getTimeSlots(gymId, selectedService._id);
        const allSlots = data.timeSlots || [];
        const filtered = allSlots.filter(slot => {
          const slotDate = new Date(slot.date).toISOString().split("T")[0];
          return slotDate === dateStr;
        });
        setSlots(filtered);
      } catch {
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [selectedDate, gymId, year, month, selectedService]);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const handleConfirmBooking = () => {
    if (!canBook) return;
    setStep("payment");
  };

  const handlePayment = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await bookingsAPI.createBooking({
        gymId,
        serviceId: selectedService._id,
        slotId: selectedSlot._id,
      });
      setConfirmedBookingId(res.booking?._id || res._id || "FM-" + Math.random().toString(36).substring(2, 8).toUpperCase());
      setStep("done");
      // Show success toast
      if (window.showToast) {
        window.showToast("Booking confirmed successfully!", "success");
      }
    } catch (err) {
      setError(err?.message || err?.error || "Booking failed. Please try again.");
      // Show error toast
      if (window.showToast) {
        window.showToast("Booking failed. Please try again.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (step === "select") navigate(-1);
    else if (step === "confirm") setStep("select");
    else if (step === "payment") setStep("confirm");
    else if (step === "done") navigate("/client/dashboard");
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loadingGym) return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex-1 flex items-center justify-center" style={{ marginLeft: sidebarOffset }}>
        <Loader size={32} className="animate-spin" style={{ color: "var(--color-accent)" }} />
      </div>
    </div>
  );

  // ── Done state ─────────────────────────────────────────────────────────────
  if (step === "done") return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex-1 flex items-center justify-center px-4" style={{ marginLeft: sidebarOffset }}>
        <div className="w-full max-w-md">
          <div className="p-8 rounded-2xl text-center" style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: "rgba(34,197,94,0.1)", border: "2px solid #22C55E" }}>
              <CheckCircle size={40} style={{ color: "#22C55E" }} />
            </div>
            <h2 className="text-white text-2xl font-bold mb-2">Booking Confirmed!</h2>
            <p className="text-sm mb-6" style={{ color: "#A0A0A0" }}>Your session has been successfully booked</p>
            <div className="p-4 rounded-xl mb-6 text-left space-y-3" style={{ background: "#0A0A0A", border: "1px solid #2E2E2E" }}>
              {[
                { label: "Booking ID", value: confirmedBookingId },
                { label: "Gym", value: gym?.name },
                { label: "Service", value: selectedService?.name },
                { label: "Date", value: `${MONTHS[month]} ${selectedDate}` },
                { label: "Time", value: selectedSlot?.startTime || selectedSlot?.time },
                { label: "Duration", value: `${selectedService?.duration} min` },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "#A0A0A0" }}>{item.label}</span>
                  <span className="text-white text-xs font-medium">{item.value || "—"}</span>
                </div>
              ))}
              <div className="border-t pt-3" style={{ borderColor: "#2E2E2E" }}>
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-white font-bold text-lg">{selectedService?.price} DT</span>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate("/client/dashboard")}
                className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{ border: "1px solid #2E2E2E", color: "#FFFFFF", background: "transparent" }}>
                Back to Dashboard
              </button>
              <button
                onClick={() => { setStep("select"); setSelectedDate(null); setSelectedSlot(null); }}
                className="flex-1 py-3 rounded-xl text-white text-sm font-semibold"
                style={{ background: "var(--color-accent)" }}>
                Book Another
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ── Main layout ────────────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex-1 flex flex-col overflow-hidden" style={{ marginLeft: sidebarOffset }}>
        {/* Navbar */}
        <nav className="sticky top-0 z-40 flex items-center justify-between px-5 border-b"
          style={{ background: isDark ? "rgba(8,8,8,0.95)" : "rgba(255,255,255,0.97)", borderColor: colors.border, backdropFilter: "blur(20px)" }}>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden flex items-center justify-center text-lg"
              style={{ color: colors.textMuted }}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span className="font-bold text-sm" style={{ color: colors.text }}>
              Booking
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={toggleTheme} className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ color: colors.textMuted }} title="Toggle theme">
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </nav>

        {/* Page body */}
        <div className="min-h-screen relative" style={{ background: isDark ? "#0A0A0A" : "#F0F2F5" }}>
          {/* Background image */}
          <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
            <img src={BOOKING_BG} alt="" className="w-full h-full object-cover"
              style={{ filter: isDark ? "brightness(0.15) saturate(0.6)" : "brightness(0.5) saturate(0.85)" }} />
            <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.65)" : "rgba(240,242,245,0.55)" }} />
          </div>

          <div className="relative z-10 px-4 py-4 md:px-6 md:py-6">
            <div className="max-w-6xl xl:max-w-7xl mx-auto">
              {/* Header */}
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={handleBack}
                  className="flex items-center justify-center w-10 h-10 rounded-xl transition-all"
                  style={{ background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}` }}>
                  <ArrowLeft size={18} style={{ color: isDark ? "#FFFFFF" : "#000000" }} />
                </button>
                <div>
                  <h1 className="text-2xl font-bold" style={{ color: isDark ? "#FFFFFF" : "#000000" }}>
                    {step === "select" ? "Book Session" : step === "confirm" || step === "payment" ? "Confirm Booking" : "Booking Confirmed"}
                  </h1>
                  <p className="text-sm" style={{ color: isDark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)" }}>
                    {gym?.name || "Loading gym..."}
                  </p>
                </div>
              </div>

              {/* Error banner */}
              {error && (
                <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent)", color: "var(--color-accent)" }}>
                  {error}
                </div>
              )}

              {/* ── Step: select ── */}
              {step === "select" && (
                <div className="grid lg:grid-cols-5 gap-5">
                  <div className="lg:col-span-3 space-y-4">
                    {/* Service selection */}
                    <div className="p-4 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                      <h3 className="text-white font-semibold mb-3">Select Service</h3>
                      {services.length === 0 ? (
                        <p className="text-sm" style={{ color: "#A0A0A0" }}>No services available</p>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          {services.map(s => (
                            <button
                              key={s._id}
                              onClick={() => setSelectedService(s)}
                              className="ds-btn-md p-3 rounded-xl text-left transition-all"
                              style={{
                                background: selectedService?._id === s._id ? "var(--color-accent-subtle)" : "#0A0A0A",
                                border: `1px solid ${selectedService?._id === s._id ? "var(--color-accent)" : "#2E2E2E"}`,
                              }}>
                              <div className="text-white text-sm font-medium">{s.name}</div>
                              <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: "#A0A0A0" }}>
                                <span>{s.duration} min</span>
                                <span className="font-semibold" style={{ color: selectedService?._id === s._id ? "var(--color-accent)" : "#A0A0A0" }}>{s.price} DT</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Calendar */}
                    <div className="p-4 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                      <div className="flex items-center justify-between mb-4">
                        <button onClick={prevMonth} className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#FFFFFF" }}>‹</button>
                        <h3 className="text-white font-semibold">{MONTHS[month]} {year}</h3>
                        <button onClick={nextMonth} className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#FFFFFF" }}>›</button>
                      </div>
                      <div className="grid grid-cols-7 mb-2">
                        {DAYS.map(d => (
                          <div key={d} className="text-center text-xs py-1 font-medium" style={{ color: "#A0A0A0" }}>{d}</div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {[...Array(firstDay)].map((_, i) => <div key={"e" + i} />)}
                        {[...Array(daysInMonth)].map((_, i) => {
                          const day = i + 1;
                          const isPast = new Date(year, month, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                          const isSelected = selectedDate === day;
                          return (
                            <button
                              key={day}
                              disabled={isPast}
                              onClick={() => !isPast && setSelectedDate(day)}
                              className="relative aspect-square rounded-lg flex items-center justify-center text-sm transition-all"
                              style={{
                                background: isSelected ? "#E3000F" : isPast ? "transparent" : "rgba(227,0,15,0.05)",
                                color: isSelected ? "#FFFFFF" : isPast ? "#333" : "#FFFFFF",
                                cursor: isPast ? "not-allowed" : "pointer",
                                border: isSelected ? "1px solid #E3000F" : "1px solid transparent",
                              }}>
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time slots */}
                    {selectedDate && (
                      <div className="p-4 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                        <h3 className="text-white font-semibold mb-3">Available Times — {MONTHS[month]} {selectedDate}</h3>
                        {loadingSlots ? (
                          <div className="flex justify-center py-4">
                            <Loader size={20} className="animate-spin" style={{ color: "var(--color-accent)" }} />
                          </div>
                        ) : slots.length === 0 ? (
                          <p className="text-sm" style={{ color: "#A0A0A0" }}>No slots available for this date</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {slots.map(slot => {
                              const isBooked = slot.isBooked || slot.currentBookings >= slot.capacity;
                              const isSelected = selectedSlot?._id === slot._id;
                              return (
                                <button
                                  key={slot._id}
                                  disabled={isBooked}
                                  onClick={() => !isBooked && setSelectedSlot(slot)}
                                  className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                                  style={{
                                    background: isSelected ? "var(--color-accent)" : isBooked ? "#111111" : "transparent",
                                    color: isSelected ? "#FFFFFF" : isBooked ? "#333333" : "#FFFFFF",
                                    border: `1px solid ${isSelected ? "var(--color-accent)" : isBooked ? "#1A1A1A" : "#2E2E2E"}`,
                                    cursor: isBooked ? "not-allowed" : "pointer",
                                  }}>
                                  {slot.startTime || slot.time}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        <div className="flex items-center gap-1 mt-3 text-xs" style={{ color: "#A0A0A0" }}>
                          <Sparkles size={11} style={{ color: "var(--color-accent)" }} />
                          Recommended morning slots for lower crowd
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Summary sidebar */}
                  <div>
                    <div className="p-4 rounded-xl sticky top-24" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                      <h3 className="text-white font-semibold mb-4">Booking Summary</h3>
                      <div className="space-y-3">
                        {[
                          { label: "Gym", value: gym?.name, icon: <MapPin size={14} style={{ color: "var(--color-accent)" }} /> },
                          { label: "Service", value: selectedService?.name || "—", icon: <Calendar size={14} style={{ color: "var(--color-accent)" }} /> },
                          { label: "Date", value: selectedDate ? `${MONTHS[month]} ${selectedDate}` : "—", icon: <Calendar size={14} style={{ color: "var(--color-accent)" }} /> },
                          { label: "Time", value: selectedSlot?.startTime || selectedSlot?.time || "—", icon: <Clock size={14} style={{ color: "var(--color-accent)" }} /> },
                          { label: "Duration", value: selectedService ? `${selectedService.duration} min` : "—", icon: <Clock size={14} style={{ color: "var(--color-accent)" }} /> },
                        ].map(item => (
                          <div key={item.label} className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs" style={{ color: "#A0A0A0" }}>{item.icon}{item.label}</div>
                            <span className="text-white text-xs font-medium">{item.value}</span>
                          </div>
                        ))}
                        <div className="border-t pt-3" style={{ borderColor: "#2E2E2E" }}>
                          <div className="flex items-center justify-between">
                            <span className="text-white font-semibold">Total</span>
                            <span className="text-white font-bold text-xl">{selectedService?.price || "—"} DT</span>
                          </div>
                        </div>
                      </div>
                      <button
                        disabled={!canBook}
                        onClick={() => setStep("confirm")}
                        className="w-full ds-btn-md text-white font-semibold mt-4 transition-all"
                        style={{ background: canBook ? "var(--color-accent)" : "#2E2E2E", cursor: canBook ? "pointer" : "not-allowed" }}>
                        Confirm Booking Details
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step: confirm ── */}
              {(step === "confirm" || step === "payment") && (
                <div className="max-w-lg mx-auto space-y-5">
                  <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                    <h3 className="text-white font-semibold mb-4">Confirm Booking Details</h3>
                    <div className="space-y-3">
                      {[
                        { label: "Gym", value: gym?.name },
                        { label: "Service", value: selectedService?.name },
                        { label: "Date", value: `${MONTHS[month]} ${selectedDate}` },
                        { label: "Time", value: selectedSlot?.startTime || selectedSlot?.time },
                        { label: "Duration", value: `${selectedService?.duration} min` },
                      ].map(item => (
                        <div key={item.label} className="flex items-center justify-between py-1 border-b" style={{ borderColor: "#2E2E2E" }}>
                          <span className="text-sm" style={{ color: "#A0A0A0" }}>{item.label}</span>
                          <span className="text-white text-sm font-medium">{item.value}</span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-white font-bold">Total Amount</span>
                        <span className="font-black text-2xl" style={{ color: "var(--color-accent)" }}>{selectedService?.price} DT</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                      <CreditCard size={18} style={{ color: "var(--color-accent)" }} />Payment Method
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "stripe", label: "Credit Card", desc: "Visa, Mastercard", icon: "💳" },
                        { id: "cash", label: "Cash", desc: "Pay at gym", icon: "💵" },
                      ].map(p => (
                        <button
                          key={p.id}
                          onClick={() => setPaymentMethod(p.id)}
                          className="p-4 rounded-xl text-left transition-all"
                          style={{
                            background: paymentMethod === p.id ? "var(--color-accent-subtle)" : "#0A0A0A",
                            border: `1px solid ${paymentMethod === p.id ? "var(--color-accent)" : "#2E2E2E"}`,
                          }}>
                          <div className="text-2xl mb-2">{p.icon}</div>
                          <div className="text-white text-sm font-medium">{p.label}</div>
                          <div className="text-xs" style={{ color: "#A0A0A0" }}>{p.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handlePayment}
                    disabled={submitting}
                    className="w-full ds-btn-lg rounded-xl text-white font-bold text-base transition-all flex items-center justify-center gap-2"
                    style={{ background: "var(--color-accent)", boxShadow: "0 0 20px rgba(220,38,38,0.4)", opacity: submitting ? 0.7 : 1 }}
                    onMouseEnter={e => !submitting && (e.currentTarget.style.transform = "translateY(-1px)")}
                    onMouseLeave={e => !submitting && (e.currentTarget.style.transform = "translateY(0)")}>
                    {submitting
                      ? <><Loader size={16} className="animate-spin" />Processing...</>
                      : `Confirm & Pay ${selectedService?.price} DT`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AssistChat />
    </div>
  );
}