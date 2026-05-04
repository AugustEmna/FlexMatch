import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader, Sparkles, MapPin } from "lucide-react";
import { assistAPI } from "../services/api";

const INITIAL_MESSAGE = {
  role: "assistant",
  content: "Hi! I'm FlexMatch AI — your guide to 200+ gyms across Tunisia.\n\nAsk me to:\n• Find gyms in your city or nearby 📍\n• Check opening hours & membership plans\n• Get personalized recommendations\n• Book classes or manage reservations\n\nTip: Share your location for the best nearby results!",
};

const LOCATION_KEYWORDS = [
  "near me", "nearest", "around me", "nearby", "close to me",
  "in my area", "my location", "where i am", "closest", "around here",
  "next to me", "beside me", "près de moi", "autour de moi",
];

function MessageContent({ content }) {
  // Render newlines as actual line breaks safely (no dangerouslySetInnerHTML).
  const lines = content.split("\n");
  return (
    <div>
      {lines.map((line, i) => (
        <span key={i}>
          {line}
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </div>
  );
}

export function AssistChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const requestGeolocation = async () => {
    if (!navigator.geolocation) return null;
    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, {
          timeout: 8000,
          enableHighAccuracy: true,
        })
      );
      setLocationDenied(false);
      return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    } catch {
      setLocationDenied(true);
      return null;
    }
  };

  const sendMessage = async (overrideText = null, forceLocation = false) => {
    const text = overrideText ?? input.trim();
    if (!text || loading) return;

    // Always add the user's message to the chat
    setMessages(prev => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      let coords = null;
      const lowerText = text.toLowerCase();
      const wantsLocation = forceLocation || LOCATION_KEYWORDS.some(kw => lowerText.includes(kw));

      if (wantsLocation) {
        coords = await requestGeolocation();
      }

      const apiResponse = await assistAPI.chat(text, coords ?? {});
      // Node backend wraps AI response in { success, data: { response, action } }
      const payload = apiResponse?.data ?? apiResponse ?? {};
      const reply = payload.response || payload.message || "Sorry, I couldn't process that. Please try again.";
      const action = payload.action || null;

      setMessages(prev => [...prev, { role: "assistant", content: reply, action }]);
    } catch (err) {
      const status = err?.response?.status ?? err?.status;
      const message =
        status === 401
          ? "Please sign in to chat with FlexMatch Assist."
          : "I'm having trouble connecting right now. Please try again in a moment.";
      setMessages(prev => [...prev, { role: "assistant", content: message }]);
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

  const handleShareLocation = () => {
    sendMessage("📍 Find gyms near my current location", true);
  };

  const suggestedQuestions = [
    "Find gyms near me",
    "Membership plans & prices",
    "Show yoga classes in Tunis",
  ];

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all"
          style={{ background: "#E3000F", boxShadow: "0 0 24px rgba(227,0,15,0.5)" }}
          title="Open FlexMatch AI"
          onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.1)")}
          onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}>
          <MessageCircle size={24} color="#FFFFFF" />
          <div
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
            style={{ background: "#22C55E", boxShadow: "0 0 0 6px rgba(34,197,94,0.2)" }}
          />
        </button>
      )}

      {open && (
        <div
          className="fixed bottom-6 right-6 z-50 flex flex-col rounded-2xl overflow-hidden shadow-2xl"
          style={{
            width: "360px",
            height: "540px",
            background: "#0A0A0A",
            border: "1px solid #2E2E2E",
            boxShadow: "0 0 40px rgba(227,0,15,0.15)",
          }}>

          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
            style={{ background: "#111111", borderColor: "#2E2E2E" }}>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: "rgba(227,0,15,0.15)", border: "1px solid rgba(227,0,15,0.3)" }}>
                <Sparkles size={14} style={{ color: "#E3000F" }} />
              </div>
              <div>
                <div className="text-white text-sm font-semibold">FlexMatch AI</div>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#22C55E" }} />
                  <span className="text-xs" style={{ color: "#A0A0A0" }}>Online · 200+ gyms</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
              style={{ background: "#1A1A1A", border: "1px solid #2E2E2E", color: "#A0A0A0" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(227,0,15,0.1)"; e.currentTarget.style.color = "#E3000F"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#1A1A1A"; e.currentTarget.style.color = "#A0A0A0"; }}>
              <X size={14} />
            </button>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-3"
            style={{ scrollbarWidth: "thin", scrollbarColor: "#2E2E2E transparent" }}>
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mr-2 mt-1"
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
                  <div className="space-y-2">
                    <MessageContent content={msg.content} />

                    {/* Location request action */}
                    {msg.action?.type === "REQUEST_LOCATION" && (
                      <button
                        onClick={handleShareLocation}
                        className="mt-2 w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all"
                        style={{
                          background: "#FFFFFF",
                          color: "#E3000F",
                          boxShadow: "0 4px 12px rgba(255,255,255,0.1)",
                        }}
                        onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
                        onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
                        <MapPin size={14} /> Share My Location
                      </button>
                    )}

                    {/* Redirect action */}
                    {msg.action?.type === "redirect" && msg.action.url && (
                      <a
                        href={msg.action.url}
                        className="mt-2 block text-center py-1.5 rounded-lg text-xs font-bold"
                        style={{ background: "rgba(227,0,15,0.2)", color: "#E3000F", border: "1px solid rgba(227,0,15,0.3)" }}>
                        Go →
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mr-2"
                  style={{ background: "rgba(227,0,15,0.15)" }}>
                  <Sparkles size={11} style={{ color: "#E3000F" }} />
                </div>
                <div
                  className="px-3 py-2 rounded-xl flex items-center gap-1"
                  style={{ background: "#1A1A1A", border: "1px solid #2E2E2E" }}>
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full animate-bounce"
                      style={{ background: "#E3000F", animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Suggested questions — shown only on the first message */}
            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 mt-2">
                {suggestedQuestions.map(q => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="px-3 py-1.5 rounded-full text-xs transition-all"
                    style={{
                      background: "rgba(227,0,15,0.08)",
                      color: "#E3000F",
                      border: "1px solid rgba(227,0,15,0.2)",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(227,0,15,0.15)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "rgba(227,0,15,0.08)")}>
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Location denied notice */}
            {locationDenied && (
              <div
                className="text-xs px-3 py-2 rounded-lg text-center"
                style={{ background: "rgba(250,204,21,0.08)", color: "#FACC15", border: "1px solid rgba(250,204,21,0.2)" }}>
                📍 Location access denied. You can type your city name instead.
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div
            className="px-4 py-3 border-t flex-shrink-0"
            style={{ background: "#111111", borderColor: "#2E2E2E" }}>
            <div className="flex gap-2 items-end">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about gyms, classes, prices..."
                rows={1}
                className="flex-1 rounded-xl px-3 py-2 text-sm outline-none resize-none"
                style={{
                  background: "#1A1A1A",
                  border: "1px solid #2E2E2E",
                  color: "#FFFFFF",
                  maxHeight: "80px",
                }}
                onFocus={e => (e.target.style.borderColor = "#E3000F")}
                onBlur={e => (e.target.style.borderColor = "#2E2E2E")}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                style={{
                  background: input.trim() && !loading ? "#E3000F" : "#1A1A1A",
                  border: "1px solid #2E2E2E",
                  cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                }}>
                {loading
                  ? <Loader size={15} className="animate-spin" style={{ color: "#A0A0A0" }} />
                  : <Send size={15} style={{ color: input.trim() ? "#FFFFFF" : "#A0A0A0" }} />}
              </button>
            </div>
            <p className="text-xs mt-2 text-center" style={{ color: "#444" }}>
              Powered by FlexMatch AI · OpenRouter
            </p>
          </div>
        </div>
      )}
    </>
  );
}
