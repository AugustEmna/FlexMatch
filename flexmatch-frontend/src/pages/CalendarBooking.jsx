import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, CheckCircle, MapPin, CreditCard, Sparkles } from "lucide-react";
import { AIChat } from "../components/AIChat.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";

const BOOKING_BG = "https://images.unsplash.com/photo-1637681241471-de08fe750e94?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXJrJTIwY29uY3JldGUlMjB0ZXh0dXJlJTIwY2FyYm9uJTIwZmliZXIlMjBmaXRuZXNzfGVufDF8fHx8MTc3MTUzNzY1MXww&ixlib=rb-4.1.0&q=80&w=1080";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function getDaysInMonth(year, month) { return new Date(year, month + 1, 0).getDate(); }
function getFirstDay(year, month) { return new Date(year, month, 1).getDay(); }

const timeSlots = ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];
const availableDates = [1, 2, 3, 5, 7, 8, 9, 10, 11, 12, 14, 15, 17, 18, 19, 21, 22];
const services = [
  { id: "1", name: "CrossFit HIIT", duration: 60, price: 55 },
  { id: "2", name: "Yoga Flow", duration: 45, price: 35 },
  { id: "3", name: "Boxing Training", duration: 60, price: 80 },
  { id: "4", name: "Personal Training", duration: 60, price: 120 },
];

