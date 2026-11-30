import { ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { STORE_INFO } from '../data/products';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function LocationContactSection() {
  const whatsappUrl = buildGeneralWhatsAppUrl();

  return (
    <section id="lokasi" className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-12">
          <p className="text-xs font-semibold text-[#1B4332] tracking-wide mb-3">
            Lokasi & Kontak
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance">
            Dapur Kami di Jeulingke, Siap Mengantar ke Alamat Anda
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Location panel */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-500 tracking-wide mb-2">
                Alamat Toko
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mb-3">
                {STORE_INFO.locationShort}
              </h3>
              <p className="text-base text-stone-600 leading-relaxed mb-6">
                {STORE_INFO.locationFull}. Melayani pemesanan online untuk keluarga, camilan
                harian, acara kantor, hingga oleh-oleh khas bagi wisatawan di Banda Aceh.
              </p>

              <dl className="divide-y divide-stone-200/80 border-t border-b border-stone-200/80 text-sm mb-7">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Jam Operasional</dt>
                  <dd className="font-medium text-[#1C1917] text-right">
                    {STORE_INFO.operatingHours}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Pengiriman</dt>
                  <dd className="font-medium text-[#1C1917] text-right">
                    Delivery ke alamat pelanggan
                  </dd>
                </div>
              </dl>
            </div>

            <a
              href={STORE_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-[#1C1917] text-sm font-semibold transition-colors whitespace-nowrap self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
            >
              <MapPin className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
              <span>Lihat Lokasi di Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Contact panel */}
          <div
            id="kontak"
            className="bg-[#F3F2EE] border border-stone-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-stone-500 tracking-wide mb-2">
                Pemesanan & Layanan Pelanggan
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mb-3">
                Hubungi via WhatsApp
              </h3>
              <p className="text-base text-stone-600 leading-relaxed mb-6">
                Punya pertanyaan soal ketersediaan stok hari ini, pemesanan jumlah besar untuk acara
                keluarga, atau pengantaran ke alamat tertentu? Tim kami siap membantu langsung.
              </p>

              <dl className="divide-y divide-stone-300/80 border-t border-b border-stone-300/80 text-sm mb-7">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Nomor WhatsApp</dt>
                  <dd className="font-semibold text-[#1C1917] tabular-nums">
                    {STORE_INFO.whatsappDisplay}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500">Sistem Pemesanan</dt>
                  <dd className="font-medium text-[#1C1917] text-right">
                    Online Website & Konfirmasi WhatsApp
                  </dd>
                </div>
              </dl>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors whitespace-nowrap self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chat WhatsApp ({STORE_INFO.whatsappDisplay})</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
