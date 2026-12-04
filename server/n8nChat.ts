export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export interface CartContextItem {
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface CartContext {
  totalItems: number;
  totalPrice: number;
  items: CartContextItem[];
}

export interface ChatImageInput {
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

const DEFAULT_N8N_WEBHOOK_URL =
  'https://otomasi-n8n.8jxfxb.easypanel.host/webhook/011ce9fa-ff36-406b-b021-3f8de0593576';

const MAX_MESSAGE_LENGTH = 2000;
const MAX_IMAGE_BASE64_LENGTH = 5_600_000; // ~4 MB binary image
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

export async function sendMessageToN8nWebhook(params: {
  messages: ChatTurn[];
  sessionId?: string;
  cart?: CartContext;
  image?: ChatImageInput;
}): Promise<string> {
  const sanitizedImage = sanitizeImage(params.image);

  const validTurns = params.messages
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
    throw new Error('Pesan atau gambar tidak boleh kosong.');
  }

  const effectiveMessage =
    latestUserTurn?.text || `[Mengirim gambar: ${sanitizedImage?.fileName ?? 'gambar'}]`;

  const sanitizedSessionId =
    typeof params.sessionId === 'string' && /^[a-zA-Z0-9_-]{4,80}$/.test(params.sessionId.trim())
      ? params.sessionId.trim()
      : 'bakpia-session';

  const webhookUrl = resolveWebhookUrl();

  const sanitizedCart: CartContext =
    params.cart && typeof params.cart === 'object' && Array.isArray(params.cart.items)
      ? {
          totalItems:
            typeof params.cart.totalItems === 'number' && Number.isFinite(params.cart.totalItems)
              ? Math.max(0, Math.min(Math.floor(params.cart.totalItems), 999))
              : 0,
          totalPrice:
            typeof params.cart.totalPrice === 'number' && Number.isFinite(params.cart.totalPrice)
              ? Math.max(0, Math.floor(params.cart.totalPrice))
              : 0,
          items: params.cart.items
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

  const payload = {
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
  };

  let response: Response;
  try {
    response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain;q=0.9',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new Error('Layanan chatbot n8n tidak merespons tepat waktu. Silakan coba lagi.');
    }
    throw new Error('Gagal terhubung ke server webhook n8n. Periksa koneksi lalu coba lagi.');
  }

  const rawBody = await response.text();
  let parsedBody: unknown = rawBody;
  try {
    parsedBody = rawBody ? JSON.parse(rawBody) : null;
  } catch {
    parsedBody = rawBody;
  }

  if (!response.ok) {
    if (
      response.status === 404 &&
      typeof rawBody === 'string' &&
      rawBody.toLowerCase().includes('not registered')
    ) {
      const isTestUrl = webhookUrl.includes('/webhook-test/');
      throw new Error(
        isTestUrl
          ? 'Webhook test n8n belum dalam mode mendengar (404). Klik tombol "Execute workflow" atau "Listen for test event" di editor n8n lalu kirim ulang pesan.'
          : 'Webhook n8n belum aktif (404). Pastikan workflow di editor n8n sudah diaktifkan (Active) untuk URL produksi.'
      );
    }

    const upstreamMsg = extractReplyText(parsedBody);
    if (
      response.status === 500 &&
      upstreamMsg?.toLowerCase().includes('error in workflow')
    ) {
      throw new Error(
        'Webhook n8n sudah terhubung, tetapi terjadi error di dalam workflow n8n ("Error in workflow"). Silakan buka tab Executions di n8n untuk memeriksa node yang gagal (misalnya API key AI, mapping input, atau Respond to Webhook).'
      );
    }

    throw new Error(
      upstreamMsg
        ? `Webhook n8n mengembalikan error (${response.status}): ${upstreamMsg}`
        : `Webhook n8n mengembalikan status error ${response.status}.`
    );
  }

  const replyText = extractReplyText(parsedBody);
  if (!replyText) {
    throw new Error(
      'Webhook n8n merespons tanpa isi pesan. Pastikan node Respond to Webhook mengembalikan teks jawaban (misalnya field "output" atau "reply").'
    );
  }

  return replyText;
}