export function CalendarBooking() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedService, setSelectedService] = useState(services[0]);
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [step, setStep] = useState("select");
  const [bookingId] = useState("FM-" + Math.random().toString(36).substring(2, 8).toUpperCase());

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDay(year, month);
  const canBook = selectedDate && selectedTime;

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  if (step === "done") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0A0A0A" }}>
        <div className="w-full max-w-md">
          <div className="p-8 rounded-2xl text-center" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: "rgba(34,197,94,0.1)", border: "2px solid #22C55E" }}>
              <CheckCircle size={40} style={{ color: "#22C55E" }} />
            </div>
            <h2 className="text-white text-2xl font-bold mb-2">Booking Confirmed!</h2>
            <p className="text-sm mb-6" style={{ color: "#A0A0A0" }}>Your session has been successfully booked</p>
            <div className="p-4 rounded-xl mb-6 text-left space-y-3" style={{ background: "#0A0A0A", border: "1px solid #2E2E2E" }}>
              {[
                { label: "Booking ID", value: bookingId },
                { label: "Gym", value: "EliteSport Center" },
                { label: "Service", value: selectedService.name },
                { label: "Date & Time", value: `${MONTHS[month]} ${selectedDate}, ${selectedTime}` },
                { label: "Duration", value: `${selectedService.duration} min` },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "#A0A0A0" }}>{item.label}</span>
                  <span className="text-white text-xs font-medium">{item.value}</span>
                </div>
              ))}
              <div className="border-t pt-3" style={{ borderColor: "#2E2E2E" }}>
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-white font-bold text-lg">{selectedService.price} DT</span>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => navigate("/client/dashboard")}
                className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{ border: "1px solid #2E2E2E", color: "#FFFFFF", background: "transparent" }}>
                Back to Dashboard
              </button>
              <button onClick={() => { setStep("select"); setSelectedDate(null); setSelectedTime(null); }}
                className="flex-1 py-3 rounded-xl text-white text-sm font-semibold"
                style={{ background: "#E3000F" }}>
                Book Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative" style={{ background: isDark ? "#0A0A0A" : "#F0F2F5" }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={BOOKING_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.15) saturate(0.6)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.65)" : "rgba(240,242,245,0.55)" }} />
      </div>

      <div className="sticky top-0 z-40 flex items-center gap-4 px-6 py-4 border-b"
        style={{ background: isDark ? "rgba(10,10,10,0.92)" : "rgba(255,255,255,0.92)", borderColor: isDark ? "#2E2E2E" : "#E0E4EA", backdropFilter: "blur(12px)" }}>
        <button onClick={() => step === "select" ? navigate("/client/dashboard") : setStep("select")}
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: "#1A1A1A", border: "1px solid #2E2E2E", color: "#FFFFFF" }}>
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-white font-bold">{step === "select" ? "Book a Session" : "Confirm Booking"}</h1>
          <p className="text-xs" style={{ color: "#A0A0A0" }}>EliteSport Center · Tunis</p>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 py-6 relative z-10">
        {step === "select" ? (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                <h3 className="text-white font-semibold mb-3">Select Service</h3>
                <div className="grid grid-cols-2 gap-2">
                  {services.map(s => (
                    <button key={s.id} onClick={() => setSelectedService(s)}
                      className="p-3 rounded-xl text-left transition-all"
                      style={{ background: selectedService.id === s.id ? "rgba(227,0,15,0.08)" : "#0A0A0A", border: `1px solid ${selectedService.id === s.id ? "#E3000F" : "#2E2E2E"}` }}>
                      <div className="text-white text-sm font-medium">{s.name}</div>
                      <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: "#A0A0A0" }}>
                        <span>{s.duration} min</span>
                        <span className="font-semibold" style={{ color: selectedService.id === s.id ? "#E3000F" : "#A0A0A0" }}>{s.price} DT</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                <div className="flex items-center justify-between mb-4">
                  <button onClick={prevMonth} className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#FFFFFF" }}>‹</button>
                  <h3 className="text-white font-semibold">{MONTHS[month]} {year}</h3>
                  <button onClick={nextMonth} className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#FFFFFF" }}>›</button>
                </div>
                <div className="grid grid-cols-7 mb-2">
                  {DAYS.map(d => <div key={d} className="text-center text-xs py-1 font-medium" style={{ color: "#A0A0A0" }}>{d}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {[...Array(firstDay)].map((_, i) => <div key={"e" + i} />)}
                  {[...Array(daysInMonth)].map((_, i) => {
                    const day = i + 1;
                    const isAvailable = availableDates.includes(day);
                    const isSelected = selectedDate === day;
                    const isPast = month === today.getMonth() && year === today.getFullYear() && day < today.getDate();
                    return (
                      <button key={day} disabled={!isAvailable || isPast}
                        onClick={() => isAvailable && !isPast && setSelectedDate(day)}
                        className="relative aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition-all"
                        style={{
                          background: isSelected ? "#E3000F" : isPast ? "transparent" : isAvailable ? "rgba(227,0,15,0.05)" : "transparent",
                          color: isSelected ? "#FFFFFF" : isPast ? "#333" : isAvailable ? "#FFFFFF" : "#444",
                          cursor: isAvailable && !isPast ? "pointer" : "not-allowed",
                          border: isSelected ? "1px solid #E3000F" : "1px solid transparent",
                        }}>
                        {day}
                        {isAvailable && !isPast && !isSelected && (
                          <div className="absolute bottom-1 w-1 h-1 rounded-full" style={{ background: "#E3000F" }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedDate && (
                <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                  <h3 className="text-white font-semibold mb-3">Available Times — {MONTHS[month]} {selectedDate}</h3>
                  <div className="flex flex-wrap gap-2">
                    {timeSlots.map(time => {
                      const isUnavailable = ["08:00", "12:00", "18:00"].includes(time);
                      const isSelected = selectedTime === time;
                      return (
                        <button key={time} disabled={isUnavailable}
                          onClick={() => !isUnavailable && setSelectedTime(time)}
                          className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
                          style={{
                            background: isSelected ? "#E3000F" : isUnavailable ? "#111111" : "transparent",
                            color: isSelected ? "#FFFFFF" : isUnavailable ? "#333333" : "#FFFFFF",
                            border: `1px solid ${isSelected ? "#E3000F" : isUnavailable ? "#1A1A1A" : "#2E2E2E"}`,
                            cursor: isUnavailable ? "not-allowed" : "pointer",
                          }}>
                          {time}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-1 mt-3 text-xs" style={{ color: "#A0A0A0" }}>
                    <Sparkles size={11} style={{ color: "#E3000F" }} />
                    AI suggests 09:00 or 10:00 for low crowd today
                  </div>
                </div>
              )}
            </div>

            <div>
              <div className="p-5 rounded-xl sticky top-24" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                <h3 className="text-white font-semibold mb-4">Booking Summary</h3>
                <div className="space-y-3">
                  {[
                    { label: "Gym", value: "EliteSport Center", icon: <MapPin size={14} style={{ color: "#E3000F" }} /> },
                    { label: "Service", value: selectedService.name, icon: <Calendar size={14} style={{ color: "#E3000F" }} /> },
                    { label: "Date", value: selectedDate ? `${MONTHS[month]} ${selectedDate}` : "—", icon: <Calendar size={14} style={{ color: "#E3000F" }} /> },
                    { label: "Time", value: selectedTime || "—", icon: <Clock size={14} style={{ color: "#E3000F" }} /> },
                    { label: "Duration", value: `${selectedService.duration} min`, icon: <Clock size={14} style={{ color: "#E3000F" }} /> },
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs" style={{ color: "#A0A0A0" }}>{item.icon}{item.label}</div>
                      <span className="text-white text-xs font-medium">{item.value}</span>
                    </div>
                  ))}
                  <div className="border-t pt-3" style={{ borderColor: "#2E2E2E" }}>
                    <div className="flex items-center justify-between">
                      <span className="text-white font-semibold">Total</span>
                      <span className="text-white font-bold text-xl">{selectedService.price} DT</span>
                    </div>
                  </div>
                </div>
                <button disabled={!canBook} onClick={() => setStep("confirm")}
                  className="w-full py-3 rounded-xl text-white font-semibold mt-4 transition-all duration-200"
                  style={{ background: canBook ? "#E3000F" : "#2E2E2E", cursor: canBook ? "pointer" : "not-allowed" }}>
                  Continue to Payment
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-lg mx-auto space-y-5">
            <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
              <h3 className="text-white font-semibold mb-4">Confirm Booking Details</h3>
              <div className="space-y-3">
                {[
                  { label: "Gym", value: "EliteSport Center" },
                  { label: "Service", value: selectedService.name },
                  { label: "Date", value: `${MONTHS[month]} ${selectedDate}` },
                  { label: "Time", value: selectedTime },
                  { label: "Duration", value: `${selectedService.duration} min` },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between py-1 border-b" style={{ borderColor: "#2E2E2E" }}>
                    <span className="text-sm" style={{ color: "#A0A0A0" }}>{item.label}</span>
                    <span className="text-white text-sm font-medium">{item.value}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-white font-bold">Total Amount</span>
                  <span className="font-black text-2xl" style={{ color: "#E3000F" }}>{selectedService.price} DT</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <CreditCard size={18} style={{ color: "#E3000F" }} />
                Payment Method
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "stripe", label: "Credit Card", desc: "Visa, Mastercard", icon: "💳" },
                  { id: "paypal", label: "PayPal", desc: "PayPal account", icon: "🅿️" },
                ].map(p => (
                  <button key={p.id} onClick={() => setPaymentMethod(p.id)}
                    className="p-4 rounded-xl text-left transition-all"
                    style={{ background: paymentMethod === p.id ? "rgba(227,0,15,0.08)" : "#0A0A0A", border: `1px solid ${paymentMethod === p.id ? "#E3000F" : "#2E2E2E"}` }}>
                    <div className="text-2xl mb-2">{p.icon}</div>
                    <div className="text-white text-sm font-medium">{p.label}</div>
                    <div className="text-xs" style={{ color: "#A0A0A0" }}>{p.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => setStep("done")}
              className="w-full py-4 rounded-xl text-white font-bold text-base transition-all"
              style={{ background: "#E3000F", boxShadow: "0 0 20px rgba(227,0,15,0.4)" }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
              Confirm & Pay {selectedService.price} DT
            </button>
          </div>
        )}
      </main>
      <AIChat />
    </div>
  );
}