import { useEffect, useState } from 'react';
import { ShoppingBag, Heart, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { STORE_CONFIG } from '../config/storeConfig';

const NAV_LINKS = [
  { id: 'home', label: 'Home', kind: 'scroll', target: 'hero-3d' },
  { id: 'scrubs', label: 'Scrubs', kind: 'category', target: 'scrubs' },
  { id: 'labcoats', label: 'Lab Coats', kind: 'category', target: 'labcoats' },
  { id: 'accessories', label: 'Accessories', kind: 'category', target: 'accessories' },
  { id: 'about', label: 'About Us', kind: 'scroll', target: 'story' },
  { id: 'contact', label: 'Contact', kind: 'scroll', target: 'contact' },
];

export const Navbar = ({
  cartCount,
  wishlistCount,
  activeSection,
  onOpenCart,
  onOpenWishlist,
  onNavigateCategory,
  onScrollToSection,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLink = (item) => {
    setMobileOpen(false);
    if (item.kind === 'category') {
      onNavigateCategory(item.target);
    } else if (item.target === 'hero-3d') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onScrollToSection(item.target);
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* Announcement Bar */}
      <div
        className={`overflow-hidden transition-all duration-500 border-b border-white/[0.06] bg-[#040F11]/90 backdrop-blur-md ${
          scrolled ? 'max-h-0 opacity-0 border-transparent' : 'max-h-9 opacity-100'
        }`}
      >
        <p className="py-2 px-4 text-center font-mono text-[10px] tracking-[0.2em] uppercase text-[#DFD0B8]/90 truncate">
          {STORE_CONFIG.announcementText}
        </p>
      </div>

      {/* Main Navigation */}
      <header
        className={`transition-all duration-500 ${
          scrolled
            ? 'glass-nav py-3'
            : 'py-4 bg-gradient-to-b from-[#040F11]/75 via-[#040F11]/30 to-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex items-center gap-3 focus:outline-none"
            aria-label="TANMEDS Home"
          >
            <span className="relative flex h-8 w-8 items-center justify-center border border-[#DFD0B8]/35 bg-[#06181A]/80 transition-colors duration-300 group-hover:border-[#7BE4DC]/65">
              <span className="block h-3.5 w-[1.5px] bg-[#DFD0B8] transition-transform duration-300 group-hover:scale-y-110" />
              <span className="absolute block h-[1.5px] w-3.5 bg-[#7BE4DC] transition-transform duration-300 group-hover:scale-x-110" />
            </span>
            <div className="flex flex-col text-left leading-none">
              <span className="font-semibold tracking-[0.28em] text-[14px] text-[#F1F5F6]">
                {STORE_CONFIG.brandName}
              </span>
              <span className="font-mono text-[8.5px] tracking-[0.24em] text-[#7BE4DC]/80 uppercase mt-1">
                Medical Apparel
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-8"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active={isActive}
                  onClick={() => handleLink(item)}
                  className={`nav-link-underline text-[12.5px] font-medium tracking-[0.08em] uppercase transition-colors focus:outline-none ${
                    isActive
                      ? 'text-[#F1F5F6]'
                      : 'text-[#F1F5F6]/70 hover:text-[#F1F5F6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Utility Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.12] bg-[#06181A]/50 text-[#F1F5F6]/85 hover:border-[#DFD0B8]/50 hover:text-[#DFD0B8] transition-colors"
              aria-label={`Open wishlist (${wishlistCount} saved)`}
            >
              <Heart className="h-4 w-4" strokeWidth={1.6} />
              <AnimatePresence>
                {wishlistCount > 0 && (
                  <motion.span
                    key={wishlistCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DFD0B8] px-1 font-mono text-[9px] font-semibold text-[#040F11] tabular-nums"
                  >
                    {wishlistCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="group relative inline-flex items-center gap-2.5 rounded-full border border-[#F1F5F6]/20 bg-[#F1F5F6] px-4 py-2 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#040F11] hover:bg-[#DFD0B8] hover:border-[#DFD0B8] transition-colors"
              aria-label={`Open shopping bag (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">Bag</span>
              <motion.span
                key={cartCount}
                initial={{ scale: 0.65 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#040F11] px-1.5 font-mono text-[10px] font-medium text-[#7BE4DC] tabular-nums"
              >
                {cartCount}
              </motion.span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.15] bg-[#06181A]/75 text-[#F1F5F6]"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Drawer Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-40 bg-[#02080A]/75 backdrop-blur-md"
            onClick={() => setMobileOpen(false)}
          >
            <motion.nav
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile Navigation"
              className="ml-auto flex h-full w-[82%] max-w-sm flex-col justify-between border-l border-white/[0.08] bg-[#040F11] px-7 pt-24 pb-10"
            >
              <div className="flex flex-col divide-y divide-white/[0.07]">
                {NAV_LINKS.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.32 }}
                    onClick={() => handleLink(item)}
                    className="flex items-center justify-between py-4 text-left font-serif text-2xl text-[#F1F5F6]/90 hover:text-[#DFD0B8] transition-colors"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] text-[#7BE4DC]/70">
                      0{idx + 1}
                    </span>
                  </motion.button>
                ))}
              </div>

              <div className="pt-8 border-t border-white/[0.08]">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7BE4DC]/80 mb-2">
                  {STORE_CONFIG.brandName}
                </p>
                <p className="text-xs text-[#F1F5F6]/55 leading-relaxed">
                  {STORE_CONFIG.announcementText}
                </p>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
