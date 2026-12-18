
import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "";

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Hello. I'm ET Autopilot, the intelligent business assistant for E.T Tech. I can help with marketing, content strategy, market research, customer acquisition and business growth. What are we working on?"
};

const MAX_MESSAGES = 30;
const MAX_TOTAL_CHARACTERS = 20000;

export default function AgentChat() {
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState([
    INITIAL_MESSAGE
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event) {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    setError("");
    setMessage("");
    setLoading(true);

    const updatedConversation = [
      ...conversation,
      {
        role: "user",
        content: trimmedMessage
      }
    ];

    setConversation(updatedConversation);

    try {
      // Exclude the opening greeting from the API request.
      // Keep only the most recent messages.
      const messages = updatedConversation
        .slice(1)
        .map(({ role, content }) => ({ role, content }))
        .slice(-MAX_MESSAGES);

      // Keep the request within the backend character limit.
      while (
        messages.length > 1 &&
        messages.reduce(
          (total, item) => total + item.content.length,
          0
        ) > MAX_TOTAL_CHARACTERS
      ) {
        messages.shift();
      }

      const response = await fetch(`${API_URL}/api/agent/chat`, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ messages })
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
      setError(
        err.message ||
        "Unable to connect to ET Autopilot."
      );
    } finally {
      setLoading(false);
    }
  }

  function startNewConversation() {
    if (loading) return;

    setConversation([INITIAL_MESSAGE]);
    setMessage("");
    setError("");
  }

  return (
    <section className="agent-chat">
      <div className="agent-chat-header">
        <div>
          <h2>ET Autopilot</h2>
          <p>Your E.T Tech business intelligence assistant</p>
        </div>

        <div className="agent-chat-actions">
          <span className="agent-status">
            {loading ? "Thinking..." : "Ready"}
          </span>

          <button
            type="button"
            className="new-chat-button"
            onClick={startNewConversation}
            disabled={loading}
          >
            New chat
          </button>
        </div>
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
        Recent conversation context is sent with each message.
        AI responses require a configured and working AI provider.
      </p>
    </section>
  );
}
