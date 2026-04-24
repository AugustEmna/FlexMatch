import { useState, useEffect } from "react";
import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react";

const Toast = ({ message, type = "success", onClose, duration = 4000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Allow animation to complete
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle size={18} style={{ color: "#22C55E" }} />,
    error: <XCircle size={18} style={{ color: "#EF4444" }} />,
    warning: <AlertCircle size={18} style={{ color: "#FACC15" }} />,
    info: <Info size={18} style={{ color: "#3B82F6" }} />,
  };

  const bgColors = {
    success: "rgba(34,197,94,0.1)",
    error: "rgba(239,68,68,0.1)",
    warning: "rgba(250,204,21,0.1)",
    info: "rgba(59,130,246,0.1)",
  };

  const borderColors = {
    success: "rgba(34,197,94,0.3)",
    error: "rgba(239,68,68,0.3)",
    warning: "rgba(250,204,21,0.3)",
    info: "rgba(59,130,246,0.3)",
  };

  return (
    <div
      className={`p-3 rounded-xl border shadow-lg transition-all duration-300 ${
        isVisible ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"
      }`}
      style={{
        background: bgColors[type],
        borderColor: borderColors[type],
        backdropFilter: "blur(10px)",
        minWidth: "260px",
        maxWidth: "380px",
      }}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {icons[type]}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium leading-tight" style={{ color: "#0B0F19" }}>
            {message}
          </p>
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors"
          style={{ background: "rgba(255,255,255,0.55)" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.8)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.55)")}
        >
          <X size={12} style={{ color: "#6B7280" }} />
        </button>
      </div>
    </div>
  );
};

export default Toast;