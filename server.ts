import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  sendMessageToN8nWebhook,
  type CartContext,
  type ChatTurn,
} from './server/n8nChat.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as
        | { messages?: ChatTurn[]; sessionId?: string; cart?: CartContext }
        | undefined;
      if (!body || !Array.isArray(body.messages)) {
        res.status(400).json({ error: 'Format pesan tidak valid.' });
        return;
      }

      const reply = await sendMessageToN8nWebhook({
        messages: body.messages,
        sessionId: body.sessionId,
        cart: body.cart,
      });
      res.json({ reply });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Terjadi kesalahan pada layanan chatbot.';
      const status =
        message.includes('tidak boleh kosong') || message.includes('Format') ? 400 : 502;
      console.error('[api/chat] Error:', message);
      res.status(status).json({ error: message });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server Toko Kue Bakpia berjalan di http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
