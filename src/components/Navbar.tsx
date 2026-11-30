import { useEffect, useState } from 'react';
import {
  BookOpen,
  Home,
  MapPin,
  Menu,
  Phone,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { formatRupiah, STORE_INFO } from '../data/products';

interface NavbarProps {
  totalItems: number;
  totalPrice: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { id: 'beranda', label: 'Beranda', href: '#beranda', icon: Home },
  { id: 'tentang-kami', label: 'Tentang Kami', href: '#tentang-kami', icon: BookOpen },
  { id: 'menu', label: 'Menu Bakpia', href: '#menu', icon: UtensilsCrossed },
  { id: 'lokasi', label: 'Lokasi', href: '#lokasi', icon: MapPin },
  { id: 'kontak', label: 'Kontak', href: '#kontak', icon: Phone },
] as const;

export function Navbar({ totalItems, totalPrice, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('beranda');

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((item) => item.id);

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      let current = sectionIds[0];

      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= scrollPosition) {
          current = id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-stone-200/90">
      {/* Brand header */}
      <div className="px-6 pt-7 pb-6 border-b border-stone-200/70 flex items-center justify-between gap-3">
        <a
          href="#beranda"
          onClick={() => handleNavClick('beranda')}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] rounded-md"
        >
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-lg bg-[#1B4332] text-white flex items-center justify-center font-serif font-semibold text-lg shrink-0"
          >
            B
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight text-[#1C1917]">
            {STORE_INFO.name}
          </span>
        </a>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup sidebar navigasi"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation links */}
      <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto px-4 py-6">
        <ul className="space-y-1">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = activeId === link.id;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => handleNavClick(link.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`flex items-center gap-3 px-3.5 py-2.5 min-h-[42px] rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                    isActive
                      ? 'bg-[#1B4332]/10 text-[#1B4332] font-semibold'
                      : 'text-stone-600 hover:bg-[#F3F2EE] hover:text-[#1C1917]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#1B4332]' : 'text-stone-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{link.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom cart summary & store quick info */}
      <div className="p-4 border-t border-stone-200/80 space-y-4 bg-[#FAFAFA]/70">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onOpenCart();
          }}
          aria-label={`Buka keranjang belanja, ${totalItems} kotak`}
          className="w-full flex items-center justify-between gap-2 px-4 py-3 min-h-[46px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
        >
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Keranjang</span>
          </span>
          <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded bg-white/18 text-xs font-semibold tabular-nums">
            {totalItems}
          </span>
        </button>

        {totalItems > 0 && (
          <div className="flex items-center justify-between px-1 text-xs text-stone-600">
            <span>Subtotal sementara</span>
            <span className="font-semibold text-[#1C1917] tabular-nums">
              {formatRupiah(totalPrice)}
            </span>
          </div>
        )}

        <div className="pt-3 border-t border-stone-200/80 px-1 space-y-1 text-xs text-stone-500">
          <p className="font-medium text-stone-700">{STORE_INFO.locationShort}</p>
          <p>{STORE_INFO.operatingHours}</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent left sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Compact mobile/tablet top bar to open left sidebar & cart */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-stone-200/80 px-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka sidebar navigasi"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-200 bg-white text-[#1C1917] hover:bg-stone-100 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <a
            href="#beranda"
            className="font-serif text-base sm:text-lg font-semibold tracking-tight text-[#1C1917] whitespace-nowrap truncate"
          >
            {STORE_INFO.name}
          </a>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Buka keranjang belanja, ${totalItems} kotak`}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="tabular-nums font-semibold">{totalItems}</span>
        </button>
      </header>

      {/* Mobile/tablet slide-in left sidebar drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Sidebar navigasi"
        >
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#1C1917]/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
