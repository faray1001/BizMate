// src/utils/storage.js
// Simpan riwayat obrolan di localStorage browser (bukan di server),
// jadi persist di komputer kamu sendiri walau browser ditutup.

const STORAGE_KEY = "bizmate_conversations";

const WELCOME_TEXT =
  "Halo! Tanya apa aja soal coding — debugging, arsitektur, atau bikin fitur web. Saya cuma jawab topik seputar coding.";

export function loadConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Gagal membaca riwayat obrolan:", e);
    return [];
  }
}

export function saveConversations(conversations) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  } catch (e) {
    console.error("Gagal menyimpan riwayat obrolan:", e);
  }
}

export function createConversation() {
  return {
    id: crypto.randomUUID(),
    title: "Obrolan baru",
    createdAt: Date.now(),
    messages: [{ role: "assistant", text: WELCOME_TEXT }],
    history: [], // format { role, content } — ini yang dikirim ke backend
  };
}