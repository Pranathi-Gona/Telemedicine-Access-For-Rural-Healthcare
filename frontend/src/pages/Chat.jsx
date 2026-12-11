import { useEffect, useRef, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/useAuth";
import { fetchMessages, sendMessage } from "../services/messages";

function Chat() {
  const { t } = useTranslation();
  const { appointmentId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  const load = useCallback(() => {
    fetchMessages(appointmentId)
      .then((res) => setMessages(res.data))
      .catch((err) => setError(err.message || "Could not load messages."));
  }, [appointmentId]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000); // polling, no websockets in this build
    return () => clearInterval(interval);
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const value = text;
    setText("");
    await sendMessage(appointmentId, value);
    load();
  };

  if (error) return <p className="text-danger">{error}</p>;
  if (!messages) return <p className="text-muted">…</p>;

  return (
    <div
      className="card"
      style={{
        maxWidth: 560,
        display: "flex",
        flexDirection: "column",
        height: 500,
      }}
    >
      <h1 style={{ fontSize: "var(--font-size-lg)" }}>{t("chat.title")}</h1>
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-2)",
          marginBottom: "var(--space-3)",
        }}
      >
        {messages.length === 0 && (
          <p className="text-muted">{t("chat.empty")}</p>
        )}
        {messages.map((m) => {
          const isMine = m.sender_user_id === user?.id;
          return (
            <div
              key={m.id}
              style={{
                alignSelf: isMine ? "flex-end" : "flex-start",
                backgroundColor: isMine
                  ? "var(--color-primary-light)"
                  : "var(--color-bg-muted)",
                padding: "var(--space-2) var(--space-3)",
                borderRadius: "var(--radius)",
                maxWidth: "75%",
              }}
            >
              <div>{m.message_text}</div>
              <div
                className="text-muted"
                style={{ fontSize: "var(--font-size-sm)" }}
              >
                {new Date(m.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form
        onSubmit={handleSend}
        style={{ display: "flex", gap: "var(--space-2)" }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("chat.placeholder")}
          style={{ flex: 1, minHeight: "var(--touch-target-min)" }}
        />
        <button type="submit">{t("chat.sendButton")}</button>
      </form>
    </div>
  );
}

export default Chat;
