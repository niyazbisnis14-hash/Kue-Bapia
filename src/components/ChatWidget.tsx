import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  MessageCircle,
  Send,
  ShoppingBag,
  X,
} from 'lucide-react';
import { STORE_INFO } from '../data/products';
import type { CartItem } from '../hooks/useCart';

interface AttachedImage {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  base64: string;
  dataUrl: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: {
    fileName: string;
    dataUrl: string;
  };
}

interface ChatWidgetProps {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  onOpenCart: () => void;
  onOpenCheckout: () => void;
}

const SESSION_STORAGE_KEY = 'toko_kue_bakpia_chat_session_v1';
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'bakpia-session';
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,80}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `bakpia-${crypto.randomUUID()}`
        : `bakpia-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `bakpia-${Date.now()}`;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome-greeting',
  role: 'model',
  text: `Halo! Selamat datang di ${STORE_INFO.name}, ${STORE_INFO.locationShort}. Saya siap membantu informasi menu, harga, isi kotak, rekomendasi rasa, hingga konfirmasi pemesanan. Anda juga dapat mengirim gambar (seperti contoh varian atau bukti pembayaran) langsung di sini.`,
};

const QUICK_PROMPTS = [
  'Lihat daftar menu dan harga',
  'Rekomendasi rasa paling favorit',
  'Lokasi toko dan cara pesan',
] as const;

export function ChatWidget({
  items,
  totalItems,
  totalPrice,
  onOpenCart,
  onOpenCheckout,
}: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState<AttachedImage | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPayload, setLastFailedPayload] = useState<{
    text: string;
    image: AttachedImage | null;
  } | null>(null);
  const [sessionId] = useState<string>(() => getOrCreateSessionId());
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, messages, isLoading, pendingImage]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const readImageFile = (file: File) => {
    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      setErrorMsg('Format gambar tidak didukung. Pilih file JPG, PNG, WebP, atau GIF.');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrorMsg('Ukuran gambar maksimal 4 MB. Silakan pilih gambar yang lebih kecil.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (!result.startsWith('data:image/') || commaIdx === -1) {
        setErrorMsg('Gagal membaca file gambar. Silakan coba gambar lain.');
        return;
      }

      setErrorMsg(null);
      setPendingImage({
        fileName: file.name || 'gambar.jpg',
        mimeType: file.type.toLowerCase(),
        sizeBytes: file.size,
        base64: result.slice(commaIdx + 1),
        dataUrl: result,
      });
    };
    reader.onerror = () => {
      setErrorMsg('Gagal membaca file gambar. Silakan coba lagi.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    readImageFile(file);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const clipboardItems = event.clipboardData?.items;
    if (!clipboardItems) return;
    for (const item of Array.from(clipboardItems)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          event.preventDefault();
          readImageFile(file);
          return;
        }
      }
    }
  };

  const sendMessage = async (
    rawText: string,
    attachedImage: AttachedImage | null = null,
    isRetry = false
  ) => {
    const trimmed = rawText.trim();
    if ((!trimmed && !attachedImage) || isLoading) return;

    const historyForApi = messages.map((m) => ({
      role: m.role,
      text: m.text || (m.image ? `[Mengirim gambar: ${m.image.fileName}]` : ''),
    }));

    const userTextForApi =
      trimmed || (attachedImage ? `[Mengirim gambar: ${attachedImage.fileName}]` : '');

    if (!isRetry) {
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
        image: attachedImage
          ? {
              fileName: attachedImage.fileName,
              dataUrl: attachedImage.dataUrl,
            }
          : undefined,
      };
      setMessages((prev) => [...prev, userMessage]);
      historyForApi.push({ role: 'user', text: userTextForApi });
    } else if (
      historyForApi.length === 0 ||
      historyForApi[historyForApi.length - 1].role !== 'user'
    ) {
      historyForApi.push({ role: 'user', text: userTextForApi });
    }

    setInput('');
    setPendingImage(null);
    setErrorMsg(null);
    setLastFailedPayload(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          messages: historyForApi,
          image: attachedImage
            ? {
                fileName: attachedImage.fileName,
                mimeType: attachedImage.mimeType,
                base64: attachedImage.base64,
              }
            : null,
          cart: {
            totalItems,
            totalPrice,
            items: items.map((entry) => ({
              name: entry.product.name,
              quantity: entry.quantity,
              price: entry.product.price,
              subtotal: entry.subtotal,
            })),
          },
        }),
      });

      const rawTextResponse = await response.text();
      const contentType = response.headers.get('content-type') || '';
      const trimmedBody = rawTextResponse.trim();

      let data: { ok?: boolean; reply?: string; error?: string } | null = null;
      if (trimmedBody && !trimmedBody.startsWith('<')) {
        try {
          data = JSON.parse(trimmedBody) as { ok?: boolean; reply?: string; error?: string };
        } catch {
          data = null;
        }
      }

      if (trimmedBody.startsWith('<') || contentType.includes('text/html')) {
        throw new Error(
          'Layanan /api/chat belum aktif dan mengembalikan halaman HTML. Pastikan server backend aktif atau deploy ulang agar fungsi /api/chat di Vercel berjalan.'
        );
      }

      if (!response.ok || data?.ok === false || data?.error) {
        throw new Error(
          data?.error ||
            (trimmedBody && trimmedBody.length < 300 ? trimmedBody : null) ||
            `Layanan chatbot mengembalikan status error (${response.status}). Silakan coba lagi.`
        );
      }

      const replyText = data?.reply?.trim() || (data === null ? trimmedBody : '');
      if (!replyText) {
        throw new Error('Maaf, asisten tidak mengembalikan jawaban. Silakan coba lagi.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: replyText,
        },
      ]);
    } catch (error: unknown) {
      const fallback =
        error instanceof Error
          ? error.message
          : 'Gagal terhubung ke layanan chatbot. Silakan coba lagi.';
      setErrorMsg(fallback);
      setLastFailedPayload({ text: trimmed, image: attachedImage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input, pendingImage, false);
  };

  const canSend = !isLoading && (input.trim().length > 0 || pendingImage !== null);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Chat panel */}
      {isOpen && (
        <section
          aria-label="Asisten Virtual Toko Kue Bakpia"
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] h-[540px] max-h-[78vh] bg-[#FAFAFA] border border-stone-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#1B4332] text-white flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-serif text-base font-semibold leading-tight truncate">
                Asisten {STORE_INFO.name}
              </h2>
              <p className="text-xs text-stone-200/90 truncate">
                Info menu, rekomendasi rasa, & kirim gambar
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup jendela chat"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#FAFAFA]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const parts = msg.text.split(/(\*\*[^*]+\*\*)/g);
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#1B4332] text-white rounded-br-sm'
                        : 'bg-white text-[#1C1917] border border-stone-200 rounded-bl-sm'
                    }`}
                  >
                    {msg.image && (
                      <div className={msg.text ? 'mb-2' : ''}>
                        <img
                          src={msg.image.dataUrl}
                          alt={msg.image.fileName}
                          className="rounded-xl max-h-48 w-auto max-w-full object-cover border border-white/20"
                        />
                      </div>
                    )}
                    {msg.text &&
                      parts.map((part, idx) =>
                        part.startsWith('**') && part.endsWith('**') ? (
                          <strong key={idx} className="font-semibold">
                            {part.slice(2, -2)}
                          </strong>
                        ) : (
                          <span key={idx}>{part}</span>
                        )
                      )}
                  </div>
                </div>
              );
            })}

            {/* Starter quick questions */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-1 flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt, null, false)}
                    className="text-left text-xs font-medium text-[#1B4332] bg-white hover:bg-[#F3F2EE] border border-stone-200 rounded-lg px-3 py-2 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white border border-stone-200 px-3.5 py-2.5 text-xs text-stone-600">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1B4332]" aria-hidden="true" />
                  <span>Sedang memproses pesan...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
                {lastFailedPayload && !isLoading && (
                  <button
                    type="button"
                    onClick={() =>
                      void sendMessage(lastFailedPayload.text, lastFailedPayload.image, true)
                    }
                    className="ml-6 inline-flex items-center px-2.5 py-1 rounded-md bg-white border border-red-200 text-red-800 font-medium hover:bg-red-100/60 transition-colors cursor-pointer"
                  >
                    Coba Kirim Ulang
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Direct Cart / Checkout navigation shortcuts */}
          <div className="px-3.5 py-2 bg-[#F3F2EE] border-t border-stone-200 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenCart();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1917] hover:text-[#1B4332] py-1 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#1B4332]" aria-hidden="true" />
              <span>Buka Keranjang ({totalItems})</span>
            </button>

            {totalItems > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenCheckout();
                }}
                className="text-xs font-semibold text-[#1B4332] hover:underline py-1 cursor-pointer whitespace-nowrap"
              >
                Lanjut Checkout
              </button>
            ) : (
              <a
                href="#menu"
                onClick={() => setIsOpen(false)}
                className="text-xs font-semibold text-[#1B4332] hover:underline py-1 whitespace-nowrap"
              >
                Lihat Menu
              </a>
            )}
          </div>

          {/* Pending image preview bar */}
          {pendingImage && (
            <div className="px-3 py-2 bg-white border-t border-stone-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={pendingImage.dataUrl}
                  alt={pendingImage.fileName}
                  className="w-11 h-11 rounded-lg object-cover border border-stone-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#1C1917] truncate">
                    {pendingImage.fileName}
                  </p>
                  <p className="text-[11px] text-stone-500 tabular-nums">
                    {formatFileSize(pendingImage.sizeBytes)} · Siap dikirim
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingImage(null)}
                aria-label="Hapus gambar yang dipilih"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-stone-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Input form with image upload button */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
              aria-hidden="true"
            />
            <button
              type="button"
              disabled={isLoading}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Unggah gambar"
              title="Kirim gambar (JPG, PNG, WebP, GIF maks. 4 MB)"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-stone-200 bg-[#FAFAFA] hover:bg-[#F3F2EE] text-stone-700 hover:text-[#1B4332] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
            >
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPaste={handlePaste}
              placeholder={
                pendingImage
                  ? 'Tambahkan keterangan gambar (opsional)...'
                  : 'Tanya menu, harga, atau kirim gambar...'
              }
              disabled={isLoading}
              className="flex-1 min-w-0 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#FAFAFA] border border-stone-200 text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
            />

            <button
              type="submit"
              disabled={!canSend}
              aria-label="Kirim pesan"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#1B4332] hover:bg-[#143326] disabled:opacity-45 disabled:cursor-not-allowed text-white transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating chat toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Tutup asisten chat' : 'Buka asisten chat Toko Kue Bakpia'}
        aria-expanded={isOpen}
        className="inline-flex items-center gap-2.5 h-12 px-4 sm:px-5 rounded-full bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium shadow-lg transition-transform duration-150 hover:scale-[1.02] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
      >
        {isOpen ? (
          <>
            <X className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">Tutup Chat</span>
          </>
        ) : (
          <>
            <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">Tanya Asisten</span>
          </>
        )}
      </button>
    </div>
  );
}
