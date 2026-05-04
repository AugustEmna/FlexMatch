import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { XCircle, RefreshCcw, ArrowLeft, AlertCircle } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sidebar } from "../components/layout/Sidebar.jsx";

export function PaymentFailure() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const { colors, isDark } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sidebarOffset = window.innerWidth >= 768 ? (sidebarOpen ? "240px" : "64px") : "0";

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
            
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8"
                 style={{ background: "rgba(239,68,68,0.1)", border: "2px solid #EF4444" }}>
              <XCircle size={48} style={{ color: "#EF4444" }} />
            </div>

            <h1 className="text-3xl font-black mb-3" style={{ color: colors.text }}>Payment Failed</h1>
            <p className="text-sm mb-10" style={{ color: colors.textMuted }}>
              We couldn't process your transaction. This might be due to insufficient funds, an expired card, or a temporary issue with the payment gateway.
            </p>

            <div className="p-4 rounded-xl mb-10 flex items-start gap-3 text-left" 
                 style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <AlertCircle size={18} style={{ color: "#EF4444", marginTop: 2 }} />
              <div>
                <p className="text-xs font-bold" style={{ color: colors.text }}>Common Solutions:</p>
                <ul className="text-[11px] mt-1 space-y-1 list-disc list-inside" style={{ color: colors.textMuted }}>
                  <li>Check your card details and try again</li>
                  <li>Ensure you have sufficient balance</li>
                  <li>Try a different payment method</li>
                  <li>Contact your bank if the issue persists</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={() => bookingId ? navigate(`/client/booking/${bookingId}`) : navigate("/client/location")}
                className="w-full py-4 rounded-2xl text-white text-sm font-bold transition-all flex items-center justify-center gap-2"
                style={{ background: "var(--color-accent)", boxShadow: "0 10px 20px rgba(227,0,15,0.2)" }}>
                <RefreshCcw size={16} /> Try Again
              </button>
              <button 
                onClick={() => navigate("/client/dashboard")}
                className="w-full py-4 rounded-2xl text-sm font-bold transition-all border"
                style={{ borderColor: colors.border, background: "transparent", color: colors.text }}>
                <ArrowLeft size={16} className="inline mr-2" /> Back to Dashboard
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
