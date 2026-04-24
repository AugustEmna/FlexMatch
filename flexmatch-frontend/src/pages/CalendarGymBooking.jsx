import { useState, useEffect } from "react";
import { Search, ChevronDown, Bell, CheckCircle, XCircle, Clock, Eye, Calendar, User, Sparkles, AlertTriangle, DollarSign } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar.jsx";
import { AssistChat } from "../components/AssistChat.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { bookingsAPI, paymentsAPI } from "../services/api.js";

const RESERVATIONS_BG = "https://images.unsplash.com/photo-1637681241471-de08fe750e94?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXJrJTIwY29uY3JldGUlMjB0ZXh0dXJlJTIwY2FyYm9uJTIwZmliZXIlMjBmaXRuZXNzfGVufDF8fHx8MTc3MTUzNzY1MXww&ixlib=rb-4.1.0&q=80&w=1080";

export function CalendarGymBooking() {
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState("ALL");
  const [activeView, setActiveView] = useState("bookings"); // bookings | payments
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingList, setBookingList] = useState([]);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelTargetId, setCancelTargetId] = useState(null);

  const statusConfig = {
    PENDING: { label: "Pending", bg: "rgba(234,179,8,0.1)", color: "var(--color-warning)", border: "rgba(234,179,8,0.3)", icon: <Clock size={12} /> },
    CONFIRMED: { label: "Confirmed", bg: "rgba(34,197,94,0.1)", color: "var(--color-success)", border: "rgba(34,197,94,0.3)", icon: <CheckCircle size={12} /> },
    CANCELLED: { label: "Cancelled", bg: "var(--color-accent-subtle)", color: "var(--color-accent)", border: "var(--color-accent-muted)", icon: <XCircle size={12} /> },
    COMPLETED: { label: "Completed", bg: "rgba(160,160,160,0.1)", color: "#A0A0A0", border: "#2E2E2E", icon: <CheckCircle size={12} /> },
  };

  const paymentStatusConfig = {
    PAID: { bg: "rgba(34,197,94,0.1)", color: "var(--color-success)", border: "rgba(34,197,94,0.3)" },
    REFUNDED: { bg: "rgba(160,160,160,0.1)", color: "#A0A0A0", border: "#2E2E2E" },
  };

  // Fetch bookings and payment history
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [bookingsRes, paymentsRes] = await Promise.all([
          bookingsAPI.getGymBookings(),
          paymentsAPI.getGymPaymentHistory()
        ]);

        // Transform bookings data to match frontend format
        const transformedBookings = bookingsRes.bookings.map(booking => ({
          id: booking._id,
          client: `${booking.clientId.firstName} ${booking.clientId.lastName}`,
          clientEmail: booking.clientId.email,
          service: booking.serviceId.name,
          serviceType: booking.serviceId.type,
          date: new Date(booking.slotId.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          time: booking.slotId.startTime,
          duration: booking.serviceId.duration,
          amount: booking.totalPrice,
          status: booking.status,
          avatar: booking.clientId.firstName.charAt(0).toUpperCase(),
          cancelReason: booking.cancelReason || null,
        }));

        // Transform payments data to match frontend format
        const transformedPayments = paymentsRes.payments.map(payment => ({
          id: payment._id,
          bookingId: payment.bookingId._id,
          client: `${payment.clientId.firstName} ${payment.clientId.lastName}`,
          amount: payment.amount,
          status: payment.status,
          date: new Date(payment.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        }));

        setBookingList(transformedBookings);
        setPaymentHistory(transformedPayments);
      } catch (err) {
        setError(err.message || 'Failed to fetch data');
        console.error('Error fetching gym bookings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredBookings = bookingList.filter(b => {
    if (activeTab !== "ALL" && b.status !== activeTab) return false;
    if (searchQuery && !b.client.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !b.service.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  // ── PATCH /api/bookings/:id/confirm ──
  const handleConfirm = async (id) => {
    try {
      await bookingsAPI.confirmBooking(id);
      setBookingList(prev => prev.map(b => b.id === id ? { ...b, status: "CONFIRMED" } : b));
      if (selectedBooking?.id === id) setSelectedBooking(prev => ({ ...prev, status: "CONFIRMED" }));
      if (window.showToast) window.showToast("Booking confirmed.", "success");
    } catch (err) {
      setError(err.message || 'Failed to confirm booking');
      console.error('Error confirming booking:', err);
      if (window.showToast) window.showToast("Failed to confirm booking.", "error");
    }
  };

  // ── PATCH /api/bookings/:id/complete ──
  const handleComplete = async (id) => {
    try {
      await bookingsAPI.completeBooking(id);
      setBookingList(prev => prev.map(b => b.id === id ? { ...b, status: "COMPLETED" } : b));
      if (selectedBooking?.id === id) setSelectedBooking(prev => ({ ...prev, status: "COMPLETED" }));
      if (window.showToast) window.showToast("Booking marked as completed.", "success");
    } catch (err) {
      setError(err.message || 'Failed to complete booking');
      console.error('Error completing booking:', err);
      if (window.showToast) window.showToast("Failed to complete booking.", "error");
    }
  };

  // ── PATCH /api/bookings/:id/cancel-by-owner ──
  const handleCancel = async () => {
    if (!cancelReason.trim()) return;
    try {
      await bookingsAPI.cancelBookingByOwner(cancelTargetId, cancelReason);
      setBookingList(prev => prev.map(b =>
        b.id === cancelTargetId ? { ...b, status: "CANCELLED", cancelReason } : b
      ));
      if (selectedBooking?.id === cancelTargetId) setSelectedBooking(prev => ({ ...prev, status: "CANCELLED", cancelReason }));
      setCancelModal(false);
      setCancelReason("");
      setCancelTargetId(null);
      if (window.showToast) window.showToast("Booking cancelled.", "success");
    } catch (err) {
      setError(err.message || 'Failed to cancel booking');
      console.error('Error cancelling booking:', err);
      if (window.showToast) window.showToast("Failed to cancel booking.", "error");
    }
  };

  const openCancelModal = (id) => {
    setCancelTargetId(id);
    setCancelModal(true);
  };

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.88)" : "rgba(255,255,255,0.92)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(8px)",
  };

  const stats = [
    { label: "Total", value: bookingList.length, color: colors.text },
    { label: "Pending", value: bookingList.filter(b => b.status === "PENDING").length, color: "#EAB308" },
    { label: "Confirmed", value: bookingList.filter(b => b.status === "CONFIRMED").length, color: "#22C55E" },
    { label: "Completed", value: bookingList.filter(b => b.status === "COMPLETED").length, color: "#A0A0A0" },
  ];

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={RESERVATIONS_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.15) saturate(0.6)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.65)" : "rgba(240,242,245,0.55)" }} />
      </div>

      <Sidebar role="owner" isOpen={true} />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10" style={{ marginLeft: window.innerWidth >= 768 ? "240px" : "0" }}>
        {/* Header */}
        <header className="flex items-center justify-between px-5 border-b flex-shrink-0"
          style={{ height: 56, background: isDark ? "rgba(10,10,10,0.92)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Reservations</h1>
            <div className="flex items-center gap-2 text-sm mt-0.5" style={{ color: colors.textMuted }}>
              <span>Dashboard</span>
              <ChevronDown size={12} className="rotate-[-90deg]" />
              <span style={{ color: "var(--color-accent)" }}>Reservations</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
              <Bell size={16} style={{ color: colors.textMuted }} />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: "var(--color-accent)" }} />
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "var(--color-accent)" }}>K</div>
              <span className="text-sm hidden md:block" style={{ color: colors.text }}>Karim B.</span>
              <ChevronDown size={14} style={{ color: colors.textMuted }} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Error Display */}
          {error && (
            <div className="p-4 rounded-xl border"
              style={{ background: "var(--color-accent-subtle)", borderColor: "var(--color-accent-muted)", color: "var(--color-accent)" }}>
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} />
                <span className="font-medium">Error:</span>
                <span>{error}</span>
                <button onClick={() => setError(null)} className="ml-auto text-sm underline">Dismiss</button>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-3" style={{ borderColor: "var(--color-accent)", borderTopColor: "transparent" }} />
                <p style={{ color: colors.textMuted }}>Loading reservations...</p>
              </div>
            </div>
          ) : (
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            {stats.map(stat => (
              <div key={stat.label} className="p-4 rounded-xl text-center" style={cardStyle}>
                <div className="text-2xl font-black mb-1" style={{ color: stat.color }}>{stat.value}</div>
                <div className="text-xs" style={{ color: colors.textMuted }}>{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Booking Insight */}
          <div className="p-3 rounded-xl flex items-center gap-2 text-xs"
            style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent-muted)", color: "var(--color-accent)" }}>
            <Sparkles size={13} />
            <span>Booking insight: <span className="font-medium">{bookingList.filter(b => b.status === "PENDING").length} pending bookings</span> need confirmation — peak slots filling up fast!</span>
          </div>

          {/* View Toggle: Bookings / Payment History */}
          <div className="flex gap-2">
            {[
              { key: "bookings", label: "Bookings", icon: <Calendar size={14} /> },
              { key: "payments", label: "Payment History", icon: <DollarSign size={14} /> },
            ].map(v => (
              <button key={v.key} onClick={() => setActiveView(v.key)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
                style={{ background: activeView === v.key ? "var(--color-accent)" : (isDark ? "#1A1A1A" : "#FFFFFF"), color: activeView === v.key ? "#FFFFFF" : colors.textMuted, border: `1px solid ${activeView === v.key ? "var(--color-accent)" : colors.border}` }}>
                {v.icon}{v.label}
              </button>
            ))}
          </div>

          {activeView === "bookings" ? (
            <div className="grid lg:grid-cols-3 gap-5">
              {/* Bookings List */}
              <div className="lg:col-span-2 space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textMuted }} />
                  <input placeholder="Search client or service..." value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="ds-input-md w-full pl-9 pr-4 rounded-xl text-sm outline-none"
                    style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }}
                    onFocus={e => (e.target.style.borderColor = "var(--color-accent)")}
                    onBlur={e => (e.target.style.borderColor = colors.border)} />
                </div>

                {/* Status Tabs */}
                <div className="flex items-center gap-1 p-1 rounded-xl" style={cardStyle}>
                  {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
                      style={{ background: activeTab === tab ? "var(--color-accent)" : "transparent", color: activeTab === tab ? "#FFFFFF" : colors.textMuted }}>
                      {tab === "ALL" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>

                {/* Booking Cards */}
                <div className="space-y-3">
                  {filteredBookings.length === 0 ? (
                    <div className="p-8 rounded-xl text-center" style={cardStyle}>
                      <Calendar size={40} className="mx-auto mb-3" style={{ color: colors.border }} />
                      <p className="font-medium" style={{ color: colors.text }}>No bookings found</p>
                      <p className="text-xs mt-1" style={{ color: colors.textMuted }}>Try adjusting your filters</p>
                    </div>
                  ) : (
                    filteredBookings.map(booking => (
                      <div key={booking.id}
                        className="p-4 rounded-xl cursor-pointer transition-all"
                        style={{ ...cardStyle, border: selectedBooking?.id === booking.id ? "1px solid var(--color-accent)" : `1px solid ${colors.border}` }}
                        onClick={() => setSelectedBooking(booking)}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{ background: "var(--color-accent)" }}>
                              {booking.avatar}
                            </div>
                            <div>
                              <div className="font-semibold text-sm" style={{ color: colors.text }}>{booking.client}</div>
                              <div className="text-xs" style={{ color: colors.textMuted }}>{booking.service} · {booking.serviceType}</div>
                              <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: colors.textMuted }}>
                                <Calendar size={10} style={{ color: "var(--color-accent)" }} />{booking.date}
                                <Clock size={10} style={{ color: "var(--color-accent)" }} />{booking.time}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className="px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1"
                              style={{ background: statusConfig[booking.status].bg, color: statusConfig[booking.status].color, border: `1px solid ${statusConfig[booking.status].border}` }}>
                              {statusConfig[booking.status].icon}
                              {statusConfig[booking.status].label}
                            </span>
                            <span className="text-sm font-bold" style={{ color: colors.text }}>{booking.amount} DT</span>
                          </div>
                        </div>

                        {/* Cancel reason if cancelled */}
                        {booking.status === "CANCELLED" && booking.cancelReason && (
                          <div className="mt-2 px-3 py-2 rounded-lg text-xs flex items-center gap-2"
                            style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent-muted)", color: "var(--color-accent)" }}>
                            <AlertTriangle size={11} />Reason: {booking.cancelReason}
                          </div>
                        )}

                        {/* Action buttons */}
                        {booking.status === "PENDING" && (
                          <div className="flex gap-2 mt-3 pt-3 border-t" style={{ borderColor: colors.border }}>
                            <button onClick={e => { e.stopPropagation(); handleConfirm(booking.id); }}
                              className="flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                              style={{ background: "#22C55E", color: "#FFFFFF" }}>
                              <CheckCircle size={12} />Confirm
                            </button>
                            <button onClick={e => { e.stopPropagation(); openCancelModal(booking.id); }}
                              className="flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                              style={{ background: "transparent", color: "var(--color-accent)", border: "1px solid var(--color-accent)" }}>
                              <XCircle size={12} />Decline
                            </button>
                          </div>
                        )}

                        {booking.status === "CONFIRMED" && (
                          <div className="flex gap-2 mt-3 pt-3 border-t" style={{ borderColor: colors.border }}>
                            <button onClick={e => { e.stopPropagation(); handleComplete(booking.id); }}
                              className="flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                              style={{ background: "var(--color-accent)", color: "#FFFFFF" }}>
                              <CheckCircle size={12} />Mark as Completed
                            </button>
                            <button onClick={e => { e.stopPropagation(); openCancelModal(booking.id); }}
                              className="flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                              style={{ background: "transparent", color: colors.textMuted, border: `1px solid ${colors.border}` }}>
                              <XCircle size={12} />Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Detail Panel */}
              <div>
                {selectedBooking ? (
                  <div className="p-5 rounded-xl sticky top-6 space-y-4" style={cardStyle}>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold" style={{ color: colors.text }}>Booking Details</h3>
                      <span className="text-xs px-2 py-1 rounded-full flex items-center gap-1"
                        style={{ background: statusConfig[selectedBooking.status].bg, color: statusConfig[selectedBooking.status].color, border: `1px solid ${statusConfig[selectedBooking.status].border}` }}>
                        {statusConfig[selectedBooking.status].icon}
                        {statusConfig[selectedBooking.status].label}
                      </span>
                    </div>

                    {/* Client Info */}
                    <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: isDark ? "#0A0A0A" : "#F0F2F5" }}>
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ background: "var(--color-accent)" }}>
                        {selectedBooking.avatar}
                      </div>
                      <div>
                        <div className="font-semibold" style={{ color: colors.text }}>{selectedBooking.client}</div>
                        <div className="text-xs" style={{ color: colors.textMuted }}>{selectedBooking.clientEmail}</div>
                      </div>
                    </div>

                    {/* Booking Info */}
                    <div className="space-y-2">
                      {[
                        { label: "Booking ID", value: selectedBooking.id },
                        { label: "Service", value: selectedBooking.service },
                        { label: "Type", value: selectedBooking.serviceType },
                        { label: "Date", value: selectedBooking.date },
                        { label: "Time", value: selectedBooking.time },
                        { label: "Duration", value: `${selectedBooking.duration} min` },
                        { label: "Amount", value: `${selectedBooking.amount} DT` },
                      ].map(item => (
                        <div key={item.label} className="flex items-center justify-between py-2 border-b" style={{ borderColor: colors.border }}>
                          <span className="text-xs" style={{ color: colors.textMuted }}>{item.label}</span>
                          <span className="text-sm font-medium" style={{ color: colors.text }}>{item.value}</span>
                        </div>
                      ))}
                    </div>

                    {/* Cancel reason */}
                    {selectedBooking.status === "CANCELLED" && selectedBooking.cancelReason && (
                      <div className="p-3 rounded-lg text-xs"
                        style={{ background: "var(--color-accent-subtle)", border: "1px solid var(--color-accent-muted)", color: "var(--color-accent)" }}>
                        <AlertTriangle size={11} className="inline mr-1" />
                        Cancel reason: {selectedBooking.cancelReason}
                      </div>
                    )}

                    {/* Actions */}
                    {selectedBooking.status === "PENDING" && (
                      <div className="space-y-2 pt-2">
                        <button onClick={() => handleConfirm(selectedBooking.id)}
                          className="ds-btn-md w-full rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2"
                          style={{ background: "#22C55E" }}>
                          <CheckCircle size={16} />Confirm Booking
                        </button>
                        <button onClick={() => openCancelModal(selectedBooking.id)}
                          className="ds-btn-md w-full rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                          style={{ background: "transparent", color: "var(--color-accent)", border: "1px solid var(--color-accent)" }}>
                          <XCircle size={16} />Decline Booking
                        </button>
                      </div>
                    )}
                    {selectedBooking.status === "CONFIRMED" && (
                      <div className="space-y-2 pt-2">
                        <button onClick={() => handleComplete(selectedBooking.id)}
                          className="ds-btn-md w-full rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2"
                          style={{ background: "var(--color-accent)", boxShadow: "0 0 15px rgba(220,38,38,0.3)" }}>
                          <CheckCircle size={16} />Mark as Completed
                        </button>
                        <button onClick={() => openCancelModal(selectedBooking.id)}
                          className="ds-btn-md w-full rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                          style={{ background: "transparent", color: colors.textMuted, border: `1px solid ${colors.border}` }}>
                          <XCircle size={16} />Cancel Booking
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 rounded-xl text-center sticky top-6" style={cardStyle}>
                    <User size={40} className="mx-auto mb-3" style={{ color: colors.border }} />
                    <p className="text-sm font-medium" style={{ color: colors.text }}>Select a booking</p>
                    <p className="text-xs mt-1" style={{ color: colors.textMuted }}>Click any booking to see details</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Payment History View — from GET /api/bookings/payment-history */
            <div className="rounded-xl p-5" style={cardStyle}>
              <h3 className="font-semibold mb-4" style={{ color: colors.text }}>Payment History</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                    {["Payment ID", "Booking ID", "Client", "Amount", "Status", "Date"].map(h => (
                      <th key={h} className="pb-3 text-left text-xs font-medium" style={{ color: colors.textMuted }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paymentHistory.map((p, i) => (
                    <tr key={p.id} style={{ background: i % 2 === 0 ? "transparent" : (isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)") }}>
                      <td className="py-3 pr-3 text-xs" style={{ color: colors.textMuted }}>{p.id}</td>
                      <td className="py-3 pr-3 text-xs" style={{ color: colors.textMuted }}>{p.bookingId}</td>
                      <td className="py-3 pr-3 text-xs font-medium" style={{ color: colors.text }}>{p.client}</td>
                      <td className="py-3 pr-3 text-xs font-semibold" style={{ color: colors.text }}>{p.amount} DT</td>
                      <td className="py-3 pr-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{ background: paymentStatusConfig[p.status].bg, color: paymentStatusConfig[p.status].color, border: `1px solid ${paymentStatusConfig[p.status].border}` }}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 text-xs" style={{ color: colors.textMuted }}>{p.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          )}
        </main>
      </div>

      {/* Cancel Modal */}
      {cancelModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
          <div className="w-full max-w-sm p-6 rounded-2xl" style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: "1px solid #2E2E2E" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "var(--color-accent-subtle)" }}>
                <AlertTriangle size={20} style={{ color: "var(--color-accent)" }} />
              </div>
              <div>
                <h3 className="font-bold" style={{ color: colors.text }}>Cancel Booking</h3>
                <p className="text-xs" style={{ color: colors.textMuted }}>This action cannot be undone</p>
              </div>
            </div>
            <label className="block text-xs font-medium mb-2" style={{ color: colors.text }}>Reason for cancellation</label>
              <textarea
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              placeholder="Enter reason..."
              rows={3}
                className="ds-input-md w-full rounded-xl px-3 text-sm outline-none resize-none mb-4"
              style={{ background: isDark ? "#111111" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text }}
              onFocus={e => (e.target.style.borderColor = "var(--color-accent)")}
              onBlur={e => (e.target.style.borderColor = colors.border)}
            />
            <div className="flex gap-3">
              <button onClick={() => { setCancelModal(false); setCancelReason(""); }}
                className="ds-btn-md flex-1 rounded-xl text-sm font-medium"
                style={{ border: `1px solid ${colors.border}`, color: colors.textMuted, background: "transparent" }}>
                Go Back
              </button>
              <button onClick={handleCancel} disabled={!cancelReason.trim()}
                className="ds-btn-md flex-1 rounded-xl text-white text-sm font-semibold"
                        style={{ background: cancelReason.trim() ? "var(--color-accent)" : "#2E2E2E", cursor: cancelReason.trim() ? "pointer" : "not-allowed" }}>
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <AssistChat />
    </div>
  );
}