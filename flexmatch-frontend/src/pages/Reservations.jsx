import { useState, useEffect } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import {
  Search, ChevronDown, Bell, Calendar, Clock,
  CheckCircle2, XCircle, AlertCircle, Download, Eye, Mail, Loader,
} from "lucide-react";
import { AssistChat } from "../components/AssistChat";
import { useTheme } from "../contexts/ThemeContext";
import { bookingsAPI } from "../services/api";

const RESERVATIONS_BG = "https://images.unsplash.com/photo-1693214674451-2111f7690877?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjBmaXRuZXNzJTIwZXF1aXBtZW50JTIwZGFyayUyMG1vb2R5JTIwYXRtb3NwaGVyaWN8ZW58MXx8fHwxNzcxNTM3NjUxfDA&ixlib=rb-4.1.0&q=80&w=1080";

const statusConfig = {
  CONFIRMED: { bg: "rgba(34,197,94,0.1)", color: "var(--color-success)", border: "rgba(34,197,94,0.3)", icon: <CheckCircle2 size={12} /> },
  PENDING:   { bg: "rgba(250,204,21,0.1)", color: "var(--color-warning)", border: "rgba(250,204,21,0.3)", icon: <AlertCircle size={12} /> },
  CANCELLED: { bg: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "var(--color-accent-muted)", icon: <XCircle size={12} /> },
  COMPLETED: { bg: "rgba(34,197,94,0.1)", color: "var(--color-success)", border: "rgba(34,197,94,0.3)", icon: <CheckCircle2 size={12} /> },
};

const paymentConfig = {
  PAID:     { bg: "rgba(34,197,94,0.1)", color: "var(--color-success)", border: "rgba(34,197,94,0.3)" },
  UNPAID:   { bg: "rgba(250,204,21,0.1)", color: "var(--color-warning)", border: "rgba(250,204,21,0.3)" },
  REFUNDED: { bg: "rgba(160,160,160,0.1)", color: "#A0A0A0", border: "#2E2E2E" },
};

