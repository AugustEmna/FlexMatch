import { useState } from "react";
import { Plus, Pencil, Trash2, X, Clock, Users, DollarSign } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import { AIChat } from "../components/AIChat";
import { useTheme } from "../contexts/ThemeContext";

const SERVICES_BG =
  "https://images.unsplash.com/photo-1770513649465-2c60c8039806?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjB3ZWlnaHRzJTIwZXF1aXBtZW50JTIwZGFyayUyMG1vb2R5fGVufDF8fHx8MTc3MTcwNTkxN3ww&ixlib=rb-4.1.0&q=80&w=1080";

const initialServices = [
  { id: "S-001", name: "CrossFit HIIT", type: "Group", price: 55, duration: 60, maxParticipants: 20, status: "active" },
  { id: "S-002", name: "Yoga Flow", type: "Group", price: 35, duration: 45, maxParticipants: 15, status: "active" },
  { id: "S-003", name: "Boxing Training", type: "1-on-1", price: 80, duration: 60, maxParticipants: 1, status: "active" },
  { id: "S-004", name: "Swimming Session", type: "Open", price: 40, duration: 90, maxParticipants: 30, status: "active" },
  { id: "S-005", name: "Personal Training", type: "1-on-1", price: 120, duration: 60, maxParticipants: 1, status: "active" },
  { id: "S-006", name: "Spinning Class", type: "Group", price: 45, duration: 45, maxParticipants: 25, status: "inactive" },
  { id: "S-007", name: "Pilates", type: "Group", price: 40, duration: 50, maxParticipants: 12, status: "active" },
];

const serviceTypes = ["Group", "1-on-1", "Open", "Workshop"];

