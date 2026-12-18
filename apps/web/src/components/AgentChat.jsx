
import { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function AgentChat() {
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState([
    {
      role: "assistant",
      content:
        "Hello. I'm ET Autopilot. I'm being prepared to help E.T Tech with marketing, business growth, content strategy and customer acquisition."
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event) {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    setError("");

    setConversation((previous) => [
      ...previous,
      { role: "user", content: trimmedMessage }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/agent/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: trimmedMessage
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "The agent could not respond."
        );
      }

      setConversation((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.content
        }
      ]);
    } catch (err) {
      setError(err.message);

      setConversation((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "I couldn't complete that request. Please check the connection and AI provider configuration."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="agent-chat">
      <div className="agent-chat-header">
        <div>
          <h2>ET Autopilot</h2>
          <p>Your E.T Tech business assistant</p>
        </div>

        <span className="agent-status">
          {loading ? "Thinking..." : "Development mode"}
        </span>
      </div>

      <div className="agent-chat-messages">
        {conversation.map((item, index) => (
          <div
            key={index}
            className={`chat-message ${item.role}`}
          >
            <span className="chat-role">
              {item.role === "assistant" ? "AUTOPILOT" : "YOU"}
            </span>

            <p>{item.content}</p>
          </div>
        ))}

        {loading && (
          <div className="chat-message assistant">
            <span className="chat-role">AUTOPILOT</span>
            <p>Thinking...</p>
          </div>
        )}
      </div>

      {error && (
        <p className="chat-error">{error}</p>
      )}

      <form className="agent-chat-form" onSubmit={sendMessage}>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ask ET Autopilot something..."
          rows={2}
          maxLength={5000}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !message.trim()}
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </form>

      <p className="chat-disclaimer">
        AI responses require a configured and working AI provider.
      </p>
    </section>
  );
}
