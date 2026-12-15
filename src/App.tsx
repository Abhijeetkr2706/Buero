/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { BottleSize, Fragrance } from './data/catalog';
import {
  addCartItem,
  getCartCount,
  loadPersistedCart,
  removeCartItem,
  savePersistedCart,
  updateCartQuantity,
  type CartItem,
} from './utils/cart';
import { AboutJournalSection } from './components/AboutJournalSection';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { FragranceDossierModal } from './components/FragranceDossierModal';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectDateSection } from './components/ProjectDateSection';
import { ProjectIntimacySection } from './components/ProjectIntimacySection';
import { ProjectOfficeSection } from './components/ProjectOfficeSection';
import { ProjectsOverview } from './components/ProjectsOverview';

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadPersistedCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [activeDossier, setActiveDossier] = useState<Fragrance | null>(null);
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    savePersistedCart(cartItems);
  }, [cartItems]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const handleAddToCart = (fragrance: Fragrance, size: BottleSize) => {
    setCartItems((prev) => addCartItem(prev, fragrance, size, 1));
    setCartNotice(`${fragrance.name} (${size}) added to cart`);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setCartNotice(null);
    }, 3400);
  };

  const handleUpdateQuantity = (
    fragranceId: string,
    size: BottleSize,
    delta: number,
  ) => {
    setCartItems((prev) => updateCartQuantity(prev, fragranceId, size, delta));
  };

  const handleRemoveItem = (fragranceId: string, size: BottleSize) => {
    setCartItems((prev) => removeCartItem(prev, fragranceId, size));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const cartCount = getCartCount(cartItems);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FFFFFF] text-[#141415]">
        <Header cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

        <main>
          <HeroSection />

          <div className="max-w-[1440px] mx-auto bg-[#FFFFFF]">
            <ProjectsOverview />

            <ProjectOfficeSection
              onAddToCart={handleAddToCart}
              onInspectFragrance={setActiveDossier}
            />

            <ProjectIntimacySection
              onAddToCart={handleAddToCart}
              onInspectFragrance={setActiveDossier}
            />

            <ProjectDateSection
              onAddToCart={handleAddToCart}
              onInspectFragrance={setActiveDossier}
            />

            <AboutJournalSection />
          </div>
        </main>

        <div className="max-w-[1440px] mx-auto bg-[#FFFFFF]">
          <Footer onOpenCart={() => setCartOpen(true)} />
        </div>
      </div>

      {/* Subtle architectural add-to-cart confirmation bar */}
      {cartNotice && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 sm:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-40 bg-[#141415] text-[#FFFFFF] border border-[#FFFFFF]/25 px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 sm:gap-5"
        >
          <span className="text-[11px] tracking-[0.16em] uppercase">{cartNotice}</span>
          <button
            type="button"
            onClick={() => {
              setCartNotice(null);
              setCartOpen(true);
            }}
            className="text-[10px] font-medium tracking-[0.22em] uppercase border-b border-[#7C606B] pb-0.5 text-[#FFFFFF] hover:text-[#F3F4EF] cursor-pointer whitespace-nowrap"
          >
            VIEW CART ({cartCount})
          </button>
        </div>
      )}

      {/* Interactive Fragrance Dossier Modal */}
      <FragranceDossierModal
        fragrance={activeDossier}
        onClose={() => setActiveDossier(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Functional Shopping Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </MotionConfig>
  );
}
