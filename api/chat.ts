import { generateBakpiaChatReply, type ChatTurn } from '../server/geminiChat.ts';

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method tidak diizinkan.' });
    return;
  }

  try {
    const parsedBody =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as { messages?: ChatTurn[] })
        : (req.body as { messages?: ChatTurn[] } | undefined);

    if (!parsedBody || !Array.isArray(parsedBody.messages)) {
      res.status(400).json({ error: 'Format pesan tidak valid.' });
      return;
    }

    const reply = await generateBakpiaChatReply(parsedBody.messages);
    res.status(200).json({ reply });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan pada layanan chatbot.';
    console.error('[vercel api/chat] Error:', message);
    res.status(500).json({ error: message });
  }
}
