import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CreditCard, Calendar, Clock, CheckCircle, XCircle, Loader } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { bookingsAPI } from "../services/api.js";

const statusStyle = {
  CONFIRMED: { bg: "rgba(34,197,94,0.1)", color: "#22C55E", border: "rgba(34,197,94,0.3)", label: "Confirmed" },
  PENDING:   { bg: "rgba(250,204,21,0.1)", color: "#FACC15", border: "rgba(250,204,21,0.3)", label: "Pending" },
  CANCELLED: { bg: "rgba(227,0,15,0.08)",  color: "#E3000F", border: "rgba(227,0,15,0.2)",  label: "Cancelled" },
  COMPLETED: { bg: "rgba(99,102,241,0.1)", color: "#6366F1", border: "rgba(99,102,241,0.3)", label: "Completed" },
};

export function Payments({ role = "client" }) {
  const navigate = useNavigate();
  const { colors, isDark } = useTheme();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = role === "owner"
          ? await bookingsAPI.getGymBookings()
          : await bookingsAPI.getMyBookings();
        const data = Array.isArray(res) ? res : res.bookings || [];
        setBookings(data);
      } catch (err) {
        console.error("Failed to load bookings:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [role]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Cancel this booking?")) return;
    setCancelling(bookingId);
    try {
      await bookingsAPI.cancelBooking(bookingId, { cancelReason: "Cancelled by user" });
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: "CANCELLED" } : b));
    } catch (err) {
      alert("Failed to cancel booking.");
    } finally {
      setCancelling(null);
    }
  };

  const filtered = filter === "ALL" ? bookings : bookings.filter(b => b.status === filter);
  const totalSpent = bookings.filter(b => b.paymentStatus === "PAID").reduce((s, b) => s + (b.totalPrice || 0), 0);

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.95)",
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
  };

  const content = (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4 mb-2">
          {role === "client" && (
            <button onClick={() => navigate("/client/dashboard")} className="p-2 rounded-lg"
              style={{ background: colors.card, border: `1px solid ${colors.border}` }}>
              <ArrowLeft size={18} style={{ color: colors.text }} />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
              {role === "owner" ? "Payments & Bookings" : "My Bookings"}
            </h1>
            <p className="text-sm" style={{ color: colors.textMuted }}>
              {role === "client" ? `Total spent: ${totalSpent} DT` : `${bookings.length} total bookings`}
            </p>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total", value: bookings.length, color: colors.text },
            { label: "Confirmed", value: bookings.filter(b => b.status === "CONFIRMED").length, color: "#22C55E" },
            { label: "Pending", value: bookings.filter(b => b.status === "PENDING").length, color: "#FACC15" },
            { label: "Cancelled", value: bookings.filter(b => b.status === "CANCELLED").length, color: "#E3000F" },
          ].map(stat => (
            <div key={stat.label} className="p-4 rounded-xl text-center" style={cardStyle}>
              <div className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
              <div className="text-xs mt-1" style={{ color: colors.textMuted }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {["ALL", "CONFIRMED", "PENDING", "CANCELLED", "COMPLETED"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{ background: filter === f ? "#E3000F" : "transparent", color: filter === f ? "#FFFFFF" : colors.textMuted, border: `1px solid ${filter === f ? "#E3000F" : colors.border}` }}>
              {f}
            </button>
          ))}
        </div>

        {/* Bookings list */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader size={28} className="animate-spin" style={{ color: "#E3000F" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12" style={{ color: colors.textMuted }}>
            <CreditCard size={40} className="mx-auto mb-3 opacity-30" />
            <p>No bookings found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(booking => {
              const st = statusStyle[booking.status] || statusStyle.PENDING;
              return (
                <div key={booking._id} className="p-5 rounded-xl" style={cardStyle}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="font-semibold" style={{ color: colors.text }}>
                          {booking.serviceId?.name || "Session"}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                          {st.label}
                        </span>
                      </div>
                      <p className="text-sm mb-2" style={{ color: colors.textMuted }}>
                        {booking.gymId?.name || "Gym"}
                      </p>
                      <div className="flex items-center gap-4 text-xs" style={{ color: colors.textMuted }}>
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          {booking.slotId?.date ? new Date(booking.slotId.date).toLocaleDateString() : "—"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {booking.slotId?.startTime || "—"}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-lg font-bold mb-2" style={{ color: colors.text }}>
                        {booking.totalPrice || 0} DT
                      </div>
                      {booking.status === "CONFIRMED" || booking.status === "PENDING" ? (
                        <button onClick={() => handleCancel(booking._id)} disabled={cancelling === booking._id}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                          style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.3)" }}>
                          {cancelling === booking._id ? <Loader size={12} className="animate-spin" /> : <XCircle size={12} />}
                          Cancel
                        </button>
                      ) : booking.status === "COMPLETED" ? (
                        <span className="flex items-center gap-1 text-xs" style={{ color: "#22C55E" }}>
                          <CheckCircle size={12} />Done
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  if (role === "owner") {
    return (
      <div className="flex min-h-screen" style={{ background: colors.bg }}>
        <Sidebar role="owner" />
        {content}
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: colors.bg }}>
      {content}
    </div>
  );
}