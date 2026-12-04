interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

interface CartContextItem {
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface CartContext {
  totalItems: number;
  totalPrice: number;
  items: CartContextItem[];
}

interface ChatImageInput {
  fileName?: string;
  mimeType?: string;
  base64?: string;
}

interface SanitizedImage {
  fileName: string;
  mimeType: string;
  base64: string;
  dataUrl: string;
}

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: () => void;
}

const DEFAULT_N8N_WEBHOOK_URL =
  'https://otomasi-n8n.8jxfxb.easypanel.host/webhook/011ce9fa-ff36-406b-b021-3f8de0593576';

const MAX_MESSAGE_LENGTH = 2000;
const MAX_IMAGE_BASE64_LENGTH = 5_600_000;
const REQUEST_TIMEOUT_MS = 25000;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function resolveWebhookUrl(): string {
  const configured = process.env.N8N_WEBHOOK_URL?.trim();
  const rawUrl = configured && configured.length > 0 ? configured : DEFAULT_N8N_WEBHOOK_URL;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Konfigurasi URL webhook n8n tidak valid.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Protokol URL webhook n8n harus https atau http.');
  }

  const host = parsed.hostname.toLowerCase();
  const isBlockedHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '169.254.169.254' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);

  if (isBlockedHost) {
    throw new Error('Host URL webhook n8n tidak diizinkan.');
  }

  return parsed.toString();
}

function sanitizeImage(image?: ChatImageInput | null): SanitizedImage | null {
  if (!image || typeof image !== 'object') return null;

  const mimeType = typeof image.mimeType === 'string' ? image.mimeType.trim().toLowerCase() : '';
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    throw new Error('Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.');
  }

  const rawBase64 = typeof image.base64 === 'string' ? image.base64.trim() : '';
  const strippedBase64 = rawBase64.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '');

  if (!strippedBase64 || strippedBase64.length > MAX_IMAGE_BASE64_LENGTH) {
    throw new Error('Ukuran gambar terlalu besar (maksimal 4 MB) atau data gambar tidak valid.');
  }

  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(strippedBase64)) {
    throw new Error('Format data gambar tidak valid.');
  }

  const cleanBase64 = strippedBase64.replace(/\s+/g, '');
  const rawFileName =
    typeof image.fileName === 'string' && image.fileName.trim().length > 0
      ? image.fileName.trim()
      : 'gambar-pelanggan.jpg';
  const safeFileName =
    rawFileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100) || 'gambar-pelanggan.jpg';

  return {
    fileName: safeFileName,
    mimeType,
    base64: cleanBase64,
    dataUrl: `data:${mimeType};base64,${cleanBase64}`,
  };
}

