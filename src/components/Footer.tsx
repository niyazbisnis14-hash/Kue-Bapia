import { STORE_INFO } from '../data/products';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

const FOOTER_LINKS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Tentang Kami', href: '#tentang-kami' },
  { label: 'Menu Bakpia', href: '#menu' },
  { label: 'Cara Pemesanan', href: '#cara-pesan' },
  { label: 'Lokasi', href: '#lokasi' },
  { label: 'Kontak', href: '#kontak' },
] as const;

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#1C1917] text-stone-200 border-t border-stone-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-stone-800">
          {/* Brand identity */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-4">
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-lg bg-[#1B4332] text-white flex items-center justify-center font-serif font-semibold text-base"
              >
                B
              </span>
              <span className="font-serif text-xl font-semibold text-white tracking-wide">
                {STORE_INFO.name}
              </span>
            </div>
            <p className="text-sm text-stone-300 leading-relaxed max-w-sm">
              UMKM kuliner spesialis kue bakpia panggang segar di Jeulingke, Banda Aceh. Menghadirkan
              8 varian rasa pilihan isi 15 pcs per kotak untuk camilan dan oleh-oleh keluarga.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold text-stone-400 tracking-wide mb-4">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-stone-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Location & Contact */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold text-stone-400 tracking-wide mb-4">
              Lokasi & Kontak
            </h3>
            <div className="space-y-3 text-sm text-stone-300">
              <p>{STORE_INFO.locationFull}</p>
              <p>{STORE_INFO.operatingHours}</p>
              <p>
                WhatsApp:{' '}
                <a
                  href={buildGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white font-medium underline underline-offset-4 decoration-stone-600 hover:decoration-white tabular-nums"
                >
                  {STORE_INFO.whatsappDisplay}
                </a>
              </p>
              <p>
                <a
                  href={STORE_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-300 hover:text-white underline underline-offset-4 decoration-stone-600"
                >
                  Buka Google Maps
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-stone-400">
          <p>
            © {year} {STORE_INFO.name}. Seluruh hak cipta dilindungi.
          </p>
          <p>{STORE_INFO.locationShort} · Pengiriman Delivery</p>
        </div>
      </div>
    </footer>
  );
}
