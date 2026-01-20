import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { streamChatMessage } from "./apiService";
import "./styles.css";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const ChatComponent = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // ---------------- New session ----------------
  useEffect(() => {
    fetch("http://localhost:8000/new-session")
      .then((res) => res.json())
      .then((data) => {
        setSessionId(data.session_id);
        setMessages([
          {
            role: "assistant",
            content: "Hello! I’m your Trip & Travel Planner. Where would you like to go?",
          },
        ]);
      });
  }, []);

  // ---------------- Auto scroll ----------------
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // ---------------- Send Message ----------------
  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    let assistantText = "";
    const assistantIndex = messages.length + 1;

    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      await streamChatMessage(input, sessionId, (chunk) => {
        assistantText += chunk;
        setMessages((prev) => {
          const updated = [...prev];
          updated[assistantIndex] = {
            role: "assistant",
            content: assistantText,
          };
          return updated;
        });
      });
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Error while receiving response." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <h2>Trip & Travel Planner</h2>

      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <strong>{msg.role === "user" ? "You: " : "Agent: "}</strong>
            {msg.role === "assistant" ? (
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            ) : (
              msg.content
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="input-area">
        <input
          value={input}
          placeholder="Ask about your trip..."
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          disabled={isLoading}
        />
        <button onClick={sendMessage} disabled={isLoading}>
          {isLoading ? "Thinking..." : "Send"}
        </button>
      </div>
    </div>
  );
};

export default ChatComponent;
