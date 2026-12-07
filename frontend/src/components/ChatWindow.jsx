// src/components/ChatWindow.jsx
import { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";
import Composer from "./Composer";
import StatusBadge from "./StatusBadge";
import ProcessingIndicator from "./Processingindicator";
import Sidebar from "./Sidebar";
import { sendChatMessage } from "../services/chatService";
import {
  loadConversations,
  saveConversations,
  createConversation,
} from "../utils/storage";

export default function ChatWindow() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ state: "ok", label: "siap" });
  const chatRef = useRef(null);
  const hydrated = useRef(false);

  // Load riwayat obrolan dari localStorage sekali saat pertama kali render
  useEffect(() => {
    const saved = loadConversations();
    if (saved.length > 0) {
      setConversations(saved);
      setActiveId(saved[0].id);
    } else {
      const first = createConversation();
      setConversations([first]);
      setActiveId(first.id);
    }
    hydrated.current = true;
  }, []);

  // Simpan otomatis ke localStorage setiap kali ada perubahan
  useEffect(() => {
    if (hydrated.current && conversations.length > 0) {
      saveConversations(conversations);
    }
  }, [conversations]);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [conversations, activeId, busy]);

  const active = conversations.find((c) => c.id === activeId);

  function updateActive(updater) {
    setConversations((prev) =>
      prev.map((c) => (c.id === activeId ? updater(c) : c))
    );
  }

  function handleNewChat() {
    const fresh = createConversation();
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
  }

  function handleDeleteChat(id) {
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== id);

      if (id === activeId) {
        if (filtered.length > 0) {
          setActiveId(filtered[0].id);
          return filtered;
        }
        const fresh = createConversation();
        setActiveId(fresh.id);
        return [fresh];
      }

      return filtered;
    });
  }

  async function handleSend(text) {
    if (!active) return;

    const userMsg = { role: "user", text };
    const newHistory = [...active.history, { role: "user", content: text }];
    const isFirstMessage = active.history.length === 0;

    updateActive((c) => ({
      ...c,
      messages: [...c.messages, userMsg],
      history: newHistory,
      title: isFirstMessage ? text.slice(0, 40) : c.title,
    }));

    setBusy(true);
    setStatus({ state: "busy", label: "berpikir..." });

    try {
      const data = await sendChatMessage(newHistory);

      updateActive((c) => ({
        ...c,
        messages: [...c.messages, { role: "assistant", text: data.reply }],
        history: [...c.history, { role: "assistant", content: data.reply }],
      }));
      setStatus({
        state: "ok",
        label: data.provider === "gemini" ? "siap" : `siap (${data.provider})`,
      });
    } catch (err) {
      updateActive((c) => ({
        ...c,
        messages: [
          ...c.messages,
          { role: "assistant", text: `⚠ ${err.message}`, isError: true },
        ],
      }));
      setStatus({ state: "error", label: "error" });
    } finally {
      setBusy(false);
    }
  }

  if (!active) return null;

  return (
    <div className="layout">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={handleNewChat}
        onDelete={handleDeleteChat}
      />

      <div className="app">
        <header className="topbar">
          <div className="brand">
            
            
          </div>
          <StatusBadge state={status.state} label={status.label} />
        </header>

        <main className="chat" ref={chatRef}>
          {active.messages.map((m, i) => (
            <MessageBubble
              key={i}
              role={m.role}
              text={m.text}
              isError={m.isError}
            />
          ))}
          {busy && <ProcessingIndicator />}
        </main>

        <Composer onSend={handleSend} disabled={busy} />
      </div>
    </div>
  );
}
