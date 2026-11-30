import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah, STORE_INFO } from '../data/products';
import type { CartItem } from '../hooks/useCart';
import {
  buildOrderWhatsAppMessage,
  buildOrderWhatsAppUrl,
  type CheckoutFormData,
} from '../utils/whatsapp';
import { ProductImage } from './ProductImage';

export type DrawerStep = 'cart' | 'checkout' | 'submitted';

interface CartDrawerProps {
  isOpen: boolean;
  step: DrawerStep;
  onStepChange: (step: DrawerStep) => void;
  onClose: () => void;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  onUpdateQuantity: (productId: string, nextQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

interface FormErrors {
  fullName?: string;
  whatsappNumber?: string;
  address?: string;
}

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  whatsappNumber: '',
  address: '',
  notes: '',
};

export function CartDrawer({
  isOpen,
  step,
  onStepChange,
  onClose,
  items,
  totalItems,
  totalPrice,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedUrl, setSubmittedUrl] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length === 0 && step === 'checkout') {
      onStepChange('cart');
    }
  }, [isOpen, items.length, step, onStepChange]);

  if (!isOpen) return null;

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Masukkan nama lengkap Anda (minimal 2 karakter).';
    }

    const digits = form.whatsappNumber.replace(/[^\d]/g, '');
    if (digits.length < 9 || digits.length > 15 || !/^(08|628)/.test(digits)) {
      nextErrors.whatsappNumber =
        'Masukkan nomor WhatsApp aktif yang valid (contoh: 081234567890).';
    }

    if (form.address.trim().length < 10) {
      nextErrors.address =
        'Masukkan alamat lengkap pengiriman beserta patokan atau kecamatan.';
    }

    return nextErrors;
  };

  const handleFieldChange = (field: keyof CheckoutFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmitOrder = (event: FormEvent) => {
    event.preventDefault();
    if (items.length === 0) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const message = buildOrderWhatsAppMessage(form, items, totalPrice);
    const url = buildOrderWhatsAppUrl(form, items, totalPrice);

    setSubmittedMessage(message);
    setSubmittedUrl(url);
    setCopied(false);
    onStepChange('submitted');

    // Open WhatsApp link safely using an anchor element (avoids window.open blockers)
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyMessage = async () => {
    if (!submittedMessage) return;
    try {
      await navigator.clipboard.writeText(submittedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleFinishAndClear = () => {
    onClearCart();
    setForm(INITIAL_FORM);
    setErrors({});
    onStepChange('cart');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#1C1917]/45 backdrop-blur-[2px] transition-opacity"
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div className="relative z-10 w-full max-w-lg bg-[#FAFAFA] h-full flex flex-col border-l border-stone-200 shadow-2xl">
        {/* Drawer header */}
        <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => onStepChange('cart')}
                aria-label="Kembali ke keranjang"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0">
              <h2
                id="cart-drawer-title"
                className="font-serif text-xl font-semibold text-[#1C1917] truncate"
              >
                {step === 'cart' && 'Keranjang Belanja'}
                {step === 'checkout' && 'Formulir Pemesanan'}
                {step === 'submitted' && 'Pesanan Siap Dikirim'}
              </h2>
              <p className="text-xs text-stone-500 tabular-nums">
                {step === 'submitted'
                  ? `WhatsApp ${STORE_INFO.name}: ${STORE_INFO.whatsappDisplay}`
                  : `${totalItems} kotak dipilih · 15 pcs/kotak`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-stone-600 hover:text-[#1C1917] hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* STEP 1: CART VIEW */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-[#F3F2EE] flex items-center justify-center text-stone-500 mb-4">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#1C1917] mb-2">
                    Keranjang Anda Masih Kosong
                  </h3>
                  <p className="text-sm text-stone-600 max-w-xs mb-6 leading-relaxed">
                    Pilih varian bakpia favorit Anda dari katalog untuk mulai memesan.
                  </p>
                  <a
                    href="#menu"
                    onClick={onClose}
                    className="inline-flex items-center justify-center px-5 py-2.5 min-h-[42px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium transition-colors"
                  >
                    Lihat Menu Bakpia
                  </a>
                </div>
              ) : (
                <ul className="divide-y divide-stone-200">
                  {items.map(({ product, quantity, subtotal }) => (
                    <li key={product.id} className="py-4 first:pt-0 flex gap-4">
                      <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F3F2EE] border border-stone-200 shrink-0">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          fallbackTitle={product.name}
                          accentHex={product.accentHex}
                          className={product.imageClassName}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-serif text-base font-semibold text-[#1C1917] leading-snug">
                              {product.name}
                            </h3>
                            <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
                              {product.unitLabel} · {formatRupiah(product.price)}/kotak
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`Hapus ${product.name} dari keranjang`}
                            className="p-1.5 rounded-md text-stone-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-white border border-stone-200">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                              aria-label={`Kurangi ${product.name}`}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#1C1917] hover:bg-stone-100 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-8 text-center text-sm font-semibold text-[#1C1917] tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                              aria-label={`Tambah ${product.name}`}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#1C1917] hover:bg-stone-100 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#1C1917] tabular-nums">
                            {formatRupiah(subtotal)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 bg-white border-t border-stone-200 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>Total Produk</span>
                    <span className="tabular-nums font-medium text-[#1C1917]">
                      {totalItems} kotak ({totalItems * 15} pcs)
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Pengiriman</span>
                    <span className="text-[#1C1917]">Diantar ke alamat (Delivery)</span>
                  </div>
                  <div className="pt-2.5 mt-2 border-t border-stone-200 flex justify-between items-baseline">
                    <span className="font-semibold text-[#1C1917]">Total Pembayaran</span>
                    <span className="font-serif text-xl font-bold text-[#1B4332] tabular-nums">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="px-3.5 py-3 min-h-[44px] rounded-lg border border-stone-200 text-xs font-medium text-stone-600 hover:text-red-700 hover:border-red-200 hover:bg-red-50/60 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Kosongkan
                  </button>
                  <button
                    type="button"
                    onClick={() => onStepChange('checkout')}
                    className="flex-1 px-5 py-3 min-h-[44px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
                  >
                    Lanjut ke Pemesanan
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT FORM VIEW */}
        {step === 'checkout' && (
          <form onSubmit={handleSubmitOrder} noValidate className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Order summary recap */}
              <div className="bg-[#F3F2EE] border border-stone-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-stone-500 tracking-wide mb-3">
                  Ringkasan Pesanan ({totalItems} kotak)
                </p>
                <ul className="space-y-2 text-sm">
                  {items.map(({ product, quantity, subtotal }) => (
                    <li key={product.id} className="flex justify-between gap-3">
                      <span className="text-stone-700">
                        {product.name}{' '}
                        <span className="text-stone-500 tabular-nums">x{quantity}</span>
                      </span>
                      <span className="font-semibold text-[#1C1917] tabular-nums shrink-0">
                        {formatRupiah(subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 pt-3 border-t border-stone-300/80 flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-[#1C1917]">Total Pembayaran</span>
                  <span className="font-serif text-lg font-bold text-[#1B4332] tabular-nums">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
              </div>

              {/* Customer fields */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-sm font-medium text-[#1C1917] mb-1.5"
                  >
                    Nama Lengkap <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    placeholder="Contoh: Siti Rahmah"
                    aria-invalid={Boolean(errors.fullName)}
                    className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1B4332] ${
                      errors.fullName ? 'border-red-500' : 'border-stone-300'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-whatsapp"
                    className="block text-sm font-medium text-[#1C1917] mb-1.5"
                  >
                    Nomor WhatsApp Aktif <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="checkout-whatsapp"
                    type="tel"
                    required
                    value={form.whatsappNumber}
                    onChange={(e) => handleFieldChange('whatsappNumber', e.target.value)}
                    placeholder="Contoh: 081234567890"
                    aria-invalid={Boolean(errors.whatsappNumber)}
                    className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border text-sm text-[#1C1917] placeholder:text-stone-400 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1B4332] ${
                      errors.whatsappNumber ? 'border-red-500' : 'border-stone-300'
                    }`}
                  />
                  {errors.whatsappNumber && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.whatsappNumber}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-medium text-[#1C1917] mb-1.5"
                  >
                    Alamat Lengkap Pengiriman <span className="text-red-700">*</span>
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    required
                    value={form.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    placeholder="Jalan, nomor rumah, gampong/kelurahan, kecamatan, dan patokan di Banda Aceh"
                    aria-invalid={Boolean(errors.address)}
                    className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1B4332] ${
                      errors.address ? 'border-red-500' : 'border-stone-300'
                    }`}
                  />
                  {errors.address && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.address}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-notes"
                    className="block text-sm font-medium text-[#1C1917] mb-1.5"
                  >
                    Catatan Tambahan{' '}
                    <span className="text-stone-400 font-normal">(Opsional)</span>
                  </label>
                  <textarea
                    id="checkout-notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => handleFieldChange('notes', e.target.value)}
                    placeholder="Contoh: Antar pukul 16.00 WIB atau pisahkan kantong untuk oleh-oleh"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-stone-300 text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-white border-t border-stone-200 space-y-2.5">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
              >
                <span>Pesan Sekarang via WhatsApp</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              <p className="text-xs text-center text-stone-500">
                Detail pesanan otomatis diteruskan ke WhatsApp {STORE_INFO.whatsappDisplay}
              </p>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMATION VIEW */}
        {step === 'submitted' && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#1B4332]/8 border border-[#1B4332]/20">
                <CheckCircle2
                  className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-serif text-base font-semibold text-[#1C1917]">
                    Format Pesanan WhatsApp Siap Dikirim
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                    Jika jendela WhatsApp belum terbuka otomatis, klik tombol di bawah untuk
                    mengirim konfirmasi pesanan ke {STORE_INFO.name}.
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-stone-500 tracking-wide">
                    Pratinjau Pesan WhatsApp
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B4332] hover:underline cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Salin Pesan</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs text-stone-700 bg-white border border-stone-200 rounded-xl p-4 leading-relaxed">
                  {submittedMessage}
                </pre>
              </div>
            </div>

            <div className="px-6 py-4 bg-white border-t border-stone-200 space-y-2.5">
              <a
                href={submittedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors"
              >
                <span>Buka WhatsApp Sekarang</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleFinishAndClear}
                className="w-full px-5 py-2.5 min-h-[42px] rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-medium transition-colors cursor-pointer"
              >
                Selesai & Kosongkan Keranjang
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
