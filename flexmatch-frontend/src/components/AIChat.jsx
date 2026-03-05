import { useState, useEffect, useRef } from "react";
import { Sparkles, X, Send } from "lucide-react";
import { aiAPI } from "../services/api.js";

export function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I can help you find the best time to book your session. What are you looking for?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setIsClient(user?.role === "CLIENT");
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMessage }]);
    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const response = await aiAPI.chat(userMessage, user?._id);

      setMessages(prev => [...prev, {
        role: "ai",
        text: response.data.response,
        action: response.data.action
      }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        role: "ai",
        text: "Sorry, I encountered an error. Please check the console for details."
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Only render for CLIENT users
  if (!isClient) return null;

  return (
    <>
      <button onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center transition-all"
        style={{ background: "#E3000F", boxShadow: "0 0 24px rgba(227,0,15,0.5)" }}>
        {open ? <X size={22} color="white" /> : <Sparkles size={22} color="white" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 rounded-2xl overflow-hidden"
          style={{ background: "#1A1A1A", border: "1px solid #2E2E2E", boxShadow: "0 0 40px rgba(0,0,0,0.5)" }}>
          <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: "1px solid #2E2E2E" }}>
            <Sparkles size={16} style={{ color: "#E3000F" }} />
            <span className="text-white font-semibold text-sm">AI Assistant</span>
          </div>
          <div className="p-4 space-y-3 h-60 overflow-y-auto">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className="px-3 py-2 rounded-xl text-sm max-w-[85%]"
                  style={{ background: m.role === "user" ? "#E3000F" : "#0A0A0A", color: "#FFFFFF" }}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-3 py-2 rounded-xl text-sm"
                  style={{ background: "#0A0A0A", color: "#A0A0A0" }}>
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-3 flex gap-2" style={{ borderTop: "1px solid #2E2E2E" }}>
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
              placeholder="Ask AI..."
              disabled={loading}
              className="flex-1 rounded-xl px-3 py-2 text-sm outline-none"
              style={{ background: "#0A0A0A", border: "1px solid #2E2E2E", color: "#FFFFFF" }} />
            <button onClick={sendMessage} disabled={loading} className="w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-50"
              style={{ background: "#E3000F" }}>
              <Send size={14} color="white" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}