import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader, Sparkles, Minimize2 } from "lucide-react";

const GROQ_ENDPOINT = "http://localhost:8000/chat";

export function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm FlexMatch AI 💪 I can help you find gyms, check availability, and answer questions about services. How can I help?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem("flexmatch_user") || "{}");
      const res = await fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          user_id: user._id || "guest",
          language: "auto",
        }),
      });

      const data = await res.json();
      const reply = data.response || data.message || "Sorry, I couldn't process that.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "I'm having trouble connecting right now. Make sure the AI server is running (`uvicorn main:app --reload`).",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestedQuestions = [
    "Find gyms near me",
    "Best time to visit?",
    "Available yoga classes",
  ];

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all"
          style={{ background: "#E3000F", boxShadow: "0 0 24px rgba(227,0,15,0.5)" }}
          onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.1)")}
          onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}>
          <MessageCircle size={24} color="#FFFFFF" />
          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
            style={{ background: "#22C55E", fontSize: "9px", color: "#fff", fontWeight: "bold" }}>
            AI
          </div>
        </button>
      )}

      {/* Chat window */}
      {open && (
        <div
          className="fixed bottom-6 right-6 z-50 flex flex-col rounded-2xl overflow-hidden shadow-2xl"
          style={{
            width: "360px", height: "520px",
            background: "#0A0A0A",
            border: "1px solid #2E2E2E",
            boxShadow: "0 0 40px rgba(227,0,15,0.15)",
          }}>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
            style={{ background: "#111111", borderColor: "#2E2E2E" }}>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: "rgba(227,0,15,0.15)", border: "1px solid rgba(227,0,15,0.3)" }}>
                <Sparkles size={14} style={{ color: "#E3000F" }} />
              </div>
              <div>
                <div className="text-white text-sm font-semibold">FlexMatch AI</div>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#22C55E" }} />
                  <span className="text-xs" style={{ color: "#A0A0A0" }}>Online</span>
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
              style={{ background: "#1A1A1A", border: "1px solid #2E2E2E", color: "#A0A0A0" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(227,0,15,0.1)"; e.currentTarget.style.color = "#E3000F"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#A0A0A0"; }}>
              <X size={14} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ scrollbarWidth: "thin", scrollbarColor: "#2E2E2E transparent" }}>
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mr-2 mt-1"
                    style={{ background: "rgba(227,0,15,0.15)" }}>
                    <Sparkles size={11} style={{ color: "#E3000F" }} />
                  </div>
                )}
                <div
                  className="max-w-[75%] px-3 py-2 rounded-xl text-sm leading-relaxed"
                  style={{
                    background: msg.role === "user" ? "#E3000F" : "#1A1A1A",
                    color: "#FFFFFF",
                    border: msg.role === "assistant" ? "1px solid #2E2E2E" : "none",
                    borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mr-2"
                  style={{ background: "rgba(227,0,15,0.15)" }}>
                  <Sparkles size={11} style={{ color: "#E3000F" }} />
                </div>
                <div className="px-3 py-2 rounded-xl flex items-center gap-1"
                  style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full animate-bounce"
                      style={{ background: "#E3000F", animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}

            {/* Suggested questions (only when 1 message) */}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {suggestedQuestions.map(q => (
                  <button key={q} onClick={() => { setInput(q); inputRef.current?.focus(); }}
                    className="px-3 py-1.5 rounded-full text-xs transition-all"
                    style={{ background: "rgba(227,0,15,0.08)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.2)" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(227,0,15,0.15)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "rgba(227,0,15,0.08)")}>
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t flex-shrink-0" style={{ background: "#111111", borderColor: "#2E2E2E" }}>
            <div className="flex gap-2 items-end">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about gyms, classes..."
                rows={1}
                className="flex-1 rounded-xl px-3 py-2 text-sm outline-none resize-none"
                style={{
                  background: "#1A1A1A", border: "1px solid #2E2E2E",
                  color: "#FFFFFF", maxHeight: "80px",
                }}
                onFocus={e => (e.target.style.borderColor = "#E3000F")}
                onBlur={e => (e.target.style.borderColor = "#2E2E2E")} />
              <button onClick={sendMessage} disabled={!input.trim() || loading}
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                style={{
                  background: input.trim() && !loading ? "#E3000F" : "#1A1A1A",
                  border: "1px solid #2E2E2E",
                  cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                }}>
                {loading ? <Loader size={15} className="animate-spin" style={{ color: "#A0A0A0" }} />
                  : <Send size={15} style={{ color: input.trim() ? "#FFFFFF" : "#A0A0A0" }} />}
              </button>
            </div>
            <p className="text-xs mt-2 text-center" style={{ color: "#444" }}>
              Powered by FlexMatch AI · Groq
            </p>
          </div>
        </div>
      )}
    </>
  );
}