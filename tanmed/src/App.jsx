import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { CustomCursor } from './components/CustomCursor';
import { ScrollHero3D } from './components/ScrollHero3D';
import { CraftMarquee } from './components/CraftMarquee';
import { CategoryShowcase } from './components/CategoryShowcase';
import { BestsellersRail } from './components/BestsellersRail';
import { ProductCard } from './components/ProductCard';
import { BrandStory } from './components/BrandStory';
import { FabricComfort } from './components/FabricComfort';
import { WhyTanmeds } from './components/WhyTanmeds';
import { TestimonialsSection } from './components/TestimonialsSection';
import { NewsletterContact } from './components/NewsletterContact';
import { Footer } from './components/Footer';
import { FAQSection } from './components/FAQSection';
import { PRODUCTS, getProductBySlug } from './data/products';
import { STORE_CONFIG } from './config/storeConfig';

// Route-level & interaction-level code splitting
const ProductDetailPage = lazy(() =>
  import('./components/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ProductQuickView = lazy(() =>
  import('./components/ProductQuickView').then((m) => ({ default: m.ProductQuickView }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const WishlistDrawer = lazy(() =>
  import('./components/WishlistDrawer').then((m) => ({ default: m.WishlistDrawer }))
);

const CATEGORIES = [
  { id: 'all', label: 'All Pieces', count: PRODUCTS.length },
  {
    id: 'scrubs',
    label: 'Scrubs',
    count: PRODUCTS.filter((p) => p.category === 'scrubs').length,
  },
  {
    id: 'labcoats',
    label: 'Lab Coats',
    count: PRODUCTS.filter((p) => p.category === 'labcoats').length,
  },
  {
    id: 'accessories',
    label: 'Accessories',
    count: PRODUCTS.filter((p) => p.category === 'accessories').length,
  },
];

const QUICK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'mens', label: 'Men’s' },
  { id: 'womens', label: 'Women’s' },
  { id: 'new', label: 'New Arrivals' },
  { id: 'bestseller', label: 'Bestsellers' },
];

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', 'Standard', '3-Piece Set'];
const ALL_COLORS = [...new Set(PRODUCTS.flatMap((p) => p.colors.map((c) => c.name)))];

const CART_KEY = 'tanmeds_cart_v2';
const WISHLIST_KEY = 'tanmeds_wishlist_v1';

function parseProductSlug(pathname) {
  const match = pathname.match(/^\/products\/([a-z0-9-]+)\/?$/i);
  return match ? match[1] : null;
}

const PageSkeleton = () => (
  <div className="min-h-screen bg-[#040F11] pt-32 px-5 sm:px-8 max-w-7xl mx-auto">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
      <div className="lg:col-span-6 aspect-[3/4] bg-[#06181A]" />
      <div className="lg:col-span-6 space-y-5 pt-4">
        <div className="h-4 w-32 bg-[#0A2528]" />
        <div className="h-12 w-3/4 bg-[#0A2528]" />
        <div className="h-6 w-28 bg-[#0A2528]" />
        <div className="h-24 w-full bg-[#06181A]" />
        <div className="h-12 w-full rounded-full bg-[#0A2528]" />
      </div>
    </div>
  </div>
);

export default function App() {
  const [routeSlug, setRouteSlug] = useState(() => parseProductSlug(window.location.pathname));
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [colorFilter, setColorFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [activeNavSection, setActiveNavSection] = useState('home');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [srAnnouncement, setSrAnnouncement] = useState('');
  const toastTimerRef = useRef(null);

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = window.localStorage.getItem(CART_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.key === 'string' &&
          typeof item.productId === 'string' &&
          typeof item.name === 'string' &&
          typeof item.price === 'number' &&
          Number.isFinite(item.price) &&
          typeof item.quantity === 'number' &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
      );
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return [
        ...new Set(
          parsed.filter(
            (id) => typeof id === 'string' && PRODUCTS.some((product) => product.id === id)
          )
        ),
      ];
    } catch {
      return [];
    }
  });

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Sync browser Back / Forward for /products/:slug
  useEffect(() => {
    const onPopState = () => setRouteSlug(parseProductSlug(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  const activeRouteProduct = useMemo(
    () => (routeSlug ? getProductBySlug(routeSlug) : null),
    [routeSlug]
  );

  // Subtle active navigation indicator on home view
  useEffect(() => {
    if (activeRouteProduct) return undefined;
    const sections = [
      { id: 'hero-3d', nav: 'home' },
      { id: 'shop', nav: selectedCategory === 'all' ? 'scrubs' : selectedCategory },
      { id: 'story', nav: 'about' },
      { id: 'contact', nav: 'contact' },
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const match = sections.find((s) => s.id === visible[0].target.id);
          if (match) setActiveNavSection(match.nav);
        }
      },
      { threshold: [0.25, 0.55] }
    );
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [activeRouteProduct, selectedCategory]);

  const showToast = useCallback((message, actionLabel = null, actionFn = null) => {
    setToast({ message, actionLabel, actionFn });
    setSrAnnouncement(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const navigateHome = useCallback((scrollTargetId = null) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      setRouteSlug(null);
    }
    if (scrollTargetId) {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const scrollToSection = useCallback(
    (id) => {
      if (routeSlug) {
        navigateHome(id);
        return;
      }
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [navigateHome, routeSlug]
  );

  const handleNavigateCategory = useCallback(
    (cat) => {
      setSelectedCategory(cat);
      if (cat !== 'all') setActiveNavSection(cat);
      scrollToSection('shop');
    },
    [scrollToSection]
  );

  const handleOpenProductPage = useCallback((product) => {
    if (!product) return;
    const nextPath = `/products/${product.slug}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRouteSlug(product.slug);
    setQuickViewProduct(null);
  }, []);

  const handleToggleWishlist = useCallback(
    (productId) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(
          exists ? 'Removed from saved pieces' : 'Saved to wishlist',
          exists ? null : 'View Saved',
          exists ? null : () => setWishlistOpen(true)
        );
        return next;
      });
    },
    [showToast]
  );

  const handleAddToCart = useCallback(
    (product, color, size, image, embroidery) => {
      const key = `${product.id}__${color}__${size}__${embroidery ?? ''}`;
      setCartItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            image,
            color,
            size,
            embroidery,
            quantity: 1,
          },
        ];
      });
      showToast(`Added ${product.name} (${size}) to bag`, 'View Bag', () => setCartOpen(true));
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((key, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
    setSrAnnouncement('Item removed from shopping bag');
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
    setSrAnnouncement('Shopping bag cleared');
  }, []);

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setAudienceFilter('all');
    setSizeFilter('all');
    setColorFilter('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    audienceFilter !== 'all' ||
    sizeFilter !== 'all' ||
    colorFilter !== 'all' ||
    searchQuery.trim() !== '' ||
    sortBy !== 'featured';

  const bestsellers = useMemo(() => PRODUCTS.filter((p) => p.bestseller), []);
  const wishlistedProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const base = PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (audienceFilter === 'mens' && !p.audience?.includes('mens')) return false;
      if (audienceFilter === 'womens' && !p.audience?.includes('womens')) return false;
      if (audienceFilter === 'new' && !p.isNew) return false;
      if (audienceFilter === 'bestseller' && !p.bestseller) return false;
      if (sizeFilter !== 'all' && !p.sizes.includes(sizeFilter)) return false;
      if (colorFilter !== 'all' && !p.colors.some((c) => c.name === colorFilter)) return false;
      if (query) {
        const haystack = `${p.name} ${p.subtitle} ${p.sku} ${p.collectionTag} ${p.category}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...base].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...base].sort((a, b) => b.price - a.price);
    return base;
  }, [audienceFilter, colorFilter, searchQuery, selectedCategory, sizeFilter, sortBy]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#040F11] text-[#F1F5F6] relative">
        {/* Skip Navigation Link for Keyboard & Screen Reader Users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:rounded-full focus:bg-[#F1F5F6] focus:px-5 focus:py-2.5 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-wider focus:text-[#040F11]"
        >
          Skip to main content
        </a>

        {/* Polite live region for cart & filter updates */}
        <div role="status" aria-live="polite" className="sr-only">
          {srAnnouncement}
        </div>

        <ScrollProgressBar />
        <CustomCursor />

        <Navbar
          cartCount={cartCount}
          wishlistCount={wishlistIds.length}
          activeSection={activeNavSection}
          onOpenCart={() => setCartOpen(true)}
          onOpenWishlist={() => setWishlistOpen(true)}
          onNavigateCategory={handleNavigateCategory}
          onScrollToSection={scrollToSection}
        />

        {activeRouteProduct ? (
          <Suspense fallback={<PageSkeleton />}>
            <ProductDetailPage
              product={activeRouteProduct}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onBackHome={() => navigateHome()}
              onSelectCategory={handleNavigateCategory}
              onNavigateProduct={handleOpenProductPage}
            />
          </Suspense>
        ) : (
          <>
            {/* Hero Section: Non-blocking, WebP-optimized 240-frame scroll showcase */}
            <ScrollHero3D
              onExploreCollection={() => scrollToSection('shop')}
              onDiscoverStory={() => scrollToSection('story')}
              onSelectCategory={handleNavigateCategory}
            />

            <main id="main-content" className="relative z-10 surface-editorial">
              <CraftMarquee />

              {/* Category Showcase */}
              <CategoryShowcase onSelectCategory={handleNavigateCategory} />

              {/* Bestsellers Horizontal Rail */}
              <BestsellersRail
                products={bestsellers}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onQuickView={(p) => setQuickViewProduct(p)}
                onQuickAdd={handleAddToCart}
                onOpenProductPage={handleOpenProductPage}
              />

              {/* Full Searchable & Filterable Product Collection */}
              <section
                id="shop"
                className="relative max-w-7xl mx-auto px-5 sm:px-8 py-24 scroll-mt-20"
              >
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 border-b border-white/[0.08] pb-8">
                  <div>
                    <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-3">
                      Complete Collection
                    </p>
                    <h2 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-medium text-[#F1F5F6] leading-[1.03]">
                      Curated for{' '}
                      <span className="italic text-[#DFD0B8]">performance.</span>
                    </h2>
                  </div>

                  {/* Primary Category Tabs */}
                  <div
                    className="flex flex-wrap items-center gap-1 border border-white/[0.12] bg-[#06181A]/85 p-1"
                    role="tablist"
                    aria-label="Filter collection by category"
                  >
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`relative px-4 py-2 text-[11.5px] font-medium uppercase tracking-[0.12em] transition-colors ${
                            active ? 'text-[#040F11]' : 'text-[#F1F5F6]/78 hover:text-[#F1F5F6]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="activeShopFilter"
                              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                              className="absolute inset-0 bg-[#F1F5F6]"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            {cat.label}
                            <span
                              className={`font-mono text-[10px] ${
                                active ? 'text-[#0A2528]' : 'text-[#7BE4DC]'
                              }`}
                            >
                              {cat.count}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Search + Attribute Filter Bar */}
                <div className="mb-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    {/* Search */}
                    <div className="md:col-span-5 relative">
                      <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7BE4DC]/80"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search scrubs, lab coats, SKU..."
                        aria-label="Search products"
                        className="w-full border border-white/[0.14] bg-[#06181A]/90 pl-10 pr-9 py-2.5 text-[13px] text-[#F1F5F6] placeholder:text-[#F1F5F6]/48 focus:border-[#7BE4DC] focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F1F5F6]/65 hover:text-[#DFD0B8]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Size Filter */}
                    <div className="md:col-span-2">
                      <select
                        aria-label="Filter by size"
                        value={sizeFilter}
                        onChange={(e) => setSizeFilter(e.target.value)}
                        className="w-full border border-white/[0.14] bg-[#06181A]/90 px-3 py-2.5 text-[12.5px] text-[#F1F5F6] focus:border-[#7BE4DC] focus:outline-none cursor-pointer"
                      >
                        <option value="all" className="bg-[#06181A]">
                          All Sizes
                        </option>
                        {ALL_SIZES.map((s) => (
                          <option key={s} value={s} className="bg-[#06181A]">
                            Size: {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Color Filter */}
                    <div className="md:col-span-3">
                      <select
                        aria-label="Filter by color"
                        value={colorFilter}
                        onChange={(e) => setColorFilter(e.target.value)}
                        className="w-full border border-white/[0.14] bg-[#06181A]/90 px-3 py-2.5 text-[12.5px] text-[#F1F5F6] focus:border-[#7BE4DC] focus:outline-none cursor-pointer"
                      >
                        <option value="all" className="bg-[#06181A]">
                          All Colors
                        </option>
                        {ALL_COLORS.map((c) => (
                          <option key={c} value={c} className="bg-[#06181A]">
                            Color: {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Sort */}
                    <div className="md:col-span-2 flex items-center gap-2 border border-white/[0.14] bg-[#06181A]/90 px-3">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#7BE4DC] shrink-0" />
                      <select
                        aria-label="Sort products"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full bg-transparent py-2.5 text-[12.5px] text-[#F1F5F6] focus:outline-none cursor-pointer"
                      >
                        <option value="featured" className="bg-[#06181A]">
                          Featured
                        </option>
                        <option value="price-asc" className="bg-[#06181A]">
                          Price: Low → High
                        </option>
                        <option value="price-desc" className="bg-[#06181A]">
                          Price: High → Low
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Quick Audience / Drop Pills + Product Count + Clear Filters */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {QUICK_FILTERS.map((qf) => {
                        const active = audienceFilter === qf.id;
                        return (
                          <button
                            key={qf.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setAudienceFilter(qf.id)}
                            className={`rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-wide transition-colors ${
                              active
                                ? 'border-[#DFD0B8] bg-[#DFD0B8]/18 text-[#F1F5F6]'
                                : 'border-white/[0.14] text-[#F1F5F6]/72 hover:border-white/35 hover:text-[#F1F5F6]'
                            }`}
                          >
                            {qf.label}
                          </button>
                        );
                      })}
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={clearAllFilters}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7BE4DC] hover:text-[#DFD0B8] transition-colors"
                        >
                          <X className="h-3 w-3" />
                          Clear Filters
                        </button>
                      )}
                    </div>

                    <p
                      aria-live="polite"
                      className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F1F5F6]/68 tabular-nums"
                    >
                      Showing {filteredProducts.length}{' '}
                      {filteredProducts.length === 1 ? 'product' : 'products'}
                    </p>
                  </div>
                </div>

                {STORE_CONFIG.currency.showDemoNote && (
                  <p className="font-mono text-[10.5px] text-[#F1F5F6]/60 mb-8">
                    {STORE_CONFIG.currency.demoNoteText}
                  </p>
                )}

                {filteredProducts.length === 0 ? (
                  <div className="border border-white/[0.1] bg-[#06181A]/60 py-16 px-6 text-center">
                    <h3 className="font-serif text-3xl text-[#F1F5F6] mb-2">
                      No matching pieces found.
                    </h3>
                    <p className="text-[14px] text-[#F1F5F6]/68 mb-6">
                      Adjust your search term, size, or color filters to view the full collection.
                    </p>
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="rounded-full bg-[#F1F5F6] px-6 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  <motion.div
                    layout
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredProducts.map((product) => (
                        <motion.div
                          key={product.id}
                          layout
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.97 }}
                          transition={{ duration: 0.25 }}
                        >
                          <ProductCard
                            product={product}
                            isWishlisted={wishlistIds.includes(product.id)}
                            onToggleWishlist={handleToggleWishlist}
                            onQuickView={(p) => setQuickViewProduct(p)}
                            onQuickAdd={handleAddToCart}
                            onOpenProductPage={handleOpenProductPage}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </section>

              <BrandStory onExploreCollection={() => scrollToSection('shop')} />
              <FabricComfort />
              <WhyTanmeds />
              <TestimonialsSection onOpenContact={() => scrollToSection('contact')} />
              <FAQSection />
              <NewsletterContact />
            </main>
          </>
        )}

        <Footer
          onNavigateCategory={handleNavigateCategory}
          onScrollToSection={scrollToSection}
        />

        {/* Lazy-Loaded Product Quick View Modal */}
        <Suspense fallback={null}>
          {quickViewProduct && (
            <ProductQuickView
              product={quickViewProduct}
              isWishlisted={wishlistIds.includes(quickViewProduct.id)}
              onToggleWishlist={handleToggleWishlist}
              onClose={() => setQuickViewProduct(null)}
              onAddToCart={handleAddToCart}
              onOpenProductPage={handleOpenProductPage}
            />
          )}
        </Suspense>

        {/* Lazy-Loaded Wishlist Drawer */}
        <Suspense fallback={null}>
          {wishlistOpen && (
            <WishlistDrawer
              open={wishlistOpen}
              products={wishlistedProducts}
              onClose={() => setWishlistOpen(false)}
              onRemove={handleToggleWishlist}
              onInspectProduct={handleOpenProductPage}
            />
          )}
        </Suspense>

        {/* Lazy-Loaded Shopping Bag Drawer */}
        <Suspense fallback={null}>
          {cartOpen && (
            <CartDrawer
              open={cartOpen}
              items={cartItems}
              onClose={() => setCartOpen(false)}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
            />
          )}
        </Suspense>

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[115] max-w-[92vw]"
            >
              <div className="glass-subtle rounded-full px-5 py-2.5 flex items-center gap-3 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7BE4DC] shrink-0" />
                <span className="text-[12px] font-medium text-[#F1F5F6] truncate">
                  {toast.message}
                </span>
                {toast.actionLabel && toast.actionFn && (
                  <button
                    type="button"
                    onClick={() => {
                      toast.actionFn();
                      setToast(null);
                    }}
                    className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFD0B8] hover:text-[#7BE4DC] whitespace-nowrap shrink-0"
                  >
                    {toast.actionLabel}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
