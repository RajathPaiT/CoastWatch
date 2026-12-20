"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, Waves, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const starterMessage = {
  role: "assistant",
  text: "Hi! I can help with coastal cleanup ideas, pollution reports, and keeping your community safe.",
};

function getReplyText(reply) {
  if (typeof reply === "string") return reply;
  if (Array.isArray(reply)) {
    return reply
      .map((part) => (typeof part === "string" ? part : part?.text || ""))
      .filter(Boolean)
      .join("\n");
  }
  return "I received a response, but couldn't display its contents.";
}

export default function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([starterMessage]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const conversationRef = useRef(null);

  useEffect(() => {
    if (open && conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  async function sendMessage(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;

    setMessages((current) => [...current, { role: "user", text: message }]);
    setDraft("");
    setError("");
    setSending(true);

    try {
      const idToken = await user.getIdToken();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ message }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "The chat request failed.");
      setMessages((current) => [
        ...current,
        { role: "assistant", text: getReplyText(data.reply) },
      ]);
    } catch (error) {
      setError(error?.message || "I couldn't get a response. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="chat-widget">
      {open && (
        <section className="chat-panel" aria-label="CoastWatch assistant">
          <header className="chat-header">
            <span className="chat-avatar"><Waves size={19} /></span>
            <span className="chat-heading">
              <strong>CoastWatch assistant</strong>
              <small>Here to help your coast</small>
            </span>
            <button
              className="chat-close"
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={19} />
            </button>
          </header>

          <div className="chat-messages" ref={conversationRef} aria-live="polite">
            {messages.map((item, index) => (
              <p className={`chat-message chat-message-${item.role}`} key={`${item.role}-${index}`}>
                {item.text}
              </p>
            ))}
            {sending && <p className="chat-message chat-message-assistant chat-typing">Thinking...</p>}
          </div>

          {error && <p className="chat-error" role="alert">{error}</p>}

          <form className="chat-form" onSubmit={sendMessage}>
            <label className="chat-sr-only" htmlFor="coastwatch-chat-input">Your message</label>
            <input
              id="coastwatch-chat-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about coastal care..."
              maxLength={4000}
              disabled={sending}
            />
            <button type="submit" aria-label="Send message" disabled={sending || !draft.trim()}>
              <Send size={17} />
            </button>
          </form>
        </section>
      )}

      <button
        className="chat-launcher"
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Close CoastWatch chat" : "Open CoastWatch chat"}
        aria-expanded={open}
      >
        {open ? <X size={23} /> : <MessageCircle size={23} />}
      </button>
    </div>
  );
}