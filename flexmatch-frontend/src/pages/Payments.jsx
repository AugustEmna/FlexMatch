import { useState } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import {
  Search,
  ChevronDown,
  Bell,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  Clock,
  Eye,
  Send,
  X,
  Sparkles,
  CreditCard,
} from "lucide-react";
import { AIChat } from "../components/AIChat";
import { useTheme } from "../contexts/ThemeContext";

const PAYMENTS_BG =
  "https://images.unsplash.com/photo-1765163076573-26499e530ec8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjBjYXJkaW8lMjBtYWNoaW5lcyUyMGRhcmslMjBjaW5lbWF0aWN8ZW58MXx8fHwxNzcxNzA1OTE3fDA&ixlib=rb-4.1.0&q=80&w=1080";

const payments = [
  { id: "PMT-1284", client: "Ahmed Ben Ali", service: "Yoga Class", date: "15 Feb 2026", amount: 45, method: "Stripe", status: "paid" },
  { id: "PMT-1283", client: "Sara Trabelsi", service: "CrossFit Session", date: "14 Feb 2026", amount: 60, method: "Cash", status: "pending" },
  { id: "PMT-1282", client: "Mohamed Jemaa", service: "Personal Training", date: "13 Feb 2026", amount: 120, method: "PayPal", status: "overdue" },
  { id: "PMT-1281", client: "Amira Khalil", service: "Yoga Class", date: "13 Feb 2026", amount: 45, method: "Stripe", status: "paid" },
  { id: "PMT-1280", client: "Karim Ben Salem", service: "Boxing Session", date: "12 Feb 2026", amount: 75, method: "Cash", status: "paid" },
  { id: "PMT-1279", client: "Nour Trabelsi", service: "Swimming", date: "12 Feb 2026", amount: 50, method: "Stripe", status: "pending" },
  { id: "PMT-1278", client: "Youssef Ahmed", service: "CrossFit", date: "11 Feb 2026", amount: 60, method: "PayPal", status: "paid" },
  { id: "PMT-1277", client: "Rim Mansouri", service: "Personal Training", date: "10 Feb 2026", amount: 120, method: "Cash", status: "refunded" },
];

const statusConfig = {
  paid: { label: "✓ Paid", bg: "rgba(34,197,94,0.1)", color: "#22C55E", border: "rgba(34,197,94,0.3)" },
  pending: { label: "⏱ Pending", bg: "rgba(234,179,8,0.1)", color: "#EAB308", border: "rgba(234,179,8,0.3)" },
  overdue: { label: "⚠ Overdue", bg: "rgba(227,0,15,0.1)", color: "#E3000F", border: "rgba(227,0,15,0.3)" },
  refunded: { label: "↩ Refunded", bg: "rgba(160,160,160,0.1)", color: "#A0A0A0", border: "#2E2E2E" },
};

