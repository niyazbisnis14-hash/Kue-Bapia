export type ProductCategory = 'Semua' | 'Klasik' | 'Cokelat & Keju' | 'Spesial';

export interface Product {
  id: string;
  name: string;
  pcsPerBox: number;
  unitLabel: string;
  price: number;
  category: Exclude<ProductCategory, 'Semua'>;
  shortDescription: string;
  flavorNote: string;
  image: string;
  imageClassName?: string;
  accentHex: string;
}

export const STORE_INFO = {
  name: 'Toko Kue Bakpia',
  tagline: 'Kelezatan Bakpia Tradisional dengan Sentuhan Modern',
  locationShort: 'Jeulingke, Banda Aceh',
  locationFull: 'Jeulingke, Kec. Syiah Kuala, Kota Banda Aceh, Aceh',
  whatsappDisplay: '0897-6547-4876',
  whatsappNumber: '6289765474876',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Jeulingke,+Banda+Aceh',
  operatingHours: 'Setiap Hari, 08.00 – 21.00 WIB',
  deliveryInfo: 'Pengantaran langsung (delivery) ke alamat pelanggan area Banda Aceh dan sekitarnya.',
} as const;

export const HERO_IMAGE = '/src/assets/images/hero_bakpia_artisan_1796077579596.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'bapia-kacang-hijau-original',
    name: 'Bapia Kacang Hijau Original',
    pcsPerBox: 15,
    unitLabel: '15 pcs/kotak',
    price: 35000,
    category: 'Klasik',
    shortDescription: 'Isian kacang hijau kupas lembut dengan manis pas dan kulit tipis berlapis.',
    flavorNote: 'Favorit Klasik',
    image: '/src/assets/images/bakpia_kacang_hijau_1796077580360.jpg',
    imageClassName: 'object-center',
    accentHex: '#D4A853',
  },
  {
    id: 'bapia-kumbu-hitam',
    name: 'Bapia Kumbu Hitam',
    pcsPerBox: 15,
    unitLabel: '15 pcs/kotak',
    price: 35000,
    category: 'Klasik',
    shortDescription: 'Pasta kacang hitam legam yang pulen, harum, dan kaya rasa tradisional.',
    flavorNote: 'Aroma Autentik',
    image: '/src/assets/images/bakpia_kumbu_hitam_1796077581933.jpg',
    imageClassName: 'object-center',
    accentHex: '#3B2F2F',
  },
  {
    id: 'bapia-cokelat-lumer',
    name: 'Bapia Cokelat Lumer',
    pcsPerBox: 15,
    unitLabel: '15 pcs/kotak',
    price: 38000,
    category: 'Cokelat & Keju',
    shortDescription: 'Isian cokelat pekat lembut yang lumer di mulut, cocok disantap hangat.',
    flavorNote: 'Paling Laris',
    image: '/src/assets/images/bakpia_cokelat_lumer_1796077582909.jpg',
    imageClassName: 'object-center',
    accentHex: '#4E2A1E',
  },
  {
    id: 'bapia-keju-spesial',
    name: 'Bapia Keju Spesial',
    pcsPerBox: 15,
    unitLabel: '15 pcs/kotak',
    price: 40000,
    category: 'Cokelat & Keju',
    shortDescription: 'Perpaduan keju cheddar gurih dan isian lembut dengan taburan panggang.',
    flavorNote: 'Gurih Creamy',
    image: '/src/assets/images/bakpia_keju_spesial_1796077583965.jpg',
    imageClassName: 'object-center',
    accentHex: '#C9973B',
  },
  {
    id: 'bapia-cokelat-keju',
    name: 'Bapia Cokelat Keju',
    pcsPerBox: 15,
    unitLabel: '15 pcs/kotak',
    price: 42000,
    category: 'Cokelat & Keju',
    shortDescription: 'Harmoni cokelat manis legit dan keju gurih dalam satu gigitan renyah.',
    flavorNote: 'Dua Rasa Favorit',
    image: '/src/assets/images/hero_bakpia_artisan_1796077579596.jpg',
    imageClassName: 'object-[50%_68%] scale-[1.12]',
    accentHex: '#6B4226',
  },
  {
    id: 'bapia-pandan-suji',
    name: 'Bapia Pandan Suji',
    pcsPerBox: 15,
    unitLabel: '15 pcs/kotak',
    price: 36000,
    category: 'Spesial',
    shortDescription: 'Wangi alami daun pandan dan suji dengan tekstur isian halus menyegarkan.',
    flavorNote: 'Harum Alami',
    image: '/src/assets/images/bakpia_pandan_matcha_1796077585696.jpg',
    imageClassName: 'object-center',
    accentHex: '#2D6A4F',
  },
  {
    id: 'bapia-durian-medan',
    name: 'Bapia Durian Medan',
    pcsPerBox: 15,
    unitLabel: '15 pcs/kotak',
    price: 45000,
    category: 'Spesial',
    shortDescription: 'Olahan daging durian Medan asli yang legit, kental, dan beraroma khas.',
    flavorNote: 'Varian Premium',
    image: '/src/assets/images/bakpia_keju_spesial_1796077583965.jpg',
    imageClassName: 'object-[32%_68%] scale-[1.18] saturate-[1.2] sepia-[0.14]',
    accentHex: '#C7922E',
  },
  {
    id: 'bapia-matcha-greentea',
    name: 'Bapia Matcha Greentea',
    pcsPerBox: 15,
    unitLabel: '15 pcs/kotak',
    price: 40000,
    category: 'Spesial',
    shortDescription: 'Isian matcha teh hijau yang lembut dengan keseimbangan manis dan earthy.',
    flavorNote: 'Sentuhan Modern',
    image: '/src/assets/images/bakpia_pandan_matcha_1796077585696.jpg',
    imageClassName: 'object-[64%_62%] scale-[1.16] saturate-[0.78] contrast-[1.04] hue-rotate-[-8deg]',
    accentHex: '#4A6B3E',
  },
];

export const ORDER_STEPS = [
  {
    number: '01',
    title: 'Pilih Varian Bakpia',
    description: 'Jelajahi 8 varian rasa favorit mulai dari klasik hingga spesial.',
  },
  {
    number: '02',
    title: 'Tambahkan ke Keranjang',
    description: 'Atur jumlah kotak sesuai kebutuhan camilan atau oleh-oleh Anda.',
  },
  {
    number: '03',
    title: 'Isi Formulir Pemesanan',
    description: 'Lengkapi nama, nomor WhatsApp aktif, dan alamat pengantaran.',
  },
  {
    number: '04',
    title: 'Konfirmasi via Chat Asisten atau WhatsApp',
    description:
      'Kirim konfirmasi pesanan melalui Chat Asisten di website atau langsung ke WhatsApp resmi kami.',
  },
  {
    number: '05',
    title: 'Pesanan Diantar ke Alamat',
    description: 'Bakpia segar dikemas rapi dan diantar langsung ke lokasi Anda.',
  },
] as const;

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`;
}
