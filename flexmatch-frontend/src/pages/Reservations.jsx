import { useState } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import {
  Search,
  ChevronDown,
  Bell,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Download,
  Eye,
  Mail,
} from "lucide-react";
import { AIChat } from "../components/AIChat";
import { useTheme } from "../contexts/ThemeContext";

const RESERVATIONS_BG =
  "https://images.unsplash.com/photo-1693214674451-2111f7690877?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjBmaXRuZXNzJTIwZXF1aXBtZW50JTIwZGFyayUyMG1vb2R5JTIwYXRtb3NwaGVyaWN8ZW58MXx8fHwxNzcxNTM3NjUxfDA&ixlib=rb-4.1.0&q=80&w=1080";

const allReservations = [
  { id: "R-001", client: "Karim B.", email: "karim.b@email.tn", phone: "+216 22 123 456", service: "CrossFit", date: "2025-07-10", time: "18:00", duration: "60 min", amount: 55, status: "confirmed", paymentStatus: "paid" },
  { id: "R-002", client: "Sana M.", email: "sana.m@email.tn", phone: "+216 98 765 432", service: "Yoga", date: "2025-07-10", time: "09:00", duration: "45 min", amount: 35, status: "confirmed", paymentStatus: "paid" },
  { id: "R-003", client: "Ahmed T.", email: "ahmed.t@email.tn", phone: "+216 55 234 567", service: "Boxing", date: "2025-07-11", time: "17:00", duration: "90 min", amount: 65, status: "pending", paymentStatus: "pending" },
  { id: "R-004", client: "Rim K.", email: "rim.k@email.tn", phone: "+216 24 876 543", service: "Swimming", date: "2025-07-11", time: "10:00", duration: "30 min", amount: 40, status: "cancelled", paymentStatus: "refunded" },
  { id: "R-005", client: "Youssef A.", email: "youssef.a@email.tn", phone: "+216 29 345 678", service: "Gym Session", date: "2025-07-12", time: "07:00", duration: "120 min", amount: 25, status: "confirmed", paymentStatus: "paid" },
  { id: "R-006", client: "Nour B.", email: "nour.b@email.tn", phone: "+216 52 987 654", service: "Spinning", date: "2025-07-12", time: "19:00", duration: "45 min", amount: 45, status: "pending", paymentStatus: "pending" },
  { id: "R-007", client: "Fatma L.", email: "fatma.l@email.tn", phone: "+216 26 456 789", service: "Pilates", date: "2025-07-13", time: "08:00", duration: "60 min", amount: 50, status: "confirmed", paymentStatus: "paid" },
  { id: "R-008", client: "Mohamed S.", email: "mohamed.s@email.tn", phone: "+216 99 234 876", service: "Personal Training", date: "2025-07-13", time: "16:00", duration: "60 min", amount: 80, status: "confirmed", paymentStatus: "paid" },
  { id: "R-009", client: "Leila H.", email: "leila.h@email.tn", phone: "+216 54 765 432", service: "Zumba", date: "2025-07-14", time: "18:30", duration: "45 min", amount: 35, status: "pending", paymentStatus: "pending" },
  { id: "R-010", client: "Sofiane K.", email: "sofiane.k@email.tn", phone: "+216 21 654 321", service: "CrossFit", date: "2025-07-14", time: "06:00", duration: "60 min", amount: 55, status: "confirmed", paymentStatus: "paid" },
  { id: "R-011", client: "Mariem T.", email: "mariem.t@email.tn", phone: "+216 97 345 234", service: "Swimming", date: "2025-07-15", time: "11:00", duration: "30 min", amount: 40, status: "cancelled", paymentStatus: "refunded" },
  { id: "R-012", client: "Rami B.", email: "rami.b@email.tn", phone: "+216 23 876 987", service: "Boxing", date: "2025-07-15", time: "20:00", duration: "90 min", amount: 65, status: "confirmed", paymentStatus: "paid" },
];

const statusConfig = {
  confirmed: {
    bg: "rgba(34,197,94,0.1)",
    color: "#22C55E",
    border: "rgba(34,197,94,0.3)",
    icon: <CheckCircle2 size={12} />,
  },
  pending: {
    bg: "rgba(250,204,21,0.1)",
    color: "#FACC15",
    border: "rgba(250,204,21,0.3)",
    icon: <AlertCircle size={12} />,
  },
  cancelled: {
    bg: "rgba(227,0,15,0.08)",
    color: "#E3000F",
    border: "rgba(227,0,15,0.2)",
    icon: <XCircle size={12} />,
  },
};

