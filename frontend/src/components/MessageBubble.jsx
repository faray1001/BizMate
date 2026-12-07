// src/components/MessageBubble.jsx
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MessageBubble({ role, text, isError }) {
  return (
    <div className={`msg ${role}${isError ? " error" : ""}`}>
      <div className="msg-label">{role === "user" ? "kamu" : "bizmate"}</div>
      <div className="msg-body">
        {role === "assistant" ? (
          <div className="markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
          </div>
        ) : (
          text
        )}
      </div>
    </div>
  );
}