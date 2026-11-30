import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE, STORE_INFO } from '../data/products';
import { ProductImage } from './ProductImage';

const HIGHLIGHTS = [
  { value: '8 Varian Rasa', label: 'Klasik hingga spesial modern' },
  { value: '15 Pcs / Kotak', label: 'Porsi pas untuk keluarga & oleh-oleh' },
  { value: 'Panggang Segar', label: 'Kulit tipis berlapis lembut' },
  { value: 'Antar ke Alamat', label: 'Pengiriman area Banda Aceh' },
] as const;

export function HeroSection() {
  return (
    <section id="beranda" className="pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial copy column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-[#1B4332] tracking-wide mb-4">
              {STORE_INFO.locationShort} <span aria-hidden="true">·</span> Panggang Segar Setiap Hari
            </p>

            <h1 className="font-serif text-[clamp(2.25rem,4vw,3.4rem)] font-semibold leading-[1.12] tracking-tight text-[#1C1917] text-balance mb-5">
              Kelezatan Bakpia dalam Setiap Gigitan
            </h1>

            <p className="text-base text-stone-600 leading-relaxed mb-8 max-w-lg">
              Resep bakpia tradisional dengan sentuhan rasa modern. Kulit lembut berlapis yang
              berpadu dengan isian padat pilihan—dari Kacang Hijau Original hingga Durian Medan—siap
              diantar hangat langsung ke alamat Anda.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#menu"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[46px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
              >
                <span>Pesan Sekarang</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#cara-pesan"
                className="text-sm font-medium text-stone-700 hover:text-[#1B4332] underline underline-offset-4 decoration-stone-300 hover:decoration-[#1B4332] transition-colors whitespace-nowrap shrink-0 py-2"
              >
                Cara Pemesanan
              </a>
            </div>
          </div>

          {/* Primary hero photography */}
          <div className="lg:col-span-7">
            <div className="relative w-full h-[300px] sm:h-[400px] lg:h-full lg:min-h-[440px] rounded-2xl overflow-hidden bg-[#F3F2EE] border border-stone-200/80">
              <ProductImage
                src={HERO_IMAGE}
                alt="Aneka kue bakpia panggang segar Toko Kue Bakpia dengan potongan isian kacang hijau dan cokelat lumer"
                fallbackTitle="Toko Kue Bakpia — Panggang Segar"
                className="object-center"
              />
            </div>
          </div>
        </div>

        {/* Full-width editorial trust strip below hero split */}
        <div className="mt-12 lg:mt-16 pt-8 border-t border-stone-200 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          {HIGHLIGHTS.map((item) => (
            <div key={item.value}>
              <p className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917] tabular-nums">
                {item.value}
              </p>
              <p className="text-sm text-stone-600 mt-1 leading-snug">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
