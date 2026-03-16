import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, X, Clock, Users, Loader, CalendarDays, ChevronDown, ChevronUp } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import { AIChat } from "../components/AIChat";
import { useTheme } from "../contexts/ThemeContext";
import { gymsAPI } from "../services/api";

const SERVICES_BG = "https://images.unsplash.com/photo-1770513649465-2c60c8039806?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjB3ZWlnaHRzJTIwZXF1aXBtZW50JTIwZGFyayUyMG1vb2R5fGVufDF8fHx8MTc3MTcwNTkxN3ww&ixlib=rb-4.1.0&q=80&w=1080";
const SERVICE_TYPES = ["CLASS", "PERSONAL_TRAINING", "MEMBERSHIP", "EQUIPMENT_RENTAL"];
const TIME_OPTIONS = [
  "06:00","06:30","07:00","07:30","08:00","08:30","09:00","09:30",
  "10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30",
  "14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30",
  "18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00",
];

export function Services() {
  const { colors, isDark } = useTheme();
  const [services, setServices] = useState([]);
  const [gymId, setGymId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [form, setForm] = useState({ name: "", type: "CLASS", price: "", duration: "", maxParticipants: "", isActive: true });

  const [slotsService, setSlotsService] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [savingSlot, setSavingSlot] = useState(false);
  const [slotForm, setSlotForm] = useState({ date: "", startTime: "09:00", endTime: "10:00", availableSpots: "" });

  useEffect(() => { fetchGymAndServices(); }, []);

  const fetchGymAndServices = async () => {
    try {
      setLoading(true);
      const gymRes = await gymsAPI.getMyGym();
      const gym = gymRes.gym || gymRes;
      setGymId(gym._id);
      const gymDetail = await gymsAPI.getGymById(gym._id);
      setServices(gymDetail.services || []);
    } catch (err) {
      setError("Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingService(null);
    setForm({ name: "", type: "CLASS", price: "", duration: "", maxParticipants: "", isActive: true });
    setShowModal(true);
  };

  const openEdit = (s) => {
    setEditingService(s);
    setForm({ name: s.name, type: s.type, price: String(s.price), duration: String(s.duration), maxParticipants: String(s.maxParticipants), isActive: s.isActive });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = { name: form.name, type: form.type, price: Number(form.price), duration: Number(form.duration), maxParticipants: Number(form.maxParticipants), isActive: form.isActive };
      if (editingService) {
        await gymsAPI.updateService(gymId, editingService._id, payload);
      } else {
        await gymsAPI.addService(gymId, payload);
      }
      await fetchGymAndServices();
      setShowModal(false);
    } catch (err) {
      alert("Failed to save service.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (serviceId) => {
    try {
      await gymsAPI.deleteService(gymId, serviceId);
      await fetchGymAndServices();
      setDeleteConfirm(null);
      if (slotsService?._id === serviceId) setSlotsService(null);
    } catch (err) {
      alert("Failed to delete service.");
    }
  };

  const openSlots = async (service) => {
    if (slotsService?._id === service._id) { setSlotsService(null); return; }
    setSlotsService(service);
    setLoadingSlots(true);
    try {
      const res = await gymsAPI.getTimeSlots(gymId, service._id);
      setSlots(res.timeSlots || []);
    } catch (err) {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const openAddSlot = () => {
    const today = new Date().toISOString().split("T")[0];
    setSlotForm({ date: today, startTime: "09:00", endTime: "10:00", availableSpots: String(slotsService?.maxParticipants || 10) });
    setShowSlotModal(true);
  };

  const handleSaveSlot = async () => {
    if (!slotForm.date || !slotForm.startTime || !slotForm.endTime || !slotForm.availableSpots) {
      alert("Please fill all slot fields"); return;
    }
    try {
      setSavingSlot(true);
      await gymsAPI.addTimeSlot(gymId, slotsService._id, {
        date: slotForm.date,
        startTime: slotForm.startTime,
        endTime: slotForm.endTime,
        availableSpots: Number(slotForm.availableSpots),
      });
      const res = await gymsAPI.getTimeSlots(gymId, slotsService._id);
      setSlots(res.slots || res || []);
      setShowSlotModal(false);
    } catch (err) {
      alert("Failed to add slot.");
    } finally {
      setSavingSlot(false);
    }
  };

  const cardStyle = { background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` };
  const inputStyle = { background: isDark ? "#0A0A0A" : "#F0F2F5", border: `1px solid ${colors.border}`, color: colors.text };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: colors.bg }}>
      <Loader size={32} className="animate-spin" style={{ color: "#E3000F" }} />
    </div>
  );

  if (error) return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: colors.bg }}>
      <p style={{ color: "#E3000F" }}>{error}</p>
    </div>
  );

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img src={SERVICES_BG} alt="" className="w-full h-full object-cover"
          style={{ filter: isDark ? "brightness(0.18) saturate(0.6)" : "brightness(0.5) saturate(0.85)" }} />
        <div className="absolute inset-0" style={{ background: isDark ? "rgba(10,10,10,0.65)" : "rgba(240,242,245,0.55)" }} />
      </div>

      <Sidebar role="owner" />

      <div className="flex-1 flex flex-col relative z-10">
        <header className="flex items-center justify-between px-6 py-4 border-b"
          style={{ background: isDark ? "rgba(10,10,10,0.9)" : "rgba(255,255,255,0.92)", borderColor: colors.border, backdropFilter: "blur(12px)" }}>
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>Services Management</h1>
            <p className="text-sm" style={{ color: colors.textMuted }}>Manage services and available time slots</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium" style={{ background: "#E3000F" }}>
            <Plus size={16} /> Add Service
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-3">
          {services.length === 0 ? (
            <div className="text-center py-16 rounded-xl" style={cardStyle}>
              <p className="text-sm" style={{ color: colors.textMuted }}>No services yet. Add your first service!</p>
            </div>
          ) : services.map((service) => (
            <div key={service._id}>
              <div className="rounded-xl overflow-hidden" style={cardStyle}>
                <div className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-semibold text-sm" style={{ color: colors.text }}>{service.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: isDark ? "rgba(160,160,160,0.1)" : "rgba(0,0,0,0.05)", color: colors.textMuted, border: `1px solid ${colors.border}` }}>
                        {service.type}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ background: service.isActive ? "rgba(34,197,94,0.1)" : "rgba(160,160,160,0.1)", color: service.isActive ? "#22C55E" : colors.textMuted, border: `1px solid ${service.isActive ? "rgba(34,197,94,0.3)" : colors.border}` }}>
                        {service.isActive ? "active" : "inactive"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 text-xs" style={{ color: colors.textMuted }}>
                      <span className="flex items-center gap-1"><Clock size={11} />{service.duration} min</span>
                      <span className="flex items-center gap-1"><Users size={11} />{service.maxParticipants} spots</span>
                      <span className="font-semibold" style={{ color: colors.text }}>{service.price} DT</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => openSlots(service)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                      style={{ background: slotsService?._id === service._id ? "rgba(227,0,15,0.15)" : "rgba(227,0,15,0.08)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      <CalendarDays size={13} /> Slots
                      {slotsService?._id === service._id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                    <button onClick={() => openEdit(service)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}>
                      <Pencil size={13} />
                    </button>
                    <button onClick={() => setDeleteConfirm(service._id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)", color: colors.textMuted, border: `1px solid ${colors.border}` }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Slots Panel */}
                {slotsService?._id === service._id && (
                  <div className="border-t px-5 py-4" style={{ borderColor: colors.border, background: isDark ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.02)" }}>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold" style={{ color: colors.text }}>
                        Time Slots <span className="ml-1 text-xs font-normal" style={{ color: colors.textMuted }}>({slots.length})</span>
                      </h4>
                      <button onClick={openAddSlot} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white" style={{ background: "#E3000F" }}>
                        <Plus size={12} /> Add Slot
                      </button>
                    </div>
                    {loadingSlots ? (
                      <div className="flex justify-center py-4"><Loader size={20} className="animate-spin" style={{ color: "#E3000F" }} /></div>
                    ) : slots.length === 0 ? (
                      <div className="text-center py-6 rounded-lg" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)", border: `1px dashed ${colors.border}` }}>
                        <CalendarDays size={24} className="mx-auto mb-2 opacity-30" style={{ color: colors.textMuted }} />
                        <p className="text-xs" style={{ color: colors.textMuted }}>No slots yet — add your first time slot</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                        {slots.map(slot => {
                          const spotsLeft = slot.availableSpots - (slot.bookedSpots || 0);
                          const isFull = spotsLeft <= 0;
                          return (
                            <div key={slot._id} className="p-3 rounded-lg text-xs"
                              style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)", border: `1px solid ${isFull ? "rgba(227,0,15,0.3)" : colors.border}` }}>
                              <div className="font-semibold mb-1" style={{ color: colors.text }}>
                                {new Date(slot.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                              </div>
                              <div style={{ color: colors.textMuted }}>{slot.startTime} – {slot.endTime}</div>
                              <div className="mt-1.5 flex items-center justify-between">
                                <span style={{ color: isFull ? "#E3000F" : "#22C55E" }}>{isFull ? "Full" : `${spotsLeft} left`}</span>
                                <span style={{ color: colors.textMuted }}>{slot.bookedSpots || 0}/{slot.availableSpots}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </main>
      </div>

      {/* Service Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.8)" }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg" style={{ color: colors.text }}>{editingService ? "Edit Service" : "Add New Service"}</h3>
              <button onClick={() => setShowModal(false)} style={{ color: colors.textMuted }}><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Service Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. CrossFit HIIT" className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Service Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle}>
                  {SERVICE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Price (DT)</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="55" className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Duration (min)</label>
                  <input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="60" className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Max Participants</label>
                <input type="number" value={form.maxParticipants} onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
                  placeholder="20" className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Status</label>
                <div className="flex gap-2">
                  {[{ label: "Active", value: true }, { label: "Inactive", value: false }].map(s => (
                    <button key={s.label} onClick={() => setForm({ ...form, isActive: s.value })}
                      className="flex-1 py-2.5 rounded-xl text-sm font-medium"
                      style={{ background: form.isActive === s.value ? "rgba(227,0,15,0.15)" : "transparent", border: `1px solid ${form.isActive === s.value ? "#E3000F" : colors.border}`, color: form.isActive === s.value ? "#E3000F" : colors.textMuted }}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{ border: `1px solid ${colors.border}`, color: colors.textMuted, background: "transparent" }}>Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: "#E3000F", opacity: saving ? 0.7 : 1 }}>
                {saving && <Loader size={14} className="animate-spin" />}
                {editingService ? "Save Changes" : "Add Service"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Slot Modal */}
      {showSlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.8)" }}>
          <div className="w-full max-w-sm rounded-2xl p-6" style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-lg" style={{ color: colors.text }}>Add Time Slot</h3>
                <p className="text-xs mt-0.5" style={{ color: colors.textMuted }}>{slotsService?.name}</p>
              </div>
              <button onClick={() => setShowSlotModal(false)} style={{ color: colors.textMuted }}><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Date</label>
                <input type="date" value={slotForm.date} onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })}
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Start Time</label>
                  <select value={slotForm.startTime} onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                    className="w-full rounded-xl px-3 py-3 text-sm outline-none" style={inputStyle}>
                    {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>End Time</label>
                  <select value={slotForm.endTime} onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                    className="w-full rounded-xl px-3 py-3 text-sm outline-none" style={inputStyle}>
                    {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text }}>Available Spots</label>
                <input type="number" value={slotForm.availableSpots} onChange={(e) => setSlotForm({ ...slotForm, availableSpots: e.target.value })}
                  placeholder="10" className="w-full rounded-xl px-4 py-3 text-sm outline-none" style={inputStyle} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowSlotModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium"
                style={{ border: `1px solid ${colors.border}`, color: colors.textMuted, background: "transparent" }}>Cancel</button>
              <button onClick={handleSaveSlot} disabled={savingSlot}
                className="flex-1 py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: "#E3000F", opacity: savingSlot ? 0.7 : 1 }}>
                {savingSlot && <Loader size={14} className="animate-spin" />}
                Add Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.8)" }}>
          <div className="w-full max-w-sm rounded-2xl p-6" style={{ background: isDark ? "#1A1A1A" : "#FFFFFF", border: `1px solid ${colors.border}` }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(227,0,15,0.1)" }}>
              <Trash2 size={22} style={{ color: "#E3000F" }} />
            </div>
            <h3 className="font-bold text-center mb-2" style={{ color: colors.text }}>Delete Service?</h3>
            <p className="text-sm text-center mb-6" style={{ color: colors.textMuted }}>This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl text-sm font-medium"
                style={{ border: `1px solid ${colors.border}`, color: colors.textMuted, background: "transparent" }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold"
                style={{ background: "#E3000F" }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <AIChat />
    </div>
  );
}