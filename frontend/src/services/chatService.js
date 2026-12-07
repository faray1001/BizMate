// src/services/chatService.js
// Fungsi buat komunikasi ke backend (server.js), yang nanti diteruskan ke Claude/Gemini.

export async function sendChatMessage(history) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Terjadi kesalahan tak dikenal");
  }

  return data; // { reply, provider }
}