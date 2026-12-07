// src/components/Composer.jsx
import { useRef } from "react";

export default function Composer({ onSend, disabled }) {
  const inputRef = useRef(null);

  function autoGrow(el) {
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }

  function handleSubmit(e) {
    e.preventDefault();
    const text = inputRef.current.value.trim();
    if (!text) return;

    onSend(text);
    inputRef.current.value = "";
    autoGrow(inputRef.current);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <textarea
        ref={inputRef}
        placeholder="Tanya soal coding... (Enter untuk kirim, Shift+Enter baris baru)"
        rows={1}
        onInput={(e) => autoGrow(e.target)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
      />
      <button type="submit" disabled={disabled}>
        Kirim
      </button>
    </form>
  );
}