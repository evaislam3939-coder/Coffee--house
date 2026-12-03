import { useMemo, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { OrderDrawer, type CartEntry } from './components/OrderDrawer';
import { TestimonialsSection } from './components/TestimonialsSection';
import type { MenuItem } from './data/coffeeData';

export default function App() {
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>('storefront');
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const totalCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart],
  );

  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    for (const entry of cart) {
      map[entry.item.id] = entry.quantity;
    }
    return map;
  }, [cart]);

  const handleAddToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.item.id === id
            ? { ...entry, quantity: entry.quantity + delta }
            : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((entry) => entry.item.id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleOpenAdmin = () => {
    setDrawerOpen(false);
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (viewMode === 'admin') {
    return (
      <AdminDashboard
        onExit={() => {
          setViewMode('storefront');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onBrowseMenu={() => {
          setViewMode('storefront');
          window.setTimeout(() => {
            document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
          }, 60);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F6] text-[#1C1412]">
      <Navbar
        cartCount={totalCount}
        onOpenOrderDrawer={() => setDrawerOpen(true)}
        onOpenAdmin={handleOpenAdmin}
      />

      <main className="flex-1">
        <HeroSection onOrderNow={() => setDrawerOpen(true)} />
        <AboutSection />
        <MenuSection
          onAddToCart={handleAddToCart}
          cartQuantities={cartQuantities}
        />
        <TestimonialsSection />
        <GallerySection />
        <ContactSection />
      </main>

      <Footer onOpenAdmin={handleOpenAdmin} />

      <OrderDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        entries={cart}
        onUpdateQty={handleUpdateQty}
        onAddItem={handleAddToCart}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
