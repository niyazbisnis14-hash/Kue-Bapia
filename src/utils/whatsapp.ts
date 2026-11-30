import { STORE_INFO, formatRupiah } from '../data/products';
import type { CartItem } from '../hooks/useCart';

export interface CheckoutFormData {
  fullName: string;
  whatsappNumber: string;
  address: string;
  notes: string;
}

export function getStoreWhatsAppNumber(): string {
  const envNumber = import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined;
  const raw = (envNumber && envNumber.trim().length > 0 ? envNumber : STORE_INFO.whatsappNumber)
    .replace(/[^\d]/g, '');

  if (raw.startsWith('0')) {
    return `62${raw.slice(1)}`;
  }
  return raw || STORE_INFO.whatsappNumber;
}

export function buildOrderWhatsAppMessage(
  form: CheckoutFormData,
  items: CartItem[],
  totalPrice: number
): string {
  const totalBoxes = items.reduce((sum, item) => sum + item.quantity, 0);
  const itemLines = items
    .map(
      (item, index) =>
        `${index + 1}. ${item.product.name} (${item.product.unitLabel})\n   ${item.quantity} kotak x ${formatRupiah(item.product.price)} = ${formatRupiah(item.subtotal)}`
    )
    .join('\n');

  const notesLine = form.notes.trim() ? form.notes.trim() : '-';

  return [
    `Halo *${STORE_INFO.name}*!`,
    'Saya ingin memesan bakpia melalui website dengan rincian berikut:',
    '',
    '*DATA PELANGGAN*',
    `Nama: ${form.fullName.trim()}`,
    `No. WhatsApp: ${form.whatsappNumber.trim()}`,
    `Alamat Pengiriman: ${form.address.trim()}`,
    `Catatan Tambahan: ${notesLine}`,
    '',
    '*RINCIAN PESANAN*',
    itemLines,
    '',
    `Jumlah Total: ${totalBoxes} kotak`,
    `*TOTAL PEMBAYARAN: ${formatRupiah(totalPrice)}*`,
    'Metode Pengiriman: Diantar ke alamat pelanggan (Delivery)',
    '',
    'Mohon konfirmasi pesanan dan estimasi pengantarannya. Terima kasih!',
  ].join('\n');
}

export function buildOrderWhatsAppUrl(
  form: CheckoutFormData,
  items: CartItem[],
  totalPrice: number
): string {
  const number = getStoreWhatsAppNumber();
  const message = buildOrderWhatsAppMessage(form, items, totalPrice);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralWhatsAppUrl(customMessage?: string): string {
  const number = getStoreWhatsAppNumber();
  const defaultMsg = `Halo ${STORE_INFO.name} Jeulingke, saya ingin bertanya mengenai varian bakpia dan pemesanan.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(customMessage || defaultMsg)}`;
}