export function Services() {
  const { colors, isDark } = useTheme();
  const [services, setServices] = useState(initialServices);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [form, setForm] = useState({
    name: "",
    type: "Group",
    price: "",
    duration: "",
    maxParticipants: "",
    status: "active",
  });

  const openAdd = () => {
    setEditingService(null);
    setForm({ name: "", type: "Group", price: "", duration: "", maxParticipants: "", status: "active" });
    setShowModal(true);
  };

  const openEdit = (s) => {
    setEditingService(s);
    setForm({
      name: s.name,
      type: s.type,
      price: String(s.price),
      duration: String(s.duration),
      maxParticipants: String(s.maxParticipants),
      status: s.status,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingService) {
      setServices((prev) =>
        prev.map((s) =>
          s.id === editingService.id
            ? { ...s, ...form, price: +form.price, duration: +form.duration, maxParticipants: +form.maxParticipants }
            : s
        )
      );
    } else {
      const newService = {
        id: `S-${String(services.length + 1).padStart(3, "0")}`,
        name: form.name,
        type: form.type,
        price: +form.price,
        duration: +form.duration,
        maxParticipants: +form.maxParticipants,
        status: form.status,
      };
      setServices((prev) => [...prev, newService]);
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
    setDeleteConfirm(null);
  };

  const cardStyle = {
    background: isDark ? "#1A1A1A" : "#FFFFFF",
    border: `1px solid ${colors.border}`,
  };

  const InputField = ({ label, value, onChange, type = "text", placeholder }) => (
    <div>
      <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
        style={{
          background: isDark ? "#0A0A0A" : "#F0F2F5",
          border: `1px solid ${colors.border}`,
          color: colors.text,
        }}
        onFocus={(e) => (e.target.style.borderColor = "#E3000F")}
        onBlur={(e) => (e.target.style.borderColor = colors.border)}
      />
    </div>
  );

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      {/* Background image */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img
          src={SERVICES_BG}
          alt=""
          className="w-full h-full object-cover"
          style={{
            filter: isDark ? "brightness(0.18) saturate(0.6)" : "brightness(0.5) saturate(0.85)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isDark ? "rgba(10,10,10,0.65)" : "rgba(240,242,245,0.55)",
          }}
        />
      </div>

      <Sidebar role="owner" />

      <div className="flex-1 flex flex-col relative z-10">
        {/* Header */}
        <header
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{
            background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)",
            borderColor: colors.border,
            backdropFilter: "blur(12px)",
          }}
        >
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Services Management</h1>
            <p className="text-sm" style={{ color: colors.textMuted }}>Manage your gym's services and classes</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium transition-all duration-200"
            style={{ background: "#E3000F", boxShadow: "0 0 15px rgba(227,0,15,0.3)" }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
          >
            <Plus size={16} />
            Add Service
          </button>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Services", value: services.length.toString(), icon: <DollarSign size={18} /> },
              { label: "Active", value: services.filter((s) => s.status === "active").length.toString(), icon: <Users size={18} /> },
              {
                label: "Avg Price",
                value: `${Math.round(services.reduce((a, s) => a + s.price, 0) / services.length)} DT`,
                icon: <DollarSign size={18} />,
              },
              {
                label: "Avg Duration",
                value: `${Math.round(services.reduce((a, s) => a + s.duration, 0) / services.length)} min`,
                icon: <Clock size={18} />,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-xl flex items-center gap-3"
                style={{ ...cardStyle, backdropFilter: "blur(8px)" }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}
                >
                  {stat.icon}
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: colors.text }}>{stat.value}</div>
                  <div className="text-xs" style={{ color: colors.textMuted }}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="rounded-xl overflow-hidden" style={cardStyle}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr
                    style={{
                      background: isDark ? "#222222" : "#F8F9FB",
                      borderBottom: `1px solid ${colors.border}`,
                    }}
                  >
                    {["Service Name", "Type", "Price", "Duration", "Max Participants", "Status", "Actions"].map((h) => (
                      <th key={h} className="px-5 py-3.5 text-left text-xs font-medium" style={{ color: colors.textMuted }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {services.map((service, i) => (
                    <tr
                      key={service.id}
                      style={{
                        background: i % 2 === 0 ? "transparent" : isDark ? "#222222" : "#F8F9FB",
                        borderBottom: `1px solid ${colors.border}`,
                      }}
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium text-sm" style={{ color: colors.text }}>{service.name}</div>
                        <div className="text-xs mt-0.5" style={{ color: colors.textMuted }}>{service.id}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className="px-2.5 py-1 rounded-full text-xs"
                          style={{
                            background: isDark ? "rgba(160,160,160,0.1)" : "rgba(0,0,0,0.05)",
                            color: colors.textMuted,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          {service.type}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-sm" style={{ color: colors.text }}>
                        {service.price} DT
                      </td>
                      <td className="px-5 py-4 text-sm" style={{ color: colors.textMuted }}>
                        <div className="flex items-center gap-1">
                          <Clock size={13} />
                          {service.duration} min
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm" style={{ color: colors.textMuted }}>
                        <div className="flex items-center gap-1">
                          <Users size={13} />
                          {service.maxParticipants === 1 ? "1 (Private)" : service.maxParticipants}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-medium"
                          style={{
                            background: service.status === "active" ? "rgba(34,197,94,0.1)" : "rgba(160,160,160,0.1)",
                            color: service.status === "active" ? "#22C55E" : colors.textMuted,
                            border: `1px solid ${service.status === "active" ? "rgba(34,197,94,0.3)" : colors.border}`,
                          }}
                        >
                          {service.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(service)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                            style={{
                              background: "rgba(227,0,15,0.1)",
                              color: "#E3000F",
                              border: "1px solid rgba(227,0,15,0.2)",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(227,0,15,0.2)")}
                            onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(227,0,15,0.1)")}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(service.id)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                            style={{
                              background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
                              color: colors.textMuted,
                              border: `1px solid ${colors.border}`,
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "rgba(227,0,15,0.1)";
                              e.currentTarget.style.color = "#E3000F";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";
                              e.currentTarget.style.color = colors.textMuted;
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.8)" }}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6"
            style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg" style={{ color: colors.text }}>
                {editingService ? "Edit Service" : "Add New Service"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ color: colors.textMuted }}
                onMouseEnter={(e) => (e.currentTarget.style.color = colors.text)}
                onMouseLeave={(e) => (e.currentTarget.style.color = colors.textMuted)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <InputField
                label="Service Name"
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
                placeholder="e.g. CrossFit HIIT"
              />
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Service Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none"
                  style={{
                    background: isDark ? "#0A0A0A" : "#F0F2F5",
                    border: `1px solid ${colors.border}`,
                    color: colors.text,
                  }}
                >
                  {serviceTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <InputField label="Price (DT)" value={form.price} onChange={(v) => setForm({ ...form, price: v })} type="number" placeholder="55" />
                <InputField label="Duration (min)" value={form.duration} onChange={(v) => setForm({ ...form, duration: v })} type="number" placeholder="60" />
              </div>
              <InputField
                label="Max Participants"
                value={form.maxParticipants}
                onChange={(v) => setForm({ ...form, maxParticipants: v })}
                type="number"
                placeholder="20"
              />
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Status</label>
                <div className="flex gap-2">
                  {["active", "inactive"].map((s) => (
                    <button
                      key={s}
                      onClick={() => setForm({ ...form, status: s })}
                      className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
                      style={{
                        background: form.status === s ? "rgba(227,0,15,0.15)" : "transparent",
                        border: `1px solid ${form.status === s ? "#E3000F" : colors.border}`,
                        color: form.status === s ? "#E3000F" : colors.textMuted,
                      }}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 rounded-xl text-sm font-medium transition-all"
                style={{ border: `1px solid ${colors.border}`, color: colors.textMuted, background: "transparent" }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-3 rounded-xl text-white text-sm font-semibold transition-all"
                style={{ background: "#E3000F" }}
              >
                {editingService ? "Save Changes" : "Add Service"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.8)" }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6"
            style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: "rgba(227,0,15,0.1)" }}
            >
              <Trash2 size={22} style={{ color: "#E3000F" }} />
            </div>
            <h3 className="font-bold text-center mb-2" style={{ color: colors.text }}>Delete Service?</h3>
            <p className="text-sm text-center mb-6" style={{ color: colors.textMuted }}>This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium"
                style={{ border: `1px solid ${colors.border}`, color: colors.textMuted, background: "transparent" }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold"
                style={{ background: "#E3000F" }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <AIChat />
    </div>
  );
}