// src/components/Sidebar.jsx

export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark">&gt;_</span>
        <span className="brand-name">bizmate</span>
      </div>

      <button className="new-chat-btn" onClick={onNew}>
        <span>+</span> Obrolan baru
      </button>

      <div className="conversation-list">
        {conversations.map((c) => (
          <div
            key={c.id}
            className={`conversation-item${c.id === activeId ? " active" : ""}`}
            onClick={() => onSelect(c.id)}
          >
            <span className="conversation-title">{c.title}</span>
            <button
              className="conversation-delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(c.id);
              }}
              title="Hapus obrolan"
              aria-label="Hapus obrolan"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
}