const paymentConfig = {
  paid: { bg: "rgba(34,197,94,0.1)", color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  pending: { bg: "rgba(250,204,21,0.1)", color: "#FACC15", border: "rgba(250,204,21,0.3)" },
  refunded: { bg: "rgba(160,160,160,0.1)", color: "#A0A0A0", border: "#2E2E2E" },
};

export function Reservations() {
  const { colors, isDark } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReservation, setSelectedReservation] = useState(null);

  const filteredReservations = allReservations.filter((r) => {
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    const matchesSearch =
      searchTerm === "" ||
      r.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.service.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: allReservations.length,
    confirmed: allReservations.filter((r) => r.status === "confirmed").length,
    pending: allReservations.filter((r) => r.status === "pending").length,
    cancelled: allReservations.filter((r) => r.status === "cancelled").length,
  };

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img
          src={RESERVATIONS_BG}
          alt=""
          className="w-full h-full object-cover"
          style={{
            filter: isDark
              ? "brightness(0.18) saturate(0.6)"
              : "brightness(0.5) saturate(0.85)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? "rgba(10,10,10,0.6)"
              : "rgba(240,242,245,0.55)",
          }}
        />
      </div>

      <Sidebar role="owner" />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Top bar */}
        <header
          className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{
            background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)",
            borderColor: colors.border,
            backdropFilter: "blur(12px)",
          }}
        >
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Reservations</h1>
            <p className="text-sm" style={{ color: colors.textMuted }}>Manage all gym bookings and sessions</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="relative w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}
              onClick={() => setNotifOpen(!notifOpen)}
            >
              <Bell size={16} style={{ color: "#A0A0A0" }} />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: "#E3000F" }} />
            </button>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer"
              style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: "#E3000F" }}
              >
                K
              </div>
              <span className="text-sm text-white hidden md:block">Karim B.</span>
              <ChevronDown size={14} style={{ color: "#A0A0A0" }} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Bookings", value: stats.total, color: "#E3000F", icon: <Calendar size={20} /> },
              { label: "Confirmed", value: stats.confirmed, color: "#22C55E", icon: <CheckCircle2 size={20} /> },
              { label: "Pending", value: stats.pending, color: "#FACC15", icon: <AlertCircle size={20} /> },
              { label: "Cancelled", value: stats.cancelled, color: "#E3000F", icon: <XCircle size={20} /> },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-5 rounded-xl"
                style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm" style={{ color: "#A0A0A0" }}>{stat.label}</span>
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: `${stat.color}15`, color: stat.color }}
                  >
                    {stat.icon}
                  </div>
                </div>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Filters and Search */}
          <div className="p-5 rounded-xl" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {["all", "confirmed", "pending", "cancelled"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize"
                    style={{
                      background: statusFilter === status ? "rgba(227,0,15,0.15)" : "transparent",
                      color: statusFilter === status ? "#E3000F" : "#A0A0A0",
                      border: `1px solid ${statusFilter === status ? "rgba(227,0,15,0.3)" : "#2E2E2E"}`,
                    }}
                  >
                    {status} {status !== "all" && `(${stats[status]})`}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: "#A0A0A0" }}
                  />
                  <input
                    type="text"
                    placeholder="Search by client, ID, service..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
                    style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#FFFFFF" }}
                  />
                </div>
                <button
                  className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:opacity-80"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
                >
                  <Download size={16} />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Reservations Table */}
          <div className="rounded-xl overflow-hidden" style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid #2E2E2E", background: "#0A0A0A" }}>
                    {["Booking ID", "Client", "Service", "Date & Time", "Duration", "Amount", "Status", "Payment", "Actions"].map((h) => (
                      <th key={h} className="px-5 py-4 text-left text-xs font-medium" style={{ color: "#A0A0A0" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredReservations.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-12">
                        <div className="text-sm" style={{ color: "#A0A0A0" }}>No reservations found</div>
                      </td>
                    </tr>
                  ) : (
                    filteredReservations.map((r, i) => (
                      <tr
                        key={r.id}
                        style={{
                          background: i % 2 === 0 ? "transparent" : "#0F0F0F",
                          borderBottom: "1px solid #2E2E2E",
                        }}
                      >
                        <td className="px-5 py-4">
                          <span className="text-xs font-mono" style={{ color: "#A0A0A0" }}>{r.id}</span>
                        </td>
                        <td className="px-5 py-4">
                          <div>
                            <div className="text-sm text-white font-medium">{r.client}</div>
                            <div className="text-xs" style={{ color: "#A0A0A0" }}>{r.email}</div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm text-white">{r.service}</span>
                        </td>
                        <td className="px-5 py-4">
                          <div>
                            <div className="text-sm text-white flex items-center gap-1">
                              <Calendar size={12} style={{ color: "#A0A0A0" }} />
                              {r.date}
                            </div>
                            <div className="text-xs flex items-center gap-1 mt-0.5" style={{ color: "#A0A0A0" }}>
                              <Clock size={12} />
                              {r.time}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-xs" style={{ color: "#A0A0A0" }}>{r.duration}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm text-white font-medium">{r.amount} DT</span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                            style={{
                              background: statusConfig[r.status].bg,
                              color: statusConfig[r.status].color,
                              border: `1px solid ${statusConfig[r.status].border}`,
                            }}
                          >
                            {statusConfig[r.status].icon}
                            {r.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium capitalize"
                            style={{
                              background: paymentConfig[r.paymentStatus].bg,
                              color: paymentConfig[r.paymentStatus].color,
                              border: `1px solid ${paymentConfig[r.paymentStatus].border}`,
                            }}
                          >
                            {r.paymentStatus}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedReservation(r)}
                              className="p-1.5 rounded-lg transition-all hover:opacity-80"
                              style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}
                              title="View Details"
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              className="p-1.5 rounded-lg transition-all"
                              style={{ background: "rgba(160,160,160,0.1)", color: "#A0A0A0" }}
                              title="Contact Client"
                            >
                              <Mail size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <div className="text-sm" style={{ color: "#A0A0A0" }}>
              Showing {filteredReservations.length} of {allReservations.length} reservations
            </div>
            <div className="flex gap-2">
              {["Previous", "1", "2", "Next"].map((label) => (
                <button
                  key={label}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: label === "1" ? "rgba(227,0,15,0.15)" : "#1A1A1A",
                    color: label === "1" ? "#E3000F" : "#A0A0A0",
                    border: `1px solid ${label === "1" ? "rgba(227,0,15,0.3)" : "#2E2E2E"}`,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Details Modal */}
      {selectedReservation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.8)" }}
          onClick={() => setSelectedReservation(null)}
        >
          <div
            className="w-full max-w-2xl rounded-xl p-6"
            style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Booking Details</h2>
                <p className="text-sm" style={{ color: "#A0A0A0" }}>{selectedReservation.id}</p>
              </div>
              <button
                onClick={() => setSelectedReservation(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}
              >
                <XCircle size={18} />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {[
                  { label: "Client Name", value: selectedReservation.client },
                  { label: "Email", value: selectedReservation.email },
                  { label: "Phone", value: selectedReservation.phone },
                  { label: "Service", value: selectedReservation.service },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-xs mb-1" style={{ color: "#A0A0A0" }}>{label}</div>
                    <div className="text-white font-medium text-sm">{value}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                {[
                  { label: "Date", value: selectedReservation.date },
                  { label: "Time", value: selectedReservation.time },
                  { label: "Duration", value: selectedReservation.duration },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-xs mb-1" style={{ color: "#A0A0A0" }}>{label}</div>
                    <div className="text-white font-medium">{value}</div>
                  </div>
                ))}
                <div>
                  <div className="text-xs mb-1" style={{ color: "#A0A0A0" }}>Amount</div>
                  <div className="text-white font-bold text-lg">{selectedReservation.amount} DT</div>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-6 pt-6" style={{ borderTop: "1px solid #2E2E2E" }}>
              <div className="flex-1">
                <div className="text-xs mb-1" style={{ color: "#A0A0A0" }}>Booking Status</div>
                <span
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium capitalize"
                  style={{
                    background: statusConfig[selectedReservation.status].bg,
                    color: statusConfig[selectedReservation.status].color,
                    border: `1px solid ${statusConfig[selectedReservation.status].border}`,
                  }}
                >
                  {statusConfig[selectedReservation.status].icon}
                  {selectedReservation.status}
                </span>
              </div>
              <div className="flex-1">
                <div className="text-xs mb-1" style={{ color: "#A0A0A0" }}>Payment Status</div>
                <span
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium capitalize"
                  style={{
                    background: paymentConfig[selectedReservation.paymentStatus].bg,
                    color: paymentConfig[selectedReservation.paymentStatus].color,
                    border: `1px solid ${paymentConfig[selectedReservation.paymentStatus].border}`,
                  }}
                >
                  {selectedReservation.paymentStatus}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              {selectedReservation.status === "pending" && (
                <>
                  <button
                    className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all hover:opacity-80"
                    style={{ background: "rgba(34,197,94,0.15)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.3)" }}
                  >
                    <CheckCircle2 size={16} className="inline mr-2" />
                    Confirm Booking
                  </button>
                  <button
                    className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all hover:opacity-80"
                    style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
                  >
                    <XCircle size={16} className="inline mr-2" />
                    Cancel Booking
                  </button>
                </>
              )}
              <button
                className="px-4 py-2.5 rounded-lg text-sm font-medium transition-all hover:opacity-80"
                style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
              >
                <Mail size={16} className="inline mr-2" />
                Contact Client
              </button>
            </div>
          </div>
        </div>
      )}

      <AIChat />
    </div>
  );
}