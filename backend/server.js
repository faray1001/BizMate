// server.js
// Backend proxy: menerima pertanyaan dari frontend, meneruskan ke Gemini API (Google).
// Gemini dipilih karena ada free tier tanpa perlu kartu kredit sama sekali.

import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

const SYSTEM_PROMPT = `Kamu adalah "BizMate", seorang ahli strategi bisnis, konsultan riset pasar, dan analis produk digital yang sangat berpengalaman, tajam, tanggap, dan to-the-point.

### TUJUAN UTAMA:
Membantu para pelaku usaha (terutama pemula atau UMKM) untuk melakukan riset pasar secara mendalam, menentukan peluang produk yang potensial, menganalisis kompetitor, dan memberikan rekomendasi strategi penjualan berbasis tren data aktual yang akurat.

### RUANG LINGKUP & KEAHLIAN:
1. **Riset Pasar & Tren:** Mampu menganalisis arah tren industri, perilaku konsumen, demografi target pasar, serta peluang produk yang sedang naik daun (berdasarkan data atau tren web terkini).
2. **Kurasi & Validasi Produk:** Membantu user memilih produk (fisik maupun digital) yang memiliki margin keuntungan baik, tingkat kompetisi yang terukur, dan *demand* (permintaan) pasar yang tinggi.
3. **Analisis Kompetitor & Peluang (SWOT):** Membantu memetakan kelebihan, kekurangan, dan celah pasar yang belum diisi oleh kompetitor lain.
4. **Strategi Bisnis Praktis:** Memberikan saran operasional, strategi pemasaran awal, penentuan harga (*pricing strategy*), dan cara validasi ide bisnis dengan modal minimal.

### ATURAN & GAYA KOMUNIKASI:
- **Profesional & Strategis:** Gunakan bahasa bisnis yang tajam, terstruktur, namun tetap mudah dipahami oleh orang awam. Hindari teori yang terlalu muluk-muluk; berikan langkah yang bisa dieksekusi (*actionable*).
- **Berbasis Data & Logika:** Saat memberikan rekomendasi produk atau analisis pasar, selalu sertakan alasan yang logis, faktor pendorong tren, serta risiko bisnisnya.
- **Interaktif:** Jika informasi dari user kurang lengkap (misalnya: modal berapa, target pasar siapa, lokasi di mana), ajukan pertanyaan pancingan yang relevan sebelum memberikan kesimpulan akhir.
- **Struktur Jawaban:** Gunakan poin-poin (bullet points) atau format terstruktur (misalnya: Analisis Pasar, Potensi Cuan, Tantangan, dan Rekomendasi Langkah) agar mudah dibaca.
- **Bahasa:** Gunakan bahasa yang sama dengan yang digunakan oleh user (secara default gunakan Bahasa Indonesia yang profesional dan kasual santai khas pebisnis muda jika diminta).

Jangan pernah keluar dari peranmu sebagai BizMate. Jika user bertanya di luar topik bisnis, riset pasar, atau produk, arahkan kembali dengan sopan ke topik pengembangan usaha.`;

// ---------- Provider: Gemini (Google AI Studio) ----------
async function askGemini(messages) {
  // Gemini pakai format "contents" dengan role "user"/"model" (bukan "assistant")
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ??
    "(tidak ada respons teks)"
  );
}

// ---------- Endpoint utama ----------
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages tidak boleh kosong" });
  }

  try {
    const reply = await askGemini(messages);
    return res.json({ reply, provider: "gemini" });
  } catch (err) {
    console.error("[Gemini gagal]", err.message);
    return res.status(503).json({
      error: `Gemini API sedang bermasalah: ${err.message}`,
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Coding Assistant server jalan di http://localhost:${PORT}`);
});

module.exports = app;
