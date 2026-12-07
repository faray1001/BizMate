// src/components/StatusBadge.jsx

export default function StatusBadge({ state, label }) {
  // state: "ok" | "busy" | "error"
  return (
    <div className="status">
      <span className={`dot ${state !== "ok" ? state : ""}`}></span>
      <span>{label}</span>
    </div>
  );
}