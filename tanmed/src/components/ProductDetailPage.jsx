import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Heart, Ruler, Sparkles, Truck } from 'lucide-react';
import { formatPrice, STORE_CONFIG } from '../config/storeConfig';
import { AVAILABILITY_LABELS, getRelatedProducts } from '../data/products';
import { getProductImageSet, sanitizeText } from '../utils/media';
import { ProductCard } from './ProductCard';

export const ProductDetailPage = ({
  product,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onBackHome,
  onSelectCategory,
  onNavigateProduct,
}) => {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [embroidery, setEmbroidery] = useState('');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [added, setAdded] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const related = getRelatedProducts(product, 4);
  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const activeMedia = getProductImageSet(gallery[activeImageIdx] ?? product.image);

  useEffect(() => {
    setSelectedColorIdx(0);
    setActiveImageIdx(0);
    setSelectedSize(product.sizes[Math.min(2, product.sizes.length - 1)] ?? product.sizes[0]);
    setEmbroidery('');
    setShowSizeGuide(false);
    setAdded(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [product]);

  // Inject dynamic SEO title, description, canonical URL, and Product/Breadcrumb JSON-LD
  // (No fabricated ratings, reviews, or unverified availability claims!)
  useEffect(() => {
    const prevTitle = document.title;
    const siteUrl = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');
    const pageUrl = `${siteUrl}/products/${product.slug}`;
    document.title = `${product.name} | ${STORE_CONFIG.brandName}`;

    const setMeta = (selector, attr, value) => {
      let el = document.querySelector(selector);
      if (el) {
        const prev = el.getAttribute(attr);
        el.setAttribute(attr, value);
        return () => el.setAttribute(attr, prev || '');
      }
      return null;
    };

    const restores = [
      setMeta('meta[name="description"]', 'content', product.description),
      setMeta('link[rel="canonical"]', 'href', pageUrl),
      setMeta('meta[property="og:title"]', 'content', `${product.name} | ${STORE_CONFIG.brandName}`),
      setMeta('meta[property="og:description"]', 'content', product.description),
      setMeta('meta[property="og:url"]', 'content', pageUrl),
    ].filter(Boolean);

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: product.name,
          description: product.description,
          sku: product.sku,
          image: `${siteUrl}${activeMedia.large}`,
          brand: {
            '@type': 'Brand',
            name: STORE_CONFIG.brandName,
          },
          url: pageUrl,
          // Note: Offer price/availability intentionally omitted until verified production data is configured
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${siteUrl}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name:
                product.category === 'labcoats'
                  ? 'Lab Coats'
                  : product.category === 'scrubs'
                  ? 'Scrubs'
                  : 'Accessories',
              item: `${siteUrl}/#shop`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: product.name,
              item: pageUrl,
            },
          ],
        },
      ],
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'tanmeds-product-ld';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      document.title = prevTitle;
      restores.forEach((fn) => fn());
      script.remove();
    };
  }, [activeMedia.large, product]);

  const handleSelectColor = (idx) => {
    setSelectedColorIdx(idx);
    const chosenImg = product.colors[idx]?.image;
    if (chosenImg) {
      const foundIdx = gallery.indexOf(chosenImg);
      if (foundIdx !== -1) setActiveImageIdx(foundIdx);
    }
  };

  const handleAdd = () => {
    const color = product.colors[selectedColorIdx] ?? product.colors[0];
    const cleanEmbroidery = sanitizeText(embroidery, 32);
    onAddToCart(
      product,
      color.name,
      selectedSize,
      color.image ?? product.image,
      cleanEmbroidery || undefined
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const categoryLabel =
    product.category === 'labcoats'
      ? 'Lab Coats'
      : product.category === 'scrubs'
      ? 'Scrubs'
      : 'Accessories';

  return (
    <main id="main-content" className="min-h-screen bg-[#040F11] pt-28 sm:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Accessible Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-[12px]">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.16em] text-[#7BE4DC] hover:text-[#DFD0B8] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Storefront
          </button>
          <span aria-hidden="true" className="text-white/30">
            /
          </span>
          <button
            type="button"
            onClick={() => onSelectCategory(product.category)}
            className="text-[#F1F5F6]/70 hover:text-[#DFD0B8] transition-colors"
          >
            {categoryLabel}
          </button>
          <span aria-hidden="true" className="text-white/30">
            /
          </span>
          <span aria-current="page" className="text-[#F1F5F6]">
            {product.name}
          </span>
        </nav>

        {/* Product Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pb-20 border-b border-white/[0.08]">
          {/* Left Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[3/4] w-full overflow-hidden border border-white/[0.1] bg-[#06181A]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeMedia.large}
                  src={activeMedia.large}
                  srcSet={activeMedia.srcSet}
                  sizes="(min-width: 1024px) 48vw, 96vw"
                  width={activeMedia.width}
                  height={activeMedia.height}
                  alt={`${product.name} — view ${activeImageIdx + 1}`}
                  initial={{ opacity: 0.25 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.25 }}
                  transition={{ duration: 0.28 }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
              {product.badge && (
                <span className="absolute top-4 left-4 border border-[#DFD0B8]/40 bg-[#040F11]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#DFD0B8] backdrop-blur-md">
                  {product.badge}
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {gallery.map((img, i) => {
                  const thumb = getProductImageSet(img);
                  return (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setActiveImageIdx(i)}
                      aria-label={`View image ${i + 1} of ${product.name}`}
                      aria-current={i === activeImageIdx ? 'true' : undefined}
                      className={`h-24 w-20 shrink-0 overflow-hidden border transition-all ${
                        i === activeImageIdx
                          ? 'border-[#7BE4DC] opacity-100'
                          : 'border-white/[0.12] opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={thumb.thumb}
                        width={80}
                        height={96}
                        loading="lazy"
                        alt={`${product.name} thumbnail ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Information Column */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#7BE4DC]">
                {product.sku}
              </span>
              <span aria-hidden="true" className="h-[1px] w-4 bg-white/30" />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#F1F5F6]/70">
                {product.collectionTag}
              </span>
              <span className="ml-auto border border-white/[0.14] bg-[#06181A] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFD0B8]">
                {AVAILABILITY_LABELS[product.availability] ?? 'Preview'}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#F1F5F6] leading-[1.06] mb-2">
              {product.name}
            </h1>
            <p className="text-[15px] text-[#F1F5F6]/70 mb-6">{product.subtitle}</p>

            <div className="flex items-baseline gap-3 mb-1.5">
              <span className="font-mono text-3xl font-medium text-[#DFD0B8] tabular-nums">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="font-mono text-base text-[#F1F5F6]/50 line-through tabular-nums">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>
            {STORE_CONFIG.currency.showDemoNote && (
              <p className="font-mono text-[10.5px] text-[#F1F5F6]/60 mb-6">
                Preview catalogue — prices, stock, and specifications must be verified before launch.
              </p>
            )}

            <p className="text-[15px] text-[#F1F5F6]/80 leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Color Selection */}
            <div className="mb-6">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#F1F5F6]/70 mb-3">
                Color:{' '}
                <span className="text-[#F1F5F6]">
                  {(product.colors[selectedColorIdx] ?? product.colors[0]).name}
                </span>
              </p>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleSelectColor(idx)}
                    aria-label={`Select color ${c.name}`}
                    aria-pressed={idx === selectedColorIdx}
                    className={`h-9 w-9 rounded-full border-2 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BE4DC] ${
                      idx === selectedColorIdx
                        ? 'border-[#7BE4DC] ring-2 ring-[#7BE4DC]/35 scale-105'
                        : 'border-white/30 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#F1F5F6]/70">
                  Size / Option: <span className="text-[#F1F5F6]">{selectedSize}</span>
                </p>
                {product.sizes.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7BE4DC] hover:text-[#DFD0B8] transition-colors"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    Size Guide Note
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                    className={`min-w-[58px] border px-4 py-2.5 font-mono text-[12.5px] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC] ${
                      selectedSize === size
                        ? 'border-[#DFD0B8] bg-[#DFD0B8]/18 text-[#F1F5F6]'
                        : 'border-white/[0.18] bg-[#06181A] text-[#F1F5F6]/80 hover:border-white/45'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              <AnimatePresence>
                {showSizeGuide && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden mt-3 text-[12.5px] text-[#F1F5F6]/70 border-l-2 border-[#7BE4DC]/60 pl-3.5 leading-relaxed"
                  >
                    A verified garment measurement chart (chest, waist, hip, and length in inches/cm) should be attached here once final manufacturing patterns are confirmed.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Optional Chest Embroidery */}
            {product.allowEmbroidery && (
              <div className="mb-7">
                <label
                  htmlFor="pdp-embroidery"
                  className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#DFD0B8] mb-2"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    Custom Chest Embroidery
                  </span>
                  <span className="text-[#7BE4DC]">Optional</span>
                </label>
                <input
                  id="pdp-embroidery"
                  type="text"
                  maxLength={32}
                  value={embroidery}
                  onChange={(e) => setEmbroidery(e.target.value)}
                  placeholder="e.g., Dr. Name, MD · Department"
                  className="w-full border border-white/[0.18] bg-[#06181A] px-4 py-3 text-sm text-[#F1F5F6] placeholder:text-[#F1F5F6]/45 focus:border-[#7BE4DC] focus:outline-none"
                />
              </div>
            )}

            {/* Primary Actions */}
            <div className="flex gap-3 mb-8">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 rounded-full bg-[#F1F5F6] py-3.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BE4DC]"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Bag
                  </>
                ) : (
                  <>Add to Bag — {formatPrice(product.price)}</>
                )}
              </button>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={isWishlisted}
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC] ${
                  isWishlisted
                    ? 'border-[#DFD0B8] bg-[#DFD0B8]/20 text-[#DFD0B8]'
                    : 'border-white/[0.2] bg-[#06181A] text-[#F1F5F6] hover:border-[#DFD0B8]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#DFD0B8]' : ''}`} />
              </button>
            </div>

            {/* Delivery & Terms Honesty Panel */}
            <div className="border border-white/[0.1] bg-[#06181A]/70 p-4 mb-8 flex items-start gap-3">
              <Truck className="h-4 w-4 text-[#7BE4DC] shrink-0 mt-0.5" />
              <div className="text-[12.5px] text-[#F1F5F6]/72 leading-relaxed">
                <p className="font-medium text-[#F1F5F6] mb-0.5">Delivery &amp; Tax Information</p>
                <p>
                  Shipping rates, Indian PIN-code serviceability, dispatch estimates, and GST rates will be configured through the live backend prior to launch.
                </p>
              </div>
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-4 border-t border-white/[0.1] pt-6 mb-5">
              {product.specs.map((spec) => (
                <div key={spec.label}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7BE4DC]">
                    {spec.label}
                  </p>
                  <p className="text-[13px] text-[#F1F5F6]/90 mt-1">{spec.value}</p>
                </div>
              ))}
            </div>

            <ul className="space-y-2 text-[13px] text-[#F1F5F6]/70">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#DFD0B8] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Related Products */}
        <section className="pt-16" aria-labelledby="related-heading">
          <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-2">
            Explore More
          </p>
          <h2 id="related-heading" className="font-serif text-3xl sm:text-4xl text-[#F1F5F6] mb-8">
            Related <span className="italic text-[#DFD0B8]">pieces.</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistIds.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
                onQuickView={onNavigateProduct}
                onQuickAdd={onAddToCart}
                onOpenProductPage={onNavigateProduct}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