export function Payments() {
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState("all");
  const [notifOpen, setNotifOpen] = useState(false);

  const filteredPayments =
    activeTab === "all"
      ? payments
      : payments.filter((p) => p.status === activeTab);

  const cardStyle = {
    background: isDark ? "rgba(26,26,26,0.88)" : "rgba(255,255,255,0.92)",
    border: `1px solid ${colors.border}`,
    backdropFilter: "blur(8px)",
  };

  return (
    <div className="flex min-h-screen relative" style={{ background: colors.bg }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <img
          src={PAYMENTS_BG}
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
            background: isDark
              ? "rgba(10,10,10,0.9)"
              : "rgba(255,255,255,0.92)",
            borderColor: colors.border,
            backdropFilter: "blur(12px)",
          }}
        >
          <div>
            <h1 className="font-bold text-xl" style={{ color: colors.text }}>
              Payments
            </h1>
            <div
              className="flex items-center gap-2 text-sm mt-0.5"
              style={{ color: colors.textMuted }}
            >
              <span>Dashboard</span>
              <ChevronDown size={12} className="rotate-[-90deg]" />
              <span style={{ color: "#E3000F" }}>Payments</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: colors.textMuted }}
              />
              <input
                placeholder="Search payments..."
                className="pl-9 pr-4 py-2 rounded-lg text-sm outline-none w-56"
                style={{
                  background: colors.inputBg,
                  border: `1px solid ${colors.border}`,
                  color: colors.text,
                }}
              />
            </div>
            <button
              className="relative w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
              }}
              onClick={() => setNotifOpen(!notifOpen)}
            >
              <Bell size={16} style={{ color: colors.textMuted }} />
              <div
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ background: "#E3000F" }}
              />
            </button>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer"
              style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ background: "#E3000F" }}
              >
                K
              </div>
              <span
                className="text-sm hidden md:block"
                style={{ color: colors.text }}
              >
                Karim B.
              </span>
              <ChevronDown size={14} style={{ color: colors.textMuted }} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Stats Row */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Total Revenue */}
            <div className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: colors.textMuted }}>
                  Total Revenue
                </span>
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: "rgba(227,0,15,0.1)", color: "#E3000F" }}
                >
                  <DollarSign size={20} />
                </div>
              </div>
              <div
                className="text-2xl font-bold mb-1"
                style={{ color: "#E3000F" }}
              >
                12,450 DT
              </div>
              <div
                className="text-xs flex items-center gap-1"
                style={{ color: "#22C55E" }}
              >
                <TrendingUp size={12} />
                +8.3% this month
              </div>
            </div>

            {/* Pending Payments */}
            <div className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: colors.textMuted }}>
                  Pending Payments
                </span>
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{
                    background: "rgba(234,179,8,0.1)",
                    color: "#EAB308",
                  }}
                >
                  <Clock size={20} />
                </div>
              </div>
              <div
                className="text-2xl font-bold mb-1"
                style={{ color: "#EAB308" }}
              >
                3,200 DT
              </div>
              <div className="text-xs" style={{ color: colors.textMuted }}>
                15 unpaid
              </div>
            </div>

            {/* Completed This Month */}
            <div className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: colors.textMuted }}>
                  Completed This Month
                </span>
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{
                    background: "rgba(34,197,94,0.1)",
                    color: "#22C55E",
                  }}
                >
                  <CheckCircle2 size={20} />
                </div>
              </div>
              <div
                className="text-2xl font-bold mb-1"
                style={{ color: "#22C55E" }}
              >
                9,250 DT
              </div>
              <div className="text-xs" style={{ color: colors.textMuted }}>
                87 transactions
              </div>
            </div>

            {/* Average Transaction */}
            <div className="p-5 rounded-xl" style={cardStyle}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm" style={{ color: colors.textMuted }}>
                  Average Transaction
                </span>
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{
                    background: isDark
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(0,0,0,0.05)",
                    color: colors.text,
                  }}
                >
                  <CreditCard size={20} />
                </div>
              </div>
              <div
                className="text-2xl font-bold mb-1"
                style={{ color: colors.text }}
              >
                142 DT
              </div>
              <div className="text-xs" style={{ color: colors.textMuted }}>
                Per booking
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div
            className="flex items-center gap-6 border-b"
            style={{ borderColor: colors.border }}
          >
            {[
              { key: "all", label: "All" },
              { key: "paid", label: "Paid" },
              { key: "pending", label: "Pending" },
              { key: "overdue", label: "Overdue" },
              { key: "refunded", label: "Refunded" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="relative pb-3 text-sm font-medium transition-all"
                style={{
                  color:
                    activeTab === tab.key ? "#E3000F" : colors.textMuted,
                }}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-0.5"
                    style={{ background: "#E3000F" }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Payments Table */}
            <div className="lg:col-span-2 rounded-xl p-5" style={cardStyle}>
              <h3
                className="font-semibold mb-4"
                style={{ color: colors.text }}
              >
                Payment Transactions
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr
                      style={{ borderBottom: `1px solid ${colors.border}` }}
                    >
                      {[
                        "ID",
                        "Client Name",
                        "Service",
                        "Date",
                        "Amount",
                        "Method",
                        "Status",
                        "Actions",
                      ].map((h) => (
                        <th
                          key={h}
                          className="pb-3 text-left text-xs font-medium"
                          style={{ color: colors.textMuted }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((p, i) => (
                      <tr
                        key={p.id}
                        style={{
                          background:
                            i % 2 === 0
                              ? "transparent"
                              : isDark
                              ? "rgba(255,255,255,0.02)"
                              : "rgba(0,0,0,0.02)",
                        }}
                      >
                        <td
                          className="py-3 pr-3 text-xs"
                          style={{ color: colors.textMuted }}
                        >
                          {p.id}
                        </td>
                        <td
                          className="py-3 pr-3 text-xs font-medium"
                          style={{ color: colors.text }}
                        >
                          {p.client}
                        </td>
                        <td
                          className="py-3 pr-3 text-xs"
                          style={{ color: colors.textMuted }}
                        >
                          {p.service}
                        </td>
                        <td
                          className="py-3 pr-3 text-xs"
                          style={{ color: colors.textMuted }}
                        >
                          {p.date}
                        </td>
                        <td
                          className="py-3 pr-3 text-xs font-semibold"
                          style={{ color: colors.text }}
                        >
                          {p.amount} DT
                        </td>
                        <td
                          className="py-3 pr-3 text-xs"
                          style={{ color: colors.textMuted }}
                        >
                          {p.method}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className="px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{
                              background:
                                statusConfig[p.status].bg,
                              color: statusConfig[p.status].color,
                              border: `1px solid ${statusConfig[p.status].border}`,
                            }}
                          >
                            {statusConfig[p.status].label}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            {p.status === "paid" && (
                              <button
                                className="text-xs px-2 py-1 rounded border hover:scale-105 transition-transform"
                                style={{
                                  color: colors.text,
                                  borderColor: colors.border,
                                }}
                              >
                                <Eye size={12} className="inline mr-1" />
                                Receipt
                              </button>
                            )}
                            {p.status === "pending" && (
                              <>
                                <button
                                  className="text-xs px-2 py-1 rounded hover:scale-105 transition-transform"
                                  style={{
                                    background: "#E3000F",
                                    color: "#FFFFFF",
                                  }}
                                >
                                  Mark Paid
                                </button>
                                <button
                                  className="text-xs px-2 py-1 rounded border hover:scale-105 transition-transform"
                                  style={{
                                    color: "#E3000F",
                                    borderColor: "#E3000F",
                                  }}
                                >
                                  <Send size={12} />
                                </button>
                              </>
                            )}
                            {p.status === "overdue" && (
                              <>
                                <button
                                  className="text-xs px-2 py-1 rounded border hover:scale-105 transition-transform"
                                  style={{
                                    color: "#E3000F",
                                    borderColor: "#E3000F",
                                  }}
                                >
                                  <Send size={12} className="inline mr-1" />
                                  Remind
                                </button>
                                <button
                                  className="text-xs px-2 py-1 rounded border hover:scale-105 transition-transform"
                                  style={{
                                    color: colors.textMuted,
                                    borderColor: colors.border,
                                  }}
                                >
                                  <X size={12} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Sidebar Widgets */}
            <div className="space-y-4">
              {/* Payment Gateway Status */}
              <div className="p-5 rounded-xl" style={cardStyle}>
                <h3
                  className="font-semibold mb-4"
                  style={{ color: colors.text }}
                >
                  Payment Gateway Status
                </h3>
                <div className="space-y-3">
                  {[
                    { name: "Stripe", status: "✓ Connected", color: "#22C55E" },
                    { name: "PayPal", status: "✓ Connected", color: "#22C55E" },
                    { name: "D17", status: "⚠ Pending Setup", color: "#EAB308" },
                  ].map((gw) => (
                    <div
                      key={gw.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ background: gw.color }}
                        />
                        <span className="text-sm" style={{ color: colors.text }}>
                          {gw.name}
                        </span>
                      </div>
                      <span className="text-xs" style={{ color: gw.color }}>
                        {gw.status}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  className="w-full mt-4 py-2 rounded-lg text-sm font-medium"
                  style={{ background: "#E3000F", color: "#FFFFFF" }}
                >
                  Configure Gateways
                </button>
              </div>

              {/* AI Payment Insights */}
              <div className="p-5 rounded-xl" style={cardStyle}>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={16} style={{ color: "#E3000F" }} />
                  <h3
                    className="font-semibold"
                    style={{ color: colors.text }}
                  >
                    ✦ AI Payment Insights
                  </h3>
                </div>
                <div className="space-y-3">
                  <div
                    className="p-3 rounded-lg"
                    style={{
                      background: "rgba(34,197,94,0.08)",
                      border: "1px solid rgba(34,197,94,0.2)",
                    }}
                  >
                    <div
                      className="text-xs font-medium mb-1"
                      style={{ color: "#22C55E" }}
                    >
                      Revenue up 18% this month
                    </div>
                    <div className="text-xs" style={{ color: colors.textMuted }}>
                      Compared to last month's average
                    </div>
                  </div>
                  <div
                    className="p-3 rounded-lg"
                    style={{
                      background: "rgba(227,0,15,0.08)",
                      border: "1px solid rgba(227,0,15,0.2)",
                    }}
                  >
                    <div
                      className="text-xs font-medium mb-1"
                      style={{ color: "#E3000F" }}
                    >
                      3 pending payments due
                    </div>
                    <div className="text-xs" style={{ color: colors.textMuted }}>
                      Send reminders to improve collection
                    </div>
                  </div>
                  <div
                    className="p-3 rounded-lg"
                    style={{
                      background: "rgba(234,179,8,0.08)",
                      border: "1px solid rgba(234,179,8,0.2)",
                    }}
                  >
                    <div
                      className="text-xs font-medium mb-1"
                      style={{ color: "#EAB308" }}
                    >
                      Peak payment day: Friday
                    </div>
                    <div className="text-xs" style={{ color: colors.textMuted }}>
                      AI-detected from your payment history
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <AIChat />
    </div>
  );
}