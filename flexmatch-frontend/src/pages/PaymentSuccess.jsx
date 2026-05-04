import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle, Calendar, Clock, MapPin, ArrowRight, Loader } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { bookingsAPI } from "../services/api.js";

export function PaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const method = searchParams.get("method");
  const { colors, isDark } = useTheme();
  
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        if (bookingId) {
          const res = await bookingsAPI.getBookingById(bookingId);
          setBooking(res.booking || res);
        }
      } catch (err) {
        console.error("Failed to fetch booking details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  const sidebarOffset = window.innerWidth >= 768 ? (sidebarOpen ? "240px" : "64px") : "0";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: colors.bg }}>
        <Loader size={32} className="animate-spin" style={{ color: "var(--color-accent)" }} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen" style={{ background: colors.bg }}>
      <Sidebar role="client" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex-1 flex flex-col items-center justify-center p-6" style={{ marginLeft: sidebarOffset }}>
        <div className="w-full max-w-lg">
          <div className="p-8 md:p-12 rounded-3xl text-center relative overflow-hidden" 
               style={{ 
                 background: isDark ? "#121212" : "#FFFFFF", 
                 border: `1px solid ${colors.border}`,
                 boxShadow: "0 20px 50px rgba(0,0,0,0.2)"
               }}>
            
            {/* Success Animation Background Sparkle */}
            <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-20" style={{ background: "var(--color-accent)" }} />
            
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 relative"
                 style={{ background: "rgba(34,197,94,0.1)", border: "2px solid #22C55E" }}>
              <CheckCircle size={48} style={{ color: "#22C55E" }} />
              <div className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ border: "2px solid #22C55E" }} />
            </div>

            <h1 className="text-3xl font-black mb-3" style={{ color: colors.text }}>
              {method === "cash" ? "Booking Confirmed!" : "Payment Successful!"}
            </h1>
            <p className="text-sm mb-10" style={{ color: colors.textMuted }}>
              {method === "cash" 
                ? `Your session at ${booking?.gymId?.name || "the gym"} is reserved. Please pay at the front desk.`
                : `Your session at ${booking?.gymId?.name || "the gym"} is confirmed and paid.`}
            </p>

            <div className="p-6 rounded-2xl mb-10 text-left space-y-4" 
                 style={{ background: isDark ? "rgba(255,255,255,0.03)" : "#F9F9F9", border: `1px solid ${colors.border}` }}>
              
              <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.border }}>
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.textMuted }}>Booking Reference</span>
                <span className="text-sm font-mono font-bold" style={{ color: colors.text }}>#{booking?._id?.slice(-8).toUpperCase() || "CONFIRMED"}</span>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
                    <MapPin size={18} style={{ color: "var(--color-accent)" }} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.textMuted }}>Location</p>
                    <p className="text-sm font-bold" style={{ color: colors.text }}>{booking?.gymId?.name || "Selected Gym"}</p>
                    <p className="text-xs" style={{ color: colors.textMuted }}>{booking?.gymId?.address?.city || "Tunisia"}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
                      <Calendar size={18} style={{ color: "var(--color-accent)" }} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.textMuted }}>Date</p>
                      <p className="text-sm font-bold" style={{ color: colors.text }}>
                        {booking?.slotId?.date ? new Date(booking.slotId.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Today"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
                      <Clock size={18} style={{ color: "var(--color-accent)" }} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.textMuted }}>Time</p>
                      <p className="text-sm font-bold" style={{ color: colors.text }}>{booking?.slotId?.startTime || "—"}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t" style={{ borderColor: colors.border }}>
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold" style={{ color: colors.text }}>
                    {method === "cash" ? "Amount to Pay" : "Total Paid"}
                  </span>
                  <span className="text-2xl font-black" style={{ color: "var(--color-accent)" }}>{booking?.totalPrice || "0"} DT</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => navigate("/client/bookings")}
                className="flex-1 py-4 rounded-2xl text-sm font-bold transition-all border"
                style={{ borderColor: colors.border, background: "transparent", color: colors.text }}
                onMouseEnter={e => e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                View My Bookings
              </button>
              <button 
                onClick={() => navigate("/client/dashboard")}
                className="flex-1 py-4 rounded-2xl text-white text-sm font-bold transition-all flex items-center justify-center gap-2"
                style={{ background: "var(--color-accent)", boxShadow: "0 10px 20px rgba(227,0,15,0.2)" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
                Back to Home <ArrowRight size={16} />
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
