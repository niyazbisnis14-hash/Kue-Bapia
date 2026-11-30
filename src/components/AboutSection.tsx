const CRAFT_PILLARS = [
  {
    index: '01.',
    title: 'Kulit Tipis Berlapis & Lembut',
    description:
      'Diuleni dengan takaran seimbang dan dipanggang pada suhu terukur sehingga menghasilkan tekstur kulit lembut yang renyah ringan tanpa terasa kering.',
  },
  {
    index: '02.',
    title: 'Delapan Varian Rasa Pilihan',
    description:
      'Memadukan kehangatan rasa klasik seperti Kacang Hijau Original dan Kumbu Hitam bersama kreasi favorit masa kini seperti Cokelat Lumer, Keju, hingga Durian Medan.',
  },
  {
    index: '03.',
    title: 'Higienis, Rapi, & Siap Antar',
    description:
      'Setiap kotak berisi 15 pcs bakpia yang dikemas rapi untuk menjaga aroma dan kesegaran—praktis sebagai camilan keluarga maupun buah tangan dari Banda Aceh.',
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="tentang-kami"
      className="py-16 sm:py-20 bg-[#F3F2EE] border-y border-stone-200/80"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left story column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#1B4332] tracking-wide mb-3">
              Tentang Kami
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance mb-5">
              Tradisi Rasa yang Dirawat untuk Meja Keluarga Anda
            </h2>
            <p className="text-base text-stone-600 leading-relaxed mb-4">
              Berangkat dari dapur rumahan di Jeulingke, Banda Aceh,{' '}
              <strong className="font-semibold text-[#1C1917]">Toko Kue Bakpia</strong> hadir
              membawa cita rasa bakpia yang lembut, padat isian, dan selalu segar saat diterima
              pelanggan.
            </p>
            <p className="text-base text-stone-600 leading-relaxed">
              Baik untuk menemani secangkir kopi sore bersama keluarga, suguhan tamu, maupun buah
              tangan wisatawan, kami mengutamakan bahan pilihan serta kemudahan pemesanan online
              dengan layanan antar langsung ke alamat Anda.
            </p>
          </div>

          {/* Right structured quality list */}
          <div className="lg:col-span-7 divide-y divide-stone-300/80 border-t border-b border-stone-300/80">
            {CRAFT_PILLARS.map((pillar) => (
              <div key={pillar.index} className="py-6 first:pt-6 last:pb-6">
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5">
                  <span className="font-serif text-base font-semibold text-[#1B4332] tabular-nums shrink-0">
                    {pillar.index}
                  </span>
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
                      {pillar.title}
                    </h3>
                    <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