function extractReplyText(payload: unknown, depth = 0): string | null {
  if (depth > 5 || payload == null) return null;

  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(payload)) {
    for (const item of payload) {
      const found = extractReplyText(item, depth + 1);
      if (found) return found;
    }
    return null;
  }

  if (typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const preferredKeys = [
      'output',
      'reply',
      'text',
      'response',
      'message',
      'answer',
      'content',
      'result',
    ];

    for (const key of preferredKeys) {
      if (typeof record[key] === 'string' && (record[key] as string).trim().length > 0) {
        return (record[key] as string).trim();
      }
    }

    const nestedKeys = ['data', 'json', 'body', 'output', 'response', 'result'];
    for (const key of nestedKeys) {
      if (record[key] && typeof record[key] === 'object') {
        const found = extractReplyText(record[key], depth + 1);
        if (found) return found;
      }
    }
  }

  return null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method tidak diizinkan.' });
    return;
  }

  try {
    let parsedBody:
      | {
          messages?: ChatTurn[];
          sessionId?: string;
          cart?: CartContext;
          image?: ChatImageInput | null;
        }
      | undefined;

    if (typeof req.body === 'string') {
      parsedBody = JSON.parse(req.body) as {
        messages?: ChatTurn[];
        sessionId?: string;
        cart?: CartContext;
        image?: ChatImageInput | null;
      };
    } else if (req.body && typeof req.body === 'object') {
      parsedBody = req.body as {
        messages?: ChatTurn[];
        sessionId?: string;
        cart?: CartContext;
        image?: ChatImageInput | null;
      };
    }

    if (!parsedBody || !Array.isArray(parsedBody.messages)) {
      res.status(400).json({ ok: false, error: 'Format pesan tidak valid.' });
      return;
    }

    const sanitizedImage = sanitizeImage(parsedBody.image);

    const validTurns = parsedBody.messages
      .filter(
        (m): m is ChatTurn =>
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-14)
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, MAX_MESSAGE_LENGTH),
      }));

    const latestUserTurn = [...validTurns].reverse().find((m) => m.role === 'user');
    if (!latestUserTurn && !sanitizedImage) {
      res.status(400).json({ ok: false, error: 'Pesan atau gambar tidak boleh kosong.' });
      return;
    }

    const effectiveMessage =
      latestUserTurn?.text || `[Mengirim gambar: ${sanitizedImage?.fileName ?? 'gambar'}]`;

    const sanitizedSessionId =
      typeof parsedBody.sessionId === 'string' &&
      /^[a-zA-Z0-9_-]{4,80}$/.test(parsedBody.sessionId.trim())
        ? parsedBody.sessionId.trim()
        : 'bakpia-session';

    const sanitizedCart: CartContext =
      parsedBody.cart &&
      typeof parsedBody.cart === 'object' &&
      Array.isArray(parsedBody.cart.items)
        ? {
            totalItems:
              typeof parsedBody.cart.totalItems === 'number' &&
              Number.isFinite(parsedBody.cart.totalItems)
                ? Math.max(0, Math.min(Math.floor(parsedBody.cart.totalItems), 999))
                : 0,
            totalPrice:
              typeof parsedBody.cart.totalPrice === 'number' &&
              Number.isFinite(parsedBody.cart.totalPrice)
                ? Math.max(0, Math.floor(parsedBody.cart.totalPrice))
                : 0,
            items: parsedBody.cart.items
              .slice(0, 20)
              .filter(
                (item): item is CartContextItem =>
                  typeof item === 'object' &&
                  item !== null &&
                  typeof item.name === 'string' &&
                  typeof item.quantity === 'number' &&
                  typeof item.price === 'number' &&
                  typeof item.subtotal === 'number'
              )
              .map((item) => ({
                name: item.name.trim().slice(0, 100),
                quantity: Math.max(1, Math.min(Math.floor(item.quantity), 99)),
                price: Math.max(0, Math.floor(item.price)),
                subtotal: Math.max(0, Math.floor(item.subtotal)),
              })),
          }
        : { totalItems: 0, totalPrice: 0, items: [] };

    const webhookUrl = resolveWebhookUrl();

    const upstreamResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain;q=0.9',
      },
      body: JSON.stringify({
        action: 'sendMessage',
        sessionId: sanitizedSessionId,
        chatInput: effectiveMessage,
        message: effectiveMessage,
        text: effectiveMessage,
        input: effectiveMessage,
        query: effectiveMessage,
        question: effectiveMessage,
        prompt: effectiveMessage,
        hasImage: Boolean(sanitizedImage),
        image: sanitizedImage,
        files: sanitizedImage
          ? [
              {
                fileName: sanitizedImage.fileName,
                mimeType: sanitizedImage.mimeType,
                data: sanitizedImage.base64,
              },
            ]
          : [],
        history: validTurns,
        cart: sanitizedCart,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const rawBody = await upstreamResponse.text();
    let parsedUpstream: unknown = rawBody;
    try {
      parsedUpstream = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      parsedUpstream = rawBody;
    }

    if (!upstreamResponse.ok) {
      if (
        upstreamResponse.status === 404 &&
        typeof rawBody === 'string' &&
        rawBody.toLowerCase().includes('not registered')
      ) {
        const isTestUrl = webhookUrl.includes('/webhook-test/');
        res.status(200).json({
          ok: false,
          error: isTestUrl
            ? 'Webhook test n8n belum dalam mode mendengar (404). Klik tombol "Execute workflow" atau "Listen for test event" di editor n8n lalu kirim ulang pesan.'
            : 'Webhook n8n belum aktif (404). Pastikan workflow di editor n8n sudah diaktifkan (Active) untuk URL produksi.',
        });
        return;
      }

      const upstreamMsg = extractReplyText(parsedUpstream);
      if (
        upstreamResponse.status === 500 &&
        upstreamMsg?.toLowerCase().includes('error in workflow')
      ) {
        res.status(200).json({
          ok: false,
          error:
            'Webhook n8n sudah terhubung, tetapi terjadi error di dalam workflow n8n ("Error in workflow"). Silakan buka tab Executions di n8n untuk memeriksa node yang gagal (misalnya API key AI, mapping input, atau Respond to Webhook).',
        });
        return;
      }

      res.status(200).json({
        ok: false,
        error: upstreamMsg
          ? `Webhook n8n mengembalikan error (${upstreamResponse.status}): ${upstreamMsg}`
          : `Webhook n8n mengembalikan status error ${upstreamResponse.status}.`,
      });
      return;
    }

    const replyText = extractReplyText(parsedUpstream);
    if (!replyText) {
      res.status(200).json({
        ok: false,
        error:
          'Webhook n8n merespons tanpa isi pesan. Pastikan node Respond to Webhook mengembalikan teks jawaban (misalnya field "output" atau "reply").',
      });
      return;
    }

    res.status(200).json({ ok: true, reply: replyText });
  } catch (error: unknown) {
    const message =
      error instanceof Error && error.name === 'TimeoutError'
        ? 'Layanan chatbot n8n tidak merespons tepat waktu. Silakan coba lagi.'
        : error instanceof Error
          ? error.message
          : 'Terjadi kesalahan pada layanan chatbot.';
    console.warn('[vercel api/chat] Notice:', message);
    res.status(200).json({ ok: false, error: message });
  }
}