export function Reservations() {
  const { colors, isDark } = useTheme();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingsAPI.getGymBookings();
      setBookings(res.bookings || []);
    } catch (err) {
      console.error("Failed to load bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (bookingId) => {
    try {
      setActionLoading(true);
      await bookingsAPI.confirmBooking(bookingId);
      await fetchBookings();
      setSelectedReservation(null);
    } catch (err) {
      alert("Failed to confirm booking.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    try {
      setActionLoading(true);
      await bookingsAPI.cancelBooking(bookingId, "Cancelled by gym owner");
      await fetchBookings();
      setSelectedReservation(null);
    } catch (err) {
      alert("Failed to cancel booking.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async (bookingId) => {
    try {
      setActionLoading(true);
      await bookingsAPI.completeBooking(bookingId);
      await fetchBookings();
      setSelectedReservation(null);
    } catch (err) {
      alert("Failed to complete booking.");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredBookings = bookings.filter((r) => {
    const matchesStatus = statusFilter === "all" || r.status === statusFilter.toUpperCase();
    const clientName = `${r.clientId?.firstName || ""} ${r.clientId?.lastName || ""}`.toLowerCase();
    const serviceName = r.serviceId?.name?.toLowerCase() || "";
    const matchesSearch = searchTerm === "" ||
      clientName.includes(searchTerm.toLowerCase()) ||
      serviceName.includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(r => r.status === "CONFIRMED").length,
    pending: bookings.filter(r => r.status === "PENDING").length,
    cancelled: bookings.filter(r => r.status === "CANCELLED").length,
  };

  const surfaceStyle = {
    background: isDark ? "rgba(23,23,23,0.9)" : "rgba(255,255,255,0.96)",
    border: `1px solid ${colors.border}`,
    boxShadow: "var(--elevation-1)",
  };
  const rowAlt = isDark ? "rgba(255,255,255,0.02)" : "rgba(15,23,42,0.03)";
  const tableHeadBg = isDark ? "rgba(10,10,10,0.85)" : "rgba(248,248,248,0.95)";

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: colors.bg }}>
      <Loader size={32} className="animate-spin" style={{ color: "var(--color-accent)" }} />
    </div>
  );

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={RESERVATIONS_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.18) saturate(0.6)" : "brightness(0.72) saturate(0.75)" }} />
        <div className="absolute inset-0"
          style={{ background: isDark ? "rgba(10,10,10,0.62)" : "rgba(255,255,255,0.8)" }} />
      </div>

      <Sidebar role="owner" isOpen={true} />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10" style={{ marginLeft: window.innerWidth >= 768 ? "240px" : "0" }}>
        <header className="flex items-center justify-between px-5 border-b flex-shrink-0"
          style={{ height: 56, background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Reservations</h1>
            <p className="text-sm" style={{ color: colors.textMuted }}>Manage all gym bookings and sessions</p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Bookings", value: stats.total, color: "var(--color-accent)", icon: <Calendar size={20} /> },
              { label: "Confirmed", value: stats.confirmed, color: "var(--color-success)", icon: <CheckCircle2 size={20} /> },
              { label: "Pending", value: stats.pending, color: "var(--color-warning)", icon: <AlertCircle size={20} /> },
              { label: "Cancelled", value: stats.cancelled, color: "var(--color-accent)", icon: <XCircle size={20} /> },
            ].map((stat) => (
              <div key={stat.label} className="p-5 rounded-xl" style={surfaceStyle}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm" style={{ color: colors.textMuted }}>{stat.label}</span>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: `${stat.color}15`, color: stat.color }}>{stat.icon}</div>
                </div>
                <div className="text-2xl font-bold" style={{ color: colors.text }}>{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="p-5 rounded-xl" style={surfaceStyle}>
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {["all", "confirmed", "pending", "cancelled"].map((status) => (
                  <button key={status} onClick={() => setStatusFilter(status)}
                    className="ds-btn-md px-4 rounded-lg text-sm font-medium transition-all capitalize"
                    style={{
                      background: statusFilter === status ? "var(--color-accent-subtle)" : "transparent",
                      color: statusFilter === status ? "var(--color-accent)" : colors.textMuted,
                      border: `1px solid ${statusFilter === status ? "var(--color-accent-muted)" : colors.border}`,
                    }}>
                    {status} {status !== "all" && `(${stats[status]})`}
                  </button>
                ))}
              </div>
              <div className="relative flex-1 md:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
                <input type="text" placeholder="Search by client or service..."
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
                  style={{ background: isDark ? "#0A0A0A" : "#F8FAFC", border: `1px solid ${colors.border}`, color: colors.text }} />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-xl overflow-hidden" style={surfaceStyle}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: `1px solid ${colors.border}`, background: tableHeadBg }}>
                    {["Client", "Service", "Date & Time", "Amount", "Status", "Payment", "Actions"].map(h => (
                      <th key={h} className="px-5 py-4 text-left text-xs font-medium" style={{ color: colors.textMuted }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12">
                        <div className="text-sm" style={{ color: colors.textMuted }}>No reservations found</div>
                      </td>
                    </tr>
                  ) : filteredBookings.map((r, i) => (
                    <tr key={r._id} style={{ background: i % 2 === 0 ? "transparent" : rowAlt, borderBottom: `1px solid ${colors.border}` }}>
                      <td className="px-5 py-4">
                        <div className="text-sm font-medium" style={{ color: colors.text }}>
                          {r.clientId?.firstName} {r.clientId?.lastName}
                        </div>
                        <div className="text-xs" style={{ color: colors.textMuted }}>{r.clientId?.email}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm" style={{ color: colors.text }}>{r.serviceId?.name || "N/A"}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-sm flex items-center gap-1" style={{ color: colors.text }}>
                          <Calendar size={12} style={{ color: colors.textMuted }} />
                          {new Date(r.slotId?.date || r.date || r.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs flex items-center gap-1 mt-0.5" style={{ color: colors.textMuted }}>
                          <Clock size={12} />
                          {r.slotId?.startTime || new Date(r.slotId?.date || r.date || r.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm font-medium" style={{ color: colors.text }}>{r.totalPrice} DT</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                          style={{
                            background: statusConfig[r.status]?.bg,
                            color: statusConfig[r.status]?.color,
                            border: `1px solid ${statusConfig[r.status]?.border}`,
                          }}>
                          {statusConfig[r.status]?.icon}
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                          style={{
                            background: paymentConfig[r.paymentStatus]?.bg,
                            color: paymentConfig[r.paymentStatus]?.color,
                            border: `1px solid ${paymentConfig[r.paymentStatus]?.border}`,
                          }}>
                          {r.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button onClick={() => setSelectedReservation(r)}
                          className="p-1.5 rounded-lg transition-all hover:opacity-80"
                          style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)" }}>
                          <Eye size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="text-sm" style={{ color: colors.textMuted }}>
            Showing {filteredBookings.length} of {bookings.length} reservations
          </div>
        </main>
      </div>

      {/* Details Modal */}
      {selectedReservation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.8)" }} onClick={() => setSelectedReservation(null)}>
          <div className="w-full max-w-2xl rounded-xl p-6"
            style={surfaceStyle}
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold" style={{ color: colors.text }}>Booking Details</h2>
                <p className="text-sm" style={{ color: colors.textMuted }}>{selectedReservation._id?.slice(-8)}</p>
              </div>
              <button onClick={() => setSelectedReservation(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)" }}>
                <XCircle size={18} />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {[
                  { label: "Client Name", value: `${selectedReservation.clientId?.firstName} ${selectedReservation.clientId?.lastName}` },
                  { label: "Email", value: selectedReservation.clientId?.email },
                  { label: "Service", value: selectedReservation.serviceId?.name },
                  { label: "Amount", value: `${selectedReservation.totalPrice} DT` },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-xs mb-1" style={{ color: colors.textMuted }}>{label}</div>
                    <div className="font-medium text-sm" style={{ color: colors.text }}>{value || "N/A"}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                {[
                  { label: "Date", value: new Date(selectedReservation.slotId?.date || selectedReservation.date || selectedReservation.createdAt).toLocaleDateString() },
                  { label: "Time", value: selectedReservation.slotId?.startTime || new Date(selectedReservation.slotId?.date || selectedReservation.date || selectedReservation.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
                  { label: "Status", value: selectedReservation.status },
                  { label: "Payment", value: selectedReservation.paymentStatus },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-xs mb-1" style={{ color: colors.textMuted }}>{label}</div>
                    <div className="font-medium" style={{ color: colors.text }}>{value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              {selectedReservation.status === "PENDING" && (
                <>
                  <button onClick={() => handleConfirm(selectedReservation._id)} disabled={actionLoading}
                    className="ds-btn-md flex-1 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    style={{ background: "rgba(34,197,94,0.15)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.3)" }}>
                    {actionLoading ? <Loader size={14} className="animate-spin" /> : <CheckCircle2 size={16} />}
                    Confirm
                  </button>
                  <button onClick={() => handleCancel(selectedReservation._id)} disabled={actionLoading}
                    className="ds-btn-md flex-1 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    style={{ background: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "1px solid var(--color-accent-muted)" }}>
                    <XCircle size={16} /> Cancel
                  </button>
                </>
              )}
              {selectedReservation.status === "CONFIRMED" && (
                <button onClick={() => handleComplete(selectedReservation._id)} disabled={actionLoading}
                  className="ds-btn-md flex-1 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                  style={{ background: "rgba(34,197,94,0.15)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.3)" }}>
                  {actionLoading ? <Loader size={14} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  Mark Complete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}