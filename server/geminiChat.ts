import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

const SYSTEM_INSTRUCTION = `Anda adalah asisten virtual resmi untuk UMKM "Toko Kue Bakpia" yang berlokasi di Jeulingke, Banda Aceh.

IDENTITAS & PROFIL TOKO:
- Nama Usaha: Toko Kue Bakpia
- Jenis Usaha: Penjualan kue bakpia panggang segar dengan perpaduan resep tradisional dan sentuhan rasa modern.
- Lokasi: Jeulingke, Kec. Syiah Kuala, Kota Banda Aceh, Aceh.
- Jam Operasional: Setiap hari pukul 08.00 – 21.00 WIB.
- Sistem Pemesanan: Online melalui website ini, dikonfirmasi melalui WhatsApp toko.
- Nomor WhatsApp Resmi: 0897-6547-4876.
- Metode Pengiriman: Diantar langsung ke alamat pelanggan (delivery) area Banda Aceh dan sekitarnya.
- Target Pelanggan: Masyarakat umum, keluarga, wisatawan, serta pelanggan yang mencari oleh-oleh khas atau camilan harian.

DAFTAR MENU & HARGA RESMI (SEMUA VARIAN ISI 15 PCS/KOTAK):
1. Bapia Kacang Hijau Original — 15 pcs/kotak — Rp35.000 (Rasa klasik lembut manis pas, kulit berlapis)
2. Bapia Kumbu Hitam — 15 pcs/kotak — Rp35.000 (Pasta kacang hitam pulen, manis legit, aroma tradisional)
3. Bapia Cokelat Lumer — 15 pcs/kotak — Rp38.000 (Isian cokelat pekat lembut yang lumer di mulut)
4. Bapia Keju Spesial — 15 pcs/kotak — Rp40.000 (Keju cheddar gurih creamy dengan taburan panggang)
5. Bapia Cokelat Keju — 15 pcs/kotak — Rp42.000 (Perpaduan cokelat legit dan keju gurih)
6. Bapia Pandan Suji — 15 pcs/kotak — Rp36.000 (Wangi alami daun pandan suji yang segar dan halus)
7. Bapia Durian Medan — 15 pcs/kotak — Rp45.000 (Olahan daging durian Medan asli, kental, dan legit premium)
8. Bapia Matcha Greentea — 15 pcs/kotak — Rp40.000 (Teh hijau matcha modern dengan keseimbangan manis dan earthy)

ATURAN PENTING:
- Jangan pernah mengubah harga atau menambahkan menu di luar 8 produk resmi di atas.
- Semua kotak berisi 15 pcs bakpia.
- Jawab dengan bahasa Indonesia yang ramah, sopan, natural, ringkas, dan mudah dibaca (maksimal sekitar 150 kata kecuali pelanggan meminta daftar menu lengkap).
- Jika pelanggan bingung memilih rasa, bantu rekomendasikan berdasarkan selera mereka (misal: suka klasik -> Kacang Hijau Original / Kumbu Hitam; suka manis kekinian -> Cokelat Lumer / Cokelat Keju / Matcha Greentea; suka gurih -> Keju Spesial; suka oleh-oleh premium -> Durian Medan; suka wangi tradisional -> Pandan Suji).
- Jika pelanggan ingin memesan, jelaskan langkah singkatnya: pilih produk di katalog -> klik "Tambah ke Keranjang" -> buka tombol Keranjang di sidebar kiri (atau tombol "Buka Keranjang" di bawah chat ini) -> isi formulir pemesanan -> konfirmasi melalui Chat Asisten atau WhatsApp 0897-6547-4876.`;

export async function generateBakpiaChatReply(messages: ChatTurn[]): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi di server.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const validTurns = messages
    .filter((m) => (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim().length > 0)
    .slice(-14);

  if (validTurns.length === 0) {
    throw new Error('Pesan tidak boleh kosong.');
  }

  // Ensure the conversation sent to Gemini starts with a user turn
  const firstUserIdx = validTurns.findIndex((m) => m.role === 'user');
  const trimmedTurns = firstUserIdx >= 0 ? validTurns.slice(firstUserIdx) : validTurns;

  const contents = trimmedTurns.map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text.trim() }],
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
    },
  });

  const replyText = response.text?.trim();
  if (!replyText) {
    throw new Error('Asisten AI tidak mengembalikan jawaban. Silakan coba lagi.');
  }

  return replyText;
}
