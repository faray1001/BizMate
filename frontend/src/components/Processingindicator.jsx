// src/components/ProcessingIndicator.jsx
import { useEffect, useState } from "react";

const STEPS = [
  "Menyiapkan...",
  "Menganalisis pertanyaan...",
  "Merangkai jawaban...",
  "Menyusun jawaban...",
  "Menyelesaikan...",
];

export default function ProcessingIndicator() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((i) => (i + 1) % STEPS.length);
    }, 1300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="msg assistant">
      <div className="msg-label">bizmate</div>
      <div className="msg-body processing-body">
        <span className="processing-spinner" />
        <span className="processing-text">{STEPS[stepIndex]}</span>
      </div>
    </div>
  );
}