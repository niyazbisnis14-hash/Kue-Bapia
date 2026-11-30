import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { CartDrawer, type DrawerStep } from './components/CartDrawer';
import { ChatWidget } from './components/ChatWidget';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LocationContactSection } from './components/LocationContactSection';
import { MenuCatalog } from './components/MenuCatalog';
import { Navbar } from './components/Navbar';
import { OrderStepsSection } from './components/OrderStepsSection';
import type { Product } from './data/products';
import { useCart } from './hooks/useCart';

export default function App() {
  const {
    items,
    totalItems,
    totalPrice,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getItemQuantity,
  } = useCart();

  const [cartOpen, setCartOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<DrawerStep>('cart');
  const [toastProductName, setToastProductName] = useState<string | null>(null);

  useEffect(() => {
    if (!toastProductName) return;
    const timer = window.setTimeout(() => setToastProductName(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastProductName]);

  const handleOpenCart = () => {
    setDrawerStep('cart');
    setCartOpen(true);
  };

  const handleOpenCheckout = () => {
    setDrawerStep(items.length > 0 ? 'checkout' : 'cart');
    setCartOpen(true);
  };

  const handleAddToCart = (product: Product) => {
    addItem(product.id, 1);
    setToastProductName(product.name);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAFAFA] text-[#1C1917]">
      <Navbar
        totalItems={totalItems}
        totalPrice={totalPrice}
        onOpenCart={handleOpenCart}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1">
          <HeroSection />
          <AboutSection />
          <MenuCatalog
            getItemQuantity={getItemQuantity}
            onAddItem={handleAddToCart}
            onUpdateQuantity={updateQuantity}
          />
          <OrderStepsSection />
          <LocationContactSection />
        </main>

        <Footer />
      </div>

      {/* Subtle feedback toast when adding a product */}
      {toastProductName && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 lg:left-[17.5rem] z-30 max-w-[calc(100vw-6rem)] bg-[#1C1917] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 text-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="truncate">
            <strong>{toastProductName}</strong> masuk keranjang
          </span>
          <button
            type="button"
            onClick={() => {
              setToastProductName(null);
              handleOpenCart();
            }}
            className="text-xs font-semibold text-emerald-300 hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Keranjang
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={cartOpen}
        step={drawerStep}
        onStepChange={setDrawerStep}
        onClose={() => setCartOpen(false)}
        items={items}
        totalItems={totalItems}
        totalPrice={totalPrice}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
      />

      <ChatWidget
        items={items}
        totalItems={totalItems}
        totalPrice={totalPrice}
        onOpenCart={handleOpenCart}
        onOpenCheckout={handleOpenCheckout}
      />
    </div>
  );
}
